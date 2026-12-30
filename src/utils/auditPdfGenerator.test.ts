import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTechnicalDossier, extractLiveMetrics, generateAuditPdf } from './auditPdfGenerator';
import { APP_VERSION, PWA_CACHE_SCHEMA_VERSION } from '../config/appMeta';
import { TeolearnState } from '../types/teolearn';

function makeMockState(): TeolearnState {
  return {
    version: 1,
    profile: {
      name: 'João Calvino',
      age: 32,
      experience: 'Estudante regular',
      selfKnowledge: 'avancado',
      readingDuration: '2a_a_5a',
      strongerTestament: 'NT',
      masteryFocus: ['novo_testamento', 'doutrina'],
      activeTrackId: 'track-1',
      algorithmRankTitle: 'Ferro III',
      algorithmRankReason: 'Início da jornada',
      goal: 'Aprofundamento',
      dailyMinutes: 15,
      category: 'Ferro',
      preferredDepth: 'Analítico',
      joinedAt: '2026-01-01',
      onboardingComplete: true,
      diagnosticComplete: true,
    },
    preferences: {
      theme: 'dark',
      fontSize: 'md',
      defaultTranslation: 'kja',
      readingViewMode: 'carrossel',
      density: 'equilibrada',
      paperTone: 'padrao',
      concentrationMode: false,
      glossaryPopovers: true,
      scripturePopovers: true,
      entityPopovers: true,
      originalWordPopovers: true,
      soundEffects: true,
      periodicReminders: true,
      reminderIntervalMinutes: 20,
      quietDuringReading: true,
      autoShowRewardModal: true,
      lessonPace: 'auto',
      fontFamily: 'editorial',
      fontScale: 1.0,
      lineHeight: 'normal',
      versesPerSlide: 1,
    },
    xp: 1250,
    streakDays: 7,
    lastActiveDate: '2026-12-26',
    minutesStudiedToday: 20,
    completedUnitIds: ['nt-mat-1', 'nt-mat-2'],
    readChapterIds: ['mat-1'],
    readingHistory: [],
    favorites: [],
    highlights: [],
    notes: [
      {
        id: 'n1',
        chapterId: 'mat-1',
        reference: 'Mateus 1:1',
        verseNumber: 1,
        text: 'Genealogia de Jesus Cristo, Filho de Davi.',
        createdAt: '2026-12-26',
      },
    ],
    attempts: [
      {
        id: 'att-1',
        questionId: 'q-1',
        category: 'Evangelhos',
        competency: 'compreensao',
        outcome: 'correct',
        selectedIndex: 0,
        timestamp: '2026-12-26T10:00:00Z',
        source: 'quiz',
      },
    ],
    reviews: [],
    unlockedAchievementIds: ['ach-first-step', 'ach-seven-days'],
    completedMissionIds: ['mis-1'],
    masteredTermIds: ['termo-1'],
    studiedCharacterIds: ['p-1'],
    studiedBookIds: ['mat'],
    exploredPerspectiveIds: [],
    readNotificationIds: [],
    interestedATGroups: [],
    xpHistory: [],
    fixationTestsCompleted: 1,
    sermons: [],
    journal: [],
    savedDiscoveries: [],
    classSimulations: [],
    giftAssessmentAnswers: {},
    truthMythAnswers: {},
    bookmarks: [
      {
        id: 'b1',
        chapterId: 'mat-1',
        verseNumber: 1,
        reference: 'Mateus 1:1',
        excerpt: 'Livro da genealogia...',
        color: 'gold',
        createdAt: '2026-12-26',
      },
    ],
  };
}

test('extractLiveMetrics extracts accurate information and synchronized version 0.4.0 from TeolearnState', () => {
  const state = makeMockState();
  const metrics = extractLiveMetrics(state, {
    isOnline: true,
    isInstalled: false,
    swStatus: 'offline_ready',
    cachedTranslationsCount: 2,
  });

  assert.equal(metrics.appVersion, APP_VERSION);
  assert.equal(metrics.cacheSchemaVersion, PWA_CACHE_SCHEMA_VERSION);
  assert.equal(metrics.userName, 'João Calvino');
  assert.equal(metrics.userAge, 32);
  assert.equal(metrics.xp, 1250);
  assert.equal(metrics.streakDays, 7);
  assert.equal(metrics.completedLessonsCount, 3);
  assert.equal(metrics.defaultTranslationShort, 'KJA');
  assert.equal(metrics.bookmarksCount, 1);
  assert.equal(metrics.notesCount, 1);
  assert.equal(metrics.achievementsUnlocked, 2);
  assert.equal(metrics.cachedTranslationsCount, 2);
  assert.ok(metrics.rankNumber >= 1 && metrics.rankNumber <= 8);
  assert.ok(metrics.dateGenerated.length >= 10);
});

test('buildTechnicalDossier distinguishes implemented, partially implemented, and in-development modules honestly', () => {
  const state = makeMockState();
  const dossier = buildTechnicalDossier(state, {
    isOnline: true,
    isInstalled: false,
    swStatus: 'offline_ready',
    cachedTranslationsCount: 1,
  });

  assert.equal(dossier.appName, 'Tevok');
  assert.equal(dossier.appVersion, APP_VERSION);
  assert.ok(dossier.sections.some((s) => s.title.includes('PWA')));
  assert.ok(dossier.sections.some((s) => s.title.includes('Vercel')));
  assert.ok(dossier.sections.some((s) => s.title.includes('LGPD')));
  assert.ok(dossier.sections.some((s) => s.title.includes('Criptografado')));
  assert.ok(dossier.sections.some((s) => s.title.includes('Não foi possível conectar')));
  assert.ok(dossier.moduleMatrix.some((m) => m.status === 'Implementado'));
  assert.ok(dossier.moduleMatrix.some((m) => m.status === 'Parcialmente implementado'));
  assert.ok(dossier.moduleMatrix.length >= 10);
  assert.ok(dossier.recentHistory.some((h) => h.version === '0.5.9'));
  assert.ok(dossier.recentHistory.some((h) => h.version === '0.4.2'));
  assert.ok(dossier.recentHistory.some((h) => h.version === '0.4.1'));
  assert.ok(dossier.recentHistory.some((h) => h.version === '0.4.0'));
  assert.ok(dossier.recentHistory.some((h) => h.version === '0.3.0'));
  assert.ok(dossier.recentHistory.some((h) => h.version === '0.2.0'));
  assert.ok(dossier.recentHistory.some((h) => h.version === '0.1.9'));
  assert.ok(dossier.recentHistory.some((h) => h.version === '0.1.7'));
  assert.ok(dossier.recentHistory.some((h) => h.version === '0.1.6'));
  assert.ok(dossier.recentHistory.some((h) => h.version === '0.1.5'));
  assert.ok(dossier.recentHistory.some((h) => h.version === '0.1.4'));
  assert.ok(dossier.recentHistory.some((h) => h.version === '0.1.3'));
  assert.ok(dossier.recentHistory.some((h) => h.version === '0.1.2'));
  assert.ok(dossier.recentHistory.some((h) => h.version === '0.1.1'));
});

test('generateAuditPdf constructs a valid multi-page jsPDF document with updated version without errors', () => {
  const state = makeMockState();
  const doc = generateAuditPdf(state, {
    isOnline: true,
    isInstalled: false,
    swStatus: 'offline_ready',
    cachedTranslationsCount: 1,
  });

  assert.ok(doc);
  const numPages = doc.getNumberOfPages();
  assert.ok(numPages >= 2, `Expected at least 2 pages, got ${numPages}`);

  const binaryOutput = doc.output();
  assert.ok(binaryOutput.startsWith('%PDF-'));
});
