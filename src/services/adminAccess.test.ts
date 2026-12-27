import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createNonAdminAccessState,
  resolveAdminStatusFromClaimsAndDoc,
} from './adminAccess';

test('resolveAdminStatusFromClaimsAndDoc denies unverified email even with claim and admin doc', () => {
  const result = resolveAdminStatusFromClaimsAndDoc({
    emailVerified: false,
    customClaimAdmin: true,
    adminDocExists: true,
    adminDocData: { isAdmin: true },
  });
  assert.deepEqual(result, { isAdmin: false, source: 'none' });
});

test('resolveAdminStatusFromClaimsAndDoc fails closed on missing or non-boolean isAdmin fields', () => {
  assert.deepEqual(
    resolveAdminStatusFromClaimsAndDoc({
      emailVerified: true,
      customClaimAdmin: undefined,
      adminDocExists: false,
      adminDocData: null,
    }),
    { isAdmin: false, source: 'none' },
  );

  assert.deepEqual(
    resolveAdminStatusFromClaimsAndDoc({
      emailVerified: true,
      customClaimAdmin: 'true',
      adminDocExists: true,
      adminDocData: { isAdmin: 'true' },
    }),
    { isAdmin: false, source: 'none' },
  );

  assert.deepEqual(
    resolveAdminStatusFromClaimsAndDoc({
      emailVerified: true,
      customClaimAdmin: false,
      adminDocExists: true,
      adminDocData: { isAdmin: false },
    }),
    { isAdmin: false, source: 'none' },
  );

  assert.deepEqual(
    resolveAdminStatusFromClaimsAndDoc({
      emailVerified: true,
      customClaimAdmin: false,
      adminDocExists: true,
      adminDocData: {},
    }),
    { isAdmin: false, source: 'none' },
  );
});

test('resolveAdminStatusFromClaimsAndDoc accepts valid Firebase Custom Claim admin === true', () => {
  assert.deepEqual(
    resolveAdminStatusFromClaimsAndDoc({
      emailVerified: true,
      customClaimAdmin: true,
      adminDocExists: false,
      adminDocData: null,
    }),
    { isAdmin: true, source: 'custom_claim' },
  );
});

test('resolveAdminStatusFromClaimsAndDoc accepts valid authoritative /admins/{uid} document', () => {
  assert.deepEqual(
    resolveAdminStatusFromClaimsAndDoc({
      emailVerified: true,
      customClaimAdmin: false,
      adminDocExists: true,
      adminDocData: { isAdmin: true, role: 'admin' },
    }),
    { isAdmin: true, source: 'firestore_admins' },
  );
});

test('resolveAdminStatusFromClaimsAndDoc reports both sources when claim and /admins doc are active', () => {
  assert.deepEqual(
    resolveAdminStatusFromClaimsAndDoc({
      emailVerified: true,
      customClaimAdmin: true,
      adminDocExists: true,
      adminDocData: { isAdmin: true },
    }),
    { isAdmin: true, source: 'both' },
  );
});

test('resolveAdminStatusFromClaimsAndDoc accepts authoritative /users/{uid}.isAdmin === true', () => {
  assert.deepEqual(
    resolveAdminStatusFromClaimsAndDoc({
      emailVerified: true,
      customClaimAdmin: false,
      adminDocExists: false,
      adminDocData: null,
      userDocExists: true,
      userDocData: { isAdmin: true },
    }),
    { isAdmin: true, source: 'firestore_users' },
  );
});

test('resolveAdminStatusFromClaimsAndDoc reports multiple when /users doc and another source are active', () => {
  assert.deepEqual(
    resolveAdminStatusFromClaimsAndDoc({
      emailVerified: true,
      customClaimAdmin: true,
      adminDocExists: false,
      adminDocData: null,
      userDocExists: true,
      userDocData: { isAdmin: true },
    }),
    { isAdmin: true, source: 'multiple' },
  );
});

test('resolveAdminStatusFromClaimsAndDoc fails closed on unverified email or non-boolean /users.isAdmin', () => {
  assert.deepEqual(
    resolveAdminStatusFromClaimsAndDoc({
      emailVerified: false,
      customClaimAdmin: false,
      adminDocExists: false,
      adminDocData: null,
      userDocExists: true,
      userDocData: { isAdmin: true },
    }),
    { isAdmin: false, source: 'none' },
  );

  assert.deepEqual(
    resolveAdminStatusFromClaimsAndDoc({
      emailVerified: true,
      customClaimAdmin: false,
      adminDocExists: false,
      adminDocData: null,
      userDocExists: true,
      userDocData: { isAdmin: 'true' },
    }),
    { isAdmin: false, source: 'none' },
  );

  assert.deepEqual(
    resolveAdminStatusFromClaimsAndDoc({
      emailVerified: true,
      customClaimAdmin: false,
      adminDocExists: false,
      adminDocData: null,
      userDocExists: false,
      userDocData: { isAdmin: true },
    }),
    { isAdmin: false, source: 'none' },
  );
});

test('createNonAdminAccessState resets cleanly to non-admin on logout', () => {
  const initial = createNonAdminAccessState(false);
  assert.equal(initial.isAdmin, false);
  assert.equal(initial.checked, false);
  assert.equal(initial.source, 'none');
  assert.equal(initial.verifiedAtIso, null);

  const denied = createNonAdminAccessState(true);
  assert.equal(denied.isAdmin, false);
  assert.equal(denied.checked, true);
  assert.equal(denied.source, 'none');
  assert.ok(denied.verifiedAtIso);
});
