import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Flag, Loader2, X } from 'lucide-react';

export interface AlvoDenunciaSocial {
  tipoAlvo: 'publicacao' | 'comentario' | 'produto_vender';
  alvoId: string;
  comentarioId?: string;
  tituloPreview: string;
}

interface ModalDenunciaSocialProps {
  alvo: AlvoDenunciaSocial | null;
  tokenUsuario?: string;
  onFechar: () => void;
}

const MOTIVOS_RAPIDOS = [
  'Insulto, xingamento ou ofensa',
  'Racismo, preconceito ou discriminação',
  'Humilhação, exposição ou perseguição',
  'Golpe, fraude ou anúncio falso',
  'Conteúdo impróprio ou violento',
] as const;

export const ModalDenunciaSocial: React.FC<ModalDenunciaSocialProps> = ({
  alvo,
  tokenUsuario,
  onFechar,
}) => {
  const [motivoSelecionado, setMotivoSelecionado] = useState<string>(MOTIVOS_RAPIDOS[0]);
  const [detalhes, setDetalhes] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [concluido, setConcluido] = useState('');

  if (!alvo) return null;

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    const motivoFinal = detalhes.trim()
      ? `${motivoSelecionado}: ${detalhes.trim()}`
      : motivoSelecionado;
    if (!motivoFinal.trim()) {
      setErro('Escolha ou descreva o motivo da denúncia.');
      return;
    }

    setEnviando(true);
    setErro('');
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      };
      if (tokenUsuario) {
        headers.Authorization = `Bearer ${tokenUsuario}`;
      }
      const resp = await fetch('/api/denuncias', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          tipoAlvo: alvo.tipoAlvo,
          alvoId: alvo.alvoId,
          comentarioId: alvo.comentarioId,
          motivo: motivoFinal.slice(0, 300),
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        mensagem?: string;
      };
      if (!resp.ok) {
        throw new Error(data.erro || 'Não foi possível registrar a denúncia.');
      }
      setConcluido(
        data.mensagem || 'Denúncia enviada para o ADM. Obrigado por ajudar a manter o Portal seguro.'
      );
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao enviar denúncia.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Denunciar conteúdo"
    >
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="px-4 py-3.5 bg-red-700 text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Flag className="w-5 h-5 shrink-0" />
            <h3 className="text-base font-black truncate">Denunciar conteúdo</h3>
          </div>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar"
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
              Conteúdo denunciado
            </p>
            <p className="text-sm font-semibold text-slate-900 line-clamp-2 mt-0.5">
              {alvo.tituloPreview}
            </p>
          </div>

          {concluido ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2.5 text-emerald-950">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <p className="text-sm font-bold">{concluido}</p>
              </div>
              <button
                type="button"
                onClick={onFechar}
                className="w-full min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-sm cursor-pointer"
              >
                Fechar
              </button>
            </div>
          ) : (
            <form onSubmit={enviar} className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold uppercase tracking-wide text-slate-700 block">
                  Qual o problema?
                </label>
                <div className="space-y-1.5">
                  {MOTIVOS_RAPIDOS.map((motivo) => (
                    <label
                      key={motivo}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-sm font-bold cursor-pointer transition-colors ${
                        motivoSelecionado === motivo
                          ? 'bg-red-50 border-red-500 text-red-950'
                          : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="motivo-denuncia"
                        checked={motivoSelecionado === motivo}
                        onChange={() => setMotivoSelecionado(motivo)}
                        className="accent-red-700"
                      />
                      <span>{motivo}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-extrabold uppercase tracking-wide text-slate-700 block mb-1">
                  Observação opcional
                </label>
                <textarea
                  rows={2}
                  maxLength={180}
                  value={detalhes}
                  onChange={(e) => setDetalhes(e.target.value)}
                  placeholder="Explique rapidamente o que aconteceu..."
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-red-600"
                />
              </div>

              {erro && (
                <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{erro}</span>
                </p>
              )}

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={onFechar}
                  className="flex-1 min-h-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={enviando}
                  className="flex-1 min-h-[44px] rounded-xl bg-red-700 hover:bg-red-800 text-white text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {enviando ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Enviando...</span>
                    </>
                  ) : (
                    <span>Enviar denúncia</span>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
