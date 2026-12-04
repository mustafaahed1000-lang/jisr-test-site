import test from 'node:test';
import assert from 'node:assert/strict';
import { consumeRequestLimit, getClientIp } from '../oracle/functions/lib/request-rate-limit.mjs';

function request(headers) {
  const normalized = Object.fromEntries(Object.entries(headers).map(([key, value]) => [key.toLowerCase(), value]));
  return { headers: { get: name => normalized[name.toLowerCase()] || null } };
}

test('proxy client IP prefers Nginx X-Real-IP and supports forwarded headers', () => {
  assert.equal(getClientIp(request({ 'X-Real-IP': '203.0.113.8', 'X-NF-Client-Connection-IP': '198.51.100.2' })), '203.0.113.8');
  assert.equal(getClientIp(request({ 'X-Forwarded-For': '203.0.113.9, 10.0.0.1' })), '203.0.113.9');
  assert.equal(getClientIp(request({})), '');
});

test('request limiter caps each IP and prunes expired entries', () => {
  const store = new Map([['expired', [-100_000]]]);
  assert.deepEqual(consumeRequestLimit(store, 'client-a', 2, 10_000, 60_000), { allowed: true, remaining: 1 });
  assert.deepEqual(consumeRequestLimit(store, 'client-a', 2, 10_001, 60_000), { allowed: true, remaining: 0 });
  assert.deepEqual(consumeRequestLimit(store, 'client-a', 2, 10_002, 60_000), { allowed: false, remaining: 0 });
  assert.equal(store.has('expired'), false);
  assert.deepEqual(consumeRequestLimit(store, 'client-a', 2, 70_002, 60_000), { allowed: true, remaining: 1 });
});
