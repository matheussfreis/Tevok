# Security Summary

## Architecture & Controls Implemented (TEVOK v0.1.5)
- **Authentication & Verified Identity**: All user sessions require Google Sign-In via Firebase Authentication (`signInWithPopup`) with `email_verified === true` enforced both in client session guards (`src/services/firebase.ts`, `src/App.tsx`) and server-side in `firestore.rules`.
- **Multi-Profile Isolation & Slot Cap**: Each Google account is strictly isolated under `/users/{uid}` and limited to a maximum of 3 profile slots (`slot_1`, `slot_2`, `slot_3`) enforced by deterministic document IDs in `firestore.rules` (any `slot_4` or arbitrary profile ID is denied server-side).
- **PII Segregation**: Sensitive authentication metadata (`email`, `emailVerified`, `provider`, `lastLoginAt`) is segregated into `/users/{uid}/private/account_pii`, readable and writable exclusively by the authenticated account owner.
- **Anti-Tampering & Bounded Progression**: `firestore.rules` enforces strict field whitelists (`hasOnly`), immutable ownership/slot/creation fields (`ownerUid`, `slot`, `createdAt`), bounded string lengths, optimistic concurrency (`revision == prev + 1`), bounded XP deltas on updates (`data.xp <= existing.xp + 500`, with one-time legacy migration capped at `100000` only from `xp == 0`), and bounded `list` queries (`request.query.limit <= 10`). Global catch-all denies all unlisted paths (`allow read, write: if false`).
- **Centralized Cloud Storage & Lossless Migration**: `localStorage` and legacy IndexedDB user-data persistence were permanently removed from `src/engine/storage.ts` and `src/components/BibliomancyModule.tsx`. Pre-cloud browser data is migrated only after explicit user confirmation, remote Firestore write, and read-back integrity verification (`src/services/legacyMigration.ts`), keeping local data intact on any error.
- **Bot & Abuse Protection (App Check)**: Firebase App Check (`ReCaptchaV3Provider`) is integrated in `src/services/firebase.ts` and activates automatically when `VITE_FIREBASE_APPCHECK_SITE_KEY` is configured. Enforcement rollout is documented for Firebase Console after verifying production traffic on Vercel.
- **Dependency & Transport Hygiene**: `npm audit --omit=dev` reports 0 vulnerabilities; `vercel.json` enforces `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`, and `Cross-Origin-Opener-Policy: same-origin-allow-popups` for Google Auth popups; `.gitignore` blocks `.env*`, service account JSONs, private keys, and Firebase debug logs.

## PoC Verification
- **Firestore Security Rules Static Audit**: Validated `/firestore.rules` with `@firebase/eslint-plugin-security-rules` (`npx eslint firestore.rules`) -> **0 errors, 0 warnings**.
- **Live Rules Deployment**: Deployed hardened `/firestore.rules` directly to the provisioned Firebase Firestore database (`ai-studio-teolearn-06e14727-4e02-4682-b4b6-413dae280431` in project `quirky-shore-cg33w`) via Firebase deployment RPC -> **succeeded**.
- **Automated Security & Migration Tests**: Verified via `node:test` (`firestore.rules.test.ts` and `src/services/tevokSecurityAndMigration.test.ts`):
  - Unauthenticated access blocked across all user collections; global fail-closed catch-all present.
  - Cross-user read/write blocked via strict `isOwner(uid)` and `email_verified == true`.
  - 4th profile creation (`slot_4`) blocked both in repository helper (`findNextAvailableSlot`) and `firestore.rules` (`isValidProfileSlot`).
  - Privilege escalation / arbitrary field injection blocked via `hasOnly` allowlists, write-denied `/admins/{uid}`, and immutable `ownerUid`/`slot`/`createdAt`.
  - Arbitrary XP jump blocked via `data.xp <= existing.xp + 500` and monotonic `data.revision == existing.revision + 1`.
  - Lossless migration verified: rollback preserves local data when cloud write or read-back verification fails; legacy keys are purged ONLY after verified cloud read-back.
  - Zero `localStorage` user-data persistence confirmed in `src/engine/storage.ts` and `src/components/BibliomancyModule.tsx`.
- **Environment Limitation Disclosure**: Local Java-based Firebase Firestore Emulator cannot run in this container because JDK (`java`) is not installed; rules were validated via official Firebase ESLint plugin, structural/adversarial unit tests, and live deployment.
