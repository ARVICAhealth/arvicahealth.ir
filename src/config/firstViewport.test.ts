import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIRST_VIEWPORT_FADE_DEADLINE_MS, FIRST_VIEWPORT_FADE_MS } from './firstViewport';

test('first-route splash fade has a short bounded duration', () => {
  assert.ok(FIRST_VIEWPORT_FADE_MS > 0);
  assert.ok(FIRST_VIEWPORT_FADE_DEADLINE_MS >= FIRST_VIEWPORT_FADE_MS);
  assert.ok(FIRST_VIEWPORT_FADE_DEADLINE_MS <= 250);
});

test('route becomes interactive even when the outgoing fade stalls', async () => {
  const { finishFirstViewport } = await import('./firstViewport');
  const root = { inert: true };
  let removed = false;
  const attributes = new Map<string, string>();
  const loader = {
    style: { pointerEvents: '' },
    setAttribute: (key:string, value:string) => attributes.set(key,value),
    removeAttribute: (key:string) => attributes.delete(key),
    animate: () => ({ finished: new Promise(() => {}) }),
    remove: () => { removed=true; },
  };
  const originalDocument = Object.getOwnPropertyDescriptor(globalThis,'document');
  const originalMatchMedia = Object.getOwnPropertyDescriptor(globalThis,'matchMedia');
  Object.defineProperty(globalThis,'document',{configurable:true,value:{hidden:false,documentElement:{hasAttribute:()=>false},getElementById:(id:string)=>id==='root'?root:loader}});
  Object.defineProperty(globalThis,'matchMedia',{configurable:true,value:()=>({matches:false})});
  try {
    assert.equal(finishFirstViewport(),true);
    assert.equal(root.inert,false);
    assert.equal(loader.style.pointerEvents,'none');
    assert.equal(attributes.get('aria-hidden'),'true');
    assert.equal(removed,false);
    await new Promise(resolve=>setTimeout(resolve,FIRST_VIEWPORT_FADE_DEADLINE_MS+25));
    assert.equal(removed,true);
  } finally {
    if(originalDocument) Object.defineProperty(globalThis,'document',originalDocument);else Reflect.deleteProperty(globalThis,'document');
    if(originalMatchMedia) Object.defineProperty(globalThis,'matchMedia',originalMatchMedia);else Reflect.deleteProperty(globalThis,'matchMedia');
  }
});
