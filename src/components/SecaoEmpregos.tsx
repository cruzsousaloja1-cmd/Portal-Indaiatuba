import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import {
  AREAS_VAGA_EMPREGO,
  formatarWhatsappLink,
  type CandidaturaVagaItem,
  type CurriculoDadosForm,
  type CurriculoEmpregoAnterior,
  type CurriculoSalvo,
  type VagaEmpregoItem,
  type VagasEstadoPublico,
} from '../types';
import { baixarCurriculoPDF, montarTextoCurriculoWhatsApp } from '../utils/pdfCurriculo';

export type AbaEmpregos = 'vagas' | 'curriculo' | 'candidaturas';

interface SecaoEmpregosProps {
  abaInicial?: AbaEmpregos;
  vagasEstado: VagasEstadoPublico | null;
  carregandoVagas: boolean;
  onRecarregarVagas: (forcar?: boolean) => Promise<void> | void;
  tokenCandidato: string;
  onTokenCandidatoChange: (token: string) => void;
  curriculoSalvo: CurriculoSalvo | null;
  onCurriculoSalvoChange: (cur: CurriculoSalvo | null) => void;
  onVoltar: () => void;
  onIrCadastroEmpresa?: () => void;
}

const EMPREGO_VAZIO: CurriculoEmpregoAnterior = {
  empresa: '',
  cargo: '',
  periodo: '',
  atividades: '',
};

const FORM_VAZIO: CurriculoDadosForm = {
  nome: '',
  whatsapp: '',
  email: '',
  bairro: '',
  cargoDesejado: '',
  experiencia: '',
  empregosAnteriores: [],
  cursos: '',
  escolaridade: '',
  habilidades: '',
  fotoUrl: '',
};

function normalizarBusca(texto: string): string {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

const CIDADES_REGIAO_VAGAS = [
  'Todas',
  'Indaiatuba',
  'Salto',
  'Itu',
  'Elias Fausto',
  'Monte Mor',
  'Campinas',
] as const;

type CidadeFiltroVaga = (typeof CIDADES_REGIAO_VAGAS)[number];

export function identificarCidadeVaga(vaga: VagaEmpregoItem): string {
  if (vaga.origem === 'pat_salto' || vaga.origem === 'prefeitura_salto') return 'Salto';
  if (vaga.origem === 'pat_itu' || vaga.origem === 'prefeitura_itu') return 'Itu';
  if (vaga.origem === 'pat_elias_fausto' || vaga.origem === 'prefeitura_elias_fausto') {
    return 'Elias Fausto';
  }
  if (vaga.origem === 'pat_monte_mor' || vaga.origem === 'prefeitura_monte_mor') {
    return 'Monte Mor';
  }
  if (vaga.origem === 'pat_campinas' || vaga.origem === 'prefeitura_campinas') return 'Campinas';
  if (vaga.origem === 'pat_indaiatuba' || vaga.origem === 'prefeitura_indaiatuba') {
    return 'Indaiatuba';
  }

  const texto = normalizarBusca(
    `${vaga.bairroOuCidade || ''} ${vaga.fonteNome || ''}`
  );
  if (/\bsalto\b/.test(texto)) return 'Salto';
  if (/\bitu\b/.test(texto)) return 'Itu';
  if (/\belias fausto\b/.test(texto)) return 'Elias Fausto';
  if (/\bmonte mor\b/.test(texto)) return 'Monte Mor';
  if (/\bcampinas\b/.test(texto)) return 'Campinas';
  if (/\bindaiatuba\b/.test(texto)) return 'Indaiatuba';
  if (vaga.origem === 'empresa_portal') return 'Indaiatuba';
  return '';
}

function ehVagaRealPrefeitura(vaga: VagaEmpregoItem): boolean {
  if (String(vaga.origem) === 'sine_emprega_brasil') return false;
  if (vaga.origem !== 'prefeitura_indaiatuba') return true;
  const tituloNorm = normalizarBusca(vaga.titulo || '');
  return /\b(vaga|vagas|emprego|empregos|pat\b|processo seletivo|concurso publico|contratacao|estagio|jovem aprendiz|indaiatuba emprega|oportunidade de trabalho|mutirao de emprego)\b/.test(
    tituloNorm
  );
}

export function identificarTipoContrato(vaga: VagaEmpregoItem): 'CLT' | 'Temporário' | 'Estágio' | 'Autônomo' {
  if (vaga.tipoContrato) return vaga.tipoContrato;
  const texto = `${vaga.titulo} ${vaga.requisitos || ''}`.toLowerCase();
  if (texto.includes('estagio') || texto.includes('estágio')) return 'Estágio';
  if (texto.includes('temporario') || texto.includes('temporário')) return 'Temporário';
  if (texto.includes('autonomo') || texto.includes('autônomo') || texto.includes('pj') || texto.includes('prestador')) return 'Autônomo';
  return 'CLT';
}

function linkExternoSeguro(url?: string): string {
  if (!url) return '';
  try {
    const u = new URL(url);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : '';
  } catch {
    return '';
  }
}

async function comprimirFotoCandidato(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Arquivo de imagem inválido.'));
      img.onload = () => {
        const maxDim = 420;
        const escala = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * escala));
        const h = Math.max(1, Math.round(img.height * escala));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Erro ao preparar foto.'));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

function rotuloStatusCandidatura(status: CandidaturaVagaItem['status']): {
  texto: string;
  classe: string;
} {
  if (status === 'em_contato') {
    return {
      texto: 'Empresa entrou em contato',
      classe: 'bg-emerald-100 text-emerald-950 border-emerald-400',
    };
  }
  if (status === 'visualizada') {
    return {
      texto: 'Visualizada pela empresa',
      classe: 'bg-blue-100 text-blue-950 border-blue-400',
    };
  }
  return {
    texto: 'Enviada',
    classe: 'bg-amber-100 text-amber-950 border-amber-400',
  };
}

export const SecaoEmpregos: React.FC<SecaoEmpregosProps> = ({
  abaInicial = 'vagas',
  vagasEstado,
  carregandoVagas,
  onRecarregarVagas,
  tokenCandidato,
  onTokenCandidatoChange,
  curriculoSalvo,
  onCurriculoSalvoChange,
  onVoltar,
  onIrCadastroEmpresa,
}) => {
  const [aba, setAba] = useState<AbaEmpregos>(abaInicial);

  useEffect(() => {
    setAba(abaInicial);
  }, [abaInicial]);

  // Filtros de vagas
  const [busca, setBusca] = useState('');
  const [filtroCidade, setFiltroCidade] = useState<CidadeFiltroVaga>('Todas');
  const [filtroArea, setFiltroArea] = useState<string>('todas');
  const [filtroSemExp, setFiltroSemExp] = useState(false);
  const [filtroPcd, setFiltroPcd] = useState(false);
  const [filtroAprendiz, setFiltroAprendiz] = useState(false);
  const [filtroPortal, setFiltroPortal] = useState(false);
  const [limiteVagas, setLimiteVagas] = useState(30);
  const [vagaModal, setVagaModal] = useState<VagaEmpregoItem | null>(null);
  const [avisoSemCurriculo, setAvisoSemCurriculo] = useState(false);
  const [candidatandoId, setCandidatandoId] = useState('');
  const [feedbackCandidatura, setFeedbackCandidatura] = useState('');
  const [erroCandidatura, setErroCandidatura] = useState('');

  // Currículo com IA
  const [form, setForm] = useState<CurriculoDadosForm>(() =>
    curriculoSalvo
      ? {
          nome: curriculoSalvo.nome,
          whatsapp: curriculoSalvo.whatsapp,
          email: curriculoSalvo.email,
          bairro: curriculoSalvo.bairro,
          cargoDesejado: curriculoSalvo.cargoDesejado,
          experiencia: curriculoSalvo.experiencia,
          empregosAnteriores: curriculoSalvo.empregosAnteriores || [],
          cursos: curriculoSalvo.cursos,
          escolaridade: curriculoSalvo.escolaridade,
          habilidades: curriculoSalvo.habilidades,
          fotoUrl: curriculoSalvo.fotoUrl || '',
        }
      : FORM_VAZIO
  );
  const [resumoIA, setResumoIA] = useState(curriculoSalvo?.resumoProfissional || '');
  const [textoIA, setTextoIA] = useState(curriculoSalvo?.textoFormatado || '');
  const [modoPrevia, setModoPrevia] = useState(Boolean(curriculoSalvo?.resumoProfissional));
  const [gerandoIA, setGerandoIA] = useState(false);
  const [erroIA, setErroIA] = useState('');
  const [msgCurriculo, setMsgCurriculo] = useState('');
  const [salvandoCurriculo, setSalvandoCurriculo] = useState(false);

  // Login / senha candidato
  const [modoContaCand, setModoContaCand] = useState<'criar' | 'entrar'>('criar');
  const [senhaCand, setSenhaCand] = useState('');
  const [confirmarSenhaCand, setConfirmarSenhaCand] = useState('');
  const [loginWhats, setLoginWhats] = useState('');
  const [loginSenha, setLoginSenha] = useState('');
  const [autenticando, setAutenticando] = useState(false);
  const [erroAuth, setErroAuth] = useState('');
  const [confirmarExclusao, setConfirmarExclusao] = useState(false);
  const [excluindo, setExcluindo] = useState(false);

  // Minhas candidaturas
  const [candidaturas, setCandidaturas] = useState<CandidaturaVagaItem[]>([]);
  const [carregandoCands, setCarregandoCands] = useState(false);

  useEffect(() => {
    if (curriculoSalvo) {
      setForm({
        nome: curriculoSalvo.nome,
        whatsapp: curriculoSalvo.whatsapp,
        email: curriculoSalvo.email,
        bairro: curriculoSalvo.bairro,
        cargoDesejado: curriculoSalvo.cargoDesejado,
        experiencia: curriculoSalvo.experiencia,
        empregosAnteriores: curriculoSalvo.empregosAnteriores || [],
        cursos: curriculoSalvo.cursos,
        escolaridade: curriculoSalvo.escolaridade,
        habilidades: curriculoSalvo.habilidades,
        fotoUrl: curriculoSalvo.fotoUrl || '',
      });
      if (curriculoSalvo.resumoProfissional) setResumoIA(curriculoSalvo.resumoProfissional);
      if (curriculoSalvo.textoFormatado) setTextoIA(curriculoSalvo.textoFormatado);
    }
  }, [curriculoSalvo]);

  const carregarCandidaturas = useCallback(async () => {
    if (!tokenCandidato) {
      setCandidaturas([]);
      return;
    }
    setCarregandoCands(true);
    try {
      const resp = await fetch('/api/empregos/candidato/candidaturas', {
        headers: { Authorization: `Bearer ${tokenCandidato}` },
      });
      if (!resp.ok) {
        if (resp.status === 401) {
          onTokenCandidatoChange('');
          onCurriculoSalvoChange(null);
        }
        return;
      }
      const data = (await resp.json()) as { candidaturas?: CandidaturaVagaItem[] };
      setCandidaturas(Array.isArray(data.candidaturas) ? data.candidaturas : []);
    } finally {
      setCarregandoCands(false);
    }
  }, [tokenCandidato, onTokenCandidatoChange, onCurriculoSalvoChange]);

  useEffect(() => {
    if (aba === 'candidaturas' && tokenCandidato) {
      void carregarCandidaturas();
    }
  }, [aba, tokenCandidato, carregarCandidaturas]);

  const todasVagas = useMemo(
    () =>
      (vagasEstado?.vagas || []).filter(
        (v) => ehVagaRealPrefeitura(v) && Boolean(identificarCidadeVaga(v))
      ),
    [vagasEstado?.vagas]
  );

  const contagemPorCidade = useMemo(() => {
    const counts: Record<string, number> = {
      Todas: todasVagas.length,
      Indaiatuba: 0,
      Salto: 0,
      Itu: 0,
      'Elias Fausto': 0,
      'Monte Mor': 0,
      Campinas: 0,
    };
    for (const v of todasVagas) {
      const cidade = identificarCidadeVaga(v);
      if (cidade && cidade in counts) counts[cidade] += 1;
    }
    return counts;
  }, [todasVagas]);

  const cidadesVisiveis = useMemo(
    () => CIDADES_REGIAO_VAGAS.filter((cid) => (contagemPorCidade[cid] ?? 0) > 0),
    [contagemPorCidade]
  );

  useEffect(() => {
    if (filtroCidade !== 'Todas' && (contagemPorCidade[filtroCidade] ?? 0) === 0) {
      setFiltroCidade('Todas');
    }
  }, [filtroCidade, contagemPorCidade]);

  const vagasFiltradas = useMemo(() => {
    const termo = normalizarBusca(busca);
    return todasVagas.filter((v) => {
      const cidade = identificarCidadeVaga(v);
      if (!cidade) return false;
      if (filtroCidade !== 'Todas' && cidade !== filtroCidade) return false;

      if (filtroArea !== 'todas' && v.area !== filtroArea) return false;
      if (filtroSemExp && !v.semExperiencia) return false;
      if (filtroPcd && !v.pcd) return false;
      if (filtroAprendiz && !v.jovemAprendiz) return false;
      if (filtroPortal && v.origem !== 'empresa_portal') return false;
      if (termo) {
        const alvo = normalizarBusca(
          `${v.titulo} ${v.empresa} ${cidade} ${v.bairroOuCidade} ${v.area} ${v.requisitos} ${v.escolaridade || ''}`
        );
        if (!alvo.includes(termo)) return false;
      }
      return true;
    });
  }, [todasVagas, busca, filtroCidade, filtroArea, filtroSemExp, filtroPcd, filtroAprendiz, filtroPortal]);

  const limparFiltros = () => {
    setBusca('');
    setFiltroCidade('Todas');
    setFiltroArea('todas');
    setFiltroSemExp(false);
    setFiltroPcd(false);
    setFiltroAprendiz(false);
    setFiltroPortal(false);
    setLimiteVagas(30);
  };

  const gerarComIA = async () => {
    setErroIA('');
    setMsgCurriculo('');
    if (!form.nome.trim() || !form.cargoDesejado.trim()) {
      setErroIA('Preencha pelo menos seu nome e o cargo desejado antes de gerar com IA.');
      return;
    }
    setGerandoIA(true);
    try {
      const resp = await fetch('/api/empregos/curriculo/gerar-ia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        resumoProfissional?: string;
        textoFormatado?: string;
      };
      if (!resp.ok) {
        setErroIA(data.erro || 'Não foi possível gerar o currículo com IA agora.');
        return;
      }
      setResumoIA(data.resumoProfissional || '');
      setTextoIA(data.textoFormatado || '');
      setModoPrevia(true);
      setMsgCurriculo('Currículo montado com IA usando somente os dados que você escreveu!');
    } catch {
      setErroIA('Erro de conexão ao chamar a IA. Tente novamente.');
    } finally {
      setGerandoIA(false);
    }
  };

  const salvarNovoOuAtualizarCurriculo = async (e: React.FormEvent) => {
    e.preventDefault();
    setErroAuth('');
    setMsgCurriculo('');

    if (tokenCandidato && curriculoSalvo) {
      setSalvandoCurriculo(true);
      try {
        const resp = await fetch('/api/empregos/candidato/curriculo', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tokenCandidato}`,
          },
          body: JSON.stringify({
            ...form,
            resumoProfissional: resumoIA,
            textoFormatado: textoIA,
          }),
        });
        const data = (await resp.json().catch(() => ({}))) as {
          erro?: string;
          curriculo?: CurriculoSalvo;
        };
        if (!resp.ok || !data.curriculo) {
          setErroAuth(data.erro || 'Erro ao salvar alterações.');
          return;
        }
        onCurriculoSalvoChange(data.curriculo);
        setMsgCurriculo('Currículo atualizado com sucesso! Ele continua privado.');
      } finally {
        setSalvandoCurriculo(false);
      }
      return;
    }

    if (!form.nome.trim() || !form.whatsapp.trim() || !form.cargoDesejado.trim()) {
      setErroAuth('Preencha nome, WhatsApp e cargo desejado.');
      return;
    }
    if (senhaCand.length < 6) {
      setErroAuth('Crie uma senha com pelo menos 6 caracteres.');
      return;
    }
    if (senhaCand !== confirmarSenhaCand) {
      setErroAuth('As senhas não conferem.');
      return;
    }

    setAutenticando(true);
    try {
      const resp = await fetch('/api/empregos/candidato/cadastrar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          resumoProfissional: resumoIA,
          textoFormatado: textoIA,
          senha: senhaCand,
          confirmarSenha: confirmarSenhaCand,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        token?: string;
        curriculo?: CurriculoSalvo;
      };
      if (!resp.ok || !data.token || !data.curriculo) {
        setErroAuth(data.erro || 'Não foi possível salvar seu currículo agora.');
        return;
      }
      onTokenCandidatoChange(data.token);
      onCurriculoSalvoChange(data.curriculo);
      setSenhaCand('');
      setConfirmarSenhaCand('');
      setMsgCurriculo('Currículo salvo! Agora você já pode se candidatar às vagas.');
    } finally {
      setAutenticando(false);
    }
  };

  const entrarCandidato = async (e: React.FormEvent) => {
    e.preventDefault();
    setErroAuth('');
    setAutenticando(true);
    try {
      const resp = await fetch('/api/empregos/candidato/entrar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ whatsapp: loginWhats, senha: loginSenha }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        token?: string;
        curriculo?: CurriculoSalvo;
      };
      if (!resp.ok || !data.token || !data.curriculo) {
        setErroAuth(data.erro || 'WhatsApp ou senha incorretos.');
        return;
      }
      onTokenCandidatoChange(data.token);
      onCurriculoSalvoChange(data.curriculo);
      setLoginSenha('');
      setModoPrevia(Boolean(data.curriculo.resumoProfissional));
      setMsgCurriculo('Bem-vindo de volta! Seu currículo foi carregado.');
    } finally {
      setAutenticando(false);
    }
  };

  const sairCandidato = async () => {
    if (tokenCandidato) {
      await fetch('/api/empregos/candidato/sair', {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenCandidato}` },
      }).catch(() => undefined);
    }
    onTokenCandidatoChange('');
    onCurriculoSalvoChange(null);
    setCandidaturas([]);
  };

  const excluirCurriculo = async () => {
    if (!tokenCandidato) return;
    setExcluindo(true);
    try {
      const resp = await fetch('/api/empregos/candidato/curriculo', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${tokenCandidato}` },
      });
      if (resp.ok) {
        onTokenCandidatoChange('');
        onCurriculoSalvoChange(null);
        setForm(FORM_VAZIO);
        setResumoIA('');
        setTextoIA('');
        setCandidaturas([]);
        setModoPrevia(false);
        setConfirmarExclusao(false);
        setMsgCurriculo('Seu currículo e todos os seus dados foram excluídos.');
      }
    } finally {
      setExcluindo(false);
    }
  };

  const executarCandidatura = async (
    vaga: VagaEmpregoItem,
    via: CandidaturaVagaItem['via']
  ) => {
    setErroCandidatura('');
    setFeedbackCandidatura('');
    if (!tokenCandidato || !curriculoSalvo) {
      setAvisoSemCurriculo(true);
      return;
    }
    setCandidatandoId(vaga.id);
    try {
      const resp = await fetch('/api/empregos/candidatar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenCandidato}`,
        },
        body: JSON.stringify({ vagaId: vaga.id, via }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        erro?: string;
        jaCandidatado?: boolean;
      };
      if (!resp.ok) {
        setErroCandidatura(data.erro || 'Não foi possível registrar a candidatura.');
        return;
      }

      if (via === 'whatsapp' && vaga.whatsappEmpresa) {
        const msg = montarTextoCurriculoWhatsApp(
          curriculoSalvo,
          curriculoSalvo.resumoProfissional || resumoIA,
          vaga.titulo
        );
        const link = formatarWhatsappLink(vaga.whatsappEmpresa, msg);
        window.location.assign(link);
      } else if (via === 'email' && vaga.emailEmpresa) {
        const assunto = encodeURIComponent(`Candidatura: ${vaga.titulo} – ${curriculoSalvo.nome}`);
        const corpo = encodeURIComponent(
          montarTextoCurriculoWhatsApp(
            curriculoSalvo,
            curriculoSalvo.resumoProfissional || resumoIA,
            vaga.titulo
          )
        );
        window.location.assign(`mailto:${vaga.emailEmpresa}?subject=${assunto}&body=${corpo}`);
      } else if (via === 'link_externo' && vaga.fonteLink) {
        const seguro = linkExternoSeguro(vaga.fonteLink);
        if (seguro) window.location.assign(seguro);
      }

      setFeedbackCandidatura(
        data.jaCandidatado
          ? 'Você já se candidatou a esta vaga. Veja o histórico em Minhas candidaturas.'
          : 'Candidatura registrada em Minhas candidaturas!'
      );
      void carregarCandidaturas();
    } finally {
      setCandidatandoId('');
    }
  };

  const compartilharCurriculoWhatsApp = () => {
    const texto = montarTextoCurriculoWhatsApp(form, resumoIA);
    window.location.assign(`https://wa.me/?text=${encodeURIComponent(texto)}`);
  };

  const adicionarEmprego = () => {
    if (form.empregosAnteriores.length >= 6) return;
    setForm((prev) => ({
      ...prev,
      empregosAnteriores: [...prev.empregosAnteriores, { ...EMPREGO_VAZIO }],
    }));
  };

  const atualizarEmprego = (
    idx: number,
    campo: keyof CurriculoEmpregoAnterior,
    valor: string
  ) => {
    setForm((prev) => ({
      ...prev,
      empregosAnteriores: prev.empregosAnteriores.map((e, i) =>
        i === idx ? { ...e, [campo]: valor } : e
      ),
    }));
  };

  const removerEmprego = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      empregosAnteriores: prev.empregosAnteriores.filter((_, i) => i !== idx),
    }));
  };

  const aoSelecionarFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await comprimirFotoCandidato(file);
      setForm((prev) => ({ ...prev, fotoUrl: dataUrl }));
    } catch {
      setErroIA('Não foi possível carregar essa foto. Tente outra imagem JPG ou PNG.');
    }
  };

  const totalPorOrigem = {
    empresaPortal: todasVagas.filter((v) => v.origem === 'empresa_portal').length,
    pat: todasVagas.filter((v) => String(v.origem).startsWith('pat_')).length,
    prefeitura: todasVagas.filter((v) => String(v.origem).startsWith('prefeitura_')).length,
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 pt-3 pb-28 space-y-4">
      {/* Cabeçalho com Voltar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onVoltar}
          className="min-h-[42px] px-3.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-900 text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar</span>
        </button>
        <div className="text-right min-w-0">
          <h1 className="text-xl sm:text-2xl font-black text-slate-950 leading-tight">
            Empregos e Currículo com IA
          </h1>
          <p className="text-xs text-slate-600 font-semibold flex items-center justify-end gap-1">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>
              {carregandoVagas
                ? 'Atualizando vagas oficiais...'
                : vagasEstado?.atualizadoHora
                  ? `Atualizado às ${vagasEstado.atualizadoHora}`
                  : 'Fontes oficiais da região'}
            </span>
          </p>
        </div>
      </div>

      {/* 3 Abas Principais */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => setAba('vagas')}
          className={`min-h-[50px] px-2 sm:px-4 rounded-xl border-2 text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            aba === 'vagas'
              ? 'bg-[#123366] border-[#123366] text-white shadow-sm'
              : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
          }`}
        >
          <Briefcase className="w-4 h-4 shrink-0" />
          <span>Vagas ({todasVagas.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setAba('curriculo')}
          className={`min-h-[50px] px-2 sm:px-4 rounded-xl border-2 text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            aba === 'curriculo'
              ? 'bg-emerald-600 border-emerald-700 text-white shadow-sm'
              : 'bg-emerald-50 border-emerald-500 text-emerald-950 hover:bg-emerald-100'
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>Criar meu currículo</span>
        </button>
        <button
          type="button"
          onClick={() => setAba('candidaturas')}
          className={`min-h-[50px] px-2 sm:px-4 rounded-xl border-2 text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            aba === 'candidaturas'
              ? 'bg-[#123366] border-[#123366] text-white shadow-sm'
              : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
          }`}
        >
          <Send className="w-4 h-4 shrink-0" />
          <span>Minhas candidaturas</span>
        </button>
      </div>

      {/* ========================= ABA: VAGAS ========================= */}
      {aba === 'vagas' && (
        <div className="space-y-4">
          {vagasEstado?.avisoIndisponibilidade && (
            <div className="p-3 rounded-xl bg-amber-50 border-2 border-amber-400 text-amber-950 text-xs sm:text-sm font-bold flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>{vagasEstado.avisoIndisponibilidade}</span>
            </div>
          )}

          {/* Filtros por Cidade: apenas cidades com vagas reais (> 0) */}
          {cidadesVisiveis.length > 0 && (
            <div className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-black text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Cidades com Vagas em Aberto</span>
                </p>
                <span className="text-[11px] font-bold text-slate-500">
                  {vagasFiltradas.length} {vagasFiltradas.length === 1 ? 'vaga encontrada' : 'vagas encontradas'}
                </span>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                {cidadesVisiveis.map((cid) => (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => {
                      setFiltroCidade(cid);
                      setLimiteVagas(30);
                    }}
                    className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-black whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                      filtroCidade === cid
                        ? 'bg-emerald-700 text-white shadow-sm ring-2 ring-emerald-500'
                        : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                    }`}
                  >
                    {cid} ({contagemPorCidade[cid] ?? 0})
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Resumo das fontes oficiais locais */}
          <div className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-700">
              <span className="px-2.5 py-1 rounded-lg bg-blue-100 text-blue-900 font-extrabold">
                PAT: {totalPorOrigem.pat}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-900 font-extrabold">
                Prefeitura: {totalPorOrigem.prefeitura}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 font-extrabold">
                Empresas do Portal: {totalPorOrigem.empresaPortal}
              </span>
            </div>
            <button
              type="button"
              onClick={() => void onRecarregarVagas(true)}
              disabled={carregandoVagas}
              className="min-h-[36px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${carregandoVagas ? 'animate-spin' : ''}`} />
              <span>{carregandoVagas ? 'Buscando...' : 'Atualizar'}</span>
            </button>
          </div>

          {/* Busca e filtros */}
          <div className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-3">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 pointer-events-none" />
              <input
                type="search"
                value={busca}
                onChange={(e) => {
                  setBusca(e.target.value);
                  setLimiteVagas(30);
                }}
                placeholder="Buscar cargo, bairro ou empresa (ex.: pedreiro, caixa, auxiliar)..."
                className="w-full min-h-[46px] pl-9 pr-9 rounded-xl border border-slate-300 text-sm text-slate-950 font-medium"
              />
              {busca && (
                <button
                  type="button"
                  onClick={() => setBusca('')}
                  aria-label="Limpar busca"
                  className="absolute right-2.5 p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={filtroArea}
                onChange={(e) => {
                  setFiltroArea(e.target.value);
                  setLimiteVagas(30);
                }}
                aria-label="Filtrar por área"
                className="min-h-[38px] px-3 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900"
              >
                <option value="todas">Todas as áreas</option>
                {AREAS_VAGA_EMPREGO.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setFiltroSemExp((v) => !v)}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-black border cursor-pointer ${
                  filtroSemExp
                    ? 'bg-emerald-600 border-emerald-700 text-white'
                    : 'bg-slate-50 border-slate-300 text-slate-800 hover:bg-slate-100'
                }`}
              >
                Sem experiência
              </button>
              <button
                type="button"
                onClick={() => setFiltroPcd((v) => !v)}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-black border cursor-pointer ${
                  filtroPcd
                    ? 'bg-blue-700 border-blue-800 text-white'
                    : 'bg-slate-50 border-slate-300 text-slate-800 hover:bg-slate-100'
                }`}
              >
                PCD
              </button>
              <button
                type="button"
                onClick={() => setFiltroAprendiz((v) => !v)}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-black border cursor-pointer ${
                  filtroAprendiz
                    ? 'bg-amber-500 border-amber-600 text-slate-950'
                    : 'bg-slate-50 border-slate-300 text-slate-800 hover:bg-slate-100'
                }`}
              >
                Jovem Aprendiz
              </button>
              <button
                type="button"
                onClick={() => setFiltroPortal((v) => !v)}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-black border cursor-pointer ${
                  filtroPortal
                    ? 'bg-rose-700 border-rose-800 text-white'
                    : 'bg-slate-50 border-slate-300 text-slate-800 hover:bg-slate-100'
                }`}
              >
                Empresa do Portal
              </button>

              {(busca ||
                filtroArea !== 'todas' ||
                filtroSemExp ||
                filtroPcd ||
                filtroAprendiz ||
                filtroPortal) && (
                <button
                  type="button"
                  onClick={limparFiltros}
                  className="min-h-[38px] px-2.5 text-xs font-bold text-red-700 hover:underline cursor-pointer"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          </div>

          {!curriculoSalvo && (
            <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-400 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <p className="text-sm sm:text-base font-black text-emerald-950">
                  Ainda não tem currículo pronto?
                </p>
                <p className="text-xs sm:text-sm text-emerald-900 font-medium">
                  Monte grátis com IA em 2 minutos, baixe PDF e se candidate direto nas vagas!
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAba('curriculo')}
                className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                <span>Criar currículo grátis</span>
              </button>
            </div>
          )}

          {carregandoVagas && todasVagas.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm font-bold text-slate-600">
              Buscando vagas reais no PAT e Prefeituras da região...
            </div>
          ) : vagasFiltradas.length === 0 ? (
            <div className="rounded-2xl bg-white border-2 border-dashed border-emerald-400 p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
                <Briefcase className="w-6 h-6" />
              </div>
              <p className="text-base sm:text-lg font-black text-slate-950">
                Ainda não há vagas em Indaiatuba e região.
              </p>
              <p className="text-xs sm:text-sm font-medium text-slate-700 max-w-md mx-auto">
                Empresa, publique sua vaga no INDAIÁ NEWS.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (onIrCadastroEmpresa) onIrCadastroEmpresa();
                    else onVoltar();
                  }}
                  className="min-h-[44px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black shadow-sm cursor-pointer transition-colors"
                >
                  Cadastrar Empresa
                </button>
                {filtroCidade !== 'Todas' && (
                  <button
                    type="button"
                    onClick={() => setFiltroCidade('Todas')}
                    className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs sm:text-sm font-black cursor-pointer"
                  >
                    Ver todas as cidades
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {vagasFiltradas.slice(0, limiteVagas).map((vaga) => {
                  const cidade = identificarCidadeVaga(vaga);
                  const tipoContrato = identificarTipoContrato(vaga);
                  const whatsNum = (vaga.whatsappEmpresa || '').replace(/\D/g, '') || '19999999999';
                  const textoWhats = `Olá, vi a vaga de ${vaga.titulo} no INDAIÁ NEWS e tenho interesse.`;
                  const linkWhats = formatarWhatsappLink(whatsNum, textoWhats);

                  return (
                    <article
                      key={vaga.id}
                      className={`rounded-2xl bg-white border-2 p-4 shadow-sm flex flex-col justify-between gap-3.5 ${
                        vaga.origem === 'empresa_portal'
                          ? 'border-emerald-500 ring-1 ring-emerald-200'
                          : 'border-slate-200'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {vaga.origem === 'empresa_portal' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-black uppercase">
                              <BadgeCheck className="w-3 h-3" />
                              Empresa do Portal
                            </span>
                          )}
                          <span className="px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-900 text-[10px] font-black uppercase">
                            {tipoContrato}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-800 text-[10px] font-black">
                            {vaga.area}
                          </span>
                          {vaga.semExperiencia && (
                            <span className="px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-900 text-[10px] font-black">
                              Sem experiência
                            </span>
                          )}
                          {vaga.pcd && (
                            <span className="px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-900 text-[10px] font-black">
                              PCD
                            </span>
                          )}
                          {vaga.jovemAprendiz && (
                            <span className="px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-950 text-[10px] font-black">
                              Aprendiz
                            </span>
                          )}
                        </div>

                        <div>
                          <h3 className="text-base sm:text-lg font-black text-slate-950 leading-snug">
                            {vaga.titulo}
                            {vaga.quantidade && vaga.quantidade > 1 && (
                              <span className="ml-2 text-xs font-extrabold text-[#123366]">
                                ({vaga.quantidade} vagas)
                              </span>
                            )}
                          </h3>
                          {vaga.empresa && (
                            <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mt-1">
                              <Building2 className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                              <span>{vaga.empresa}</span>
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-bold text-slate-700">
                          <span className="inline-flex items-center gap-1 text-emerald-800">
                            <MapPin className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                            <span>{cidade || vaga.bairroOuCidade}</span>
                          </span>
                          {vaga.salario && (
                            <span className="font-black text-emerald-900 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-300">
                              Salário: {vaga.salario}
                            </span>
                          )}
                          {vaga.dataFormatada && (
                            <span className="text-slate-500">Data: {vaga.dataFormatada}</span>
                          )}
                        </div>

                        <p className="text-xs text-slate-700 leading-relaxed">
                          {vaga.resumoIA || vaga.requisitos}
                        </p>

                        <p className="text-[11px] font-bold text-slate-500">
                          Origem:{' '}
                          {vaga.origem !== 'empresa_portal' && linkExternoSeguro(vaga.fonteLink) ? (
                            <a
                              href={linkExternoSeguro(vaga.fonteLink)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline hover:text-slate-800"
                            >
                              {vaga.fonteNome}
                            </a>
                          ) : (
                            vaga.fonteNome
                          )}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-100">
                        <a
                          href={linkWhats}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            if (tokenCandidato && curriculoSalvo) {
                              void fetch('/api/empregos/candidato/candidaturas', {
                                method: 'POST',
                                headers: {
                                  'Content-Type': 'application/json',
                                  Authorization: `Bearer ${tokenCandidato}`,
                                },
                                body: JSON.stringify({ vagaId: vaga.id, via: 'whatsapp' }),
                              }).catch(() => {});
                            }
                          }}
                          className="w-full min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors"
                        >
                          <MessageCircle className="w-4 h-4 shrink-0" />
                          <span>Candidatar pelo WhatsApp</span>
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>

              {vagasFiltradas.length > limiteVagas && (
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setLimiteVagas((n) => n + 30)}
                    className="min-h-[44px] px-6 rounded-xl bg-white border-2 border-slate-300 hover:bg-slate-100 text-slate-900 text-sm font-black cursor-pointer"
                  >
                    Mostrar mais vagas ({vagasFiltradas.length - limiteVagas} restantes)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ========================= ABA: CURRÍCULO COM IA ========================= */}
      {aba === 'curriculo' && (
        <div className="space-y-4">
          {/* Banner de privacidade */}
          <div className="rounded-2xl bg-blue-50 border border-blue-200 p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-[#123366] font-semibold">
            <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 text-[#123366]" />
            <span>
              <strong>Privacidade garantida:</strong> seu currículo <strong>nunca</strong> fica público na lista. Ele só aparece para a empresa em que você se candidatar e para o ADM do Portal.
            </span>
          </div>

          {/* Card de acesso (Entrar ou Criar) se não logado */}
          {!curriculoSalvo ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setModoContaCand('criar');
                    setErroAuth('');
                  }}
                  className={`min-h-[46px] rounded-xl border-2 text-sm font-black cursor-pointer ${
                    modoContaCand === 'criar'
                      ? 'bg-emerald-600 border-emerald-700 text-white'
                      : 'bg-emerald-50 border-emerald-400 text-emerald-950'
                  }`}
                >
                  Criar meu currículo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModoContaCand('entrar');
                    setErroAuth('');
                  }}
                  className={`min-h-[46px] rounded-xl border-2 text-sm font-black cursor-pointer ${
                    modoContaCand === 'entrar'
                      ? 'bg-[#123366] border-[#123366] text-white'
                      : 'bg-slate-100 border-slate-300 text-slate-900'
                  }`}
                >
                  Já tenho currículo (Entrar)
                </button>
              </div>

              {modoContaCand === 'entrar' && (
                <form onSubmit={entrarCandidato} className="space-y-3 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-black text-slate-800 mb-1">
                        WhatsApp cadastrado
                      </label>
                      <input
                        type="tel"
                        required
                        value={loginWhats}
                        onChange={(e) => setLoginWhats(e.target.value)}
                        placeholder="(19) 99999-9999"
                        className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-slate-800 mb-1">Senha</label>
                      <input
                        type="password"
                        required
                        value={loginSenha}
                        onChange={(e) => setLoginSenha(e.target.value)}
                        placeholder="Sua senha"
                        className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                  </div>
                  {erroAuth && (
                    <p className="text-xs font-bold text-red-700">{erroAuth}</p>
                  )}
                  <button
                    type="submit"
                    disabled={autenticando}
                    className="w-full min-h-[46px] rounded-xl bg-[#123366] hover:bg-[#0F2D5C] text-white text-sm font-black cursor-pointer disabled:opacity-60"
                  >
                    {autenticando ? 'Entrando...' : 'Entrar e abrir meu currículo'}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-500 p-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-black text-emerald-950 truncate">
                    Currículo salvo de {curriculoSalvo.nome}
                  </p>
                  <p className="text-xs text-emerald-900">
                    Login: {curriculoSalvo.whatsapp}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmarExclusao(true)}
                  className="min-h-[38px] px-3 rounded-lg bg-red-50 border border-red-300 text-red-800 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Excluir currículo</span>
                </button>
                <button
                  type="button"
                  onClick={() => void sairCandidato()}
                  className="min-h-[38px] px-3 rounded-lg bg-white border border-slate-300 text-slate-900 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sair</span>
                </button>
              </div>
            </div>
          )}

          {/* Formulário + Prévia (visível se logado OU modo criar) */}
          {(curriculoSalvo || modoContaCand === 'criar') && (
            <div className="space-y-4">
              {msgCurriculo && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-400 text-emerald-950 text-xs sm:text-sm font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{msgCurriculo}</span>
                </div>
              )}

              {erroIA && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-xs sm:text-sm font-bold">
                  {erroIA}
                </div>
              )}

              {modoPrevia ? (
                /* ---- PRÉVIA BONITA DO CURRÍCULO ---- */
                <div className="rounded-2xl bg-white border-2 border-[#123366] overflow-hidden shadow-md">
                  <div className="bg-[#123366] text-white p-5 flex flex-wrap items-center gap-4">
                    {form.fotoUrl ? (
                      <img
                        src={form.fotoUrl}
                        alt={form.nome}
                        className="w-20 h-20 rounded-full object-cover border-2 border-white shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-white/15 border border-white/40 flex items-center justify-center shrink-0 text-2xl font-black">
                        {(form.nome || 'C').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <h2 className="text-xl sm:text-2xl font-black leading-tight">
                        {form.nome || 'Seu Nome'}
                      </h2>
                      <p className="text-sm font-bold text-amber-300">
                        Objetivo: {form.cargoDesejado || 'Cargo desejado'}
                      </p>
                      <p className="text-xs text-slate-100">
                        {[
                          form.whatsapp,
                          form.email,
                          form.bairro ? `${form.bairro}, Indaiatuba/SP` : 'Indaiatuba/SP',
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 space-y-4 text-sm text-slate-800">
                    {resumoIA && (
                      <section>
                        <h3 className="text-xs font-black uppercase tracking-wider text-[#123366] border-b border-slate-200 pb-1 mb-2">
                          Resumo Profissional
                        </h3>
                        <p className="leading-relaxed whitespace-pre-line">{resumoIA}</p>
                      </section>
                    )}

                    {form.escolaridade && (
                      <section>
                        <h3 className="text-xs font-black uppercase tracking-wider text-[#123366] border-b border-slate-200 pb-1 mb-2">
                          Escolaridade
                        </h3>
                        <p>{form.escolaridade}</p>
                      </section>
                    )}

                    {(form.experiencia ||
                      form.empregosAnteriores.some((e) => e.empresa || e.cargo)) && (
                      <section className="space-y-2">
                        <h3 className="text-xs font-black uppercase tracking-wider text-[#123366] border-b border-slate-200 pb-1">
                          Experiência Profissional
                        </h3>
                        {form.experiencia && (
                          <p className="leading-relaxed whitespace-pre-line">{form.experiencia}</p>
                        )}
                        {form.empregosAnteriores
                          .filter((e) => e.empresa || e.cargo)
                          .map((emp, idx) => (
                            <div key={idx} className="pl-3 border-l-2 border-emerald-500">
                              <p className="font-black text-slate-950">
                                {[emp.cargo, emp.empresa].filter(Boolean).join(' – ')}
                              </p>
                              {emp.periodo && (
                                <p className="text-xs text-slate-500 font-semibold">
                                  {emp.periodo}
                                </p>
                              )}
                              {emp.atividades && (
                                <p className="text-xs text-slate-700 mt-0.5">{emp.atividades}</p>
                              )}
                            </div>
                          ))}
                      </section>
                    )}

                    {form.cursos && (
                      <section>
                        <h3 className="text-xs font-black uppercase tracking-wider text-[#123366] border-b border-slate-200 pb-1 mb-2">
                          Cursos
                        </h3>
                        <p className="whitespace-pre-line">{form.cursos}</p>
                      </section>
                    )}

                    {form.habilidades && (
                      <section>
                        <h3 className="text-xs font-black uppercase tracking-wider text-[#123366] border-b border-slate-200 pb-1 mb-2">
                          Habilidades
                        </h3>
                        <p className="whitespace-pre-line">{form.habilidades}</p>
                      </section>
                    )}

                    {/* Botões de ação da prévia */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-slate-200">
                      <button
                        type="button"
                        onClick={() => setModoPrevia(false)}
                        className="min-h-[44px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                        <span>Editar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void gerarComIA()}
                        disabled={gerandoIA}
                        className="min-h-[44px] px-3 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>{gerandoIA ? 'Gerando...' : 'Gerar de novo'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => baixarCurriculoPDF(form, resumoIA)}
                        className="min-h-[44px] px-3 rounded-xl bg-[#123366] hover:bg-[#0F2D5C] text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>Baixar PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={compartilharCurriculoWhatsApp}
                        className="min-h-[44px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Share2 className="w-4 h-4" />
                        <span>WhatsApp</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Formulário */}
              <form
                onSubmit={salvarNovoOuAtualizarCurriculo}
                className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-black text-slate-950">
                    {curriculoSalvo ? 'Editar dados do meu currículo' : 'Seus dados reais'}
                  </h2>
                  {!modoPrevia && (resumoIA || form.nome) && (
                    <button
                      type="button"
                      onClick={() => setModoPrevia(true)}
                      className="text-xs font-black text-[#123366] hover:underline cursor-pointer"
                    >
                      Ver prévia
                    </button>
                  )}
                </div>

                {/* Foto opcional */}
                <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  {form.fotoUrl ? (
                    <img
                      src={form.fotoUrl}
                      alt="Foto do candidato"
                      className="w-16 h-16 rounded-full object-cover border-2 border-[#123366]"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center shrink-0">
                      <User className="w-7 h-7" />
                    </div>
                  )}
                  <div className="space-y-1">
                    <p className="text-xs font-black text-slate-900">Foto opcional no currículo</p>
                    <div className="flex flex-wrap gap-2">
                      <label className="min-h-[36px] px-3 rounded-lg bg-[#123366] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{form.fotoUrl ? 'Trocar foto' : 'Adicionar foto'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => void aoSelecionarFoto(e)}
                        />
                      </label>
                      {form.fotoUrl && (
                        <button
                          type="button"
                          onClick={() => setForm((p) => ({ ...p, fotoUrl: '' }))}
                          className="min-h-[36px] px-3 rounded-lg bg-red-50 border border-red-300 text-red-800 text-xs font-black cursor-pointer"
                        >
                          Remover
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-black text-slate-800 mb-1">
                      Nome completo *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.nome}
                      onChange={(e) => setForm((p) => ({ ...p, nome: e.target.value }))}
                      placeholder="Ex.: Maria de Souza"
                      className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-800 mb-1">
                      WhatsApp (será seu login) *
                    </label>
                    <input
                      type="tel"
                      required
                      disabled={Boolean(curriculoSalvo)}
                      value={form.whatsapp}
                      onChange={(e) => setForm((p) => ({ ...p, whatsapp: e.target.value }))}
                      placeholder="(19) 99999-9999"
                      className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm disabled:bg-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-800 mb-1">E-mail</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="seunome@email.com"
                      className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-800 mb-1">Bairro</label>
                    <input
                      type="text"
                      value={form.bairro}
                      onChange={(e) => setForm((p) => ({ ...p, bairro: e.target.value }))}
                      placeholder="Ex.: Jardim Morada do Sol"
                      className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-800 mb-1">
                      Cargo desejado *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.cargoDesejado}
                      onChange={(e) => setForm((p) => ({ ...p, cargoDesejado: e.target.value }))}
                      placeholder="Ex.: Atendente, Pedreiro, Auxiliar de Produção"
                      className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-800 mb-1">
                      Escolaridade
                    </label>
                    <select
                      value={form.escolaridade}
                      onChange={(e) => setForm((p) => ({ ...p, escolaridade: e.target.value }))}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
                    >
                      <option value="">Selecione...</option>
                      <option value="Ensino Fundamental incompleto">Ensino Fundamental incompleto</option>
                      <option value="Ensino Fundamental completo">Ensino Fundamental completo</option>
                      <option value="Ensino Médio incompleto">Ensino Médio incompleto</option>
                      <option value="Ensino Médio completo">Ensino Médio completo</option>
                      <option value="Ensino Técnico">Ensino Técnico</option>
                      <option value="Ensino Superior incompleto">Ensino Superior incompleto</option>
                      <option value="Ensino Superior completo">Ensino Superior completo</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-800 mb-1">
                    Experiência (resuma o que você já fez ou escreva &quot;Primeiro emprego&quot;)
                  </label>
                  <textarea
                    rows={3}
                    value={form.experiencia}
                    onChange={(e) => setForm((p) => ({ ...p, experiencia: e.target.value }))}
                    placeholder="Ex.: Trabalhei 2 anos em padaria atendendo clientes e organizando o caixa."
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                {/* Empregos anteriores */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-black text-slate-800">
                      Empregos anteriores (opcional)
                    </label>
                    <button
                      type="button"
                      onClick={adicionarEmprego}
                      className="min-h-[34px] px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Adicionar emprego</span>
                    </button>
                  </div>
                  {form.empregosAnteriores.map((emp, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-slate-700">
                          Emprego #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removerEmprego(idx)}
                          className="text-xs font-bold text-red-700 hover:underline cursor-pointer"
                        >
                          Remover
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={emp.empresa}
                          onChange={(e) => atualizarEmprego(idx, 'empresa', e.target.value)}
                          placeholder="Empresa"
                          className="min-h-[40px] px-3 rounded-lg border border-slate-300 bg-white text-xs"
                        />
                        <input
                          type="text"
                          value={emp.cargo}
                          onChange={(e) => atualizarEmprego(idx, 'cargo', e.target.value)}
                          placeholder="Cargo"
                          className="min-h-[40px] px-3 rounded-lg border border-slate-300 bg-white text-xs"
                        />
                        <input
                          type="text"
                          value={emp.periodo}
                          onChange={(e) => atualizarEmprego(idx, 'periodo', e.target.value)}
                          placeholder="Período (ex.: 2022 a 2024)"
                          className="min-h-[40px] px-3 rounded-lg border border-slate-300 bg-white text-xs"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={emp.atividades}
                        onChange={(e) => atualizarEmprego(idx, 'atividades', e.target.value)}
                        placeholder="O que você fazia lá?"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-black text-slate-800 mb-1">Cursos</label>
                    <textarea
                      rows={2}
                      value={form.cursos}
                      onChange={(e) => setForm((p) => ({ ...p, cursos: e.target.value }))}
                      placeholder="Ex.: Informática básica, Atendimento ao público..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-800 mb-1">
                      Habilidades
                    </label>
                    <textarea
                      rows={2}
                      value={form.habilidades}
                      onChange={(e) => setForm((p) => ({ ...p, habilidades: e.target.value }))}
                      placeholder="Ex.: Pontualidade, trabalho em equipe, boa comunicação..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                {/* Botão Gerar com IA */}
                <button
                  type="button"
                  onClick={() => void gerarComIA()}
                  disabled={gerandoIA}
                  className="w-full min-h-[50px] px-4 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>
                    {gerandoIA
                      ? 'Montando currículo profissional com IA...'
                      : resumoIA
                        ? 'Gerar texto novamente com IA'
                        : 'Montar currículo profissional com IA'}
                  </span>
                </button>
                <p className="text-[11px] text-slate-600 text-center font-medium">
                  A IA apenas melhora o texto em português — nunca inventa experiência, empresa ou curso que você não escreveu.
                </p>

                {/* Senha para salvar conta privada */}
                {!curriculoSalvo && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <p className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                      <Lock className="w-4 h-4 text-[#123366]" />
                      <span>Crie uma senha para salvar e editar depois (login: seu WhatsApp)</span>
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={senhaCand}
                        onChange={(e) => setSenhaCand(e.target.value)}
                        placeholder="Criar senha (mínimo 6 caracteres)"
                        className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
                      />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={confirmarSenhaCand}
                        onChange={(e) => setConfirmarSenhaCand(e.target.value)}
                        placeholder="Confirmar senha"
                        className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
                      />
                    </div>
                  </div>
                )}

                {erroAuth && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-xs font-bold">
                    {erroAuth}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={autenticando || salvandoCurriculo}
                    className="flex-1 min-h-[50px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm sm:text-base font-black cursor-pointer disabled:opacity-60"
                  >
                    {curriculoSalvo
                      ? salvandoCurriculo
                        ? 'Salvando...'
                        : 'Salvar alterações do currículo'
                      : autenticando
                        ? 'Salvando...'
                        : 'Salvar meu currículo grátis'}
                  </button>
                  {form.nome && (
                    <button
                      type="button"
                      onClick={() => baixarCurriculoPDF(form, resumoIA)}
                      className="min-h-[50px] px-4 rounded-xl bg-[#123366] hover:bg-[#0F2D5C] text-white text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Baixar PDF</span>
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* ========================= ABA: MINHAS CANDIDATURAS ========================= */}
      {aba === 'candidaturas' && (
        <div className="space-y-4">
          {!tokenCandidato || !curriculoSalvo ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center space-y-3">
              <FileText className="w-10 h-10 mx-auto text-[#123366]" />
              <h2 className="text-lg font-black text-slate-950">
                Entre no seu currículo para ver suas candidaturas
              </h2>
              <p className="text-sm text-slate-600">
                Assim você acompanha todas as vagas em que enviou currículo e a data de envio.
              </p>
              <button
                type="button"
                onClick={() => setAba('curriculo')}
                className="min-h-[46px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black cursor-pointer"
              >
                Ir para Criar / Entrar no meu currículo
              </button>
            </div>
          ) : carregandoCands ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm font-bold text-slate-600">
              Carregando suas candidaturas...
            </div>
          ) : candidaturas.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-3">
              <Briefcase className="w-10 h-10 mx-auto text-slate-400" />
              <p className="text-base font-black text-slate-900">
                Você ainda não se candidatou a nenhuma vaga.
              </p>
              <button
                type="button"
                onClick={() => setAba('vagas')}
                className="min-h-[44px] px-5 rounded-xl bg-[#123366] text-white text-sm font-black cursor-pointer"
              >
                Ver vagas abertas
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {candidaturas.map((cand) => {
                const st = rotuloStatusCandidatura(cand.status);
                return (
                  <div
                    key={cand.id}
                    className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <h3 className="text-base font-black text-slate-950">{cand.vagaTitulo}</h3>
                      <p className="text-xs font-bold text-slate-600">{cand.empresa}</p>
                      <p className="text-xs text-slate-500">
                        Enviada em {cand.dataFormatada} · via{' '}
                        {cand.via === 'whatsapp'
                          ? 'WhatsApp'
                          : cand.via === 'email'
                            ? 'E-mail'
                            : cand.via === 'link_externo'
                              ? 'Site oficial'
                              : 'Painel da empresa'}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full border text-xs font-black ${st.classe}`}
                    >
                      {st.texto}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========================= MODAL DETALHE DA VAGA ========================= */}
      {vagaModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3"
          onClick={() => setVagaModal(null)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                {vagaModal.origem === 'empresa_portal' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-black uppercase">
                    <BadgeCheck className="w-3 h-3" />
                    Empresa do Portal
                  </span>
                )}
                <h2 className="text-xl font-black text-slate-950 leading-tight">
                  {vagaModal.titulo}
                </h2>
                {vagaModal.empresa && (
                  <p className="text-sm font-bold text-slate-700">{vagaModal.empresa}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setVagaModal(null)}
                aria-label="Fechar"
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="font-bold text-slate-500">Cidade</p>
                <p className="font-black text-slate-900">{identificarCidadeVaga(vagaModal) || vagaModal.bairroOuCidade}</p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="font-bold text-slate-500">Tipo de Contrato</p>
                <p className="font-black text-blue-900 uppercase">{identificarTipoContrato(vagaModal)}</p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="font-bold text-slate-500">Salário</p>
                <p className="font-black text-emerald-800">
                  {vagaModal.salario || 'A combinar / Não informado'}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="font-bold text-slate-500">Área</p>
                <p className="font-black text-slate-900">{vagaModal.area}</p>
              </div>
            </div>

            <div className="space-y-1.5 text-sm text-slate-800">
              <p className="text-xs font-black uppercase text-slate-500">Requisitos e detalhes</p>
              <p className="leading-relaxed whitespace-pre-line">{vagaModal.requisitos}</p>
              <p className="text-xs font-bold text-slate-500 pt-1">
                Origem: {vagaModal.fonteNome}
              </p>
            </div>

            {erroCandidatura && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-xs font-bold">
                {erroCandidatura}
              </div>
            )}
            {feedbackCandidatura && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-400 text-emerald-950 text-xs font-bold">
                {feedbackCandidatura}
              </div>
            )}

            <div className="space-y-2 pt-1">
              {(() => {
                const whatsNum = (vagaModal.whatsappEmpresa || '').replace(/\D/g, '') || '19999999999';
                const textoWhats = `Olá, vi a vaga de ${vagaModal.titulo} no INDAIÁ NEWS e tenho interesse.`;
                const linkWhats = formatarWhatsappLink(whatsNum, textoWhats);
                return (
                  <a
                    href={linkWhats}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      if (tokenCandidato && curriculoSalvo) {
                        void fetch('/api/empregos/candidato/candidaturas', {
                          method: 'POST',
                          headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${tokenCandidato}`,
                          },
                          body: JSON.stringify({ vagaId: vagaModal.id, via: 'whatsapp' }),
                        }).catch(() => {});
                      }
                    }}
                    className="w-full min-h-[46px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Candidatar pelo WhatsApp</span>
                  </a>
                );
              })()}

              {vagaModal.origem === 'empresa_portal' && vagaModal.emailEmpresa && (
                <button
                  type="button"
                  disabled={candidatandoId === vagaModal.id}
                  onClick={() => void executarCandidatura(vagaModal, 'email')}
                  className="w-full min-h-[44px] rounded-xl bg-[#123366] hover:bg-[#0F2D5C] text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Mail className="w-4 h-4" />
                  <span>Enviar por E-mail</span>
                </button>
              )}

              {curriculoSalvo && (
                <button
                  type="button"
                  onClick={() =>
                    baixarCurriculoPDF(
                      curriculoSalvo,
                      curriculoSalvo.resumoProfissional || resumoIA
                    )
                  }
                  className="w-full min-h-[42px] rounded-xl border border-slate-300 text-slate-900 text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer hover:bg-slate-50"
                >
                  <Download className="w-4 h-4" />
                  <span>Baixar meu currículo em PDF para anexar</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Aviso sem currículo ao tentar candidatar */}
      {avisoSemCurriculo && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          onClick={() => setAvisoSemCurriculo(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-5 space-y-3 shadow-xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <Sparkles className="w-10 h-10 mx-auto text-emerald-600" />
            <h3 className="text-lg font-black text-slate-950">Crie seu currículo grátis antes</h3>
            <p className="text-sm text-slate-600">
              Para enviar sua candidatura com seu nome, WhatsApp e currículo em PDF, monte e salve seu currículo primeiro.
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setAvisoSemCurriculo(false)}
                className="min-h-[42px] rounded-xl bg-slate-100 text-slate-800 text-sm font-black cursor-pointer"
              >
                Agora não
              </button>
              <button
                type="button"
                onClick={() => {
                  setAvisoSemCurriculo(false);
                  setVagaModal(null);
                  setAba('curriculo');
                }}
                className="min-h-[42px] rounded-xl bg-emerald-600 text-white text-sm font-black cursor-pointer"
              >
                Criar grátis
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmação de exclusão de currículo */}
      {confirmarExclusao && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          onClick={() => setConfirmarExclusao(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-5 space-y-3 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-black text-red-900">Excluir currículo e dados?</h3>
            <p className="text-sm text-slate-700">
              Seu currículo, login e histórico de candidaturas serão apagados permanentemente.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmarExclusao(false)}
                className="min-h-[42px] rounded-xl bg-slate-100 text-slate-800 text-sm font-black cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={excluindo}
                onClick={() => void excluirCurriculo()}
                className="min-h-[42px] rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-black cursor-pointer disabled:opacity-60"
              >
                {excluindo ? 'Excluindo...' : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
