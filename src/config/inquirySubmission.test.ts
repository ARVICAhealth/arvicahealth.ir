import test from 'node:test';import assert from 'node:assert/strict';import {inquiryMetadata} from './inquirySubmission';
test('metadata only contains coarse, useful technical context',()=>{const m=inquiryMetadata({userAgent:'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36',language:'fa-IR',maxTouchPoints:5},390,'/contact/');assert.deepEqual(m,{page:'/contact/',device:'mobile',browser:'Chrome',os:'Android',language:'fa-IR',viewport:'small'});assert.ok(!JSON.stringify(m).includes('Pixel'));});

test('metadata strips unexpected paths, query strings and private-use language values',()=>{const m=inquiryMetadata({userAgent:'test',language:'en-x-secret',maxTouchPoints:0},390,'/patient/private-id?email=secret');assert.equal(m.page,'/');assert.equal(m.language,'unknown');assert.doesNotMatch(JSON.stringify(m),/secret|patient|private-id/);});

