import { BibleChapter } from '../types/teolearn';

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export interface SearchHit {
  chapterId: string;
  bookName: string;
  chapter: number;
  verseNumber: number;
  reference: string;
  text: string;
}

export function searchBible(chapters: BibleChapter[], query: string): SearchHit[] {
  const q = normalizeText(query);
  if (!q) return [];

  const hits: SearchHit[] = [];
  for (const ch of chapters) {
    const bookNorm = normalizeText(ch.bookName);
    const refBase = `${bookNorm} ${ch.chapter}`;

    for (const v of ch.verses) {
      const textNorm = normalizeText(v.text);
      const refFull = `${refBase}:${v.number}`;
      if (refFull.includes(q) || refBase === q || textNorm.includes(q)) {
        hits.push({
          chapterId: ch.id,
          bookName: ch.bookName,
          chapter: ch.chapter,
          verseNumber: v.number,
          reference: `${ch.bookName} ${ch.chapter}:${v.number}`,
          text: v.text,
        });
      }
    }
  }
  return hits;
}
