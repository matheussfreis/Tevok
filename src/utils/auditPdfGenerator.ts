import { jsPDF } from 'jspdf';
import { TeolearnState } from '../types/teolearn';
import {
  AuditLiveMetrics,
  buildTechnicalDossier,
  DUPLICATION_AUDIT_ENTRIES,
  extractLiveMetrics,
  MODULE_DETAILED_DOSSIER,
  ModuleCompletionStatus,
  REORGANIZATION_OPPORTUNITIES,
  REQUIRED_ENV_VAR_NAMES,
} from '../config/technicalDossierData';
import { PwaRuntimeSnapshot } from './pwaManager';
import { runPedagogicalAudit } from './pedagogicalValidator';
import { ALL_66_BOOKS_CURRICULUM_MATRIX } from '../data/curriculumAudit';

export type { AuditLiveMetrics };
export { extractLiveMetrics, buildTechnicalDossier };

function getStatusBadgeColor(status: ModuleCompletionStatus): [number, number, number] {
  switch (status) {
    case 'Implementado':
      return [21, 128, 61];
    case 'Parcialmente implementado':
      return [180, 83, 9];
    case 'Em desenvolvimento':
      return [29, 78, 216];
    case 'Pendente':
      return [146, 64, 14];
    case 'Planejado':
    default:
      return [71, 85, 105];
  }
}

/**
 * Gera dinamicamente o Dossiê Técnico Oficial completo do Tevok em PDF (100% client-side,
 * identidade Navy & Gold): Capa, Sumário, Dossiê Geral, Variáveis de Ambiente (somente nomes),
 * Arquitetura, Dossiê Individual de Módulos, Matriz de Conclusão, Mapeamento de Duplicações,
 * Oportunidades de Reorganização, Histórico de Versões e Parecer Técnico.
 */
export function generateAuditPdf(
  state: TeolearnState,
  pwaSnapshot?: Partial<PwaRuntimeSnapshot>,
  now: Date = new Date()
): jsPDF {
  const dossier = buildTechnicalDossier(state, pwaSnapshot, now);
  const { metrics } = dossier;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 14;
  const marginTop = 16;
  const marginBottom = 18;
  const contentWidth = pageWidth - marginX * 2; // 182mm

  const NAVY: [number, number, number] = [12, 24, 41];
  const GOLD: [number, number, number] = [176, 132, 39];
  const SLATE: [number, number, number] = [100, 116, 139];
  const DARK: [number, number, number] = [30, 41, 59];
  const LIGHT_BG: [number, number, number] = [245, 247, 250];
  const BORDER: [number, number, number] = [226, 232, 240];

  // ==================== PÁGINA 1: CAPA ====================
  doc.setFillColor(NAVY[0], NAVY[1], NAVY[2]);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  doc.setFillColor(GOLD[0], GOLD[1], GOLD[2]);
  doc.rect(0, 0, pageWidth, 5, 'F');
  doc.rect(marginX, 118, 42, 1.8, 'F');

  doc.setTextColor(GOLD[0], GOLD[1], GOLD[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('DOCUMENTO TÉCNICO E FUNCIONAL OFICIAL', marginX, 74);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(34);
  doc.text(dossier.appName, marginX, 92);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(14);
  doc.setTextColor(226, 232, 240);
  doc.text('Dossiê Técnico Completo, Arquitetura e Auditoria', marginX, 106);

  doc.setFontSize(10.5);
  doc.setTextColor(203, 213, 225);
  const coverDesc = doc.splitTextToSize(
    'Inventário fiel do código, documentação detalhada por módulo, integrações reais, mapeamento de duplicações, oportunidades de reorganização e histórico oficial de versões.',
    contentWidth - 20
  );
  doc.text(coverDesc, marginX, 132);

  // Meta card on cover
  doc.setFillColor(18, 34, 56);
  doc.roundedRect(marginX, 198, contentWidth, 52, 3, 3, 'F');
  doc.setDrawColor(GOLD[0], GOLD[1], GOLD[2]);
  doc.setLineWidth(0.35);
  doc.roundedRect(marginX, 198, contentWidth, 52, 3, 3, 'D');

  doc.setFontSize(9);
  doc.setTextColor(GOLD[0], GOLD[1], GOLD[2]);
  doc.setFont('helvetica', 'bold');
  doc.text('DADOS DA EMISSÃO', marginX + 8, 209);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(241, 245, 249);
  doc.setFontSize(9.5);
  doc.text(`Versão Oficial: ${dossier.appVersion} (${dossier.appStage})`, marginX + 8, 219);
  doc.text(`Versão Anterior: ${dossier.previousVersion}`, marginX + 8, 227);
  doc.text(`Esquema de Cache PWA: ${dossier.cacheSchemaVersion}`, marginX + 8, 235);
  doc.text(`Data de Geração: ${metrics.dateGenerated}`, marginX + 8, 243);

  doc.text(`Módulos Documentados: ${MODULE_DETAILED_DOSSIER.length}`, marginX + 100, 219);
  doc.text(`Duplicações Auditadas: ${DUPLICATION_AUDIT_ENTRIES.length}`, marginX + 100, 227);
  doc.text(`Versões no Histórico: ${dossier.recentHistory.length}`, marginX + 100, 235);
  doc.text(`Conectividade na Emissão: ${metrics.isOnline ? 'Conectado' : 'Sem conexão'}`, marginX + 100, 243);

  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(dossier.copyrightFull, marginX, 276);

  // ==================== PÁGINAS DE CONTEÚDO ====================
  doc.addPage();
  let currentY = marginTop + 8;

  const checkPageBreak = (neededHeight: number) => {
    if (currentY + neededHeight > pageHeight - marginBottom) {
      doc.addPage();
      currentY = marginTop + 8;
    }
  };

  const renderSectionHeader = (num: number, title: string) => {
    checkPageBreak(15);
    currentY += 3.5;

    doc.setFillColor(GOLD[0], GOLD[1], GOLD[2]);
    doc.roundedRect(marginX, currentY, 6.2, 6.2, 1.2, 1.2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(String(num), marginX + 3.1, currentY + 4.3, { align: 'center' });

    doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text(title.toUpperCase(), marginX + 9, currentY + 4.5);

    currentY += 7.2;

    doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
    doc.setLineWidth(0.3);
    doc.line(marginX, currentY, marginX + contentWidth, currentY);
    currentY += 3.8;
  };

  const renderParagraph = (text: string, fontSize = 8.4, spacingAfter = 3.2) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(DARK[0], DARK[1], DARK[2]);

    const lines = doc.splitTextToSize(text, contentWidth);
    const height = lines.length * (fontSize * 0.43);
    checkPageBreak(height + spacingAfter);

    doc.text(lines, marginX, currentY);
    currentY += height + spacingAfter;
  };

  const renderBullet = (label: string, value: string) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    const prefix = `• ${label}: `;
    const labelWidth = doc.getTextWidth(prefix);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);

    if (labelWidth > contentWidth * 0.45) {
      const valueLines = doc.splitTextToSize(value, contentWidth - 6);
      checkPageBreak(4.2 + valueLines.length * 3.7 + 1.4);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
      doc.text(`• ${label}:`, marginX + 2, currentY);
      currentY += 3.9;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(DARK[0], DARK[1], DARK[2]);
      doc.text(valueLines, marginX + 5.5, currentY);
      currentY += valueLines.length * 3.7 + 1.4;
      return;
    }

    const firstLineMaxWidth = Math.max(40, contentWidth - 4 - labelWidth);
    const wrappedFirstPass = doc.splitTextToSize(value, firstLineMaxWidth);
    const restValue = wrappedFirstPass.length > 1 ? value.slice(wrappedFirstPass[0].length).trim() : '';
    const restLines = restValue ? doc.splitTextToSize(restValue, contentWidth - 6) : [];
    checkPageBreak(4 + restLines.length * 3.7 + 1.2);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
    doc.text(`• ${label}:`, marginX + 2, currentY);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(DARK[0], DARK[1], DARK[2]);
    doc.text(wrappedFirstPass[0] ?? '', marginX + 2 + labelWidth, currentY);
    currentY += 3.9;

    if (restLines.length > 0) {
      doc.text(restLines, marginX + 5.5, currentY);
      currentY += restLines.length * 3.7;
    }
    currentY += 1.2;
  };

  // ==================== SUMÁRIO ====================
  doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('SUMÁRIO', marginX, currentY);
  currentY += 6;

  doc.setFillColor(LIGHT_BG[0], LIGHT_BG[1], LIGHT_BG[2]);
  doc.roundedRect(marginX, currentY, contentWidth, 50, 2, 2, 'F');
  doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
  doc.roundedRect(marginX, currentY, contentWidth, 50, 2, 2, 'D');

  const tocItems = [
    ...dossier.sections.map((s) => `${s.number}. ${s.title}`),
    `${dossier.sections.length + 1}. Variáveis de Ambiente (somente nomes)`,
    `${dossier.sections.length + 2}. Dossiê Individual dos Módulos`,
    `${dossier.sections.length + 3}. Estado de Conclusão por Módulo`,
    `${dossier.sections.length + 4}. Mapeamento de Funcionalidades Repetidas`,
    `${dossier.sections.length + 5}. Oportunidades de Reorganização e Recomendações`,
    `${dossier.sections.length + 6}. Histórico Resumido de Versões e Parecer Técnico`,
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(DARK[0], DARK[1], DARK[2]);
  const mid = Math.ceil(tocItems.length / 2);
  tocItems.slice(0, mid).forEach((item, idx) => {
    const line = doc.splitTextToSize(item, contentWidth / 2 - 8)[0];
    doc.text(line, marginX + 4, currentY + 6.5 + idx * 5.2);
  });
  tocItems.slice(mid).forEach((item, idx) => {
    const line = doc.splitTextToSize(item, contentWidth / 2 - 8)[0];
    doc.text(line, marginX + contentWidth / 2 + 2, currentY + 6.5 + idx * 5.2);
  });
  currentY += 56;

  // Cartão de métricas reais
  doc.setFillColor(LIGHT_BG[0], LIGHT_BG[1], LIGHT_BG[2]);
  doc.roundedRect(marginX, currentY, contentWidth, 30, 2, 2, 'F');
  doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
  doc.roundedRect(marginX, currentY, contentWidth, 30, 2, 2, 'D');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
  doc.text('MÉTRICAS REAIS NO MOMENTO DA EMISSÃO', marginX + 4, currentY + 5.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(DARK[0], DARK[1], DARK[2]);
  doc.text(`Versão: ${metrics.appVersion} (ant. ${metrics.previousVersion})`, marginX + 4, currentY + 11);
  doc.text(`Rank: ${metrics.rankNumber} — ${metrics.rankTitle}`, marginX + 4, currentY + 16);
  doc.text(`XP: ${metrics.xp.toLocaleString('pt-BR')} XP`, marginX + 4, currentY + 21);
  doc.text(`Conectividade: ${metrics.isOnline ? 'Conectado' : 'Sem conexão'}`, marginX + 4, currentY + 26);

  doc.text(`Ofensiva: ${metrics.streakDays} dia(s)`, marginX + 68, currentY + 11);
  doc.text(`Lições/Missões: ${metrics.completedLessonsCount}`, marginX + 68, currentY + 16);
  doc.text(`Quizzes: ${metrics.totalQuizzesAttempted}`, marginX + 68, currentY + 21);
  doc.text(`PWA: ${metrics.isInstalledPwa ? 'Instalado' : 'Navegador'}`, marginX + 68, currentY + 26);

  doc.text(`Tradução padrão: ${metrics.defaultTranslationShort}`, marginX + 128, currentY + 11);
  doc.text(`Anotações: ${metrics.notesCount}`, marginX + 128, currentY + 16);
  doc.text(`Conquistas: ${metrics.achievementsUnlocked}`, marginX + 128, currentY + 21);
  doc.text(`Cache PWA: ${metrics.cacheSchemaVersion}`, marginX + 128, currentY + 26);
  currentY += 35;

  // ==================== SEÇÕES GERAIS ====================
  for (const section of dossier.sections) {
    renderSectionHeader(section.number, section.title);
    for (const bullet of section.bullets) {
      renderBullet(bullet.label, bullet.value);
    }
  }

  // ==================== VARIÁVEIS DE AMBIENTE ====================
  let nextNum = dossier.sections.length + 1;
  renderSectionHeader(nextNum, 'Variáveis de Ambiente Necessárias (Somente Nomes)');
  renderParagraph(
    'Nenhum valor secreto ou credencial privada é incluído neste documento. Configure as chaves públicas correspondentes no provedor de hospedagem:',
    8,
    2.5
  );
  renderParagraph(REQUIRED_ENV_VAR_NAMES.join('  ·  '), 8, 3);

  // ==================== DOSSIÊ INDIVIDUAL DE CADA MÓDULO ====================
  nextNum += 1;
  renderSectionHeader(nextNum, 'Dossiê Individual dos Módulos');
  for (const mod of MODULE_DETAILED_DOSSIER) {
    const bodyText = `Arquivos: ${mod.files} | Funcionalidades: ${mod.features} | Persistência: ${mod.persistence} | Integrações: ${mod.integrations} | Observações: ${mod.notes}`;
    const bodyLines = doc.splitTextToSize(bodyText, contentWidth - 6);
    checkPageBreak(6 + bodyLines.length * 3.5 + 3);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
    doc.text(`${mod.name} (${mod.category})`, marginX + 2, currentY);

    const badgeColor = getStatusBadgeColor(mod.status);
    doc.setFontSize(7);
    doc.setTextColor(badgeColor[0], badgeColor[1], badgeColor[2]);
    doc.text(`[${mod.status.toUpperCase()}]`, marginX + contentWidth - 2, currentY, { align: 'right' });

    currentY += 3.8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(DARK[0], DARK[1], DARK[2]);
    doc.text(bodyLines, marginX + 4, currentY);
    currentY += bodyLines.length * 3.5 + 2.4;
  }

  // ==================== MATRIZ DE CONCLUSÃO ====================
  nextNum += 1;
  renderSectionHeader(nextNum, 'Estado de Conclusão por Módulo (Auditoria Verificável)');
  for (const entry of dossier.moduleMatrix) {
    const notesLines = doc.splitTextToSize(entry.notes, contentWidth - 8);
    checkPageBreak(5.5 + notesLines.length * 3.6 + 2.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
    doc.text(entry.moduleName, marginX + 2, currentY);

    const badgeColor = getStatusBadgeColor(entry.status);
    doc.setFontSize(7);
    doc.setTextColor(badgeColor[0], badgeColor[1], badgeColor[2]);
    doc.text(`[${entry.status.toUpperCase()}]`, marginX + contentWidth - 2, currentY, { align: 'right' });

    currentY += 3.8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.7);
    doc.setTextColor(SLATE[0], SLATE[1], SLATE[2]);
    doc.text(notesLines, marginX + 4, currentY);
    currentY += notesLines.length * 3.6 + 2;
  }

  // ==================== MAPEAMENTO DE DUPLICAÇÕES ====================
  nextNum += 1;
  renderSectionHeader(nextNum, 'Mapeamento de Funcionalidades Repetidas');
  for (const dup of DUPLICATION_AUDIT_ENTRIES) {
    renderBullet(
      `${dup.area} (Risco ${dup.risk})`,
      `${dup.diagnosis} Arquivos: ${dup.files}. Recomendação: ${dup.recommendation}`
    );
  }

  // ==================== OPORTUNIDADES DE REORGANIZAÇÃO ====================
  nextNum += 1;
  renderSectionHeader(nextNum, 'Oportunidades de Reorganização e Recomendações Técnicas');
  renderParagraph(
    'Nota: As oportunidades abaixo estão documentadas para decisão futura e não foram aplicadas automaticamente.',
    7.9,
    2.2
  );
  REORGANIZATION_OPPORTUNITIES.forEach((rec, idx) => {
    renderBullet(`Recomendação ${idx + 1}`, rec);
  });

  // ==================== AUDITORIA PEDAGÓGICA (66 LIVROS) ====================
  const pedAudit = runPedagogicalAudit();
  nextNum += 1;
  renderSectionHeader(nextNum, 'Auditoria Curricular dos 66 Livros (v0.3.0)');
  renderParagraph(
    `Resumo estrutural: ${pedAudit.totalBooks} livros (${pedAudit.otBooksCount} AT / ${pedAudit.ntBooksCount} NT), ${pedAudit.totalLessons} aulas (${pedAudit.otLessonsCount} AT / ${pedAudit.ntLessonsCount} NT), ${pedAudit.validRefsCount}/${pedAudit.totalLessons} referências bíblicas válidas (${pedAudit.invalidRefsCount} inválidas), ${pedAudit.duplicateIdsCount} IDs duplicados e ${pedAudit.duplicateTitlesCount} títulos duplicados. Cobertura média honesta: ${pedAudit.averageCoveragePercent}% (teto de 96% pré-revisão editorial humana).`,
    7.9,
    2.4
  );
  const flaggedBooks = ALL_66_BOOKS_CURRICULUM_MATRIX.filter(
    (b) => b.editorialStatus !== 'IMPLEMENTADO' || b.identifiedGaps.length > 0
  );
  if (flaggedBooks.length > 0) {
    for (const fb of flaggedBooks) {
      renderBullet(
        `${fb.name} (${fb.testament} · ${fb.existingLessonCount} aulas · ${fb.coverage.overallPercent}%)`,
        `[${fb.editorialStatus}] ${fb.identifiedGaps.join('; ')}`
      );
    }
  }

  // ==================== HISTÓRICO E PARECER ====================
  nextNum += 1;
  renderSectionHeader(nextNum, 'Histórico Resumido de Versões e Parecer Técnico');
  for (const rel of dossier.recentHistory) {
    renderBullet(`Versão ${rel.version} (${rel.date})`, rel.summary);
  }

  currentY += 1.5;
  renderParagraph(dossier.closingOpinion, 8.2, 4);

  checkPageBreak(20);
  doc.setFillColor(LIGHT_BG[0], LIGHT_BG[1], LIGHT_BG[2]);
  doc.roundedRect(marginX, currentY, contentWidth, 16, 2, 2, 'F');
  doc.setDrawColor(GOLD[0], GOLD[1], GOLD[2]);
  doc.setLineWidth(0.35);
  doc.roundedRect(marginX, currentY, contentWidth, 16, 2, 2, 'D');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.4);
  doc.setTextColor(GOLD[0], GOLD[1], GOLD[2]);
  doc.text(`DOCUMENTO TÉCNICO OFICIAL · ${dossier.appName} v${dossier.appVersion}`, marginX + 4, currentY + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(SLATE[0], SLATE[1], SLATE[2]);
  doc.text(
    `${dossier.copyrightFull} · Gerado dinamicamente em ${metrics.dateGenerated}.`,
    marginX + 4,
    currentY + 11.2
  );

  // ==================== CABEÇALHOS E RODAPÉS (EXCETO CAPA) ====================
  const totalPages = doc.getNumberOfPages();
  for (let i = 2; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    doc.setTextColor(SLATE[0], SLATE[1], SLATE[2]);
    doc.text(`${dossier.appName} · Dossiê Técnico Oficial v${dossier.appVersion}`, marginX, 10);
    doc.text(`Emissão: ${metrics.dateGenerated}`, marginX + contentWidth, 10, { align: 'right' });

    doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
    doc.setLineWidth(0.2);
    doc.line(marginX, 12, marginX + contentWidth, 12);

    doc.line(marginX, pageHeight - 12, marginX + contentWidth, pageHeight - 12);
    doc.setFontSize(7);
    doc.text(`${dossier.copyright} · Versão ${dossier.appVersion}`, marginX, pageHeight - 7);
    doc.text(`Página ${i - 1} de ${totalPages - 1}`, marginX + contentWidth, pageHeight - 7, { align: 'right' });
  }

  return doc;
}

export function downloadAuditPdf(
  state: TeolearnState,
  pwaSnapshot?: Partial<PwaRuntimeSnapshot>,
  filename?: string
): string {
  const dossier = buildTechnicalDossier(state, pwaSnapshot);
  const doc = generateAuditPdf(state, pwaSnapshot);
  const finalName = filename || `Tevok-Dossie-Tecnico-v${dossier.appVersion}.pdf`;

  try {
    doc.save(finalName);
  } catch {
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const blob = doc.output('blob');
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = finalName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    }
  }

  return finalName;
}
