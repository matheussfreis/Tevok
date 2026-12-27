import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_OT_STUDIES,
  OT_BOOK_STUDY_COUNTS,
  OT_CANONICAL_BOOK_IDS,
  OT_TOTAL_STUDIES,
  getStudiesForBook,
} from './index';
import { BIBLICAL_CHARACTERS } from '../charactersData';
import { GLOSSARY_TERMS } from '../glossaryData';
import {
  resolveAtlasPlaceId,
  resolveCharacterById,
  resolveTermByIdOrName,
} from '../../utils/bibleCrossRefs';

test('All 39 Old Testament books exist with 4 to 16 progressive studies each', () => {
  assert.equal(OT_CANONICAL_BOOK_IDS.length, 39);
  let total = 0;
  for (const bookId of OT_CANONICAL_BOOK_IDS) {
    const count = OT_BOOK_STUDY_COUNTS[bookId] ?? 0;
    assert.ok(
      count >= 4 && count <= 16,
      `Book ${bookId} has ${count} studies (expected 4..16)`
    );
    const list = getStudiesForBook(bookId);
    assert.equal(list.length, count);
    // Orders must be sequential 1..count
    list.forEach((st, idx) => {
      assert.equal(st.orderInBook, idx + 1, `Study ${st.id} orderInBook expected ${idx + 1}, got ${st.orderInBook}`);
    });
    total += count;
  }
  assert.equal(total, OT_TOTAL_STUDIES);
  assert.equal(total, ALL_OT_STUDIES.length);
  assert.ok(total >= 260, `Expected >= 260 OT studies, got ${total}`);
});

test('Every OT study has unique ID, all 12 pedagogical sections populated, and valid quickQuiz', () => {
  const ids = new Set<string>();
  for (const st of ALL_OT_STUDIES) {
    assert.ok(!ids.has(st.id), `Duplicate study ID: ${st.id}`);
    ids.add(st.id);

    assert.ok(st.title.trim().length > 3, `Empty title in ${st.id}`);
    assert.ok(st.keyRef.trim().length > 2, `Empty keyRef in ${st.id}`);
    assert.ok(st.learningObjective.trim().length > 10, `Empty learningObjective in ${st.id}`);
    assert.ok(st.historicalContext.trim().length > 20, `Empty historicalContext in ${st.id}`);
    assert.ok(st.deepDevelopment.trim().length > 80, `Short deepDevelopment in ${st.id}`);
    assert.ok(st.theologicalExplanation.trim().length > 20, `Empty theologicalExplanation in ${st.id}`);
    assert.ok(st.charactersInvolved.length >= 1, `No charactersInvolved in ${st.id}`);
    assert.ok(st.culturalGeoContext.trim().length > 20, `Empty culturalGeoContext in ${st.id}`);
    assert.ok(st.crossReferences.length >= 1, `No crossReferences in ${st.id}`);
    assert.ok(st.practicalApplication.trim().length > 20, `Empty practicalApplication in ${st.id}`);
    assert.ok(st.reflectionQuestions.length >= 2, `Too few reflectionQuestions in ${st.id}`);
    assert.ok(st.learningSummary.length >= 2, `Too few learningSummary in ${st.id}`);

    if (st.quickQuiz) {
      assert.ok(st.quickQuiz.options.length >= 3, `Invalid quiz options in ${st.id}`);
      assert.ok(
        st.quickQuiz.correctIndex >= 0 && st.quickQuiz.correctIndex < st.quickQuiz.options.length,
        `Invalid correctIndex in ${st.id}`
      );
      assert.ok(st.quickQuiz.explanation.trim().length > 5, `Empty quiz explanation in ${st.id}`);
    }
  }
});

test('Zero dead cross-references across all OT studies (characters, terms, atlas)', () => {
  const missingChars = new Set<string>();
  const missingTerms = new Set<string>();
  const missingAtlas = new Set<string>();

  for (const st of ALL_OT_STUDIES) {
    for (const cid of st.relatedCharacterIds) {
      if (!resolveCharacterById(cid)) missingChars.add(`${st.id}:${cid}`);
    }
    for (const ch of st.charactersInvolved) {
      if (ch.characterId && !resolveCharacterById(ch.characterId)) {
        missingChars.add(`${st.id}:${ch.characterId}`);
      }
    }
    for (const tid of st.relatedTermIds) {
      if (!resolveTermByIdOrName(tid)) missingTerms.add(`${st.id}:${tid}`);
    }
    for (const aid of st.atlasPlaceIds ?? []) {
      if (!resolveAtlasPlaceId(aid)) missingAtlas.add(`${st.id}:${aid}`);
    }
  }

  assert.deepEqual([...missingChars], [], `Unresolved character IDs: ${[...missingChars].join(', ')}`);
  assert.deepEqual([...missingTerms], [], `Unresolved term IDs: ${[...missingTerms].join(', ')}`);
  assert.deepEqual([...missingAtlas], [], `Unresolved atlas IDs: ${[...missingAtlas].join(', ')}`);
});

test('BIBLICAL_CHARACTERS and GLOSSARY_TERMS have zero duplicates and include all requested items', () => {
  const charIds = new Set<string>();
  for (const c of BIBLICAL_CHARACTERS) {
    assert.ok(!charIds.has(c.id), `Duplicate character ID: ${c.id}`);
    charIds.add(c.id);
    assert.ok(c.group, `Character ${c.id} missing group`);
  }
  assert.ok(BIBLICAL_CHARACTERS.length >= 115, `Expected >= 115 characters, got ${BIBLICAL_CHARACTERS.length}`);

  const termIds = new Set<string>();
  const termNames = new Set<string>();
  for (const t of GLOSSARY_TERMS) {
    assert.ok(t.id, `Term ${t.term} missing id`);
    assert.ok(!termIds.has(t.id!), `Duplicate term ID: ${t.id}`);
    assert.ok(!termNames.has(t.term.toLowerCase()), `Duplicate term name: ${t.term}`);
    termIds.add(t.id!);
    termNames.add(t.term.toLowerCase());
  }
  assert.ok(GLOSSARY_TERMS.length >= 140, `Expected >= 140 terms, got ${GLOSSARY_TERMS.length}`);

  const requiredTerms = [
    'Justificação',
    'Santificação',
    'Redenção',
    'Expiação',
    'Propiciação',
    'Regeneração',
    'Adoção',
    'Graça',
    'Misericórdia',
    'Aliança',
    'Escatologia',
    'Pneumatologia',
    'Cristologia',
    'Soteriologia',
    'Hamartiologia',
    'Eclesiologia',
    'Hermenêutica',
    'Exegese',
    'Inspiração bíblica',
    'Revelação',
    'Providência',
    'Soberania divina',
    'Dons espirituais',
    'Fruto do Espírito',
    'Batismo no Espírito Santo',
  ];
  for (const name of requiredTerms) {
    assert.ok(resolveTermByIdOrName(name), `Missing required theological term: ${name}`);
  }
});
