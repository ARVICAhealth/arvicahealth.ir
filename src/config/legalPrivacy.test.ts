import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

test('public policy names processing categories rather than vendors', () => {
  const policy = readFileSync(new URL('../components/LegalPage.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(policy, /Cloudflare|PostHog|Resend|OpenInbox|کلادفلر|های[‌ ]دیتا/i);
  for (const phrase of ['آمار کلی بازدید', 'بدون کوکی', 'مقادیر فرم‌ها', 'نشانی IP', 'خارج از ایران', 'ارائه‌دهندگان زیرساختی', 'کنترل جهانی حریم خصوصی', 'موقعیت جغرافیایی تقریبی اتصال شبکه', 'مختصات تقریبی', 'از GPS دستگاه دریافت نمی‌شود']) assert.ok(policy.includes(phrase), phrase);
});
