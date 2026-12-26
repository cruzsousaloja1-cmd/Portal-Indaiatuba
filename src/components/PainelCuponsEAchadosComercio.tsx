import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  PauseCircle,
  PlusCircle,
  Store,
  Tag,
  Ticket,
  Trash2,
} from 'lucide-react';
import {
  formatarMoedaBRL,
  type AchadoIndaiatuba,
  type CupomEmpresa,
} from '../types';
import { lerImagemComprimida } from '../utils/midiaHelper';

function dataHojeSP(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function formatarDataBr(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

interface PainelCuponsEAchadosComercioProps {
  tokenUsuario: string;
  planoAtivo: 'ouro' | 'rubi';
  abaInicial?: 'cupons' | 'achados';
  onPortalAtualizado?: () => void;
}

export const PainelCuponsEAchadosComercio: React.FC<PainelCuponsEAchadosComercioProps> = ({
  tokenUsuario,
  planoAtivo,
  abaInicial = 'cupons',
  onPortalAtualizado,
}) => {
  const hojeIso = useMemo(() => dataHojeSP(), []);
  const [aba, setAba] = useState<'cupons' | 'achados'>(abaInicial);
  const [meusCupons, setMeusCupons] = useState<CupomEmpresa[]>([]);
  const [meusAchados, setMeusAchados] = useState<AchadoIndaiatuba[]>([]);
  const [carregando, setCarregando] = useState(false);

  // Formulário Cupom
  const [cpTitulo, setCpTitulo] = useState('');
  const [cpDesconto, setCpDesconto] = useState('');
  const [cpCodigo, setCpCodigo] = useState('');
  const [cpValidade, setCpValidade] = useState(hojeIso);
  const [cpRegras, setCpRegras] = useState('');
  const [salvandoCp, setSalvandoCp] = useState(false);
  const [erroCp, setErroCp] = useState('');
  const [sucessoCp, setSucessoCp] = useState('');

  // Formulário Achado
  const [achTitulo, setAchTitulo] = useState('');
  const [achFoto, setAchFoto] = useState('');
  const [achPrecoAntigo, setAchPrecoAntigo] = useState('');
  const [achPrecoNovo, setAchPrecoNovo] = useState('');
  const [achValidade, setAchValidade] = useState(hojeIso);
  const [salvandoAch, setSalvandoAch] = useState(false);
  const [erroAch, setErroAch] = useState('');
  const [sucessoAch, setSucessoAch] = useState('');

  const carregarListas = useCallback(async () => {
    if (!tokenUsuario) return;
    setCarregando(true);
    try {
      const headers = { Authorization: `Bearer ${tokenUsuario}` };
      const [resCp, resAch] = await Promise.all([
        fetch('/api/cupons/meus', { headers }),
        fetch('/api/achados/meus', { headers }),
      ]);
      if (resCp.ok) {
        const dCp = (await resCp.json()) as { cupons?: CupomEmpresa[] };
        if (Array.isArray(dCp.cupons)) setMeusCupons(dCp.cupons);
      }
      if (resAch.ok) {
        const dAch = (await resAch.json()) as { achados?: AchadoIndaiatuba[] };
        if (Array.isArray(dAch.achados)) setMeusAchados(dAch.achados);
      }
    } catch {
      // ignora falha pontual
    } finally {
      setCarregando(false);
    }
  }, [tokenUsuario]);

  useEffect(() => {
    void carregarListas();
  }, [carregarListas]);

  useEffect(() => {
    setAba(abaInicial);
  }, [abaInicial]);

  const previewDescontoAchado = useMemo(() => {
    const antigo = Number(achPrecoAntigo.replace(/[^\d.,]/g, '').replace(',', '.'));
    const novo = Number(achPrecoNovo.replace(/[^\d.,]/g, '').replace(',', '.'));
    if (!Number.isFinite(antigo) || !Number.isFinite(novo) || antigo <= 0 || novo <= 0 || novo >= antigo) {
      return 0;
    }
    return Math.max(1, Math.min(99, Math.round(((antigo - novo) / antigo) * 100)));
  }, [achPrecoAntigo, achPrecoNovo]);

  const enviarCupom = async (e: React.FormEvent) => {
    e.preventDefault();
    setErroCp('');
    setSucessoCp('');
    if (!cpTitulo.trim() || !cpDesconto.trim() || cpCodigo.trim().length < 3 || cpValidade < hojeIso) {
      setErroCp('Preencha promoção, desconto, código (mín. 3 caracteres) e validade futura.');
      return;
    }
    setSalvandoCp(true);
    try {
      const resp = await fetch('/api/cupons', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenUsuario}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          titulo: cpTitulo.trim(),
          desconto: cpDesconto.trim(),
          codigo: cpCodigo.trim().toUpperCase(),
          validade: cpValidade,
          regras: cpRegras.trim(),
        }),
      });
      const payload = (await resp.json().catch(() => ({}))) as { erro?: string };
      if (!resp.ok) {
        throw new Error(payload.erro || 'Não foi possível criar o cupom.');
      }
      setCpTitulo('');
      setCpDesconto('');
      setCpCodigo('');
      setCpRegras('');
      setSucessoCp('Cupom enviado! Assim que o ADM aprovar, ele entra no Cupom do Dia.');
      await carregarListas();
      onPortalAtualizado?.();
    } catch (err) {
      setErroCp(err instanceof Error ? err.message : 'Erro ao criar cupom.');
    } finally {
      setSalvandoCp(false);
    }
  };

  const excluirCupom = async (id: string) => {
    try {
      const resp = await fetch(`/api/cupons/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${tokenUsuario}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
      if (resp.ok) {
        setMeusCupons((prev) => prev.filter((c) => c.id !== id));
        onPortalAtualizado?.();
      }
    } catch {
      // ignora
    }
  };

  const selecionarFotoAchado = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    if (!arq) return;
    try {
      const url = await lerImagemComprimida(arq);
      setAchFoto(url);
      setErroAch('');
    } catch {
      setErroAch('Não foi possível ler a imagem selecionada.');
    }
  };

  const enviarAchado = async (e: React.FormEvent) => {
    e.preventDefault();
    setErroAch('');
    setSucessoAch('');
    const antigo = Number(achPrecoAntigo.replace(/[^\d.,]/g, '').replace(',', '.'));
    const novo = Number(achPrecoNovo.replace(/[^\d.,]/g, '').replace(',', '.'));
    if (!achFoto) {
      setErroAch('Envie a foto do produto em promoção.');
      return;
    }
    if (achTitulo.trim().length < 3) {
      setErroAch('Informe o título da promoção.');
      return;
    }
    if (!Number.isFinite(antigo) || !Number.isFinite(novo) || novo <= 0 || novo >= antigo) {
      setErroAch('Informe o preço antigo e um preço novo menor que o antigo.');
      return;
    }
    if (!achValidade || achValidade < hojeIso) {
      setErroAch('Informe uma validade igual ou posterior à data de hoje.');
      return;
    }
    setSalvandoAch(true);
    try {
      const resp = await fetch('/api/achados', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenUsuario}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          titulo: achTitulo.trim(),
          foto: achFoto,
          precoAntigo: antigo,
          precoNovo: novo,
          validade: achValidade,
        }),
      });
      const payload = (await resp.json().catch(() => ({}))) as { erro?: string };
      if (!resp.ok) {
        throw new Error(payload.erro || 'Não foi possível criar o achado.');
      }
      setAchTitulo('');
      setAchFoto('');
      setAchPrecoAntigo('');
      setAchPrecoNovo('');
      setSucessoAch('Achado enviado! Assim que o ADM aprovar, ele aparece nos Achados de Indaiatuba.');
      await carregarListas();
      onPortalAtualizado?.();
    } catch (err) {
      setErroAch(err instanceof Error ? err.message : 'Erro ao criar achado.');
    } finally {
      setSalvandoAch(false);
    }
  };

  const excluirAchado = async (id: string) => {
    try {
      const resp = await fetch(`/api/achados/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${tokenUsuario}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
      if (resp.ok) {
        setMeusAchados((prev) => prev.filter((a) => a.id !== id));
        onPortalAtualizado?.();
      }
    } catch {
      // ignora
    }
  };

  const renderStatus = (status?: string, validade?: string, pausado?: boolean) => {
    if (validade && validade < hojeIso) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-500">
          <Clock className="w-3.5 h-3.5" />
          <span>Vencido</span>
        </span>
      );
    }
    if (pausado || status === 'pausado') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-800">
          <PauseCircle className="w-3.5 h-3.5" />
          <span>Pausado pelo ADM</span>
        </span>
      );
    }
    if (status === 'pendente') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-700">
          <Clock className="w-3.5 h-3.5" />
          <span>Aguardando aprovação do ADM</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700">
        <CheckCircle2 className="w-3.5 h-3.5" />
        <span>Ativo no Portal</span>
      </span>
    );
  };

  return (
    <div
      id="painel-cupons-achados-comercio"
      className="bg-white border-2 border-amber-300 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base sm:text-lg font-black text-slate-950">
            Cupons e Achados da Empresa
          </h3>
          <p className="text-xs font-bold text-slate-600">
            Liberado para seu Plano {planoAtivo === 'rubi' ? 'Rubi (com prioridade no Cupom do Dia)' : 'Ouro'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 border border-slate-200">
        <button
          type="button"
          onClick={() => setAba('cupons')}
          className={`min-h-[44px] px-3 rounded-lg text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            aba === 'cupons'
              ? 'bg-[#DC2626] text-white shadow-xs'
              : 'text-slate-700 hover:text-slate-950'
          }`}
        >
          <Ticket className="w-4 h-4 shrink-0" />
          <span>Cupons ({meusCupons.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setAba('achados')}
          className={`min-h-[44px] px-3 rounded-lg text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            aba === 'achados'
              ? 'bg-[#0B3D24] text-white shadow-xs'
              : 'text-slate-700 hover:text-slate-950'
          }`}
        >
          <Tag className="w-4 h-4 shrink-0" />
          <span>Achados ({meusAchados.length})</span>
        </button>
      </div>

      {aba === 'cupons' ? (
        <div className="space-y-4">
          <form onSubmit={enviarCupom} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                O que tem desconto? *
              </label>
              <input
                type="text"
                value={cpTitulo}
                onChange={(e) => setCpTitulo(e.target.value)}
                placeholder="Ex: Combo Pizza Grande + Refrigerante 2L"
                className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm text-slate-950"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Desconto *
                </label>
                <input
                  type="text"
                  value={cpDesconto}
                  onChange={(e) => setCpDesconto(e.target.value)}
                  placeholder="Ex: 25% OFF"
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-bold text-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Código do cupom *
                </label>
                <input
                  type="text"
                  value={cpCodigo}
                  onChange={(e) =>
                    setCpCodigo(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''))
                  }
                  placeholder="Ex: INDAIA25"
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-black uppercase text-slate-950"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Válido até *
                </label>
                <input
                  type="date"
                  min={hojeIso}
                  value={cpValidade}
                  onChange={(e) => setCpValidade(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm text-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Regras (opcional)
                </label>
                <input
                  type="text"
                  value={cpRegras}
                  onChange={(e) => setCpRegras(e.target.value)}
                  placeholder="Ex: Retirada no balcão"
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm text-slate-950"
                />
              </div>
            </div>

            {erroCp && <p className="text-xs font-bold text-red-700">{erroCp}</p>}
            {sucessoCp && <p className="text-xs font-bold text-emerald-700">{sucessoCp}</p>}

            <button
              type="submit"
              disabled={salvandoCp}
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              <span>{salvandoCp ? 'Salvando cupom...' : 'Criar cupom'}</span>
            </button>
          </form>

          {meusCupons.length > 0 && (
            <div className="pt-3 border-t border-slate-200 space-y-2">
              <p className="text-xs font-black text-slate-700 uppercase">
                Seus cupons cadastrados
              </p>
              {meusCupons.map((cp) => (
                <div
                  key={cp.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-black text-slate-950 truncate">
                      {cp.desconto} · {cp.codigo}
                    </p>
                    <p className="text-xs text-slate-600 truncate">
                      {cp.titulo} · Até {formatarDataBr(cp.validade)}
                    </p>
                    <div className="mt-1">
                      {renderStatus(cp.statusAprovacao, cp.validade, cp.pausado)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void excluirCupom(cp.id)}
                    aria-label="Excluir cupom"
                    className="min-h-[40px] min-w-[40px] rounded-xl bg-white hover:bg-red-50 border border-slate-200 text-red-700 flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <form onSubmit={enviarAchado} className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-20 h-20 rounded-xl bg-slate-100 border border-slate-300 overflow-hidden flex items-center justify-center shrink-0">
                {achFoto ? (
                  <img
                    src={achFoto}
                    alt="Prévia do achado"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Store className="w-6 h-6 text-slate-400" />
                )}
              </div>
              <label className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer">
                <Camera className="w-4 h-4 shrink-0" />
                <span>{achFoto ? 'Trocar foto do produto' : 'Enviar foto do produto *'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={selecionarFotoAchado}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Título da promoção *
              </label>
              <input
                type="text"
                value={achTitulo}
                onChange={(e) => setAchTitulo(e.target.value)}
                placeholder="Ex: Tênis Esportivo Linha Premium"
                className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm text-slate-950"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Preço antigo (R$) *
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={achPrecoAntigo}
                  onChange={(e) => setAchPrecoAntigo(e.target.value)}
                  placeholder="Ex: 199,90"
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm text-slate-950 tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Preço novo (R$) *
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={achPrecoNovo}
                  onChange={(e) => setAchPrecoNovo(e.target.value)}
                  placeholder="Ex: 119,90"
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-black text-emerald-800 tabular-nums"
                />
              </div>
            </div>

            {previewDescontoAchado > 0 && (
              <p className="text-xs font-black text-[#DC2626] tabular-nums">
                Desconto calculado automaticamente: {previewDescontoAchado}% OFF
              </p>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Validade da promoção *
              </label>
              <input
                type="date"
                min={hojeIso}
                value={achValidade}
                onChange={(e) => setAchValidade(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm text-slate-950"
              />
            </div>

            {erroAch && <p className="text-xs font-bold text-red-700">{erroAch}</p>}
            {sucessoAch && <p className="text-xs font-bold text-emerald-700">{sucessoAch}</p>}

            <button
              type="submit"
              disabled={salvandoAch}
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#0B3D24] hover:bg-emerald-900 text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              <span>{salvandoAch ? 'Publicando achado...' : 'Publicar nos Achados'}</span>
            </button>
          </form>

          {meusAchados.length > 0 && (
            <div className="pt-3 border-t border-slate-200 space-y-2">
              <p className="text-xs font-black text-slate-700 uppercase">
                Seus achados cadastrados
              </p>
              {meusAchados.map((ach) => (
                <div
                  key={ach.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={ach.foto}
                      alt={ach.titulo}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-lg object-cover bg-white border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-black text-slate-950 truncate">
                        {ach.titulo}
                      </p>
                      <p className="text-xs font-bold text-slate-700 tabular-nums">
                        <span className="line-through text-slate-500 mr-1.5">
                          {formatarMoedaBRL(ach.precoAntigo)}
                        </span>
                        <span className="text-emerald-800">
                          {formatarMoedaBRL(ach.precoNovo)}
                        </span>
                        {' · '}
                        <span className="text-[#DC2626]">{ach.descontoPercentual}% OFF</span>
                        {' · Até '}
                        {formatarDataBr(ach.validade)}
                      </p>
                      <div className="mt-1">
                        {renderStatus(ach.statusAprovacao, ach.validade)}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void excluirAchado(ach.id)}
                    aria-label="Excluir achado"
                    className="min-h-[40px] min-w-[40px] rounded-xl bg-white hover:bg-red-50 border border-slate-200 text-red-700 flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {carregando && meusCupons.length === 0 && meusAchados.length === 0 && (
        <p className="text-xs font-bold text-slate-500">Carregando seus itens...</p>
      )}
    </div>
  );
};
