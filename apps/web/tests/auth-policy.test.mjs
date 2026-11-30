import { test } from 'node:test';
import assert from 'node:assert/strict';
import { digest, newToken, validToken, validPassword, isAdmin, appOrigin, sameOrigin, cookieOptions, SESSION_SECONDS } from '../src/lib/auth/policy.mjs';

test('session tokens are opaque, unique and hashed', () => {
  const tokens = Array.from({ length: 100 }, newToken);
  assert.equal(new Set(tokens).size, 100);
  assert.ok(tokens.every(validToken)); assert.match(digest(tokens[0]), /^[a-f0-9]{64}$/); assert.notEqual(digest(tokens[0]), tokens[0]); assert.equal(validToken('invalid'), false);
});
test('bcrypt password bounds prevent silent truncation', () => {
  assert.equal(validPassword('12345678901'), false); assert.equal(validPassword('123456789012'), true); assert.equal(validPassword('x'.repeat(72)), true); assert.equal(validPassword('x'.repeat(73)), false); assert.equal(validPassword('😀'.repeat(19)), false);
});
test('roles fail closed', () => { assert.equal(isAdmin('super-admin'), true); assert.equal(isAdmin('branch-admin'), true); for (const r of ['customer','staff','receptionist','admin',null,undefined]) assert.equal(isAdmin(r), false); });
test('origin and cookie policy', () => {
  const local = appOrigin('http://localhost:3000'); assert.equal(local, 'http://localhost:3000'); assert.equal(sameOrigin(local, local), true); assert.equal(sameOrigin('http://127.0.0.1:3000',local), false); assert.equal(sameOrigin(null,local), false);
  assert.throws(() => appOrigin('http://192.168.1.1:3000')); assert.throws(() => appOrigin('https://example.com/path')); assert.throws(() => appOrigin('https://user@example.com'));
  assert.deepEqual(cookieOptions(local), {httpOnly:true,secure:false,sameSite:'lax',path:'/'}); assert.equal(cookieOptions('https://example.com').secure,true); assert.equal(SESSION_SECONDS,604800);
});
