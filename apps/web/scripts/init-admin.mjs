import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { ORG_SLUG, BCRYPT_COST, validPassword } from '../src/lib/auth/policy.mjs';

// Local operator only. Not an HTTP endpoint. Password is supplied via a temporary process environment variable.
async function main() {
  const uri = process.env.MONGODB_URI;
  const email = z.string().trim().max(254).email().transform(v => v.toLowerCase()).parse(process.env.QN_ADMIN_EMAIL);
  const fullName = z.string().trim().min(2).max(80).parse(process.env.QN_ADMIN_NAME || 'QueueNova Administrator');
  const password = process.env.QN_ADMIN_PASSWORD || '';
  if (!uri || !validPassword(password)) throw new Error('Missing URI or invalid password');
  // Never allow the bootstrap script to target another database accidentally.
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost)(:27017)?\//.test(uri) || (process.env.MONGODB_DB || 'queuenova') !== 'queuenova') throw new Error('This bootstrap is restricted to the local queuenova database');
  await mongoose.connect(uri, { dbName: 'queuenova', serverSelectionTimeoutMS: 5000 });
  const db = mongoose.connection.db;
  const organizations = db.collection('organizations');
  const branches = db.collection('branches');
  const users = db.collection('users');
  await organizations.createIndex({ slug: 1 }, { unique: true });
  await branches.createIndex({ organizationId: 1, code: 1 }, { unique: true });
  await users.createIndex({ email: 1 }, { unique: true });
  const now = new Date();
  await organizations.updateOne({ slug: ORG_SLUG }, { $setOnInsert: { slug: ORG_SLUG, name: 'QueueNova Local Workspace', isActive: true, createdAt: now, updatedAt: now } }, { upsert: true });
  const org = await organizations.findOne({ slug: ORG_SLUG, isActive: true });
  if (!org) throw new Error('Local organization is inactive');
  await branches.updateOne({ organizationId: org._id, code: 'MAIN' }, { $setOnInsert: { organizationId: org._id, code: 'MAIN', name: 'Main Branch', timezone: 'Asia/Kolkata', isActive: true, createdAt: now, updatedAt: now } }, { upsert: true });
  const branch = await branches.findOne({ organizationId: org._id, code: 'MAIN' });
  const admin = await users.findOne({ organizationId: org._id, role: 'super-admin' });
  if (admin) { console.log('A super-admin already exists. No account or password changed.'); return; }
  if (await users.findOne({ email })) throw new Error('Email already belongs to an account; refusing to promote it');
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  // A deterministic per-organization bootstrap ID prevents concurrent initializers creating two administrators.
  await users.insertOne({ _id: org._id, organizationId: org._id, branchIds: [branch._id], fullName, email, passwordHash, role: 'super-admin', isActive: true, createdAt: now, updatedAt: now });
  console.log('Local organization, branch and initial super-admin are ready. Sign in at /login.');
}
try { await main(); } catch (error) { console.error('Admin initialization failed. Check the local database, email uniqueness and password requirements. Error type:', error instanceof Error ? error.name : 'Unknown error'); process.exitCode = 1; } finally { delete process.env.QN_ADMIN_PASSWORD; await mongoose.disconnect(); }
