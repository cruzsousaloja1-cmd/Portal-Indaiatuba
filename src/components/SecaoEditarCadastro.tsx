import React, { useState } from 'react';
import { Camera, Lock, Mail, Phone, Save, Trash2, User } from 'lucide-react';
import type { ContaUsuarioSaldo } from '../types';
import { lerImagemComprimida } from '../utils/midiaHelper';
import { AvatarUsuario } from './AvatarUsuario';
import { BarraVoltar } from './SecoesInternas';

interface SecaoEditarCadastroProps {
  usuario: ContaUsuarioSaldo;
  onVoltar: () => void;
  onSalvar: (dados: {
    nome: string;
    whatsapp: string;
    foto?: string;
    novaSenha?: string;
  }) => Promise<void>;
}

export const SecaoEditarCadastro: React.FC<SecaoEditarCadastroProps> = ({
  usuario,
  onVoltar,
  onSalvar,
}) => {
  const [nome, setNome] = useState(usuario.nome || '');
  const [whatsapp, setWhatsapp] = useState(usuario.whatsapp || '');
  const [foto, setFoto] = useState(usuario.foto || '');
  const [fotoAlterada, setFotoAlterada] = useState(false);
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

    if (!nomeLimpo) {
      setErro('Informe seu nome.');
      return;
    }
    if (whatsappLimpo.replace(/\D/g, '').length < 8) {
      setErro('Informe um WhatsApp válido com DDD.');
      return;
    }
    if (novaSenha && novaSenha.length < 4) {
      setErro('A nova senha deve ter pelo menos 4 caracteres.');
      return;
    }

    setSalvando(true);
    setErro('');
    try {
      await onSalvar({
        nome: nomeLimpo,
        whatsapp: whatsappLimpo,
        ...(fotoAlterada ? { foto } : {}),
        ...(novaSenha ? { novaSenha } : {}),
      });
    } catch (err) {
      setErro(
        err instanceof Error ? err.message : 'Não foi possível atualizar seu cadastro.'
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
        titulo="Editar Cadastro"
        subtitulo={`Atualize seus dados da conta ${rotuloTipo}`}
        onVoltar={onVoltar}
      />

      <div className="max-w-2xl mx-auto px-4">
        <form
          onSubmit={handleSubmit}
          className="bg-white border-2 border-emerald-600 rounded-3xl p-5 sm:p-6 shadow-md space-y-5"
        >
          {/* Foto de perfil */}
          <div className="flex flex-col sm:flex-row items-center gap-4 pb-4 border-b border-slate-200">
            <AvatarUsuario
              nome={nome || usuario.nome}
              foto={foto}
              tamanho="xl"
              className="w-24 h-24 text-3xl border-4"
            />

            <div className="space-y-2 text-center sm:text-left">
              <p className="text-base font-black text-slate-950">Foto de perfil</p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <label className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-400 text-emerald-950 text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer">
                  <Camera className="w-4 h-4 text-emerald-700" />
                  <span>{foto ? 'Trocar Foto' : 'Enviar Foto'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={selecionarFoto}
                    className="hidden"
                  />
                </label>

                {foto && (
                  <button
                    type="button"
                    onClick={removerFoto}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Remover</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Nome */}
          <div>
            <label
              htmlFor="editar-nome"
              className="block text-sm font-extrabold text-slate-900 mb-1.5"
            >
              Nome *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="editar-nome"
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Seu nome completo"
                className="w-full min-h-[48px] pl-10 pr-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
              />
            </div>
          </div>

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
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="Ex: 19991234567"
                className="w-full min-h-[48px] pl-10 pr-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
              />
            </div>
          </div>

          {/* E-mail bloqueado (cinza) */}
          <div>
            <label
              htmlFor="editar-email"
              className="block text-sm font-extrabold text-slate-700 mb-1.5"
            >
              E-mail (não pode ser alterado)
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="editar-email"
                type="email"
                value={usuario.email || ''}
                readOnly
                disabled
                className="w-full min-h-[48px] pl-10 pr-3.5 rounded-xl border border-slate-300 bg-slate-200 text-slate-500 text-base font-semibold cursor-not-allowed"
              />
            </div>
          </div>

          {/* Nova Senha (opcional) */}
          <div>
            <label
              htmlFor="editar-nova-senha"
              className="block text-sm font-extrabold text-slate-900 mb-1.5"
            >
              Nova Senha (opcional)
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
                <span>Salvando Alterações...</span>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>Salvar Alterações</span>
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
