import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { LINK_PUBLICO_PORTAL } from '../types';

export function BotaoInstalarApp() {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [modalAberto, setModalAberto] = useState(false);
  const [linkCopiado, setLinkCopiado] = useState(false);
  const [instalandoAgora, setInstalandoAgora] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleInstalarNativo = async () => {
    setInstalandoAgora(true);
    try {
      const resultado = await install();
      if (resultado === 'accepted') {
        setModalAberto(false);
      }
    } finally {
      setInstalandoAgora(false);
    }
  };

  const handleCopiarLink = async () => {
    try {
      await navigator.clipboard.writeText(LINK_PUBLICO_PORTAL);
      setLinkCopiado(true);
      window.setTimeout(() => setLinkCopiado(false), 3000);
    } catch {
      setLinkCopiado(false);
    }
  };

  return (
    <>
      <section aria-label="Instalar aplicativo no celular" className="w-full">
        <button
          type="button"
          onClick={() => setModalAberto(true)}
          className="w-full min-h-[56px] px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-800 via-emerald-600 to-emerald-700 hover:from-emerald-900 hover:to-emerald-800 border-2 border-emerald-400 text-white text-lg sm:text-xl font-black tracking-wide shadow-lg flex items-center justify-center gap-3 cursor-pointer transition-transform active:scale-[0.99]"
        >
          <Smartphone className="w-6 h-6 text-emerald-100 shrink-0" />
          <span>INSTALAR NO CELULAR</span>
          <Download className="w-5 h-5 text-emerald-100 shrink-0" />
        </button>
      </section>

      {modalAberto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-instalar-portal"
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl border border-slate-200 shadow-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Smartphone className="w-6 h-6" />
                </div>
                <div>
                  <h2
                    id="titulo-instalar-portal"
                    className="text-lg sm:text-xl font-black text-slate-950 leading-tight"
                  >
                    Instalar Portal no Celular
                  </h2>
                  <p className="text-xs sm:text-sm font-medium text-slate-600">
                    Adicione à tela inicial para abrir em tela cheia, sem barra de endereço.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalAberto(false)}
                aria-label="Fechar instruções de instalação"
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isInstallable && (
              <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-500 p-4 space-y-2.5">
                <p className="text-sm font-bold text-emerald-950">
                  Seu aparelho permite instalação direta com 1 toque:
                </p>
                <button
                  type="button"
                  onClick={handleInstalarNativo}
                  disabled={instalandoAgora}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-base flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-60"
                >
                  <Download className="w-5 h-5" />
                  <span>{instalandoAgora ? 'Abrindo instalador...' : 'INSTALAR AGORA (1 CLIQUE)'}</span>
                </button>
              </div>
            )}

            <div className="space-y-3">
              {/* Instruções Android */}
              <div
                className={`rounded-2xl border p-4 space-y-2.5 ${
                  isAndroid
                    ? 'bg-emerald-50/70 border-emerald-400'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-black text-emerald-900">
                    Android (Google Chrome)
                  </h3>
                  {isAndroid && (
                    <span className="text-xs font-extrabold text-emerald-800 bg-emerald-200 px-2.5 py-0.5 rounded-lg">
                      Seu celular
                    </span>
                  )}
                </div>
                <ol className="space-y-2 text-sm text-slate-800 font-medium list-decimal list-inside">
                  <li>
                    Abra o Portal no navegador <strong>Google Chrome</strong>.
                  </li>
                  <li className="leading-relaxed">
                    Toque nos{' '}
                    <span className="inline-flex items-center gap-0.5 font-extrabold text-slate-950">
                      3 pontinhos <MoreVertical className="w-4 h-4 inline text-emerald-700" />
                    </span>{' '}
                    no canto superior direito.
                  </li>
                  <li>
                    Toque em <strong>Adicionar à tela inicial</strong> ou{' '}
                    <strong>Instalar aplicativo</strong>.
                  </li>
                  <li>
                    Confirme tocando em <strong>Instalar</strong> ou <strong>Adicionar</strong>.
                  </li>
                </ol>
              </div>

              {/* Instruções iPhone */}
              <div
                className={`rounded-2xl border p-4 space-y-2.5 ${
                  isIOS
                    ? 'bg-emerald-50/70 border-emerald-400'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-black text-slate-900">
                    iPhone / iPad (Safari)
                  </h3>
                  {isIOS && (
                    <span className="text-xs font-extrabold text-emerald-800 bg-emerald-200 px-2.5 py-0.5 rounded-lg">
                      Seu iPhone
                    </span>
                  )}
                </div>
                <ol className="space-y-2 text-sm text-slate-800 font-medium list-decimal list-inside">
                  <li>
                    Abra o Portal no navegador <strong>Safari</strong> do iPhone.
                  </li>
                  <li className="leading-relaxed">
                    Toque no botão{' '}
                    <span className="inline-flex items-center gap-1 font-extrabold text-slate-950">
                      Compartilhar <Share className="w-4 h-4 inline text-emerald-700" />
                    </span>{' '}
                    na barra inferior da tela.
                  </li>
                  <li className="leading-relaxed">
                    Role para baixo e toque em{' '}
                    <span className="inline-flex items-center gap-1 font-extrabold text-slate-950">
                      Adicionar à Tela de Início{' '}
                      <PlusSquare className="w-4 h-4 inline text-emerald-700" />
                    </span>
                    .
                  </li>
                  <li>
                    Toque em <strong>Adicionar</strong> no canto superior direito. Depois, abra
                    pelo ícone criado na tela inicial em tela cheia!
                  </li>
                </ol>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-100 border border-slate-200 p-3.5 space-y-2">
              <p className="text-xs sm:text-sm font-semibold text-slate-700">
                Dica: se estiver dentro do WhatsApp ou outro aplicativo, copie o link abaixo e abra
                direto no Chrome (Android) ou Safari (iPhone):
              </p>
              <button
                type="button"
                onClick={handleCopiarLink}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-emerald-50 border border-slate-300 text-slate-900 font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                {linkCopiado ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-700" />
                    <span className="text-emerald-800">Link copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-emerald-700" />
                    <span>Copiar link do Portal</span>
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setModalAberto(false)}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm sm:text-base cursor-pointer"
            >
              Entendi, fechar
            </button>
          </div>
        </div>
      )}
    </>
  );
}
