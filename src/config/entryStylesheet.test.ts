import test from 'node:test';
import assert from 'node:assert/strict';
import { waitForEntryStylesheet } from './entryStylesheet';

class Link extends EventTarget {
  href = 'https://arvicahealth.ir/assets/index-12345678.css';
  dataset: Record<string, string> = {};
  media = 'print';
  sheet: unknown = null;
}
const asLink = (link: Link) => link as unknown as HTMLLinkElement;

test('entry stylesheet activates immediately if it is already available', async () => {
  const link = new Link();
  link.sheet = {};
  await waitForEntryStylesheet(asLink(link));
  assert.equal(link.media, 'all');
  await waitForEntryStylesheet(null);
});

test('boot waits for CSS, then activates it before application mounting', async () => {
  const link = new Link();
  let ready = false;
  const waiting = waitForEntryStylesheet(asLink(link)).then(() => { ready = true; });
  await Promise.resolve();
  assert.equal(ready, false);
  assert.equal(link.media, 'print');
  link.dispatchEvent(new Event('load'));
  await waiting;
  assert.equal(link.media, 'all');
  assert.equal(ready, true);
});

test('a CSS failure before module evaluation retries immediately and can recover', async () => {
  const link = new Link();
  link.dataset.loadFailed = 'true';
  const waiting = waitForEntryStylesheet(asLink(link));
  assert.equal(link.href, 'https://arvicahealth.ir/assets/index-12345678.css?arvica-retry=1');
  link.dispatchEvent(new Event('load'));
  await waiting;
  assert.equal(link.media, 'all');
});

test('failed entry CSS stays inactive so the boot recovery stays visible', async () => {
  const link = new Link();
  const waiting = waitForEntryStylesheet(asLink(link));
  link.dispatchEvent(new Event('error'));
  assert.equal(link.href, 'https://arvicahealth.ir/assets/index-12345678.css?arvica-retry=1');
  link.dispatchEvent(new Event('error'));
  assert.equal(link.href, 'https://arvicahealth.ir/assets/index-12345678.css?arvica-retry=2');
  link.dispatchEvent(new Event('error'));
  await assert.rejects(waiting, /unavailable/);
  assert.equal(link.media, 'print');
  link.dispatchEvent(new Event('load'));
  assert.equal(link.media, 'print');
});
