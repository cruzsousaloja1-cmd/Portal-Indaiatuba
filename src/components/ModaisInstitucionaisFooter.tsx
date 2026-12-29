import React, { useState } from 'react';
import { Cookie, FileCheck2, MessageCircle, ShieldCheck, X } from 'lucide-react';

export type TipoModalFooter = 'fale_conosco' | 'termos' | 'privacidade' | 'cookies';

interface ModaisInstitucionaisFooterProps {
  tipo: TipoModalFooter | null;
  onFechar: () => void;
}

export const ModaisInstitucionaisFooter: React.FC<ModaisInstitucionaisFooterProps> = ({
  tipo,
  onFechar,
}) => {
  const [nome, setNome] = useState('');
  const [assunto, setAssunto] = useState('Anunciar empresa');
  const [mensagem, setMensagem] = useState('');

  if (!tipo) return null;

  const titulo =
    tipo === 'fale_conosco'
      ? 'Fale conosco'
      : tipo === 'termos'
        ? 'Termos de Uso'
        : tipo === 'privacidade'
          ? 'Política de Privacidade'
          : 'Política de Cookies';

  const enviarWhats = (e: React.FormEvent) => {
    e.preventDefault();
    const texto = [
      'Olá, equipe INDAIÁ VIEWS — Indaiatuba!',
      nome.trim() ? `Nome: ${nome.trim()}` : '',
      `Assunto: ${assunto}`,
      mensagem.trim() ? `Mensagem: ${mensagem.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    const url = `https://wa.me/?text=${encodeURIComponent(texto)}`;
    window.location.assign(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-footer"
      onClick={onFechar}
      className="fixed inset-0 z-[95] bg-slate-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[88vh] overflow-y-auto bg-white text-slate-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 shadow-2xl"
      >
        <div className="bg-[#0B3D24] px-5 py-4 text-white flex items-center justify-between gap-3 sticky top-0 z-10">
          <div className="flex items-center gap-2.5 min-w-0">
            {tipo === 'fale_conosco' && (
              <MessageCircle className="w-5 h-5 text-[#FACC15] shrink-0" />
            )}
            {tipo === 'termos' && (
              <FileCheck2 className="w-5 h-5 text-[#FACC15] shrink-0" />
            )}
            {tipo === 'privacidade' && (
              <ShieldCheck className="w-5 h-5 text-[#FACC15] shrink-0" />
            )}
            {tipo === 'cookies' && (
              <Cookie className="w-5 h-5 text-[#FACC15] shrink-0" />
            )}
            <h2 id="titulo-modal-footer" className="text-lg font-black truncate">
              {titulo}
            </h2>
          </div>

          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar janela"
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-sm text-slate-700 leading-relaxed">
          {tipo === 'fale_conosco' && (
            <form onSubmit={enviarWhats} className="space-y-3">
              <p className="font-medium text-slate-700">
                Precisa de ajuda para cadastrar sua empresa, divulgar uma vaga ou falar com o
                INDAIÁ VIEWS? Preencha abaixo e envie direto no WhatsApp.
              </p>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">Seu nome</label>
                <input
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex: João Silva"
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B3D24]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">Assunto</label>
                <select
                  value={assunto}
                  onChange={(e) => setAssunto(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#0B3D24]"
                >
                  <option value="Anunciar empresa">Anunciar empresa</option>
                  <option value="Suporte com minha conta">Suporte com minha conta</option>
                  <option value="Vagas e currículos">Vagas e currículos</option>
                  <option value="Sugestão de notícia">Sugestão de notícia</option>
                  <option value="Outro assunto">Outro assunto</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">Mensagem</label>
                <textarea
                  rows={3}
                  value={mensagem}
                  onChange={(e) => setMensagem(e.target.value)}
                  placeholder="Como podemos ajudar você hoje?"
                  className="w-full p-3 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B3D24]"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[46px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Enviar no WhatsApp</span>
              </button>
            </form>
          )}

          {tipo === 'termos' && (
            <div className="space-y-3">
              <p>
                O <strong>INDAIÁ VIEWS — Portal de Indaiatuba</strong> reúne notícias locais,
                guia comercial de empresas, serviços autônomos, vagas de emprego, eventos e
                espaço comunitário.
              </p>
              <p>
                Os anúncios, promoções, vagas e relatos publicados pelos usuários e anunciantes são
                de responsabilidade de seus respectivos autores. O Portal se reserva o direito de
                moderar, pausar ou remover conteúdos que violem a lei, direitos de terceiros ou as
                regras de boa convivência da cidade.
              </p>
              <p>
                As negociações feitas por WhatsApp ocorrem diretamente entre clientes e empresas ou
                prestadores de serviço, sem intermediação de pagamento pelo Portal.
              </p>
            </div>
          )}

          {tipo === 'privacidade' && (
            <div className="space-y-3">
              <p>
                O <strong>INDAIÁ VIEWS</strong> respeita a privacidade de moradores, candidatos e
                anunciantes de Indaiatuba conforme a Lei Geral de Proteção de Dados (LGPD).
              </p>
              <p>
                Os dados cadastrados (nome, telefone WhatsApp, endereço comercial ou currículo) são
                utilizados exclusivamente para exibição autorizada no Guia Comercial, atendimento via
                WhatsApp, candidaturas a vagas e funcionamento da conta do usuário.
              </p>
              <p>
                Você pode atualizar ou solicitar a remoção dos seus dados a qualquer momento pela
                área <strong>Minha Conta</strong> ou pelo canal <strong>Fale conosco</strong>.
              </p>
            </div>
          )}

          {tipo === 'cookies' && (
            <div className="space-y-3">
              <p>
                Utilizamos armazenamento local e cookies essenciais no navegador para manter sua
                sessão conectada com segurança, lembrar a última previsão do tempo carregada para
                Indaiatuba e preservar rascunhos e preferências de navegação.
              </p>
              <p>
                Não vendemos dados de navegação para terceiros. Você pode limpar cookies e dados
                locais a qualquer momento nas configurações do seu navegador.
              </p>
            </div>
          )}

          <div className="pt-2 border-t border-slate-100 flex justify-end">
            <button
              type="button"
              onClick={onFechar}
              className="min-h-[42px] px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold cursor-pointer"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
