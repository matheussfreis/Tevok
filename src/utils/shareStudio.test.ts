import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyDraftPreset,
  composeShareCard,
  computeCardTypographyPlan,
  createShareStudioDraft,
  isShareDraftModified,
  resetShareDraft,
  SHARE_FORMATS,
  SHARE_TEMPLATES,
  toggleDraftField,
  updateDraftFieldText,
  type ShareCardInput,
  type ShareFormatId,
  type ShareTemplateId,
} from './shareCardModel';
import { buildNativeImageShareData } from './shareCardCanvas';

const PROVERBS_INPUT: ShareCardInput = {
  origin: 'proverbios',
  kicker: 'Sabedoria Prática',
  title: 'Confiança que guia os passos',
  quote: 'Confia no Senhor de todo o teu coração e não te estribes no teu próprio entendimento.',
  reference: 'Provérbios 3:5',
  reflection:
    'A sabedoria bíblica começa quando reconhecemos o limite do nosso olhar e entregamos as decisões cotidianas à direção fiel de Deus.',
  reflectionLabel: 'Reflexão de sabedoria',
  prayer:
    'Senhor, ensina-me hoje a caminhar em confiança serena, ouvindo a Tua Palavra antes de reagir por impulso.',
  prayerLabel: 'Oração do dia',
  extraText: 'Antes de responder a uma decisão importante hoje, ore em silêncio por dois minutos.',
  extraLabel: 'Passo prático',
};

const LONG_MULTISECTION_INPUT: ShareCardInput = {
  origin: 'proverbios',
  kicker: 'Discernimento Diário',
  title: 'A disciplina que guarda o coração em tempos de pressa e distração',
  quote:
    'Sobre tudo o que se deve guardar, guarda o teu coração, porque dele procedem as fontes da vida. Desvia de ti a falsidade da boca e afasta de ti a perversidade dos lábios. Os teus olhos olhem direito, e as tuas pálpebras olhem diretamente diante de ti.',
  reference: 'Provérbios 4:23–25',
  reflection:
    'Guardar o coração não é fechar-se em medo, mas cultivar discernimento diário sobre o que alimenta nossos pensamentos, palavras e escolhas. Quando a Palavra molda o interior, nossas ações encontram coerência, paz e constância mesmo sob pressão.',
  prayer:
    'Pai amado, guarda minha mente e minhas intenções neste dia. Dá-me lucidez para escolher palavras que edificam e passos que honram o Teu nome em cada ambiente que eu passar.',
  extraText:
    'Reserve cinco minutos no fim do dia para revisar em oração as palavras que você disse e os compromissos que assumiu.',
};

test('Share Studio exposes exactly 3 official image formats and 4 official visual templates', () => {
  assert.deepEqual(
    SHARE_FORMATS.map((f) => [f.id, f.width, f.height]),
    [
      ['square', 1080, 1080],
      ['stories', 1080, 1920],
      ['feed', 1080, 1350],
    ],
  );
  assert.deepEqual(
    SHARE_TEMPLATES.map((t) => t.id),
    ['navy_gold', 'minimalist', 'verse_focus', 'contemplative'],
  );
});

test('includeDescription starts strictly unchecked (false) by default across all modules', () => {
  const origins: ShareCardInput['origin'][] = [
    'proverbios',
    'biblia',
    'bibliomancia',
    'personagens',
    'flashcards',
    'termos',
    'formacao_crista',
    'oracao',
    'estudos',
    'teologia',
    'laboratorio',
  ];
  for (const origin of origins) {
    const draft = createShareStudioDraft({
      origin,
      title: 'Título real',
      quote: 'Conteúdo real do módulo',
      reference: 'João 3:16',
      reflection: 'Reflexão contextual real',
    });
    assert.equal(draft.includeDescription, false, `Expected includeDescription=false for ${origin}`);
    const composed = composeShareCard(draft);
    assert.equal(composed.includeDescription, false);
  }
});

test('only real fields present in the module input are exposed — never inventing missing fields', () => {
  const bibleOnly: ShareCardInput = {
    origin: 'biblia',
    kicker: 'NAA',
    quote: 'O Senhor é o meu pastor; nada me faltará.',
    reference: 'Salmos 23:1 (NAA)',
  };
  const draft = createShareStudioDraft(bibleOnly);
  const keys = draft.fields.map((f) => f.key);
  assert.deepEqual(keys, ['quote', 'reference']);
  assert.equal(draft.fields.some((f) => f.key === 'prayer'), false);
  assert.equal(draft.fields.some((f) => f.key === 'reflection'), false);
});

test('Proverbs contextual presets switch between verse-only, verse+reflection, verse+prayer, and full combinations', () => {
  let draft = createShareStudioDraft(PROVERBS_INPUT);
  assert.ok(draft.presets.some((p) => p.id === 'verse_only'));
  assert.ok(draft.presets.some((p) => p.id === 'verse_reflection'));
  assert.ok(draft.presets.some((p) => p.id === 'verse_prayer'));
  assert.ok(draft.presets.some((p) => p.id === 'verse_reflection_prayer'));

  draft = applyDraftPreset(draft, 'verse_only');
  const verseOnlyCard = composeShareCard(draft);
  assert.ok(verseOnlyCard.quote.includes('Confia no Senhor'));
  assert.equal(verseOnlyCard.reference, 'Provérbios 3:5');
  assert.equal(verseOnlyCard.reflection, '');
  assert.equal(verseOnlyCard.prayer, '');

  draft = applyDraftPreset(draft, 'verse_prayer');
  const versePrayerCard = composeShareCard(draft);
  assert.ok(versePrayerCard.prayer.includes('Senhor, ensina-me'));
  assert.equal(versePrayerCard.reflection, '');

  draft = applyDraftPreset(draft, 'verse_reflection_prayer');
  const fullCard = composeShareCard(draft);
  assert.ok(fullCard.reflection.includes('sabedoria bíblica'));
  assert.ok(fullCard.prayer.includes('Senhor, ensina-me'));
});

test('editing draft text and toggling fields works cleanly and restores original without mutating source input', () => {
  const sourceSnapshot = JSON.stringify(PROVERBS_INPUT);
  let draft = createShareStudioDraft(PROVERBS_INPUT);
  assert.equal(isShareDraftModified(draft), false);

  draft = updateDraftFieldText(draft, 'reflection', 'Minha edição personalizada para o grupo de estudo.');
  draft = toggleDraftField(draft, 'prayer');
  assert.equal(isShareDraftModified(draft), true);

  const editedComposed = composeShareCard(draft);
  assert.equal(editedComposed.reflection, 'Minha edição personalizada para o grupo de estudo.');
  assert.ok(editedComposed.prayer.includes('Senhor, ensina-me'));

  // Source input remains 100% untouched
  assert.equal(JSON.stringify(PROVERBS_INPUT), sourceSnapshot);

  // Restoring original reverts text and toggles
  draft = resetShareDraft(draft);
  assert.equal(isShareDraftModified(draft), false);
  const restored = composeShareCard(draft);
  assert.ok(restored.reflection.includes('sabedoria bíblica'));
  assert.equal(restored.prayer, '');
});

test('cannot disable all content fields so the shared card is never empty', () => {
  let draft = createShareStudioDraft({
    origin: 'biblia',
    quote: 'Alegrai-vos sempre no Senhor.',
    reference: 'Filipenses 4:4',
  });
  draft = toggleDraftField(draft, 'reference');
  assert.equal(draft.fields.filter((f) => f.enabled).length, 1);

  // Attempting to disable the last remaining field is ignored
  draft = toggleDraftField(draft, 'quote');
  assert.equal(draft.fields.filter((f) => f.enabled).length, 1);
  assert.equal(composeShareCard(draft).quote, 'Alegrai-vos sempre no Senhor.');
});

test('native image share payload omits text/caption when includeDescription is false and includes it when true', () => {
  const mockFile = { name: 'tevok-proverbios-square.png', type: 'image/png' } as unknown as File;
  const draft = createShareStudioDraft(PROVERBS_INPUT);
  const cardDefault = composeShareCard(draft);

  const imageOnlyPayload = buildNativeImageShareData(mockFile, cardDefault);
  assert.deepEqual(Object.keys(imageOnlyPayload), ['files']);
  assert.equal('text' in imageOnlyPayload, false);
  assert.equal('title' in imageOnlyPayload, false);

  const cardWithDesc = composeShareCard({ ...draft, includeDescription: true });
  const imageWithDescPayload = buildNativeImageShareData(mockFile, cardWithDesc);
  assert.equal(Array.isArray(imageWithDescPayload.files), true);
  assert.ok(typeof imageWithDescPayload.text === 'string' && imageWithDescPayload.text.includes('Provérbios 3:5'));
});

test('copyable plain text is clean, well-spaced, and contains zero markdown noise or private data', () => {
  let draft = createShareStudioDraft(PROVERBS_INPUT);
  draft = applyDraftPreset(draft, 'verse_reflection_prayer');
  const composed = composeShareCard(draft);

  assert.ok(composed.copyableText.includes('Provérbios do Dia · Sabedoria Prática'));
  assert.ok(composed.copyableText.includes('“Confia no Senhor'));
  assert.ok(composed.copyableText.includes('— Provérbios 3:5'));
  assert.ok(composed.copyableText.includes('Reflexão de sabedoria:\n'));
  assert.ok(composed.copyableText.includes('Oração do dia:\n'));
  assert.ok(composed.copyableText.includes('Tevok · Formação Bíblica'));
  assert.equal(composed.copyableText.includes('**'), false);
  assert.equal(composed.copyableText.includes('###'), false);
  assert.equal(/xp|email|uid|di[aá]rio/i.test(composed.copyableText), false);
});

test('adaptive layout planner fits short and long multi-section cards with zero overflow across all 3 formats x 4 templates', () => {
  const formats: ShareFormatId[] = ['square', 'stories', 'feed'];
  const templates: ShareTemplateId[] = ['navy_gold', 'minimalist', 'verse_focus', 'contemplative'];

  const shortInput: ShareCardInput = {
    origin: 'biblia',
    kicker: 'ARA',
    quote: 'Deus é amor.',
    reference: '1 João 4:8',
  };

  for (const format of formats) {
    for (const templateId of templates) {
      // Short verse
      const shortDraft = createShareStudioDraft(shortInput, {
        preferredFormat: format,
        preferredTemplate: templateId,
      });
      const shortCard = composeShareCard(shortDraft);
      const shortPlan = computeCardTypographyPlan(shortCard);
      assert.equal(
        shortPlan.overflowed,
        false,
        `Short card overflowed on ${format}/${templateId}`,
      );
      assert.ok(
        shortPlan.startY + shortPlan.totalContentHeight <= shortPlan.availableBottom,
        `Short card collided with footer on ${format}/${templateId}`,
      );

      // Long multi-section card (title + long quote + reflection + prayer + extra)
      let longDraft = createShareStudioDraft(LONG_MULTISECTION_INPUT, {
        preferredFormat: format,
        preferredTemplate: templateId,
      });
      longDraft = applyDraftPreset(longDraft, 'complete');
      const longCard = composeShareCard(longDraft);
      const longPlan = computeCardTypographyPlan(longCard);
      assert.equal(
        longPlan.overflowed,
        false,
        `Long multi-section card overflowed on ${format}/${templateId} (total=${longPlan.totalContentHeight}, avail=${longPlan.availableBottom - longPlan.availableTop})`,
      );
      assert.ok(
        longPlan.startY >= longPlan.availableTop,
        `Long card collided with header on ${format}/${templateId}`,
      );
      assert.ok(
        longPlan.startY + longPlan.totalContentHeight <= longPlan.availableBottom,
        `Long card collided with footer on ${format}/${templateId}`,
      );
    }
  }
});
