import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildLessonResumeScope,
  clearLessonResumeStep,
  getLastResumedLessonForTestament,
  getLessonResumeStep,
  saveLessonResumeStep,
} from './lessonResume';

const ROOT_DIR = path.resolve(process.cwd());

test('buildLessonResumeScope isolates accounts and profile slots cleanly', () => {
  assert.equal(buildLessonResumeScope('uid-abc', 'slot_1'), 'uid-abc:slot_1');
  assert.equal(buildLessonResumeScope(null, null), 'guest:default');
  assert.equal(buildLessonResumeScope('uid-abc', undefined), 'uid-abc:default');
  assert.equal(buildLessonResumeScope('uid-a', 'slot_2') !== buildLessonResumeScope('uid-b', 'slot_2'), true);
});

test('lessonResume helpers behave safely when window/localStorage is unavailable (Node env)', () => {
  const scope = buildLessonResumeScope('test-uid', 'slot_1');
  assert.equal(getLessonResumeStep(scope, 'ot-gen-01'), 0);
  assert.equal(getLastResumedLessonForTestament(scope, 'AT'), null);
  assert.doesNotThrow(() => saveLessonResumeStep(scope, 'ot-gen-01', 3));
  assert.doesNotThrow(() => clearLessonResumeStep(scope, 'ot-gen-01'));
});

test('lessonResume persists and clears per-scope step state with an in-memory window.localStorage mock', () => {
  const store = new Map<string, string>();
  const prevWindow = (globalThis as { window?: { localStorage: Storage } }).window;
  (globalThis as { window?: { localStorage: Storage } }).window = {
    localStorage: {
      get length() {
        return store.size;
      },
      clear: () => store.clear(),
      getItem: (k: string) => store.get(k) ?? null,
      key: (i: number) => Array.from(store.keys())[i] ?? null,
      removeItem: (k: string) => {
        store.delete(k);
      },
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    },
  };

  try {
    const s1 = buildLessonResumeScope('uid-1', 'slot_1');
    const s2 = buildLessonResumeScope('uid-2', 'slot_1');

    saveLessonResumeStep(s1, 'ot-gen-01', 4);
    saveLessonResumeStep(s1, 'nt-mat-1', 2);
    saveLessonResumeStep(s2, 'ot-exo-01', 1);

    assert.equal(getLessonResumeStep(s1, 'ot-gen-01'), 4);
    assert.equal(getLessonResumeStep(s1, 'ot-exo-01'), 0);
    assert.equal(getLessonResumeStep(s2, 'ot-exo-01'), 1);

    assert.equal(getLastResumedLessonForTestament(s1, 'AT')?.lessonId, 'ot-gen-01');
    assert.equal(getLastResumedLessonForTestament(s1, 'NT')?.lessonId, 'nt-mat-1');

    clearLessonResumeStep(s1, 'ot-gen-01');
    assert.equal(getLessonResumeStep(s1, 'ot-gen-01'), 0);
    assert.equal(getLessonResumeStep(s1, 'nt-mat-1'), 2);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: { localStorage: Storage } }).window;
    } else {
      (globalThis as { window?: { localStorage: Storage } }).window = prevWindow;
    }
  }
});

test('module deduplication invariants: BooksModule omits OTStudyReaderModal and WorldModule omits pessoas tab', () => {
  const booksSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/components/BooksModule.tsx'), 'utf8');
  assert.equal(booksSrc.includes('OTStudyReaderModal'), false, 'BooksModule must not embed OTStudyReaderModal');
  assert.equal(booksSrc.includes("activeTab === 'estudos'"), false, 'BooksModule must not duplicate estudos tab');
  assert.equal(booksSrc.includes('onOpenATSchool'), true, 'BooksModule must expose bridge to Escola AT');
  assert.equal(booksSrc.includes('onOpenNTSchool'), true, 'BooksModule must expose bridge to Escola NT');

  const worldSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/components/WorldModule.tsx'), 'utf8');
  assert.equal(worldSrc.includes("'pessoas'"), false, 'WorldModule must not duplicate the pessoas tab');
  assert.equal(worldSrc.includes('world-characters-bridge'), true, 'WorldModule must link to Personagens');

  const otPlayerSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/components/OTStudyReaderModal.tsx'), 'utf8');
  const ntPlayerSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/components/StepLessonPlayer.tsx'), 'utf8');
  assert.equal(otPlayerSrc.includes('LessonPlayerShell'), true, 'OTStudyReaderModal must use LessonPlayerShell');
  assert.equal(ntPlayerSrc.includes('LessonPlayerShell'), true, 'StepLessonPlayer must use LessonPlayerShell');
});
