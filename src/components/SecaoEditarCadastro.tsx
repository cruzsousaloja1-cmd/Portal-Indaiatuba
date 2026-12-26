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
  type Comercio,
  type ContaUsuarioSaldo,
} from '../types';
import { lerImagemComprimida } from '../utils/midiaHelper';
import { AvatarUsuario } from './AvatarUsuario';
import { BarraVoltar } from './SecoesInternas';

export interface DadosEditarPerfilForm {
  nome: string;
  whatsapp: string;
  email: string;
  foto?: string;
  novaSenha?: string;
  cidade?: string;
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

  // Campo de Monetizador
  const [cidade, setCidade] = useState(usuario.cidade || 'Indaiatuba');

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
      await onSalvar({
        nome: nomeLimpo,
        whatsapp: whatsappLimpo,
        email: emailLimpo,
        ...(fotoAlterada ? { foto } : {}),
        ...(novaSenha ? { novaSenha } : {}),
        ...(ehMonetizador
          ? { cidade: cidade.trim() || 'Indaiatuba' }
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
          {/* Foto ou logo */}
          <div className="flex flex-col sm:flex-row items-center gap-4 pb-4 border-b border-slate-200">
            <AvatarUsuario
              nome={nome || usuario.nome}
              foto={foto}
              tamanho="xl"
              className="w-24 h-24 text-3xl border-4"
            />

            <div className="space-y-2 text-center sm:text-left">
              <p className="text-base font-black text-slate-950">
                {ehComercio ? 'Foto ou logo da empresa' : 'Foto de perfil'}
              </p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <label className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-400 text-emerald-950 text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer">
                  <Camera className="w-4 h-4 text-emerald-700" />
                  <span>{foto ? 'Trocar foto' : 'Enviar foto'}</span>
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
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="Ex: 19991234567"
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
            /* Cidade do Monetizador */
            <div>
              <label
                htmlFor="editar-cidade"
                className="block text-sm font-extrabold text-slate-900 mb-1.5"
              >
                Cidade
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="editar-cidade"
                  type="text"
                  value={cidade}
                  onChange={(e) => setCidade(e.target.value)}
                  placeholder="Ex: Indaiatuba"
                  className="w-full min-h-[48px] pl-10 pr-3.5 rounded-xl border border-slate-300 text-base text-slate-950"
                />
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
