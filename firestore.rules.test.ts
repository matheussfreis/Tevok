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

test('firestore.rules strictly isolates /private and study_data/library from admin access (LGPD / private diary protection)', () => {
  const privateBlock = rulesText.slice(
    rulesText.indexOf('match /private/{docId}'),
    rulesText.indexOf('match /profiles/{profileId}'),
  );
  assert.match(privateBlock, /allow get: if isOwner\(uid\)/);
  assert.equal(privateBlock.includes('isAdmin()'), false, '/private must NEVER allow admin read or write');
  assert.match(privateBlock, /allow list: if false;/);

  const studyDataBlock = rulesText.slice(
    rulesText.indexOf('match /study_data/{bucketId}'),
    rulesText.indexOf('match /admins/{uid}'),
  );
  assert.match(studyDataBlock, /isOwner\(uid\)\s*\|\|\s*\(isAdmin\(\)\s*&&\s*bucketId\s*!=\s*'library'\)/);
  assert.match(studyDataBlock, /isAdmin\(\)\s*&&\s*bucketId\s*==\s*'progress'/);
});

test('firestore.rules enforces Super Admin RBAC for /admins/{uid} and prevents client self-escalation', () => {
  assert.match(rulesText, /function\s+isSuperAdmin\(\)/);
  const adminsBlock = rulesText.slice(
    rulesText.indexOf('match /admins/{uid}'),
    rulesText.indexOf('match /admin_interventions/{uid}'),
  );
  assert.match(adminsBlock, /allow get: if isOwner\(uid\) \|\| isAdmin\(\);/);
  assert.match(adminsBlock, /allow list: if isAdmin\(\) && request\.query\.limit <= 50;/);
  assert.match(adminsBlock, /allow create: if isSuperAdmin\(\)/);
  assert.match(adminsBlock, /allow update: if isSuperAdmin\(\)/);
  assert.match(adminsBlock, /allow delete: if isSuperAdmin\(\) && uid != request\.auth\.uid;/);
});

test('firestore.rules validates study buckets, immutable fields, bounded XP, optimistic revision, and list limits', () => {
  assert.match(rulesText, /function\s+isValidStudyBucket\(bucketId\)/);
  assert.match(rulesText, /\['progress',\s*'quizzes',\s*'library',\s*'ministry'\]/);
  assert.match(rulesText, /data\.ownerUid\s*==\s*existing\.ownerUid/);
  assert.match(rulesText, /data\.slot\s*==\s*existing\.slot/);
  assert.match(rulesText, /data\.createdAt\s*==\s*existing\.createdAt/);
  assert.match(rulesText, /data\.revision\s*==\s*existing\.revision\s*\+\s*1/);
  assert.match(rulesText, /data\.xp\s*<=\s*existing\.xp\s*\+\s*500/);
  assert.match(rulesText, /'learningEvents'/);
  assert.match(rulesText, /data\.learningEvents\.size\(\)\s*<=\s*120/);
  assert.match(rulesText, /request\.query\.limit\s*<=\s*10/);
});

test('firestore.rules blocks arbitrary extra fields via hasOnly whitelists', () => {
  const hasOnlyMatches = rulesText.match(/\.hasOnly\(/g) ?? [];
  assert.ok(hasOnlyMatches.length >= 10, `Expected strict hasOnly allowlists across entities, found ${hasOnlyMatches.length}`);
});

test('firestore.rules secures /admin_interventions, /admin_error_logs, immutable /admin_logs, and /public_meta/app_config', () => {
  assert.match(rulesText, /function\s+isAdmin\(\)/);
  assert.match(rulesText, /request\.auth\.token\.admin\s*==\s*true/);
  assert.match(rulesText, /exists\(\/databases\/\$\(database\)\/documents\/admins\/\$\(request\.auth\.uid\)\)/);
  assert.match(rulesText, /\(!\('isAdmin'\s+in\s+data\)\s*\|\|\s*data\.isAdmin\s*==\s*false\)/);
  assert.match(rulesText, /!changed\.hasAny\(\['isAdmin'\]\)/);
  assert.match(rulesText, /match\s+\/admin_interventions\/\{uid\}/);
  assert.match(rulesText, /match\s+\/admin_error_logs\/\{docId\}/);
  assert.match(rulesText, /match\s+\/admin_data\/\{docId\}\s*\{\s*allow\s+read,\s*write:\s*if\s+isAdmin\(\);\s*\}/);
  assert.match(rulesText, /match\s+\/admin_reports\/\{docId\}\s*\{\s*allow\s+read,\s*write:\s*if\s+isAdmin\(\);\s*\}/);
  assert.match(rulesText, /match\s+\/admin_logs\/\{docId\}/);
  assert.match(rulesText, /allow\s+update,\s*delete:\s*if\s+false;/);
  assert.match(rulesText, /match\s+\/public_meta\/\{docId\}/);
  assert.match(rulesText, /allow\s+create,\s*update:\s*if\s+isAdmin\(\)\s+&&\s+\(docId\s*!=\s*'app_config'\s*\|\|\s*isValidPublicAppConfig/);
  assert.match(rulesText, /allow\s+delete:\s*if\s+isAdmin\(\)\s*&&\s*docId\s*!=\s*'app_config';/);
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
  const lbBlock = rulesText.slice(rulesText.indexOf('function isValidLeaderboardPayload'));
  assert.equal(lbBlock.includes("'email'"), false, 'leaderboard_entries must never allow email');
  assert.equal(lbBlock.includes("'birthDate'"), false, 'leaderboard_entries must never allow birthDate');
  assert.equal(lbBlock.includes("'age'"), false, 'leaderboard_entries must never allow age');
});

test('firestore.rules protects /analytics_user_daily with admin-only bounded list, owner-bound docId, and zero PII', () => {
  assert.match(rulesText, /match\s+\/analytics_user_daily\/\{docId\}/);
  assert.match(rulesText, /function\s+isValidAnalyticsUserDaily\(data,\s*docId\)/);
  assert.match(rulesText, /data\.keys\(\)\.hasOnly\(\['dateKey',\s*'ownerUid',\s*'modules',\s*'updatedAtIso'\]\)/);
  assert.match(rulesText, /docId\s*==\s*data\.dateKey\s*\+\s*'_'\s*\+\s*request\.auth\.uid/);
  assert.match(rulesText, /allow\s+list:\s*if\s+isAdmin\(\)\s*&&\s*request\.query\.limit\s*<=\s*200;/);
  const analyticsBlock = rulesText.slice(rulesText.indexOf('function isValidAnalyticsUserDaily'));
  assert.equal(analyticsBlock.includes("'email'"), false, 'analytics_user_daily must never allow email');
  assert.equal(analyticsBlock.includes("'diary'"), false, 'analytics_user_daily must never store diary entries');
  assert.equal(analyticsBlock.includes("'christianFormationDiary'"), false, 'analytics_user_daily must never store private diary');
});
