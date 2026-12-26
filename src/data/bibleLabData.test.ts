import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { filterLabStudies, LAB_CATEGORIES, LAB_STUDIES } from './bibleLabData';

describe('BibleLab Expanded Content & Integrity', () => {
  it('provides at least 15 rich, non-repetitive biblical studies across all categories', () => {
    assert.ok(LAB_STUDIES.length >= 15, `Expected >= 15 studies, got ${LAB_STUDIES.length}`);

    const ids = new Set<string>();
    const titles = new Set<string>();
    const categoriesPresent = new Set<string>();

    for (const s of LAB_STUDIES) {
      assert.ok(!ids.has(s.id), `Duplicate study id: ${s.id}`);
      assert.ok(!titles.has(s.title), `Duplicate study title: ${s.title}`);
      ids.add(s.id);
      titles.add(s.title);
      categoriesPresent.add(s.category);

      // Explicit separation of text, context, interpretation, and application
      assert.ok(s.biblicalTextObservation.length >= 40, `${s.id} missing biblicalTextObservation`);
      assert.ok(s.historicalCulturalContext.length >= 40, `${s.id} missing historicalCulturalContext`);
      assert.ok(s.theologicalInterpretation.length >= 40, `${s.id} missing theologicalInterpretation`);
      assert.ok(s.practicalApplication.length >= 30, `${s.id} missing practicalApplication`);

      assert.equal(s.levels.length, 7, `${s.id} should preserve all 7 investigation levels`);
      assert.ok(s.reflectionQuestions.length >= 3, `${s.id} should include >=3 reflection questions`);
      assert.ok(s.deepeningGuide.length >= 2, `${s.id} should include >=2 deepening guidelines`);
      assert.ok(s.connectedRefs.length >= 2, `${s.id} should include connected references`);
    }

    // All 4 thematic categories must be populated
    for (const cat of LAB_CATEGORIES.filter((c) => c.id !== 'all')) {
      assert.ok(categoriesPresent.has(cat.id), `Category ${cat.id} has no studies`);
    }

    // Balanced AT and NT representation
    const atCount = LAB_STUDIES.filter((s) => s.testament === 'AT').length;
    const ntCount = LAB_STUDIES.filter((s) => s.testament === 'NT').length;
    assert.ok(atCount >= 5, `Expected >=5 AT studies, got ${atCount}`);
    assert.ok(ntCount >= 9, `Expected >=9 NT studies, got ${ntCount}`);
  });

  it('filters studies by category, testament, and accent-insensitive search', () => {
    const characters = filterLabStudies(LAB_STUDIES, { category: 'personagens', testament: 'ALL' });
    assert.ok(characters.length >= 4);
    assert.ok(characters.every((s) => s.category === 'personagens'));

    const atOnly = filterLabStudies(LAB_STUDIES, { category: 'all', testament: 'AT' });
    assert.ok(atOnly.every((s) => s.testament === 'AT'));

    const searchAbraao = filterLabStudies(LAB_STUDIES, {
      category: 'all',
      testament: 'ALL',
      query: 'abraao',
    });
    assert.ok(searchAbraao.some((s) => s.id === 'lab-gen-12-1'));
  });
});
