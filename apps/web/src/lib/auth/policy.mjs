import { createHash, randomBytes } from 'node:crypto';

export const ROLES = Object.freeze(['super-admin', 'branch-admin', 'staff', 'receptionist', 'customer']);
export const SESSION_COOKIE = 'qn_session';
export const SESSION_SECONDS = 60 * 60 * 24 * 7;
export const ORG_SLUG = 'queuenova-local';
export const BCRYPT_COST = 12;
export const DUMMY_HASH = '$2y$12$.Y58IPcU32KteN/aiWksyeWb2wmfyLLXAwmnM0BOGVaq4UJaea6zy';
/** @param {string} value */
export function digest(value) { return createHash('sha256').update(value).digest('hex'); }
export function newToken() { return randomBytes(32).toString('base64url'); }
/** @param {unknown} value */
export function validToken(value) { return typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value); }
/** @param {unknown} role */
export function isAdmin(role) { return role === 'super-admin' || role === 'branch-admin'; }
/** @param {string} password */
export function validPassword(password) { return password.length >= 12 && Buffer.byteLength(password, 'utf8') <= 72; }
/** @param {string} [value] */
export function appOrigin(value = process.env.APP_ORIGIN || 'http://localhost:3000') {
  const url = new URL(value);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.username || url.password || url.pathname !== '/' || url.search || url.hash || (url.protocol !== 'https:' && !(local && url.protocol === 'http:'))) throw new Error('APP_ORIGIN must be HTTPS or loopback HTTP.');
  return url.origin;
}
/** @param {string|null} origin @param {string} expected */
export function sameOrigin(origin, expected) { return origin === expected; }
/** @param {string} origin */
export function cookieOptions(origin) { return { httpOnly: true, secure: new URL(origin).protocol === 'https:', sameSite: /** @type {const} */ ('lax'), path: '/' }; }
