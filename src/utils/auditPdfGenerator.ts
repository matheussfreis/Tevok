import { jsPDF } from 'jspdf';
import { TeolearnState } from '../types/teolearn';
import {
  AuditLiveMetrics,
  buildTechnicalDossier,
  extractLiveMetrics,
  ModuleCompletionStatus,
} from '../config/technicalDossierData';
import { PwaRuntimeSnapshot } from './pwaManager';

export type { AuditLiveMetrics };
export { extractLiveMetrics, buildTechnicalDossier };

function getStatusBadgeColor(status: ModuleCompletionStatus): [number, number, number] {
  switch (status) {
    case 'Implementado':
      return [21, 128, 61]; // emerald-700
    case 'Parcialmente implementado':
      return [180, 83, 9]; // amber-700
    case 'Em desenvolvimento':
      return [29, 78, 216]; // blue-700
    case 'Pendente':
      return [146, 64, 14]; // amber-800
    case 'Planejado':
    default:
      return [71, 85, 105]; // slate-600
  }
}

/**
 * Gera dinamicamente o Dossiê Técnico Oficial do Tevok em formato PDF (identidade Navy & Gold)
 * a partir da fonte única de verdade (buildTechnicalDossier) e do estado atual do aplicativo.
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

  let currentY = marginTop;

  const checkPageBreak = (neededHeight: number) => {
    if (currentY + neededHeight > pageHeight - marginBottom) {
      doc.addPage();
      currentY = marginTop + 8;
    }
  };

  // Identidade visual Navy & Gold
  const NAVY: [number, number, number] = [12, 24, 41];
  const GOLD: [number, number, number] = [176, 132, 39];
  const SLATE: [number, number, number] = [100, 116, 139];
  const DARK: [number, number, number] = [30, 41, 59];
  const LIGHT_BG: [number, number, number] = [245, 247, 250];
  const BORDER: [number, number, number] = [226, 232, 240];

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
    doc.setFontSize(8.3);
    const prefix = `• ${label}: `;
    const labelWidth = doc.getTextWidth(prefix);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    const firstLineMaxWidth = Math.max(40, contentWidth - 4 - labelWidth);
    const wrappedFirstPass = doc.splitTextToSize(value, firstLineMaxWidth);

    // If label is long, wrap value neatly below or split properly
    if (labelWidth > contentWidth * 0.48) {
      const valueLines = doc.splitTextToSize(value, contentWidth - 6);
      const totalHeight = 4.2 + valueLines.length * 3.8 + 1.4;
      checkPageBreak(totalHeight);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
      doc.text(`• ${label}:`, marginX + 2, currentY);
      currentY += 4;

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(DARK[0], DARK[1], DARK[2]);
      doc.text(valueLines, marginX + 5.5, currentY);
      currentY += valueLines.length * 3.8 + 1.4;
      return;
    }

    const restValue = wrappedFirstPass.length > 1 ? value.slice(wrappedFirstPass[0].length).trim() : '';
    const restLines = restValue ? doc.splitTextToSize(restValue, contentWidth - 6) : [];
    const totalHeight = 4 + restLines.length * 3.8 + 1.2;
    checkPageBreak(totalHeight);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
    doc.text(`• ${label}:`, marginX + 2, currentY);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(DARK[0], DARK[1], DARK[2]);
    doc.text(wrappedFirstPass[0] ?? '', marginX + 2 + labelWidth, currentY);
    currentY += 4;

    if (restLines.length > 0) {
      doc.text(restLines, marginX + 5.5, currentY);
      currentY += restLines.length * 3.8;
    }
    currentY += 1.2;
  };

  // ==================== CABEÇALHO OFICIAL (NAVY & GOLD) ====================
  doc.setFillColor(NAVY[0], NAVY[1], NAVY[2]);
  doc.rect(marginX, currentY, contentWidth, 26, 'F');

  doc.setFillColor(GOLD[0], GOLD[1], GOLD[2]);
  doc.rect(marginX, currentY + 24.5, contentWidth, 1.8, 'F');

  doc.setTextColor(GOLD[0], GOLD[1], GOLD[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(dossier.appName, marginX + 6, currentY + 9.5);

  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text(
    `VERSÃO OFICIAL ${dossier.appVersion} (${dossier.appStage.toUpperCase()}) · CACHE ${dossier.cacheSchemaVersion.toUpperCase()}`,
    marginX + 6,
    currentY + 15
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(203, 213, 225);
  doc.text(
    `Dossiê Técnico Oficial · Emissão: ${metrics.dateGenerated} · Em desenvolvimento desde ${dossier.devStartYear}`,
    marginX + 6,
    currentY + 20.5
  );

  currentY += 32;

  // Título do documento
  doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('DOSSIÊ TÉCNICO OFICIAL E AUDITORIA DO SISTEMA', marginX, currentY);
  currentY += 4.8;

  doc.setFontSize(8.6);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(SLATE[0], SLATE[1], SLATE[2]);
  doc.text(
    'Estado Atual, Arquitetura Online, Segurança, Salvamento Seguro, PWA e Matriz Verificável de Módulos',
    marginX,
    currentY
  );
  currentY += 5.5;

  // Cartão de Métricas Reais do Dispositivo e Ambiente
  doc.setFillColor(LIGHT_BG[0], LIGHT_BG[1], LIGHT_BG[2]);
  doc.roundedRect(marginX, currentY, contentWidth, 35, 2, 2, 'F');
  doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
  doc.roundedRect(marginX, currentY, contentWidth, 35, 2, 2, 'D');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.3);
  doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
  doc.text('MÉTRICAS REAIS DO APLICATIVO & DISPOSITIVO NO MOMENTO DA EMISSÃO', marginX + 4, currentY + 5.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(DARK[0], DARK[1], DARK[2]);

  const col1X = marginX + 4;
  doc.text(`Versão Oficial: ${metrics.appVersion} (ant.: ${metrics.previousVersion})`, col1X, currentY + 11);
  doc.text(`Usuário: ${metrics.userName}${metrics.userAge > 0 ? ` (${metrics.userAge} anos)` : ''}`, col1X, currentY + 16);
  doc.text(`Rank Atual: Rank ${metrics.rankNumber} — ${metrics.rankTitle}`, col1X, currentY + 21);
  doc.text(`XP Acumulado: ${metrics.xp.toLocaleString('pt-BR')} XP`, col1X, currentY + 26);
  doc.text(`Conectividade: ${metrics.isOnline ? 'Conectado' : 'Sem conexão'}`, col1X, currentY + 31);

  const col2X = marginX + 68;
  doc.text(`Ofensiva Diária: ${metrics.streakDays} dia(s)`, col2X, currentY + 11);
  doc.text(`Lições/Missões: ${metrics.completedLessonsCount}`, col2X, currentY + 16);
  doc.text(`Quizzes Respondidos: ${metrics.totalQuizzesAttempted}`, col2X, currentY + 21);
  doc.text(`Retenção: ${metrics.retentionRate}% (${metrics.retentionLabel})`, col2X, currentY + 26);
  doc.text(`PWA: ${metrics.isInstalledPwa ? 'Instalado (Standalone)' : 'Navegador'}`, col2X, currentY + 31);

  const col3X = marginX + 128;
  doc.text(`Tradução Padrão: ${metrics.defaultTranslationShort}`, col3X, currentY + 11);
  doc.text(`Marcadores: ${metrics.bookmarksCount}`, col3X, currentY + 16);
  doc.text(`Anotações: ${metrics.notesCount}`, col3X, currentY + 21);
  doc.text(`Conquistas: ${metrics.achievementsUnlocked}`, col3X, currentY + 26);
  doc.text(`Esquema Cache: ${metrics.cacheSchemaVersion}`, col3X, currentY + 31);

  currentY += 40;

  // ==================== SEÇÕES TÉCNICAS DINÂMICAS ====================
  for (const section of dossier.sections) {
    renderSectionHeader(section.number, section.title);
    for (const bullet of section.bullets) {
      renderBullet(bullet.label, bullet.value);
    }
  }

  // ==================== SEÇÃO 10: MATRIZ HONESTA DE CONCLUSÃO ====================
  const matrixSectionNum = dossier.sections.length + 1;
  renderSectionHeader(matrixSectionNum, 'Estado de Conclusão por Módulo (Auditoria Verificável)');

  for (const entry of dossier.moduleMatrix) {
    const notesLines = doc.splitTextToSize(entry.notes, contentWidth - 8);
    const blockHeight = 5.5 + notesLines.length * 3.6 + 2.5;
    checkPageBreak(blockHeight);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.3);
    doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
    doc.text(entry.moduleName, marginX + 2, currentY);

    const badgeColor = getStatusBadgeColor(entry.status);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(badgeColor[0], badgeColor[1], badgeColor[2]);
    doc.text(`[${entry.status.toUpperCase()}]`, marginX + contentWidth - 2, currentY, { align: 'right' });

    currentY += 3.8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.9);
    doc.setTextColor(SLATE[0], SLATE[1], SLATE[2]);
    doc.text(notesLines, marginX + 4, currentY);
    currentY += notesLines.length * 3.6 + 2;
  }

  // ==================== SEÇÃO 11: HISTÓRICO RESUMIDO & PARECER ====================
  const historySectionNum = matrixSectionNum + 1;
  renderSectionHeader(historySectionNum, 'Histórico Resumido de Versões e Parecer Técnico');

  for (const rel of dossier.recentHistory) {
    renderBullet(`Versão ${rel.version} (${rel.date})`, rel.summary);
  }

  currentY += 1.5;
  renderParagraph(dossier.closingOpinion, 8.3, 4);

  // Quadro de assinatura oficial
  checkPageBreak(20);
  currentY += 2;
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
  doc.setFontSize(7.6);
  doc.setTextColor(SLATE[0], SLATE[1], SLATE[2]);
  doc.text(
    `${dossier.copyrightFull} · Gerado dinamicamente em ${metrics.dateGenerated}.`,
    marginX + 4,
    currentY + 11.2
  );

  // ==================== CABEÇALHOS E RODAPÉS EM TODAS AS PÁGINAS ====================
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);

    if (i > 1) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.4);
      doc.setTextColor(SLATE[0], SLATE[1], SLATE[2]);
      doc.text(`${dossier.appName} · Dossiê Técnico Oficial v${dossier.appVersion}`, marginX, 10);
      doc.text(`Emissão: ${metrics.dateGenerated}`, marginX + contentWidth, 10, { align: 'right' });

      doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
      doc.setLineWidth(0.2);
      doc.line(marginX, 12, marginX + contentWidth, 12);
    }

    doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
    doc.setLineWidth(0.2);
    doc.line(marginX, pageHeight - 12, marginX + contentWidth, pageHeight - 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(SLATE[0], SLATE[1], SLATE[2]);
    doc.text(`${dossier.copyright} · Versão ${dossier.appVersion}`, marginX, pageHeight - 7);
    doc.text(`Página ${i} de ${totalPages}`, marginX + contentWidth, pageHeight - 7, { align: 'right' });
  }

  return doc;
}

/**
 * Dispara o download direto do Dossiê Técnico PDF atualizado,
 * compatível com navegadores desktop e dispositivos móveis.
 */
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
