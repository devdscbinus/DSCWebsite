import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { analyticsBeacon } from '../../src/lib/analytics.ts';

describe('analyticsBeacon', () => {
  test('no token, no beacon', () => {
    assert.equal(analyticsBeacon(undefined), undefined);
    assert.equal(analyticsBeacon(''), undefined);
  });

  test('a token gives the Cloudflare beacon with JSON config', () => {
    const beacon = analyticsBeacon('abc123');
    assert.equal(beacon?.src, 'https://static.cloudflareinsights.com/beacon.min.js');
    assert.deepEqual(JSON.parse(beacon!.dataCfBeacon), { token: 'abc123' });
  });
});
