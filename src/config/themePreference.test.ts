import test from 'node:test';
import assert from 'node:assert/strict';
import { getInitialThemePreference, parseThemePreference, resolveThemeMode } from './themePreference';

test('new visitors start in light mode and invalid stored values are ignored', () => {
  assert.equal(getInitialThemePreference(null, null), 'light');
  assert.equal(getInitialThemePreference('invalid', 'invalid'), 'light');
  assert.equal(parseThemePreference('auto'), null);
});

test('saved preferences persist across normal visits, including system mode', () => {
  assert.equal(getInitialThemePreference(null, 'dark'), 'dark');
  assert.equal(getInitialThemePreference(null, 'light'), 'light');
  assert.equal(getInitialThemePreference(null, 'system'), 'system');
});

test('explicit preview query overrides the stored theme without requiring storage changes', () => {
  assert.equal(getInitialThemePreference('light', 'dark'), 'light');
  assert.equal(getInitialThemePreference('dark', 'light'), 'dark');
  assert.equal(getInitialThemePreference('unknown', 'dark'), 'dark');
  assert.equal(getInitialThemePreference(null, 'dark', true), 'light');
  assert.equal(getInitialThemePreference('dark', 'light', true), 'dark');
});

test('system preference follows the OS and manual modes override it', () => {
  assert.equal(resolveThemeMode('system', true), 'dark');
  assert.equal(resolveThemeMode('system', false), 'light');
  assert.equal(resolveThemeMode('light', true), 'light');
  assert.equal(resolveThemeMode('dark', false), 'dark');
});
