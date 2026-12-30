/**
 * TEVOK — Gerador Puro de Planilhas Excel (.xlsx / OOXML) Multi-Abas
 *
 * Gera arquivo OOXML padrão ZIP (sem compressão DEFLATE, método STORE = 0, compatível
 * universalmente com Microsoft Excel, LibreOffice Calc, Google Sheets e Apple Numbers)
 * com zero dependências externas e zero vulnerabilidades de terceiros.
 *
 * Recursos suportados:
 * - Múltiplas abas organizadas (Resumo Executivo, Dados Detalhados, Breakdown)
 * - Cabeçalhos estilizados Navy (#0C1829) e texto branco/dourado
 * - Largura de colunas calculada automaticamente pelo conteúdo
 * - Painel superior congelado (frozen header row) e AutoFiltro nativo nas tabelas
 * - UTF-8 preservando integralmente acentuação em português (ç, ã, õ, á, é, etc.)
 */

export interface XlsxSheetInput {
  name: string;
  columns: string[];
  rows: Array<Array<string | number | boolean | null | undefined>>;
  freezeHeader?: boolean;
  autoFilter?: boolean;
  highlightLastRow?: boolean;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function sanitizeSheetName(raw: string, index: number, used: Set<string>): string {
  const base =
    raw
      .replace(/[\\/*?:[\]]/g, '_')
      .trim()
      .slice(0, 28) || `Planilha_${index + 1}`;
  let candidate = base;
  let suffix = 2;
  while (used.has(candidate)) {
    candidate = `${base.slice(0, 25)}_${suffix}`;
    suffix += 1;
  }
  used.add(candidate);
  return candidate;
}

function columnIndexToLetters(colIndex: number): string {
  let n = colIndex + 1;
  let result = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    result = String.fromCharCode(65 + rem) + result;
    n = Math.floor((n - 1) / 26);
  }
  return result;
}

export interface ZipEntry {
  path: string;
  data: Uint8Array;
}

export function createZipArchive(entries: ZipEntry[]): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.path);
    const crc = crc32(entry.data);
    const size = entry.data.length;

    // Local File Header (30 bytes + filename)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true); // version needed
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // STORE (uncompressed)
    lv.setUint16(10, 0, true); // time
    lv.setUint16(12, 0x5421, true); // date
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, entry.data);

    // Central Directory Header (46 bytes + filename)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + entry.data.length;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLen = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const part of localParts) {
    out.set(part, pos);
    pos += part.length;
  }
  for (const part of centralParts) {
    out.set(part, pos);
    pos += part.length;
  }
  out.set(eocd, pos);
  return out;
}

export function buildXlsxWorkbookBytes(sheetsInput: readonly XlsxSheetInput[]): Uint8Array {
  const encoder = new TextEncoder();
  const usedNames = new Set<string>();
  const sheets = (sheetsInput.length > 0
    ? sheetsInput
    : [{ name: 'Resumo', columns: ['Informação'], rows: [['Sem dados']] }]
  ).map((s, idx) => ({
    ...s,
    safeName: sanitizeSheetName(s.name, idx, usedNames),
  }));

  // Shared strings table
  const sharedStrings: string[] = [];
  const sharedIndexMap = new Map<string, number>();
  const getSharedIndex = (text: string): number => {
    const existing = sharedIndexMap.get(text);
    if (existing !== undefined) return existing;
    const idx = sharedStrings.length;
    sharedStrings.push(text);
    sharedIndexMap.set(text, idx);
    return idx;
  };

  const worksheetEntries: ZipEntry[] = sheets.map((sheet, sheetIdx) => {
    const colCount = Math.max(1, sheet.columns.length);
    const colWidths = new Array<number>(colCount).fill(14);
    for (let c = 0; c < sheet.columns.length; c++) {
      colWidths[c] = Math.min(48, Math.max(colWidths[c], sheet.columns[c].length + 4));
    }

    const rowXmlParts: string[] = [];

    // Header row (row 1, style 1 = Navy background + Gold/White bold text)
    if (sheet.columns.length > 0) {
      const headerCells = sheet.columns
        .map((colName, colIdx) => {
          const ref = `${columnIndexToLetters(colIdx)}1`;
          const sIdx = getSharedIndex(String(colName));
          return `<c r="${ref}" t="s" s="1"><v>${sIdx}</v></c>`;
        })
        .join('');
      rowXmlParts.push(`<row r="1" ht="22" customHeight="1">${headerCells}</row>`);
    }

    // Data rows (style 3 = bold total row, style 2 = odd zebra, style 0 = default)
    sheet.rows.forEach((rowVals, rIdx) => {
      const rowNum = rIdx + 2;
      const isTotalRow = Boolean(sheet.highlightLastRow && rIdx === sheet.rows.length - 1);
      const cellStyle = isTotalRow ? '3' : rIdx % 2 === 1 ? '2' : '0';
      const cellsXml: string[] = [];
      for (let cIdx = 0; cIdx < sheet.columns.length; cIdx++) {
        const val = rowVals[cIdx];
        const ref = `${columnIndexToLetters(cIdx)}${rowNum}`;
        if (typeof val === 'number' && Number.isFinite(val)) {
          colWidths[cIdx] = Math.min(48, Math.max(colWidths[cIdx], String(val).length + 3));
          cellsXml.push(`<c r="${ref}" s="${cellStyle}"><v>${val}</v></c>`);
        } else {
          const strVal =
            val === null || val === undefined
              ? ''
              : typeof val === 'boolean'
                ? val
                  ? 'Sim'
                  : 'Não'
                : String(val);
          colWidths[cIdx] = Math.min(48, Math.max(colWidths[cIdx], strVal.length + 3));
          const sIdx = getSharedIndex(strVal);
          cellsXml.push(`<c r="${ref}" t="s" s="${cellStyle}"><v>${sIdx}</v></c>`);
        }
      }
      rowXmlParts.push(`<row r="${rowNum}">${cellsXml.join('')}</row>`);
    });

    const colsXml = colWidths
      .map(
        (w, idx) =>
          `<col min="${idx + 1}" max="${idx + 1}" width="${w}" customWidth="1"/>`,
      )
      .join('');

    const freezeXml =
      sheet.freezeHeader !== false && sheet.columns.length > 0
        ? `<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`
        : `<sheetViews><sheetView workbookViewId="0"/></sheetViews>`;

    const lastColLetter = columnIndexToLetters(Math.max(0, sheet.columns.length - 1));
    const lastRowNum = Math.max(1, sheet.rows.length + 1);
    const autoFilterXml =
      sheet.autoFilter !== false && sheet.columns.length > 0 && sheet.rows.length > 0
        ? `<autoFilter ref="A1:${lastColLetter}${lastRowNum}"/>`
        : '';

    const xml =
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
      freezeXml +
      `<cols>${colsXml}</cols>` +
      `<sheetData>${rowXmlParts.join('')}</sheetData>` +
      autoFilterXml +
      `</worksheet>`;

    return {
      path: `xl/worksheets/sheet${sheetIdx + 1}.xml`,
      data: encoder.encode(xml),
    };
  });

  const sharedStringsXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${sharedStrings.length}" uniqueCount="${sharedStrings.length}">` +
    sharedStrings.map((s) => `<si><t xml:space="preserve">${escapeXml(s)}</t></si>`).join('') +
    `</sst>`;

  const stylesXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<fonts count="3">` +
    `<font><sz val="10"/><color rgb="FF111827"/><name val="Calibri"/></font>` +
    `<font><b/><sz val="10"/><color rgb="FFDFB858"/><name val="Calibri"/></font>` +
    `<font><b/><sz val="10"/><color rgb="FF0C1829"/><name val="Calibri"/></font>` +
    `</fonts>` +
    `<fills count="5">` +
    `<fill><patternFill patternType="none"/></fill>` +
    `<fill><patternFill patternType="gray125"/></fill>` +
    `<fill><patternFill patternType="solid"><fgColor rgb="FF0C1829"/></patternFill></fill>` +
    `<fill><patternFill patternType="solid"><fgColor rgb="FFF8FAFC"/></patternFill></fill>` +
    `<fill><patternFill patternType="solid"><fgColor rgb="FFFEF3C7"/></patternFill></fill>` +
    `</fills>` +
    `<borders count="2">` +
    `<border><left/><right/><top/><bottom/><diagonal/></border>` +
    `<border><left style="thin"><color rgb="FFE2E8F0"/></left><right style="thin"><color rgb="FFE2E8F0"/></right><top style="thin"><color rgb="FFE2E8F0"/></top><bottom style="thin"><color rgb="FFE2E8F0"/></bottom><diagonal/></border>` +
    `</borders>` +
    `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
    `<cellXfs count="4">` +
    `<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0"/>` +
    `<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center"/></xf>` +
    `<xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1"/>` +
    `<xf numFmtId="0" fontId="2" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1"/>` +
    `</cellXfs>` +
    `</styleSheet>`;

  const workbookXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
    `<sheets>` +
    sheets
      .map(
        (s, i) =>
          `<sheet name="${escapeXml(s.safeName)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`,
      )
      .join('') +
    `</sheets></workbook>`;

  const workbookRelsXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    sheets
      .map(
        (_, i) =>
          `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`,
      )
      .join('') +
    `<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
    `<Relationship Id="rId${sheets.length + 2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>` +
    `</Relationships>`;

  const rootRelsXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
    `</Relationships>`;

  const contentTypesXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
    `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
    `<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>` +
    sheets
      .map(
        (_, i) =>
          `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`,
      )
      .join('') +
    `</Types>`;

  return createZipArchive([
    { path: '[Content_Types].xml', data: encoder.encode(contentTypesXml) },
    { path: '_rels/.rels', data: encoder.encode(rootRelsXml) },
    { path: 'xl/workbook.xml', data: encoder.encode(workbookXml) },
    { path: 'xl/_rels/workbook.xml.rels', data: encoder.encode(workbookRelsXml) },
    { path: 'xl/styles.xml', data: encoder.encode(stylesXml) },
    { path: 'xl/sharedStrings.xml', data: encoder.encode(sharedStringsXml) },
    ...worksheetEntries,
  ]);
}
