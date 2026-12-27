import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(process.cwd());
const RULES_PATH = path.join(ROOT, 'firestore.rules');
const rulesText = fs.readFileSync(RULES_PATH, 'utf8');

test('firestore.rules uses rules_version 2 and enforces fail-closed global catch-all', () => {
  assert.match(rulesText, /rules_version\s*=\s*'2'/);
  assert.match(rulesText, /match\s+\/\{document=\*\*\}\s*\{\s*allow\s+read,\s*write:\s*if\s+false;\s*\}/);
  assert.equal(/allow\s+read,\s*write:\s*if\s+true/.test(rulesText), false, 'Wildcard allow must never exist');
});

test('firestore.rules enforces verified Google authentication and strict ownership isolation', () => {
  assert.match(rulesText, /request\.auth\s*!=\s*null/);
  assert.match(rulesText, /request\.auth\.token\.email_verified\s*==\s*true/);
  assert.match(rulesText, /function\s+isOwner\(uid\)/);
  assert.match(rulesText, /request\.auth\.uid\s*==\s*uid/);
});

test('firestore.rules caps profiles strictly at 3 deterministic slots (slot_1, slot_2, slot_3)', () => {
  assert.match(rulesText, /function\s+isValidProfileSlot\(profileId\)/);
  assert.match(rulesText, /profileId\s+in\s+\['slot_1',\s*'slot_2',\s*'slot_3'\]/);
  assert.equal(rulesText.includes('slot_4'), false, 'slot_4 must not be permitted');
  assert.match(rulesText, /match\s+\/profiles\/\{profileId\}/);
  assert.match(rulesText, /isValidProfileSlot\(profileId\)/);
});

test('firestore.rules segregates PII under private subcollection and enforces allowed docIds', () => {
  assert.match(rulesText, /match\s+\/private\/\{docId\}/);
  assert.match(rulesText, /account_pii/);
  assert.match(rulesText, /migration_log/);
  assert.match(rulesText, /security_events/);
  assert.match(rulesText, /match\s+\/admins\/\{uid\}/);
  assert.match(rulesText, /allow\s+list,\s*create,\s*update,\s*delete:\s*if\s+false;/);
});

test('firestore.rules validates study buckets, immutable fields, bounded XP, optimistic revision, and list limits', () => {
  assert.match(rulesText, /function\s+isValidStudyBucket\(bucketId\)/);
  assert.match(rulesText, /\['progress',\s*'quizzes',\s*'library',\s*'ministry'\]/);
  assert.match(rulesText, /data\.ownerUid\s*==\s*existing\.ownerUid/);
  assert.match(rulesText, /data\.slot\s*==\s*existing\.slot/);
  assert.match(rulesText, /data\.createdAt\s*==\s*existing\.createdAt/);
  assert.match(rulesText, /data\.revision\s*==\s*existing\.revision\s*\+\s*1/);
  assert.match(rulesText, /data\.xp\s*<=\s*existing\.xp\s*\+\s*500/);
  assert.match(rulesText, /request\.query\.limit\s*<=\s*10/);
});

test('firestore.rules blocks arbitrary extra fields via hasOnly whitelists', () => {
  const hasOnlyMatches = rulesText.match(/\.hasOnly\(/g) ?? [];
  assert.ok(hasOnlyMatches.length >= 6, `Expected strict hasOnly allowlists across entities, found ${hasOnlyMatches.length}`);
});

test('firestore.rules enforces real admin RBAC, blocks self-promotion, and separates public_meta from admin collections', () => {
  assert.match(rulesText, /function\s+isAdmin\(\)/);
  assert.match(rulesText, /request\.auth\.token\.admin\s*==\s*true/);
  assert.match(rulesText, /exists\(\/databases\/\$\(database\)\/documents\/admins\/\$\(request\.auth\.uid\)\)/);
  assert.match(rulesText, /data\.isAdmin\s*==\s*true/);
  assert.match(rulesText, /\(!\('isAdmin'\s+in\s+data\)\s*\|\|\s*data\.isAdmin\s*==\s*false\)/);
  assert.match(rulesText, /!changed\.hasAny\(\['isAdmin'\]\)/);
  assert.match(rulesText, /match\s+\/admin_data\/\{docId\}\s*\{\s*allow\s+read,\s*write:\s*if\s+isAdmin\(\);\s*\}/);
  assert.match(rulesText, /match\s+\/admin_reports\/\{docId\}\s*\{\s*allow\s+read,\s*write:\s*if\s+isAdmin\(\);\s*\}/);
  assert.match(rulesText, /match\s+\/admin_logs\/\{docId\}\s*\{\s*allow\s+read,\s*write:\s*if\s+isAdmin\(\);\s*\}/);
  assert.match(rulesText, /match\s+\/public_meta\/\{docId\}/);
  assert.match(rulesText, /allow\s+create,\s*update,\s*delete:\s*if\s+isAdmin\(\);/);
});

test('firebase.json and firestore.indexes.json are configured for Firebase CLI deployment', () => {
  const fbCfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'firebase.json'), 'utf8')) as {
    firestore?: { rules?: string; indexes?: string; database?: string };
    functions?: Array<{ source?: string }>;
  };
  assert.equal(fbCfg.firestore?.rules, 'firestore.rules');
  assert.equal(fbCfg.firestore?.indexes, 'firestore.indexes.json');
  assert.ok(fbCfg.firestore?.database && fbCfg.firestore.database.length > 0);
  assert.ok(fs.existsSync(path.join(ROOT, 'firestore.indexes.json')));
  assert.ok(fs.existsSync(path.join(ROOT, 'functions/src/index.ts')));
});

test('firestore.rules protects /leaderboard_entries with limit(100), opaque IDs, anonymous storage check, and cross-doc XP verification', () => {
  assert.match(rulesText, /match\s+\/leaderboard_entries\/\{entryId\}/);
  assert.match(rulesText, /entryId\.matches\('\^lb_\[a-f0-9\]\{24\}\$'\)/);
  assert.match(rulesText, /request\.query\.limit\s*<=\s*100/);
  assert.match(rulesText, /resource\.data\.isPublic\s*==\s*true/);
  assert.match(
    rulesText,
    /\(!data\.isAnonymous\s*\|\|\s*\(data\.displayName\s*==\s*'Perfil anônimo'\s*&&\s*data\.avatarId\s*==\s*'anonymous'\)\)/,
  );
  assert.match(
    rulesText,
    /data\.xp\s*==\s*get\(\/databases\/\$\(database\)\/documents\/users\/\$\(uid\)\/profiles\/\$\(data\.profileSlot\)\)\.data\.xp/,
  );
  assert.match(rulesText, /allow\s+delete:\s*if\s+isOwner\(resource\.data\.ownerUid\);/);
  // Must NOT store email, birthDate, or age inside leaderboard_entries whitelist
  const lbBlock = rulesText.slice(rulesText.indexOf('function isValidLeaderboardPayload'));
  assert.equal(lbBlock.includes("'email'"), false, 'leaderboard_entries must never allow email');
  assert.equal(lbBlock.includes("'birthDate'"), false, 'leaderboard_entries must never allow birthDate');
  assert.equal(lbBlock.includes("'age'"), false, 'leaderboard_entries must never allow age');
});

test('firestore.rules validates private birthDate format and protects profile/leaderboard creation metadata alignment', () => {
  assert.match(rulesText, /birthDate.*matches\('\^\[0-9\]\{4\}-\[0-9\]\{2\}-\[0-9\]\{2\}\$'\)/);
  assert.match(rulesText, /createdLocalDate.*matches\('\^\[0-9\]\{4\}-\[0-9\]\{2\}-\[0-9\]\{2\}\$'\)/);
  assert.match(rulesText, /preservesCreationMeta/);
  assert.match(rulesText, /data\.createdAtIso\s*==\s*ownerProfileDoc\.profile\.joinedAt/);
  assert.match(rulesText, /data\.createdLocalDate\s*==\s*ownerProfileDoc\.profile\.createdLocalDate/);
});

test('firestore.rules allows and bounds centralized savedItems inside owner-isolated study_data/library', () => {
  const libraryBlockStart = rulesText.indexOf("bucketId == 'library'");
  const ministryBlockStart = rulesText.indexOf("bucketId == 'ministry'");
  assert.ok(libraryBlockStart > 0 && ministryBlockStart > libraryBlockStart);
  const libraryBlock = rulesText.slice(libraryBlockStart, ministryBlockStart);
  assert.match(libraryBlock, /'savedItems'/);
  assert.match(libraryBlock, /data\.savedItems is list && data\.savedItems\.size\(\) <= 500/);
  assert.match(rulesText, /match\s+\/study_data\/\{bucketId\}/);
});


