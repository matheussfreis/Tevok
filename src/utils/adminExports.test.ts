import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADMIN_REPORT_CATALOG,
  buildAdminReportDataset,
  buildReportCsvString,
  buildReportJsonString,
  buildReportPdfBytes,
  buildReportXlsxBytes,
  BuildReportInput,
} from './adminExports';
import { DEFAULT_PUBLIC_APP_CONFIG } from '../services/adminConfigService';
import { aggregateAnalyticsByPeriod, AnalyticsUserDailyDoc } from './analyticsAggregation';

function buildFixtureInput(): BuildReportInput {
  const analyticsRows: AnalyticsUserDailyDoc[] = [
    {
      docId: '2026-12-27_userA',
      dateKey: '2026-12-27',
      ownerUid: 'userA',
      updatedAtIso: '2026-12-27T10:00:00.000Z',
      modules: {
        biblia: { opens: 4, starts: 3, completes: 2, abandons: 0, returns: 1, features: { carousel: 2 } },
        formacao_crista: { opens: 2, starts: 2, completes: 1, abandons: 0, returns: 0, features: {} },
        colecionaveis: { opens: 3, starts: 2, completes: 2, abandons: 0, returns: 1, features: {} },
      },
    },
    {
      docId: '2026-12-26_userA',
      dateKey: '2026-12-26',
      ownerUid: 'userA',
      updatedAtIso: '2026-12-26T14:00:00.000Z',
      modules: {
        biblia: { opens: 2, starts: 2, completes: 2, abandons: 0, returns: 1, features: {} },
      },
    },
  ];

  const analyticsSummary = aggregateAnalyticsByPeriod(analyticsRows, '30d', '2026-12-27');

  return {
    reportType: 'geral',
    period: '30d',
    detailLevel: 'padrao',
    analyticsSummary,
    users: [
      {
        uid: 'uid_secret_alpha_123',
        displayName: 'Estudante Exemplo',
        activeProfileSlot: 'slot_1',
        isAdmin: false,
        accountStatus: 'active',
        schemaVersion: 2,
        consentVersion: '2026.1',
        createdAtIso: '2026-12-01T12:00:00.000Z',
        updatedAtIso: '2026-12-27T10:00:00.000Z',
      },
    ],
    leaderboardEntries: [
      {
        displayName: 'Estudante Exemplo',
        xp: 1240,
        rankBadgeLabel: 'Ferro III',
        rankTitle: 'Ferro III',
        achievementsCount: 18,
        completedLessons: 14,
        readChapters: 22,
        streakDays: 7,
      },
    ],
    appConfig: DEFAULT_PUBLIC_APP_CONFIG,
    sessionLogs: [
      {
        id: 'sess-1',
        timestampIso: '2026-12-27T09:00:00.000Z',
        category: 'firestore',
        module: 'sync',
        severity: 'warn',
        message: 'Tentativa transitória de sincronização para usuario@sigilo.com',
        technicalDetails: 'Bearer token_secreto_123',
        source: 'session',
      },
    ],
    persistentErrors: [
      {
        id: 'err-1',
        timestampIso: '2026-12-27T08:00:00.000Z',
        category: 'runtime',
        module: 'bibleLibrary',
        severity: 'error',
        message: 'Timeout controlado ao baixar tradução',
        status: 'open',
        appVersion: '0.4.9',
      },
    ],
    auditLogs: [
      {
        id: 'log-1',
        actorUid: 'admin_uid_1',
        category: 'modules',
        module: 'atlas',
        severity: 'info',
        action: 'set_module_governance_state',
        settingKey: 'moduleStates.atlas',
        previousValue: 'active',
        nextValue: 'maintenance',
        result: 'success',
        summary: 'Ativou manutenção temporária no Atlas.',
        createdAtIso: '2026-12-27T08:30:00.000Z',
      },
    ],
  };
}

test('ADMIN_REPORT_CATALOG defines 22 distinct reports and every report builds valid 4-format exports', () => {
  assert.equal(ADMIN_REPORT_CATALOG.length, 22);
  const base = buildFixtureInput();

  for (const def of ADMIN_REPORT_CATALOG) {
    const dataset = buildAdminReportDataset({
      ...base,
      reportType: def.id,
    });

    assert.equal(dataset.reportId, def.id);
    assert.ok(dataset.columns.length > 0, `Report ${def.id} must have columns`);
    assert.ok(dataset.summaryKpis.length > 0, `Report ${def.id} must have KPIs`);

    // 1. PDF (%PDF- signature)
    const pdfBytes = buildReportPdfBytes(dataset);
    assert.ok(pdfBytes instanceof Uint8Array);
    assert.ok(pdfBytes.byteLength > 500, `PDF too small for ${def.id}`);
    const pdfHead = new TextDecoder().decode(pdfBytes.slice(0, 5));
    assert.equal(pdfHead, '%PDF-', `Invalid PDF signature for ${def.id}`);

    // 2. XLSX (ZIP PK\x03\x04 signature + UTF-8 OOXML files)
    const xlsxBytes = buildReportXlsxBytes(dataset);
    assert.ok(xlsxBytes instanceof Uint8Array);
    assert.equal(xlsxBytes[0], 0x50, `Invalid XLSX ZIP magic byte 0 for ${def.id}`);
    assert.equal(xlsxBytes[1], 0x4b, `Invalid XLSX ZIP magic byte 1 for ${def.id}`);
    assert.equal(xlsxBytes[2], 0x03, `Invalid XLSX ZIP magic byte 2 for ${def.id}`);
    assert.equal(xlsxBytes[3], 0x04, `Invalid XLSX ZIP magic byte 3 for ${def.id}`);

    // 3. CSV (UTF-8 BOM + header row)
    const csv = buildReportCsvString(dataset);
    assert.ok(csv.startsWith('\uFEFF'), `CSV missing UTF-8 BOM for ${def.id}`);
    assert.ok(csv.includes(dataset.columns[0].label), `CSV missing header for ${def.id}`);

    // 4. JSON (valid JSON with schemaVersion & records)
    const jsonRaw = buildReportJsonString(dataset);
    const parsed = JSON.parse(jsonRaw) as {
      schemaVersion: string;
      reportId: string;
      records: unknown[];
    };
    assert.equal(parsed.schemaVersion, '1.1');
    assert.equal(parsed.reportId, def.id);
    assert.ok(Array.isArray(parsed.records));
  }
});

test('XLSX export preserves Portuguese UTF-8 accents intact in sharedStrings and LGPD excludes private diary/PII', () => {
  const base = buildFixtureInput();

  // Check XLSX contains Portuguese accented strings cleanly encoded in UTF-8 inside the uncompressed/store ZIP entries
  const geralDataset = buildAdminReportDataset({ ...base, reportType: 'geral' });
  const xlsxBytes = buildReportXlsxBytes(geralDataset);
  const xlsxText = new TextDecoder('utf-8').decode(xlsxBytes);
  assert.ok(xlsxText.includes('xl/sharedStrings.xml'));
  assert.ok(xlsxText.includes('xl/worksheets/sheet1.xml'));
  assert.ok(xlsxText.includes('xl/worksheets/sheet2.xml'));
  assert.ok(xlsxText.includes('Relatório Geral'), 'XLSX must preserve accented Portuguese text');

  // Check LGPD privacy: error report must never leak email or bearer token
  const errorsDataset = buildAdminReportDataset({ ...base, reportType: 'erros' });
  const errorsJson = buildReportJsonString(errorsDataset);
  assert.equal(errorsJson.includes('usuario@sigilo.com'), false);
  assert.equal(errorsJson.includes('token_secreto_123'), false);

  // Check Formação Cristã report never exposes diary keys
  const fcDataset = buildAdminReportDataset({ ...base, reportType: 'formacao_crista' });
  const fcJson = buildReportJsonString(fcDataset).toLowerCase();
  assert.equal(fcJson.includes('christianformationdiary'), false);
  assert.equal(fcJson.includes('diários privados'), true); // only in methodology note explaining exclusion
});
