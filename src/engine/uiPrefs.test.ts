import { strict as assert } from 'node:assert';
import test from 'node:test';
import { getUiPref, setUiPref } from './uiPrefs';

test('uiPrefs local store gets and sets values correctly', () => {
  const testKey = 'test_pref_' + Math.random();
  assert.equal(getUiPref(testKey, 'default_val'), 'default_val');
  setUiPref(testKey, 'saved_val');
  assert.equal(getUiPref(testKey, 'default_val'), 'saved_val');
});
