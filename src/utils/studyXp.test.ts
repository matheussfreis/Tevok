import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BIBLE_PEOPLE,
  ORIGINAL_WORDS,
  TIMELINE_EVENTS,
  WORLD_ARTICLES,
} from '../data/advancedData.ts';
import { ATLAS_LOCATIONS } from '../data/atlasData.ts';
import { BOOKS_INFO } from '../data/booksData.ts';
import { BIBLICAL_CIVILIZATIONS } from '../data/civilizationsData.ts';
import { GLOSSARY_TERMS } from '../data/glossaryData.ts';
import { createInitialState } from '../engine/storage.ts';
import {
  applyVerifiedStudyReward,
  buildArticleStudyCheck,
  buildAtlasStudyCheck,
  buildOriginalWordStudyCheck,
  buildTimelineStudyCheck,
  buildWorldPersonStudyCheck,
  classifyAtlasLocationCategory,
  isStudyItemAlreadyRewarded,
  makeStudyActionKey,
  STUDY_XP_RULES,
  type StudyXpCategory,
} from './studyXp.ts';

test('classifyAtlasLocationCategory separates biblical cities from places, mountains, rivers, and regions', () => {
  assert.equal(
    classifyAtlasLocationCategory({ id: 'jerusalem', name: 'Jerusalém' }),
    'city',
  );
  assert.equal(
    classifyAtlasLocationCategory({ id: 'corinto', name: 'Corinto' }),
    'city',
  );
  assert.equal(
    classifyAtlasLocationCategory({ id: 'monte-sinai', name: 'Monte Sinai' }),
    'place_region',
  );
  assert.equal(
    classifyAtlasLocationCategory({ id: 'rio-jordao', name: 'Rio Jordão' }),
    'place_region',
  );
  assert.equal(
    classifyAtlasLocationCategory({ id: 'mar-da-galileia', name: 'Mar da Galileia' }),
    'place_region',
  );
  assert.equal(
    classifyAtlasLocationCategory({ id: 'galileia', name: 'Galileia' }),
    'place_region',
  );

  // Sanity check against live dataset
  const monte = ATLAS_LOCATIONS.find((l) => l.name.toLowerCase().includes('monte'));
  if (monte) {
    assert.equal(classifyAtlasLocationCategory(monte), 'place_region');
  }
});

test('applyVerifiedStudyReward blocks unverified bare clicks or empty Opens (0 XP anti-farming)', () => {
  const state = createInitialState();
  const res = applyVerifiedStudyReward(state, {
    category: 'city',
    itemId: 'jerusalem',
    title: 'Jerusalém',
    verified: false,
  });

  assert.equal(res.granted, false);
  assert.equal(res.reason, 'verification_required');
  assert.equal(res.xpAwarded, 0);
  assert.equal(res.nextState.xp, 0);
  assert.equal(res.toastNotification, null);
});

test('applyVerifiedStudyReward awards XP across ALL expanded educational categories once verified', () => {
  let state = createInitialState();
  const categories: Array<{ category: StudyXpCategory; id: string; title: string }> = [
    { category: 'city', id: 'jerusalem', title: 'Jerusalém' },
    { category: 'place_region', id: 'monte-sinai', title: 'Monte Sinai' },
    { category: 'character', id: BIBLE_PEOPLE[0].id, title: BIBLE_PEOPLE[0].name },
    { category: 'term', id: GLOSSARY_TERMS[0].term, title: GLOSSARY_TERMS[0].term },
    { category: 'civilization', id: BIBLICAL_CIVILIZATIONS[0].id, title: BIBLICAL_CIVILIZATIONS[0].name },
    { category: 'event_period', id: TIMELINE_EVENTS[0].id, title: TIMELINE_EVENTS[0].title },
    { category: 'original_word', id: ORIGINAL_WORDS[0].id, title: ORIGINAL_WORDS[0].transliteration },
    { category: 'book', id: BOOKS_INFO[0].id, title: BOOKS_INFO[0].name },
    { category: 'perspective', id: 'trad-reformada', title: 'Tradição Reformada' },
    { category: 'bible_lab', id: 'hermeneutica-principios', title: 'Princípios Hermenêuticos' },
  ];

  let expectedXp = 0;
  for (const item of categories) {
    const res = applyVerifiedStudyReward(state, {
      category: item.category,
      itemId: item.id,
      title: item.title,
      verified: true,
      dateKey: '2026-12-26',
    });
    assert.equal(res.granted, true, `Expected ${item.category} to grant XP`);
    assert.equal(res.reason, 'granted');
    assert.equal(res.xpAwarded, STUDY_XP_RULES[item.category].defaultXp);
    expectedXp += STUDY_XP_RULES[item.category].defaultXp;
    state = res.nextState;
    assert.ok(res.toastNotification);
    assert.equal(res.toastNotification?.kind, 'study');
    assert.equal(res.nextState.xp, expectedXp);
  }

  assert.equal((state.rewardedActionIds ?? []).length >= categories.length, true);
  assert.ok((state.atlasVisitedPlaceIds ?? []).includes('jerusalem'));
  assert.ok(state.studiedCharacterIds.includes(BIBLE_PEOPLE[0].id));
  assert.ok(state.masteredTermIds.includes(GLOSSARY_TERMS[0].term));
  assert.ok(state.studiedBookIds.includes(BOOKS_INFO[0].id));
  assert.ok(state.exploredPerspectiveIds.includes('trad-reformada'));
  assert.ok((state.rewardedActionIds ?? []).includes('lab-hermeneutica-principios'));
});

test('applyVerifiedStudyReward prevents double clicks, retries, and cross-module duplicate XP', () => {
  const base = createInitialState();

  // First verified study of a theological term
  const first = applyVerifiedStudyReward(base, {
    category: 'term',
    itemId: 'Graça',
    title: 'Graça',
    verified: true,
    dateKey: '2026-12-26',
  });
  assert.equal(first.granted, true);
  assert.equal(first.xpAwarded, STUDY_XP_RULES.term.defaultXp);

  // Rapid retry / accent-normalized duplicate call (e.g., RichBibleText popover vs TermsModule)
  const retrySame = applyVerifiedStudyReward(first.nextState, {
    category: 'term',
    itemId: 'graca',
    title: 'Graça',
    verified: true,
    dateKey: '2026-12-26',
  });
  assert.equal(retrySame.granted, false);
  assert.equal(retrySame.reason, 'already_rewarded');
  assert.equal(retrySame.xpAwarded, 0);
  assert.equal(retrySame.nextState.xp, first.nextState.xp);

  // Legacy already-studied character cannot double-earn via new inline popover study
  const legacyCharacterState = {
    ...base,
    xp: 100,
    studiedCharacterIds: ['paulo'],
  };
  assert.equal(isStudyItemAlreadyRewarded(legacyCharacterState, 'character', 'paulo'), true);
  const dupChar = applyVerifiedStudyReward(legacyCharacterState, {
    category: 'character',
    itemId: 'paulo',
    title: 'Paulo',
    verified: true,
  });
  assert.equal(dupChar.granted, false);
  assert.equal(dupChar.reason, 'already_rewarded');
  assert.equal(dupChar.nextState.xp, 100);
});

test('makeStudyActionKey normalizes diacritics and whitespace consistently', () => {
  assert.equal(makeStudyActionKey('city', 'Jerusalém'), 'study:city:jerusalem');
  assert.equal(makeStudyActionKey('city', '  jerusalem '), 'study:city:jerusalem');
});

test('deterministic study verification checks produce 3 distinct valid options and valid answer index', () => {
  const atlasCheck = buildAtlasStudyCheck(ATLAS_LOCATIONS[0]);
  assert.equal(atlasCheck.options.length, 3);
  assert.equal(new Set(atlasCheck.options).size, 3);
  assert.ok([0, 1, 2].includes(atlasCheck.correctIndex));

  const personCheck = buildWorldPersonStudyCheck(BIBLE_PEOPLE[0]);
  assert.equal(personCheck.options.length, 3);
  assert.equal(new Set(personCheck.options).size, 3);
  assert.ok([0, 1, 2].includes(personCheck.correctIndex));

  const timelineCheck = buildTimelineStudyCheck(TIMELINE_EVENTS[0]);
  assert.equal(timelineCheck.options.length, 3);
  assert.equal(new Set(timelineCheck.options).size, 3);
  assert.ok([0, 1, 2].includes(timelineCheck.correctIndex));

  const articleCheck = buildArticleStudyCheck(WORLD_ARTICLES[0]);
  assert.equal(articleCheck.options.length, 3);
  assert.equal(new Set(articleCheck.options).size, 3);
  assert.ok([0, 1, 2].includes(articleCheck.correctIndex));

  const wordCheck = buildOriginalWordStudyCheck(ORIGINAL_WORDS[0]);
  assert.equal(wordCheck.options.length, 3);
  assert.equal(new Set(wordCheck.options).size, 3);
  assert.ok([0, 1, 2].includes(wordCheck.correctIndex));

  // Verify civilizations data quiz integrity
  for (const civ of BIBLICAL_CIVILIZATIONS) {
    assert.equal(civ.checkOptions.length, 3);
    assert.equal(new Set(civ.checkOptions).size, 3);
    assert.ok([0, 1, 2].includes(civ.correctIndex));
  }
});
