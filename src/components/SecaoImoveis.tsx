import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileText,
  Home,
  Info,
  Landmark,
  MapPin,
  Newspaper,
  Percent,
  Phone,
  RefreshCw,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { type Comercio, formatarWhatsappLink } from '../types';
import { BarraVoltar } from './SecoesInternas';

interface NoticiaImovelOficial {
  titulo: string;
  link: string;
  fonte: string;
  dataIso: string;
  dataFormatada: string;
}

interface SecaoImoveisProps {
  comercios: Comercio[];
  onVoltar: () => void;
  onAbrirPlanos?: () => void;
}

const PASSOS_FINANCIAMENTO = [
  {
    numero: 1,
    titulo: 'Escolher o imóvel',
    detalhe:
      'Escolha um imóvel novo, usado ou na planta regularizado (matrícula em dia). Confira se se enquadra no Minha Casa, Minha Vida ou no financiamento comum (SBPE).',
  },
  {
    numero: 2,
    titulo: 'Simular no site oficial da Caixa',
    detalhe:
      'Informe valor do imóvel, cidade, renda familiar bruta e se possui FGTS para ver estimativa de entrada, prazo e parcelas antes de fechar negócio.',
  },
  {
    numero: 3,
    titulo: 'Enviar os documentos',
    detalhe:
      'Entregue a documentação pessoal, de renda, estado civil e FGTS em uma agência da Caixa ou correspondente autorizado CAIXA Aqui (ou pelo app Habitação CAIXA).',
  },
  {
    numero: 4,
    titulo: 'Avaliação do imóvel',
    detalhe:
      'A Caixa envia engenheiro credenciado para vistoriar o imóvel, confirmar o valor de mercado e checar as condições de habitabilidade e documentação.',
  },
  {
    numero: 5,
    titulo: 'Aprovação do crédito',
    detalhe:
      'Após análise de renda, cadastro e laudo do imóvel, a Caixa confirma as condições finais do contrato, incluindo taxa de juros e uso do FGTS.',
  },
  {
    numero: 6,
    titulo: 'Assinatura do contrato',
    detalhe:
      'Comprador, vendedor e representante da Caixa assinam o contrato de financiamento habitacional, que tem força de escritura pública.',
  },
  {
    numero: 7,
    titulo: 'Registro em cartório',
    detalhe:
      'O contrato assinado é registrado no Cartório de Registro de Imóveis (com pagamento de ITBI e custas cartoriais). Só após o registro o valor é liberado ao vendedor.',
  },
];

const FAIXAS_MCMV = [
  {
    faixa: 'Faixa 1 (Urbano)',
    renda: 'Consulte a faixa atual vigente no simulador oficial da Caixa / Ministério das Cidades',
    tetoImovel: 'Varia conforme porte do município — consulte a tabela oficial da Caixa',
    subsidio: 'Possui subsídio do governo federal conforme renda e município',
    taxaJuros: 'A partir de 4,00% a.a. (varia por região e cotista FGTS) — Consulte a taxa atual na Caixa',
  },
  {
    faixa: 'Faixa 2 (Urbano)',
    renda: 'Consulte a faixa atual vigente no simulador oficial da Caixa / Ministério das Cidades',
    tetoImovel: 'Varia conforme porte do município — consulte a tabela oficial da Caixa',
    subsidio: 'Pode ter desconto/subsídio para compor a entrada conforme perfil',
    taxaJuros: 'Varia conforme renda, região e cotista FGTS — Consulte a taxa atual na Caixa',
  },
  {
    faixa: 'Faixa 3 (Urbano)',
    renda: 'Até R$ 8.600,00 (regra divulgada pela Caixa; confirme atualizações no simulador)',
    tetoImovel: 'Varia conforme município — Consulte a taxa atual na Caixa',
    subsidio: 'Sem subsídio direto; conta com taxas menores que o mercado',
    taxaJuros: 'Consulte a taxa atual na Caixa',
  },
  {
    faixa: 'Modalidade Classe Média (Faixa 4)',
    renda: 'Renda familiar bruta mensal de até R$ 13.000,00 (divulgação oficial Caixa / Governo Federal)',
    tetoImovel: 'Até R$ 600.000,00 (imóveis novos, usados ou na planta)',
    subsidio: 'Sem subsídio direto; entrada mínima geralmente de 20%',
    taxaJuros: 'Taxa nominal divulgada de 10,00% a.a., prazo de até 35 anos — Consulte a taxa atual na Caixa',
  },
];

const DOCUMENTOS_COMPRADOR = [
  {
    titulo: 'RG e CPF',
    detalhe: 'Documento oficial de identificação com foto (RG ou CNH) e CPF de todos os compradores.',
  },
  {
    titulo: 'Comprovante de renda',
    detalhe: 'Holerites recentes, extratos bancários (autônomos) ou última declaração do IRPF com recibo de entrega.',
  },
  {
    titulo: 'Comprovante de residência',
    detalhe: 'Conta de água, luz, telefone ou correspondência oficial recente no nome do comprador.',
  },
  {
    titulo: 'Certidão de estado civil',
    detalhe: 'Certidão de nascimento (solteiros), casamento (casados/divorciados com averbação) ou pacto antenupcial.',
  },
  {
    titulo: 'Carteira de trabalho e FGTS',
    detalhe: 'CTPS (física ou digital) e extratos atualizados do FGTS caso utilize o saldo na compra.',
  },
];

const CARTORIOS_INDAIATUBA = [
  {
    id: 'registro-imoveis',
    nome: 'Cartório de Registro de Imóveis de Indaiatuba',
    subtitulo: 'Oficial de Registro de Imóveis, Títulos e Documentos e Civil de Pessoa Jurídica',
    endereco:
      'Rua das Primaveras, nº 1050, Loja 42 (Shopping Parque Mall) – Jardim Pompéia, Indaiatuba - SP, CEP 13345-020',
    horario: 'Segunda a sexta-feira, das 09h00 às 16h00',
    telefone: '(19) 3834-3710',
    telefoneLink: '1938343710',
    fonteNome: 'cartorioindaiatuba.com.br',
    fonteUrl: 'https://www.cartorioindaiatuba.com.br/',
  },
  {
    id: 'cartorio-notas',
    nome: 'Cartório de Notas (1º Tabelião de Notas)',
    subtitulo: 'Tabelionato Mesquita',
    endereco:
      'Rua das Primaveras, nº 1050, Loja 31 (Shopping Parque Mall) – Jardim Pompéia, Indaiatuba - SP, CEP 13345-020',
    horario: 'Segunda a sexta-feira, das 09h00 às 17h00',
    telefone: '(19) 3885-8833',
    telefoneLink: '1938858833',
    fonteNome: 'mesquita.not.br',
    fonteUrl: 'https://www.mesquita.not.br/',
  },
  {
    id: 'cartorio-protesto',
    nome: 'Cartório de Protesto de Indaiatuba',
    subtitulo: 'Tabelionato de Protesto de Letras e Títulos (acumulado ao 1º Tabelião — Tabelionato Mesquita)',
    endereco:
      'Rua das Primaveras, nº 1050, Loja 31 (Shopping Parque Mall) – Jardim Pompéia, Indaiatuba - SP, CEP 13345-020',
    horario: 'Segunda a sexta-feira, das 09h00 às 17h00',
    telefone: '(19) 3885-8833',
    telefoneLink: '1938858833',
    fonteNome: 'mesquita.not.br',
    fonteUrl: 'https://www.mesquita.not.br/',
  },
];

export const SecaoImoveis: React.FC<SecaoImoveisProps> = ({
  comercios,
  onVoltar,
  onAbrirPlanos,
}) => {
  const [noticias, setNoticias] = useState<NoticiaImovelOficial[]>([]);
  const [carregandoNoticias, setCarregandoNoticias] = useState(true);
  const [atualizadoEm, setAtualizadoEm] = useState<string>('');

  const dataReferenciaHoje = useMemo(
    () =>
      new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        timeZone: 'America/Sao_Paulo',
      }).format(new Date()),
    []
  );

  useEffect(() => {
    let ativo = true;
    const carregar = async () => {
      setCarregandoNoticias(true);
      try {
        const resp = await fetch('/api/imoveis/noticias');
        if (!resp.ok) return;
        const data = (await resp.json()) as {
          noticias?: NoticiaImovelOficial[];
          atualizadoEm?: string;
        };
        if (!ativo) return;
        if (Array.isArray(data.noticias)) setNoticias(data.noticias);
        if (data.atualizadoEm) setAtualizadoEm(data.atualizadoEm);
      } catch {
        // mantém lista vazia sem inventar notícias
      } finally {
        if (ativo) setCarregandoNoticias(false);
      }
    };
    void carregar();
    return () => {
      ativo = false;
    };
  }, []);

  const empresasImoveisPagantes = useMemo(
    () =>
      comercios.filter((c) => {
        const temPlanoPago = c.planoDestaque === 'ouro' || c.planoDestaque === 'rubi';
        if (!temPlanoPago) return false;
        const texto = `${c.categoria || ''} ${c.nome || ''} ${c.descricao || ''}`;
        return /(im[oó]v|imobili|corretor|construtor|loteament|incorporador|apartamento|casa)/i.test(
          texto
        );
      }),
    [comercios]
  );

  const dataNoticiasFormatada = useMemo(() => {
    if (!atualizadoEm) return dataReferenciaHoje;
    const ts = Date.parse(atualizadoEm);
    if (!Number.isFinite(ts)) return dataReferenciaHoje;
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'America/Sao_Paulo',
    }).format(new Date(ts));
  }, [atualizadoEm, dataReferenciaHoje]);

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 pt-3 pb-28 space-y-6">
      <BarraVoltar titulo="Imóveis — Financiamento pela Caixa" onVoltar={onVoltar} />

      {/* Hero oficial */}
      <section className="rounded-3xl bg-gradient-to-br from-[#005CA9] via-[#004A8F] to-[#003063] text-white p-5 sm:p-7 shadow-lg border-2 border-amber-400/70 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-amber-400 text-slate-950 text-xs font-black">
            <Landmark className="w-4 h-4 shrink-0" />
            <span>Fontes oficiais: Caixa e Governo Federal</span>
          </div>
          <span className="text-xs font-bold text-sky-100">
            Atualizado em {dataNoticiasFormatada}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
          Guia de Imóveis e Financiamento pela Caixa
        </h1>

        <p className="text-sm sm:text-base text-sky-50 max-w-3xl leading-relaxed">
          Entenda o passo a passo para comprar seu imóvel com financiamento habitacional da Caixa,
          regras do Minha Casa, Minha Vida, uso do FGTS, documentos necessários e notícias oficiais.
          Como taxas e limites mudam por município e perfil, confirme sempre no simulador oficial.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href="https://www.caixa.gov.br/voce/habitacao/Paginas/default.aspx"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[50px] px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm sm:text-base font-black inline-flex items-center gap-2 shadow-md transition-colors"
          >
            <ExternalLink className="w-5 h-5 shrink-0" />
            <span>Simular no site oficial da Caixa</span>
          </a>
          <a
            href="https://www.caixa.gov.br/voce/habitacao/minha-casa-minha-vida/Paginas/default.aspx"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[50px] px-5 py-3 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/30 text-white text-sm sm:text-base font-bold inline-flex items-center gap-2 transition-colors"
          >
            <ShieldCheck className="w-5 h-5 shrink-0" />
            <span>Minha Casa, Minha Vida na Caixa</span>
          </a>
        </div>
      </section>

      {/* Aviso de transparência */}
      <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm font-bold text-amber-950 leading-relaxed">
          Compromisso de informação real: valores, faixas, taxas e subsídios exibidos aqui vêm
          exclusivamente de divulgações oficiais da Caixa Econômica Federal e do Governo Federal.
          Para qualquer condição específica do seu município ou perfil,{' '}
          <span className="underline">Consulte a taxa atual na Caixa</span>.
        </p>
      </div>

      {/* 1. Passo a passo */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex items-center gap-2.5">
          <ClipboardList className="w-6 h-6 text-[#005CA9] shrink-0" />
          <h2 className="text-xl font-black text-slate-950">
            Como financiar pela Caixa passo a passo
          </h2>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {PASSOS_FINANCIAMENTO.map((passo) => (
            <li
              key={passo.numero}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3"
            >
              <span className="w-8 h-8 rounded-full bg-[#005CA9] text-white text-sm font-black flex items-center justify-center shrink-0">
                {passo.numero}
              </span>
              <div className="space-y-1 min-w-0">
                <p className="text-base font-black text-slate-950">{passo.titulo}</p>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {passo.detalhe}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* 2. Minha Casa Minha Vida */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Home className="w-6 h-6 text-emerald-700 shrink-0" />
            <h2 className="text-xl font-black text-slate-950">
              Minha Casa, Minha Vida — Faixas e condições
            </h2>
          </div>
          <span className="text-xs font-bold text-slate-600">
            Referência oficial: caixa.gov.br / gov.br
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
          As taxas nominais divulgadas pela Caixa com recursos do FGTS variam entre{' '}
          <strong>4,00% a.a. e 10,00% a.a.</strong>, conforme faixa de renda e região do país.
          Como os tetos por município sofrem atualizações periódicas, sempre confirme o limite exato
          para Indaiatuba no simulador oficial.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {FAIXAS_MCMV.map((item) => (
            <div
              key={item.faixa}
              className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2"
            >
              <h3 className="text-base font-black text-emerald-950">{item.faixa}</h3>
              <dl className="space-y-1.5 text-xs sm:text-sm text-slate-800">
                <div>
                  <dt className="font-black text-slate-950 inline">Renda familiar: </dt>
                  <dd className="inline">{item.renda}</dd>
                </div>
                <div>
                  <dt className="font-black text-slate-950 inline">Valor do imóvel: </dt>
                  <dd className="inline">{item.tetoImovel}</dd>
                </div>
                <div>
                  <dt className="font-black text-slate-950 inline">Subsídio: </dt>
                  <dd className="inline">{item.subsidio}</dd>
                </div>
                <div>
                  <dt className="font-black text-slate-950 inline">Taxa de juros: </dt>
                  <dd className="inline font-semibold text-[#004A8F]">{item.taxaJuros}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Financiamento comum Caixa (SBPE) */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex items-center gap-2.5">
          <Percent className="w-6 h-6 text-[#005CA9] shrink-0" />
          <h2 className="text-xl font-black text-slate-950">
            Financiamento comum Caixa (SBPE)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <p className="text-xs font-black uppercase text-[#005CA9]">Renda necessária</p>
            <p className="text-sm text-slate-800 leading-relaxed">
              A parcela do financiamento é avaliada conforme a capacidade de pagamento comprovada
              (é possível compor renda familiar). Consulte a taxa atual na Caixa.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <p className="text-xs font-black uppercase text-[#005CA9]">Entrada</p>
            <p className="text-sm text-slate-800 leading-relaxed">
              O percentual mínimo varia conforme modalidade, relacionamento e sistema de amortização
              (SAC ou Price). Consulte a taxa atual na Caixa.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <p className="text-xs font-black uppercase text-[#005CA9]">Uso do FGTS</p>
            <p className="text-sm text-slate-800 leading-relaxed">
              Permitido para entrada, amortização do saldo devedor ou redução de parte das parcelas,
              seguindo as regras vigentes do FGTS.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <p className="text-xs font-black uppercase text-[#005CA9]">Prazo máximo</p>
            <p className="text-sm text-slate-800 leading-relaxed">
              Até 35 anos (420 meses), variando conforme a idade do comprador mais velho e as regras
              da modalidade escolhida.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1 sm:col-span-2">
            <p className="text-xs font-black uppercase text-[#005CA9]">Taxas de juros</p>
            <p className="text-sm text-slate-800 leading-relaxed">
              As taxas SBPE variam conforme relacionamento com a Caixa, indexador (TR, IPCA ou taxa
              fixa) e cenário econômico. <strong>Consulte a taxa atual na Caixa</strong>.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Documentos pedidos */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex items-center gap-2.5">
          <FileText className="w-6 h-6 text-[#005CA9] shrink-0" />
          <h2 className="text-xl font-black text-slate-950">Documentos pedidos</h2>
        </div>

        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {DOCUMENTOS_COMPRADOR.map((doc) => (
            <li
              key={doc.titulo}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="text-sm font-black text-slate-950">{doc.titulo}</p>
                <p className="text-xs sm:text-sm text-slate-700">{doc.detalhe}</p>
              </div>
            </li>
          ))}
        </ul>

        <p className="text-xs text-slate-600">
          Observação: a Caixa também solicita documentos do vendedor e matrícula atualizada do
          imóvel antes da assinatura do contrato.
        </p>
      </section>

      {/* 5. Notícias oficiais */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Newspaper className="w-6 h-6 text-red-700 shrink-0" />
            <h2 className="text-xl font-black text-slate-950">
              Notícias oficiais de imóveis e financiamento
            </h2>
          </div>
          <span className="text-xs font-bold text-slate-600">
            Fontes: Caixa / Agência Gov / gov.br
          </span>
        </div>

        {carregandoNoticias ? (
          <div className="py-8 text-center text-sm font-bold text-slate-600 inline-flex items-center justify-center gap-2 w-full">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Buscando notícias oficiais atualizadas...</span>
          </div>
        ) : noticias.length === 0 ? (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <p className="text-sm text-slate-700">
              No momento não foi possível carregar o feed automático. Consulte diretamente as
              páginas oficiais da Caixa e do Governo Federal:
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href="https://caixanoticias.caixa.gov.br/"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#005CA9] hover:bg-[#004A8F] text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Caixa Notícias</span>
              </a>
              <a
                href="https://agenciagov.ebc.com.br/"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Agência Gov</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {noticias.map((n, idx) => (
              <a
                key={`${n.link}-${idx}`}
                href={n.link}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50 px-2 rounded-xl transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <p className="text-sm sm:text-base font-black text-slate-950 leading-snug">
                    {n.titulo}
                  </p>
                  <p className="text-xs font-bold text-slate-600">
                    {n.fonte}
                    {n.dataFormatada ? ` · ${n.dataFormatada}` : ''}
                  </p>
                </div>
                <span className="text-xs font-black text-[#005CA9] inline-flex items-center gap-1 shrink-0">
                  <span>Ler fonte oficial</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </span>
              </a>
            ))}
          </div>
        )}
      </section>

      {/* 6. Empreendimentos / Empresas de imóveis pagantes no Portal */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex items-center gap-2.5">
          <Building2 className="w-6 h-6 text-emerald-700 shrink-0" />
          <h2 className="text-xl font-black text-slate-950">
            Imobiliárias e empreendimentos em Indaiatuba e região
          </h2>
        </div>

        {empresasImoveisPagantes.length === 0 ? (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <p className="text-sm text-slate-700">
              Exibimos aqui apenas empreendimentos e imobiliárias com cadastro pagante ativo no
              Portal (Plano Ouro ou Rubi) ou com fonte oficial. No momento ainda não há empresas de
              imóveis anunciando.
            </p>
            {onAbrirPlanos && (
              <button
                type="button"
                onClick={onAbrirPlanos}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Store className="w-4 h-4" />
                <span>Divulgar minha imobiliária no Portal</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {empresasImoveisPagantes.map((emp) => (
              <div
                key={emp.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-base font-black text-slate-950 truncate">{emp.nome}</p>
                  <p className="text-xs font-bold text-slate-600 truncate">
                    {emp.categoria} · {emp.bairro}
                  </p>
                </div>
                {emp.whatsapp && (
                  <a
                    href={formatarWhatsappLink(
                      emp.whatsapp,
                      'Olá, vi sua empresa na área de Imóveis do INDAIÁ NEWS.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center shrink-0"
                  >
                    WhatsApp
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 7. Cartórios de Indaiatuba */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Landmark className="w-6 h-6 text-[#005CA9] shrink-0" />
            <h2 className="text-xl font-black text-slate-950">Cartórios de Indaiatuba</h2>
          </div>
          <span className="text-xs font-bold text-slate-600">
            Dados conferidos em fontes oficiais
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
          Após assinar o contrato de financiamento com a Caixa, o registro do imóvel e certidões são
          feitos nos cartórios da cidade. Confirme sempre possíveis alterações de horário por telefone.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {CARTORIOS_INDAIATUBA.map((cartorio) => {
            const urlMapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              cartorio.endereco
            )}`;
            return (
              <article
                key={cartorio.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col gap-2.5"
              >
                <div className="space-y-0.5">
                  <h3 className="text-base font-black text-slate-950 leading-snug">
                    {cartorio.nome}
                  </h3>
                  <p className="text-[11px] font-semibold text-slate-600 leading-snug">
                    {cartorio.subtitulo}
                  </p>
                </div>

                <div className="space-y-1.5 text-xs text-slate-800 flex-1">
                  <p className="flex items-start gap-1.5">
                    <MapPin className="w-4 h-4 text-[#005CA9] shrink-0 mt-0.5" />
                    <span>{cartorio.endereco}</span>
                  </p>
                  <p className="text-xs font-semibold text-slate-700 pl-5">
                    Horário: {cartorio.horario}
                  </p>
                  <p className="flex items-center gap-1.5 font-bold text-slate-900">
                    <Phone className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <a
                      href={`tel:${cartorio.telefoneLink}`}
                      className="hover:underline"
                    >
                      {cartorio.telefone}
                    </a>
                  </p>
                  <p className="text-[11px] text-slate-600 pl-5">
                    Fonte:{' '}
                    <a
                      href={cartorio.fonteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-[#005CA9] hover:underline"
                    >
                      {cartorio.fonteNome}
                    </a>
                  </p>
                </div>

                <a
                  href={urlMapa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[42px] px-3.5 rounded-xl bg-[#005CA9] hover:bg-[#004A8F] text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 transition-colors mt-auto"
                >
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span>Como chegar</span>
                </a>
              </article>
            );
          })}
        </div>
      </section>

      {/* Botão final Simular */}
      <div className="flex justify-center">
        <a
          href="https://www.caixa.gov.br/voce/habitacao/Paginas/default.aspx"
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[54px] px-7 py-3.5 rounded-2xl bg-[#005CA9] hover:bg-[#004A8F] text-white text-base font-black inline-flex items-center gap-2 shadow-lg transition-colors"
        >
          <ExternalLink className="w-5 h-5 shrink-0" />
          <span>Simular no site oficial da Caixa</span>
        </a>
      </div>
    </div>
  );
};
