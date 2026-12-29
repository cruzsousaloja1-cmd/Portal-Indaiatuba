import React from 'react';
import { ArrowRight, Coins, Crown, Store, User, Wrench } from 'lucide-react';
import { BarraVoltar } from './SecoesInternas';
import { IndaNewsLogo, MARCA_SLOGAN } from './IndaNewsLogo';

interface SecaoCadastroEscolhaProps {
  onVoltar: () => void;
  onEscolherMonetizar: () => void;
  onEscolherComercio: () => void;
  onEscolherProfissional?: () => void;
}

export const SecaoCadastroEscolha: React.FC<SecaoCadastroEscolhaProps> = ({
  onVoltar,
  onEscolherMonetizar,
  onEscolherComercio,
  onEscolherProfissional,
}) => {
  return (
    <div className="space-y-6 pb-24">
      <BarraVoltar
        titulo="Conta · INDAIÁ VIEWS"
        subtitulo="Portal de Indaiatuba · Escolha a melhor opção para começar"
        onVoltar={onVoltar}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-5">
        <div className="rounded-2xl bg-[#0B3D24] border border-yellow-400/35 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-sm">
          <IndaNewsLogo tamanho="md" comFundo={false} mostrarSubtitulo />
          <p className="text-sm font-medium text-white/90 sm:text-right max-w-sm">
            {MARCA_SLOGAN}
          </p>
        </div>

        <div className="text-center space-y-1.5">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-950 leading-tight">
            Como você quer se cadastrar?
          </h2>
          <p className="text-base sm:text-lg text-slate-700 font-medium">
            Selecione uma das opções abaixo para continuar
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          <button
            type="button"
            onClick={onEscolherMonetizar}
            className="group text-left rounded-3xl p-6 sm:p-7 bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-700 hover:from-emerald-800 hover:to-teal-800 text-white border-2 border-emerald-500 shadow-lg hover:shadow-xl transition-all flex flex-col justify-between gap-6 min-h-[210px] cursor-pointer"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                  <Coins className="w-8 h-8 text-amber-300" />
                </div>
                <User className="w-6 h-6 text-emerald-100 shrink-0" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-2xl font-black tracking-tight leading-tight">
                  Quero Monetizar
                </h3>
                <p className="text-sm sm:text-base font-semibold text-emerald-50 leading-snug">
                  para quem quer ganhar com visualização, indicação, sorteios e cupons
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/20 text-sm sm:text-base font-black text-amber-200">
              <span>Cadastrar e Ganhar</span>
              <ArrowRight className="w-5 h-5 shrink-0 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          <button
            type="button"
            onClick={onEscolherComercio}
            className="group text-left rounded-3xl p-6 sm:p-7 bg-gradient-to-br from-amber-400 via-yellow-300 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 border-2 border-amber-600 shadow-lg hover:shadow-xl transition-all flex flex-col justify-between gap-6 min-h-[210px] cursor-pointer"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="w-14 h-14 rounded-2xl bg-slate-950/10 border border-slate-950/15 flex items-center justify-center shrink-0">
                  <Store className="w-8 h-8 text-slate-950" />
                </div>
                <Crown className="w-6 h-6 text-amber-900 shrink-0" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-2xl font-black tracking-tight leading-tight">
                  Sou Comércio
                </h3>
                <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                  para quem quer anunciar com Plano Ouro ou Plano Rubi
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-950/15 text-sm sm:text-base font-black text-slate-950">
              <span>Ver Plano Ouro e Plano Rubi</span>
              <ArrowRight className="w-5 h-5 shrink-0 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {onEscolherProfissional && (
            <button
              type="button"
              onClick={onEscolherProfissional}
              className="group text-left rounded-3xl p-6 sm:p-7 bg-gradient-to-br from-purple-700 via-indigo-700 to-[#123366] hover:from-purple-800 hover:to-[#0F2D5C] text-white border-2 border-purple-500 shadow-lg hover:shadow-xl transition-all flex flex-col justify-between gap-6 min-h-[210px] cursor-pointer"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                    <Wrench className="w-8 h-8 text-amber-300" />
                  </div>
                  <User className="w-6 h-6 text-purple-100 shrink-0" />
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-2xl font-black tracking-tight leading-tight">
                    Sou Profissional, Meu Serviço
                  </h3>
                  <p className="text-sm sm:text-base font-semibold text-purple-50 leading-snug">
                    entre com seu WhatsApp e senha para trocar fotos, vídeo e dados
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/20 text-sm sm:text-base font-black text-amber-200">
                <span>Entrar no Meu Serviço</span>
                <ArrowRight className="w-5 h-5 shrink-0 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
