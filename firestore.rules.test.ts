import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(process.cwd());
const RULES_PATH = path.join(ROOT, 'firestore.rules');
const BLUEPRINT_PATH = path.join(ROOT, 'firebase-blueprint.json');
const rulesText = fs.readFileSync(RULES_PATH, 'utf8');
const blueprint = JSON.parse(fs.readFileSync(BLUEPRINT_PATH, 'utf8')) as {
  firestore: Record<string, unknown>;
};

test('firestore.rules uses rules_version 2 and enforces fail-closed global catch-all', () => {
  assert.match(rulesText, /rules_version\s*=\s*'2'/);
  assert.match(rulesText, /match\s+\/\{document=\*\*\}\s*\{\s*allow\s+read,\s*write:\s*if\s+false;\s*\}/);
  assert.equal(/allow\s+read,\s*write:\s*if\s+true/.test(rulesText), false, 'Wildcard allow must never exist');
  assert.equal(
    /allow\s+read,\s*write:\s*if\s+isAdmin\(\)/.test(rulesText),
    false,
    'Blanket admin read/write without schema & list limit must not exist',
  );
});

test('firestore.rules enforces verified Google authentication, path ID validation, and strict ownership isolation', () => {
  assert.match(rulesText, /request\.auth\s*!=\s*null/);
  assert.match(rulesText, /request\.auth\.token\.email_verified\s*==\s*true/);
  assert.match(rulesText, /function\s+isValidId\(id\)/);
  assert.match(rulesText, /id\.matches\('\^\[a-zA-Z0-9_\\\\-\]\+\$'\)/);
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
  assert.match(privateBlock, /allow get: if isValidId\(uid\) && isOwner\(uid\) && isValidPrivateDoc\(docId\)/);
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
  assert.match(adminsBlock, /allow get: if isValidId\(uid\) && \(isOwner\(uid\) \|\| isAdmin\(\)\);/);
  assert.match(adminsBlock, /allow list: if isAdmin\(\) && request\.query\.limit <= 50;/);
  assert.match(adminsBlock, /allow create: if isValidId\(uid\) && isSuperAdmin\(\)/);
  assert.match(adminsBlock, /allow update: if isValidId\(uid\)/);
  assert.match(adminsBlock, /allow delete: if isValidId\(uid\) && isSuperAdmin\(\) && uid != request\.auth\.uid;/);
});

test('firestore.rules validates all study bucket fields with explicit type and size caps', () => {
  assert.match(rulesText, /function\s+isValidStudyBucket\(bucketId\)/);
  assert.match(rulesText, /function\s+isValidProgressBucket\(data\)/);
  assert.match(rulesText, /data\.completedMissionIds\.size\(\)\s*<=\s*500/);
  assert.match(rulesText, /data\.masteredTermIds\.size\(\)\s*<=\s*500/);
  assert.match(rulesText, /data\.studiedCharacterIds\.size\(\)\s*<=\s*500/);
  assert.match(rulesText, /data\.chapterVisitedVerses\.size\(\)\s*<=\s*1200/);
  assert.match(rulesText, /data\.rewardedActionIds\.size\(\)\s*<=\s*2500/);
  assert.match(rulesText, /data\.savedDiscoveries\.size\(\)\s*<=\s*500/);
  assert.match(rulesText, /data\.giftAssessmentAnswers\.size\(\)\s*<=\s*200/);
  assert.match(rulesText, /data\.learningEvents\.size\(\)\s*<=\s*120/);
  assert.match(rulesText, /data\.revision\s*==\s*existing\.revision\s*\+\s*1/);
  assert.match(rulesText, /data\.xp\s*<=\s*existing\.xp\s*\+\s*500/);
});

test('firestore.rules blocks arbitrary extra fields via hasOnly whitelists', () => {
  const hasOnlyMatches = rulesText.match(/\.hasOnly\(/g) ?? [];
  assert.ok(hasOnlyMatches.length >= 14, `Expected strict hasOnly allowlists across entities, found ${hasOnlyMatches.length}`);
});

test('firestore.rules secures /admin_reports (append-only validated), /admin_data (super-admin validated), /admin_logs, and strictly /public_meta/app_config', () => {
  assert.match(rulesText, /function\s+isValidAdminReportCreate\(data\)/);
  assert.match(rulesText, /function\s+isValidAdminDataDoc\(data\)/);

  const reportsBlock = rulesText.slice(
    rulesText.indexOf('match /admin_reports/{docId}'),
    rulesText.indexOf('function isValidAdminAuditLog'),
  );
  assert.match(reportsBlock, /allow list: if isAdmin\(\) && request\.query\.limit <= 50;/);
  assert.match(reportsBlock, /allow create: if isValidId\(docId\) && isAdmin\(\) && isValidAdminReportCreate/);
  assert.match(reportsBlock, /allow update: if false;/);
  assert.match(reportsBlock, /allow delete: if isValidId\(docId\) && isSuperAdmin\(\);/);

  const publicMetaBlock = rulesText.slice(
    rulesText.indexOf('match /public_meta/{docId}'),
    rulesText.indexOf('function isValidLeaderboardEntryId'),
  );
  assert.match(publicMetaBlock, /allow get: if docId == 'app_config';/);
  assert.match(publicMetaBlock, /allow list: if false;/);
  assert.match(publicMetaBlock, /allow create, update: if docId == 'app_config' && isAdmin\(\) && isValidPublicAppConfig/);
  assert.match(publicMetaBlock, /allow delete: if false;/);
});

test('firestore.rules protects /leaderboard_entries with verified email, limit(100), opaque IDs, anonymous check, and single-read XP match', () => {
  const lbMatchBlock = rulesText.slice(
    rulesText.indexOf('match /leaderboard_entries/{entryId}'),
    rulesText.indexOf('function isValidAnalyticsUserDaily'),
  );
  assert.match(lbMatchBlock, /allow get: if isVerifiedEmail\(\)/);
  assert.match(lbMatchBlock, /allow list: if isVerifiedEmail\(\)/);
  assert.match(lbMatchBlock, /allow create: if isVerifiedEmail\(\)/);
  assert.match(lbMatchBlock, /allow update: if isVerifiedEmail\(\)/);
  assert.match(lbMatchBlock, /request\.query\.limit\s*<=\s*100/);
  assert.match(lbMatchBlock, /resource\.data\.isPublic\s*==\s*true/);
  assert.match(rulesText, /data\.xp\s*==\s*ownerProfileDoc\.xp/);

  const lbPayloadBlock = rulesText.slice(
    rulesText.indexOf('function isValidLeaderboardPayload'),
    rulesText.indexOf('match /leaderboard_entries/{entryId}'),
  );
  const getCalls = lbPayloadBlock.match(/get\(\/databases\//g) ?? [];
  assert.equal(getCalls.length, 1, 'isValidLeaderboardPayload should fetch owner profile once, not twice');
  assert.equal(lbPayloadBlock.includes("'email'"), false, 'leaderboard_entries must never allow email');
  assert.equal(lbPayloadBlock.includes("'birthDate'"), false, 'leaderboard_entries must never allow birthDate');
});

test('firestore.rules protects /analytics_user_daily with admin-only bounded list, owner-bound docId, and zero PII', () => {
  assert.match(rulesText, /match\s+\/analytics_user_daily\/\{docId\}/);
  assert.match(rulesText, /function\s+isValidAnalyticsUserDaily\(data,\s*docId\)/);
  assert.match(rulesText, /data\.keys\(\)\.hasOnly\(\['dateKey',\s*'ownerUid',\s*'modules',\s*'updatedAtIso'\]\)/);
  assert.match(rulesText, /docId\s*==\s*data\.dateKey\s*\+\s*'_'\s*\+\s*request\.auth\.uid/);
  assert.match(rulesText, /allow\s+list:\s*if\s+isAdmin\(\)\s*&&\s*request\.query\.limit\s*<=\s*200;/);
});

test('every collection in firebase-blueprint.json has an explicit match rule in firestore.rules', () => {
  const blueprintPaths = Object.keys(blueprint.firestore);
  assert.ok(blueprintPaths.length >= 12);
  const expectedSegments = [
    'match /users/{uid}',
    'match /private/{docId}',
    'match /profiles/{profileId}',
    'match /study_data/{bucketId}',
    'match /admins/{uid}',
    'match /admin_interventions/{uid}',
    'match /admin_error_logs/{docId}',
    'match /admin_data/{docId}',
    'match /admin_reports/{docId}',
    'match /admin_logs/{docId}',
    'match /public_meta/{docId}',
    'match /leaderboard_entries/{entryId}',
    'match /user_recognitions/{uid}',
    'match /analytics_user_daily/{docId}',
  ];
  for (const seg of expectedSegments) {
    assert.ok(rulesText.includes(seg), `Missing match rule for ${seg}`);
  }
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
