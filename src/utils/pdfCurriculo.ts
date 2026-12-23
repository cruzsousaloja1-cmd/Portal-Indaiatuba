import { jsPDF } from 'jspdf';
import type { CurriculoDadosForm } from '../types';

export function gerarNomeArquivoCurriculo(nome: string): string {
  const base = (nome || 'curriculo')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return `curriculo-${base || 'candidato'}.pdf`;
}

export function baixarCurriculoPDF(
  dados: CurriculoDadosForm,
  resumoProfissional: string
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const margem = 16;
  const larguraUtil = 210 - margem * 2;
  let y = 18;

  const verificarPagina = (alturaNecessaria: number) => {
    if (y + alturaNecessaria > 280) {
      doc.addPage();
      y = 18;
    }
  };

  // Cabeçalho azul institucional
  doc.setFillColor(18, 51, 102);
  doc.rect(0, 0, 210, 38, 'F');

  let textoX = margem;
  if (dados.fotoUrl && dados.fotoUrl.startsWith('data:image/')) {
    try {
      const formato = dados.fotoUrl.includes('image/png') ? 'PNG' : 'JPEG';
      doc.addImage(dados.fotoUrl, formato, margem, 6, 26, 26);
      textoX = margem + 31;
    } catch {
      // ignora se imagem inválida
    }
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  const nomeLinhas = doc.splitTextToSize(dados.nome || 'Candidato', 210 - textoX - margem);
  doc.text(nomeLinhas[0] || 'Candidato', textoX, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  if (dados.cargoDesejado) {
    doc.text(`Objetivo: ${dados.cargoDesejado}`, textoX, 23);
  }

  doc.setFontSize(9.5);
  const contatoLinha = [
    dados.whatsapp ? `WhatsApp: ${dados.whatsapp}` : '',
    dados.email ? `E-mail: ${dados.email}` : '',
    dados.bairro ? `${dados.bairro} – Indaiatuba/SP` : 'Indaiatuba/SP',
  ]
    .filter(Boolean)
    .join('  |  ');
  const contatoQuebrado = doc.splitTextToSize(contatoLinha, 210 - textoX - margem);
  doc.text(contatoQuebrado.slice(0, 2), textoX, 30);

  y = 48;

  const tituloSecao = (titulo: string) => {
    verificarPagina(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(18, 51, 102);
    doc.text(titulo.toUpperCase(), margem, y);
    y += 1.5;
    doc.setDrawColor(18, 51, 102);
    doc.setLineWidth(0.5);
    doc.line(margem, y, 210 - margem, y);
    y += 6;
  };

  const paragrafo = (texto: string, negrito = false, tam = 10) => {
    if (!texto.trim()) return;
    doc.setFont('helvetica', negrito ? 'bold' : 'normal');
    doc.setFontSize(tam);
    doc.setTextColor(30, 41, 59);
    const linhas = doc.splitTextToSize(texto.trim(), larguraUtil);
    for (const linha of linhas) {
      verificarPagina(6);
      doc.text(linha, margem, y);
      y += tam * 0.48;
    }
    y += 3;
  };

  if (resumoProfissional?.trim()) {
    tituloSecao('Resumo Profissional');
    paragrafo(resumoProfissional);
  }

  if (dados.escolaridade?.trim()) {
    tituloSecao('Escolaridade');
    paragrafo(dados.escolaridade);
  }

  const empregosValidos = (dados.empregosAnteriores || []).filter(
    (e) => e.empresa?.trim() || e.cargo?.trim() || e.atividades?.trim()
  );
  if (empregosValidos.length > 0 || dados.experiencia?.trim()) {
    tituloSecao('Experiência Profissional');
    if (dados.experiencia?.trim()) {
      paragrafo(dados.experiencia);
    }
    for (const emp of empregosValidos) {
      const cabecalho = [emp.cargo, emp.empresa].filter(Boolean).join(' – ');
      if (cabecalho) paragrafo(cabecalho, true, 10.5);
      if (emp.periodo?.trim()) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(9.2);
        doc.setTextColor(71, 85, 105);
        verificarPagina(6);
        doc.text(emp.periodo.trim(), margem, y - 1);
        y += 4;
      }
      if (emp.atividades?.trim()) paragrafo(emp.atividades);
    }
  }

  if (dados.cursos?.trim()) {
    tituloSecao('Cursos e Qualificações');
    paragrafo(dados.cursos);
  }

  if (dados.habilidades?.trim()) {
    tituloSecao('Habilidades');
    paragrafo(dados.habilidades);
  }

  // Rodapé discreto
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Currículo gerado pelo Portal Comercial de Indaiatuba', margem, 290);

  doc.save(gerarNomeArquivoCurriculo(dados.nome));
}

export function montarTextoCurriculoWhatsApp(
  dados: CurriculoDadosForm,
  resumoProfissional: string,
  vagaTitulo?: string
): string {
  const linhas: string[] = [];
  if (vagaTitulo) {
    linhas.push(`Olá! Gostaria de me candidatar à vaga de *${vagaTitulo}*.`);
    linhas.push('');
  }
  linhas.push(`*CURRÍCULO – ${dados.nome}*`);
  if (dados.cargoDesejado) linhas.push(`Objetivo: ${dados.cargoDesejado}`);
  linhas.push(`Bairro/Cidade: ${dados.bairro ? `${dados.bairro}, ` : ''}Indaiatuba - SP`);
  if (dados.whatsapp) linhas.push(`WhatsApp: ${dados.whatsapp}`);
  if (dados.email) linhas.push(`E-mail: ${dados.email}`);
  if (resumoProfissional) {
    linhas.push('');
    linhas.push(`*Resumo:* ${resumoProfissional}`);
  }
  if (dados.escolaridade) {
    linhas.push('');
    linhas.push(`*Escolaridade:* ${dados.escolaridade}`);
  }
  const emps = (dados.empregosAnteriores || []).filter((e) => e.empresa || e.cargo);
  if (emps.length > 0 || dados.experiencia) {
    linhas.push('');
    linhas.push('*Experiência:*');
    if (dados.experiencia) linhas.push(dados.experiencia);
    for (const e of emps) {
      linhas.push(`• ${[e.cargo, e.empresa, e.periodo].filter(Boolean).join(' | ')}`);
      if (e.atividades) linhas.push(`  ${e.atividades}`);
    }
  }
  if (dados.cursos) {
    linhas.push('');
    linhas.push(`*Cursos:* ${dados.cursos}`);
  }
  if (dados.habilidades) {
    linhas.push('');
    linhas.push(`*Habilidades:* ${dados.habilidades}`);
  }
  return linhas.join('\n');
}
