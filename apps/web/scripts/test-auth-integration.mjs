import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { appOrigin, SESSION_COOKIE, digest } from '../src/lib/auth/policy.mjs';

const base = appOrigin();
if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(base) || !/^mongodb:\/\/(127\.0\.0\.1|localhost)(:27017)?\//.test(process.env.MONGODB_URI || '') || (process.env.MONGODB_DB || 'queuenova') !== 'queuenova') throw new Error('Integration test is local-only.');
const email = `qn-test-${randomUUID()}@example.invalid`;
const password = `Test-${randomUUID()}!`;
let accountId;
const json = { Origin: base, 'Content-Type': 'application/json' };
async function call(path, method = 'GET', payload, cookie, headers = json) { return fetch(base + path, { method, headers: { ...headers, ...(cookie ? { Cookie: cookie } : {}) }, ...(payload !== undefined ? { body: JSON.stringify(payload) } : {}), redirect: 'manual' }); }
async function expect(path, status, method, payload, cookie, headers) { const response = await call(path, method, payload, cookie, headers); assert.equal(response.status, status, `${path}: expected ${status}, got ${response.status}`); console.log(`PASS ${method || 'GET'} ${path} → ${status}`); return response; }
try {
  await mongoose.connect(process.env.MONGODB_URI, { dbName: 'queuenova', serverSelectionTimeoutMS: 5000 });
  await expect('/api/auth/me', 401);
  await expect('/api/workspace/admin', 401);
  await expect('/api/auth/register', 403, 'POST', {fullName:'Test User',email,password}, undefined, {...json,Origin:'https://invalid.example'});
  await expect('/api/auth/register', 400, 'POST', {fullName:'Test User',email,password,role:'super-admin'});
  await expect('/api/auth/register', 400, 'POST', {fullName:'Test User',email,password:'short'});
  await expect('/api/auth/register', 201, 'POST', {fullName:'Test User',email,password});
  const users = mongoose.connection.db.collection('users');
  const sessions = mongoose.connection.db.collection('sessions');
  const user = await users.findOne({email}); assert.ok(user); accountId = user._id;
  assert.equal(user.role,'customer'); assert.notEqual(user.passwordHash,password); assert.ok(await bcrypt.compare(password,user.passwordHash)); console.log('PASS stored customer role and bcrypt hash');
  await expect('/api/auth/register', 409, 'POST', {fullName:'Test User',email,password});
  await expect('/api/auth/login', 401, 'POST', {email,password:'wrong-password'});
  const login = await expect('/api/auth/login', 200, 'POST', {email,password});
  const header = login.headers.get('set-cookie'); assert.ok(header); assert.match(header,/HttpOnly/i); assert.match(header,/SameSite=Lax/i); assert.match(header,/Path=\//i); const cookie = header.split(';')[0]; assert.ok(cookie.startsWith(SESSION_COOKIE+'='));
  const token = cookie.split('=')[1]; const stored = await sessions.findOne({userId:accountId,tokenHash:digest(token)}); assert.ok(stored); assert.ok(stored.expiresAt > new Date()); assert.equal(JSON.stringify(stored).includes(token),false); console.log('PASS cookie and hashed session');
  const me = await expect('/api/auth/me', 200, 'GET', undefined, cookie); const data = await me.json(); assert.equal(data.user.role,'customer'); assert.equal(data.user.email,email); assert.equal('passwordHash' in data.user,false);
  await expect('/api/workspace/admin', 403, 'GET', undefined, cookie);
  await expect('/api/auth/logout', 403, 'POST', undefined, cookie, {...json,Origin:'https://invalid.example'});
  await expect('/api/auth/logout', 200, 'POST', undefined, cookie);
  await expect('/api/auth/me', 401, 'GET', undefined, cookie);
  const second = await expect('/api/auth/login', 200, 'POST', {email,password}); const secondCookie = second.headers.get('set-cookie').split(';')[0];
  await sessions.updateOne({userId:accountId,tokenHash:digest(secondCookie.split('=')[1])},{$set:{expiresAt:new Date(Date.now()-1000)}});
  await expect('/api/auth/me', 401, 'GET', undefined, secondCookie);
  console.log('All local authentication integration assertions passed.');
} catch (error) { console.error('Integration failed:', error instanceof Error ? error.message : 'Unknown error'); process.exitCode = 1; }
finally {
  try { if (mongoose.connection.readyState === 1) { const db = mongoose.connection.db; const user = await db.collection('users').findOne({email}); if (user) { await db.collection('sessions').deleteMany({userId:user._id}); await db.collection('users').deleteOne({_id:user._id,email}); } } } finally { await mongoose.disconnect(); }
}
