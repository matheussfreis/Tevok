import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PUBLIC_APP_CONFIG,
  isModuleDisabled,
  sanitizePublicAppConfig,
} from './adminConfigService';
import { ESSENTIAL_MODULE_IDS, MANAGED_MODULES, TOGGLEABLE_MODULE_IDS } from '../config/adminModules';
import { clearSessionLogs, getSessionLogs, recordSessionLog } from './runtimeLogger';

test('sanitizePublicAppConfig strips essential and unknown module IDs from disabledModules', () => {
  const sanitized = sanitizePublicAppConfig({
    maintenanceMode: true,
    translationsEnabled: false,
    disabledModules: ['atlas', 'inicio', 'admin', 'configuracoes', 'perfil', 'nao_existe', 'atlas'],
    diagnosticsLevel: 'detailed',
  });

  assert.equal(sanitized.maintenanceMode, true);
  assert.equal(sanitized.translationsEnabled, false);
  assert.equal(sanitized.diagnosticsLevel, 'detailed');
  assert.deepEqual(sanitized.disabledModules, ['atlas']);
  assert.equal(isModuleDisabled('atlas', sanitized), true);
  assert.equal(isModuleDisabled('admin', sanitized), false);
  assert.equal(isModuleDisabled('inicio', sanitized), false);
  assert.equal(isModuleDisabled('configuracoes', sanitized), false);
  assert.equal(isModuleDisabled('perfil', sanitized), false);
});

test('sanitizePublicAppConfig falls back safely on invalid or null inputs', () => {
  const fromNull = sanitizePublicAppConfig(null);
  assert.deepEqual(fromNull, DEFAULT_PUBLIC_APP_CONFIG);

  const fromInvalidTypes = sanitizePublicAppConfig({
    maintenanceMode: 'true',
    translationsEnabled: 'false',
    globalBannerEnabled: 1,
    diagnosticsLevel: 'debug',
  });
  assert.equal(fromInvalidTypes.maintenanceMode, false);
  assert.equal(fromInvalidTypes.translationsEnabled, true);
  assert.equal(fromInvalidTypes.globalBannerEnabled, false);
  assert.equal(fromInvalidTypes.diagnosticsLevel, 'basic');
});

test('managed module registry keeps essential and toggleable sets disjoint and aligned with App routes', () => {
  for (const id of ESSENTIAL_MODULE_IDS) {
    assert.equal(TOGGLEABLE_MODULE_IDS.has(id), false, `Module ${id} cannot be both essential and toggleable`);
  }
  const allIds = new Set(MANAGED_MODULES.map((m) => m.id));
  assert.equal(allIds.size, MANAGED_MODULES.length, 'Duplicate managed module ID detected');
  for (const realRouteId of ['teologia', 'bibliomancy', 'oracao', 'pregador', 'atlas', 'laboratorio']) {
    assert.ok(allIds.has(realRouteId), `Missing real App route ID "${realRouteId}" in MANAGED_MODULES`);
  }
});

test('runtimeLogger redacts emails, Bearer tokens, and Google API keys before storing logs', () => {
  clearSessionLogs();
  const entry = recordSessionLog({
    category: 'firestore',
    module: 'test',
    severity: 'error',
    message: 'Falha para user@example.com com Bearer eyJhbGciOiJIUzI1NiJ9.abc.xyz',
    technicalDetails: 'key=AIzaSyA1234567890abcdefghijk12345678',
  });

  assert.equal(entry.message.includes('user@example.com'), false);
  assert.equal(entry.message.includes('eyJhbGciOiJIUzI1NiJ9'), false);
  assert.equal(entry.message.includes('[redacted-email]'), true);
  assert.equal(entry.message.includes('Bearer [redacted]'), true);
  assert.equal((entry.technicalDetails ?? '').includes('AIzaSy'), false);
  assert.equal((entry.technicalDetails ?? '').includes('[redacted-key]'), true);
  assert.equal(getSessionLogs().length, 1);
  clearSessionLogs();
});
