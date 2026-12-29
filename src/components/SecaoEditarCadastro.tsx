import React, { useState } from 'react';
import {
  AlignLeft,
  Building2,
  Camera,
  Clock,
  Lock,
  Mail,
  MapPin,
  Phone,
  Save,
  Tag,
  Trash2,
  User,
} from 'lucide-react';
import {
  CATEGORIAS_COMERCIO,
  formatarCep,
  formatarWhatsappInput,
  type Comercio,
  type ContaUsuarioSaldo,
} from '../types';
import { lerImagemComprimida } from '../utils/midiaHelper';
import { AvatarUsuario } from './AvatarUsuario';
import { BarraVoltar } from './SecoesInternas';
import { CampoFotoFullBleed } from './AjustadorFotoModal';

export interface DadosEditarPerfilForm {
  nome: string;
  whatsapp: string;
  email: string;
  foto?: string;
  novaSenha?: string;
  cidade?: string;
  rua?: string;
  numero?: string;
  cep?: string;
  categoria?: string;
  bairro?: string;
  endereco?: string;
  descricao?: string;
  horarioFuncionamento?: string;
}

interface SecaoEditarCadastroProps {
  usuario: ContaUsuarioSaldo;
  comercio?: Comercio | null;
  onVoltar: () => void;
  onSalvar: (dados: DadosEditarPerfilForm) => Promise<void>;
}

export const SecaoEditarCadastro: React.FC<SecaoEditarCadastroProps> = ({
  usuario,
  comercio,
  onVoltar,
  onSalvar,
}) => {
  const ehMonetizador = usuario.tipo === 'Monetizador';
  const ehComercio = !ehMonetizador;

  const [nome, setNome] = useState(comercio?.nome || usuario.nome || '');
  const [whatsapp, setWhatsapp] = useState(comercio?.whatsapp || usuario.whatsapp || '');
  const [email, setEmail] = useState(usuario.email || '');
  const [foto, setFoto] = useState(comercio?.foto || usuario.foto || '');
  const [fotoAlterada, setFotoAlterada] = useState(false);

  // Campos de Comércio
  const [categoria, setCategoria] = useState<string>(
    comercio?.categoria || CATEGORIAS_COMERCIO[0]
  );
  const [bairro, setBairro] = useState(comercio?.bairro || 'Centro');
  const [endereco, setEndereco] = useState(comercio?.endereco || 'Indaiatuba - SP');
  const [descricao, setDescricao] = useState(comercio?.descricao || '');
  const [horarioFuncionamento, setHorarioFuncionamento] = useState(
    comercio?.horarioFuncionamento || usuario.horarioFuncionamento || ''
  );

  // Campos de endereço completo do morador/Monetizador
  const [cidade, setCidade] = useState(usuario.cidade || 'Indaiatuba');
  const [rua, setRua] = useState(usuario.rua || '');
  const [numero, setNumero] = useState(usuario.numero || '');
  const [bairroMorador, setBairroMorador] = useState(usuario.bairro || '');
  const [cep, setCep] = useState(usuario.cep ? formatarCep(usuario.cep) : '');

  const [novaSenha, setNovaSenha] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  const selecionarFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    try {
      const url = await lerImagemComprimida(arq);
      setFoto(url);
      setFotoAlterada(true);
      setErro('');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível ler a foto.');
    }
  };

  const removerFoto = () => {
    setFoto('');
    setFotoAlterada(true);
    setErro('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nomeLimpo = nome.trim();
    const whatsappLimpo = whatsapp.trim();
    const emailLimpo = email.trim().toLowerCase();

    if (!nomeLimpo) {
      setErro(ehComercio ? 'Informe o nome do comércio.' : 'Informe seu nome completo.');
      return;
    }
    if (whatsappLimpo.replace(/\D/g, '').length < 8) {
      setErro('Informe um WhatsApp válido com DDD.');
      return;
    }
    if (!emailLimpo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)) {
      setErro('Informe um e-mail válido.');
      return;
    }
    if (novaSenha && novaSenha.length < 4) {
      setErro('A nova senha deve ter pelo menos 4 caracteres.');
      return;
    }

    setSalvando(true);
    setErro('');
    try {
      const cepDig = cep.replace(/\D/g, '');
      await onSalvar({
        nome: nomeLimpo,
        whatsapp: whatsappLimpo,
        email: emailLimpo,
        ...(fotoAlterada ? { foto } : {}),
        ...(novaSenha ? { novaSenha } : {}),
        ...(ehMonetizador
          ? {
              cidade: cidade.trim() || 'Indaiatuba',
              rua: rua.trim(),
              numero: numero.trim(),
              bairro: bairroMorador.trim(),
              cep: cepDig.length === 8 ? formatarCep(cepDig) : '',
              endereco: [
                [rua.trim(), numero.trim()].filter(Boolean).join(', '),
                bairroMorador.trim(),
                cepDig.length === 8 ? `CEP ${formatarCep(cepDig)}` : '',
              ]
                .filter(Boolean)
                .join(' - '),
            }
          : {
              categoria: categoria.trim() || CATEGORIAS_COMERCIO[0],
              bairro: bairro.trim() || 'Centro',
              endereco: endereco.trim() || 'Indaiatuba - SP',
              descricao: descricao.trim(),
              horarioFuncionamento: horarioFuncionamento.trim(),
            }),
      });
    } catch (err) {
      setErro(
        err instanceof Error ? err.message : 'Não foi possível atualizar seu perfil.'
      );
    } finally {
      setSalvando(false);
    }
  };

  const rotuloTipo =
    usuario.tipo === 'Monetizador'
      ? 'Monetizador'
      : usuario.tipo === 'Colunista'
        ? 'Colunista'
        : 'Comércio';

  return (
    <div className="space-y-5 pb-24">
      <BarraVoltar
        titulo="Editar perfil"
        subtitulo={`Atualize os dados da sua conta ${rotuloTipo}`}
        onVoltar={onVoltar}
      />

      <div className="max-w-2xl mx-auto px-4">
        <form
          onSubmit={handleSubmit}
          className="bg-white border-2 border-emerald-600 rounded-3xl p-5 sm:p-6 shadow-md space-y-5"
        >
          {/* Foto ou logo preenchida em retângulo grande */}
          <div className="pb-4 border-b border-slate-200">
            <CampoFotoFullBleed
              label={ehComercio ? 'Foto ou logo da empresa' : 'Foto de perfil'}
              sublabel="Preenche todo o card sem bordas vazias · arraste e use zoom ao enviar"
              foto={foto}
              onChange={(nova) => {
                setFoto(nova);
                setFotoAlterada(true);
                setErro('');
              }}
              aspecto={16 / 10}
              larguraSaida={1280}
              textoBotaoVazio={ehComercio ? 'Enviar foto ou logo da empresa' : 'Enviar foto de perfil'}
              onErro={setErro}
            />
          </div>

          {/* Nome */}
          <div>
            <label
              htmlFor="editar-nome"
              className="block text-sm font-extrabold text-slate-900 mb-1.5"
            >
              {ehComercio ? 'Nome do comércio *' : 'Nome completo *'}
            </label>
            <div className="relative">
              {ehComercio ? (
                <Building2 className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              ) : (
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              )}
              <input
                id="editar-nome"
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder={ehComercio ? 'Nome da sua empresa' : 'Seu nome completo'}
                className="w-full min-h-[48px] pl-10 pr-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* WhatsApp */}
            <div>
              <label
                htmlFor="editar-whatsapp"
                className="block text-sm font-extrabold text-slate-900 mb-1.5"
              >
                WhatsApp *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="editar-whatsapp"
                  type="tel"
                  inputMode="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(formatarWhatsappInput(e.target.value))}
                  placeholder="(19) 99123-4567"
                  className="w-full min-h-[48px] pl-10 pr-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                />
              </div>
            </div>

            {/* E-mail */}
            <div>
              <label
                htmlFor="editar-email"
                className="block text-sm font-extrabold text-slate-900 mb-1.5"
              >
                E-mail *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="editar-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contato@empresa.com.br"
                  className="w-full min-h-[48px] pl-10 pr-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                />
              </div>
            </div>
          </div>

          {ehComercio ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Categoria */}
                <div>
                  <label
                    htmlFor="editar-categoria"
                    className="block text-sm font-extrabold text-slate-900 mb-1.5"
                  >
                    Categoria *
                  </label>
                  <div className="relative">
                    <Tag className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      id="editar-categoria"
                      value={categoria}
                      onChange={(e) => setCategoria(e.target.value)}
                      className="w-full min-h-[48px] pl-10 pr-3.5 rounded-xl border border-slate-300 bg-white text-base text-slate-950"
                    >
                      {CATEGORIAS_COMERCIO.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                      {!CATEGORIAS_COMERCIO.includes(categoria as typeof CATEGORIAS_COMERCIO[number]) &&
                        categoria && (
                          <option value={categoria}>{categoria}</option>
                        )}
                    </select>
                  </div>
                </div>

                {/* Bairro */}
                <div>
                  <label
                    htmlFor="editar-bairro"
                    className="block text-sm font-extrabold text-slate-900 mb-1.5"
                  >
                    Bairro
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="editar-bairro"
                      type="text"
                      value={bairro}
                      onChange={(e) => setBairro(e.target.value)}
                      placeholder="Ex: Centro, Cidade Nova"
                      className="w-full min-h-[48px] pl-10 pr-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                    />
                  </div>
                </div>
              </div>

              {/* Endereço */}
              <div>
                <label
                  htmlFor="editar-endereco"
                  className="block text-sm font-extrabold text-slate-900 mb-1.5"
                >
                  Endereço
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="editar-endereco"
                    type="text"
                    value={endereco}
                    onChange={(e) => setEndereco(e.target.value)}
                    placeholder="Rua, número e complemento em Indaiatuba"
                    className="w-full min-h-[48px] pl-10 pr-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>
              </div>

              {/* Horário de funcionamento */}
              <div>
                <label
                  htmlFor="editar-horario"
                  className="block text-sm font-extrabold text-slate-900 mb-1.5"
                >
                  Horário de funcionamento
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="editar-horario"
                    type="text"
                    value={horarioFuncionamento}
                    onChange={(e) => setHorarioFuncionamento(e.target.value)}
                    placeholder="Ex: Seg a Sex 08:00 às 18:00 · Sáb 08:00 às 13:00"
                    className="w-full min-h-[48px] pl-10 pr-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>
              </div>

              {/* Descrição */}
              <div>
                <label
                  htmlFor="editar-descricao"
                  className="block text-sm font-extrabold text-slate-900 mb-1.5"
                >
                  Descrição da empresa
                </label>
                <div className="relative">
                  <AlignLeft className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5 pointer-events-none" />
                  <textarea
                    id="editar-descricao"
                    rows={3}
                    value={descricao}
                    onChange={(e) => setDescricao(e.target.value)}
                    placeholder="Conte o que sua empresa oferece, diferenciais e especialidades..."
                    className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>
              </div>
            </>
          ) : (
            /* Endereço completo do morador/Monetizador */
            <div className="pt-2 border-t border-slate-200 space-y-3">
              <p className="text-xs font-black uppercase tracking-wide text-emerald-900">
                Endereço completo
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="editar-rua"
                    className="block text-sm font-extrabold text-slate-900 mb-1"
                  >
                    Rua
                  </label>
                  <input
                    id="editar-rua"
                    type="text"
                    value={rua}
                    onChange={(e) => setRua(e.target.value)}
                    placeholder="Ex: Rua Cerqueira César"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>
                <div>
                  <label
                    htmlFor="editar-numero"
                    className="block text-sm font-extrabold text-slate-900 mb-1"
                  >
                    Número
                  </label>
                  <input
                    id="editar-numero"
                    type="text"
                    value={numero}
                    onChange={(e) => setNumero(e.target.value)}
                    placeholder="Ex: 120"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="editar-bairro-morador"
                    className="block text-sm font-extrabold text-slate-900 mb-1"
                  >
                    Bairro
                  </label>
                  <input
                    id="editar-bairro-morador"
                    type="text"
                    value={bairroMorador}
                    onChange={(e) => setBairroMorador(e.target.value)}
                    placeholder="Ex: Centro"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>
                <div>
                  <label
                    htmlFor="editar-cep"
                    className="block text-sm font-extrabold text-slate-900 mb-1"
                  >
                    CEP
                  </label>
                  <input
                    id="editar-cep"
                    type="text"
                    inputMode="numeric"
                    value={cep}
                    onChange={(e) => setCep(formatarCep(e.target.value))}
                    placeholder="13330-000"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>
                <div>
                  <label
                    htmlFor="editar-cidade"
                    className="block text-sm font-extrabold text-slate-900 mb-1"
                  >
                    Cidade
                  </label>
                  <input
                    id="editar-cidade"
                    type="text"
                    value={cidade}
                    onChange={(e) => setCidade(e.target.value)}
                    placeholder="Indaiatuba"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Nova Senha (opcional) */}
          <div>
            <label
              htmlFor="editar-nova-senha"
              className="block text-sm font-extrabold text-slate-900 mb-1.5"
            >
              Nova senha (opcional)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="editar-nova-senha"
                type="password"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                autoComplete="new-password"
                placeholder="Deixe em branco para manter a senha atual"
                className="w-full min-h-[48px] pl-10 pr-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
              />
            </div>
          </div>

          {erro && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm font-bold text-red-700">
              {erro}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="submit"
              disabled={salvando}
              className="flex-1 min-h-[54px] px-5 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white text-lg font-black shadow-md inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {salvando ? (
                <span>Salvando...</span>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>Salvar alterações</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onVoltar}
              disabled={salvando}
              className="min-h-[54px] px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-base font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <span>Cancelar</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
