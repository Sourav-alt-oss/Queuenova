import "server-only";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/database/mongodb";
import { AuthRateLimit, Organization, Session, User, type Role } from "@/models/auth-models";
import { digest, newToken, SESSION_SECONDS, SESSION_COOKIE, validToken, appOrigin, cookieOptions } from "./policy.mjs";

export type Account = { id: string; fullName: string; email: string; role: Role; organizationId: string; branchIds: string[] };
export function duplicate(error: unknown) { return typeof error === "object" && error !== null && "code" in error && error.code === 11000; }
export async function prepareAuth() { await connectDB(); await Promise.all([User.init(), Session.init(), Organization.init(), AuthRateLimit.init()]); }
export async function currentAccount(): Promise<Account | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || !validToken(token)) return null;
  await connectDB();
  const session = await Session.findOne({ tokenHash: digest(token), expiresAt: { $gt: new Date() } }).lean();
  if (!session) return null;
  const user = await User.findOne({ _id: session.userId, isActive: true }).lean();
  if (!user || !(await Organization.exists({ _id: user.organizationId, isActive: true }))) return null;
  return { id: String(user._id), fullName: user.fullName, email: user.email, role: user.role, organizationId: String(user.organizationId), branchIds: user.branchIds.map(String) };
}
export async function issueSession(userId: string) {
  const store = await cookies();
  const old = store.get(SESSION_COOKIE)?.value;
  const token = newToken();
  const expiresAt = new Date(Date.now() + SESSION_SECONDS * 1000);
  if (old && validToken(old)) await Session.deleteOne({ tokenHash: digest(old) });
  await Session.create({ userId, tokenHash: digest(token), expiresAt });
  store.set(SESSION_COOKIE, token, { ...cookieOptions(appOrigin()), expires: expiresAt, maxAge: SESSION_SECONDS });
}
export async function revokeSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token && validToken(token)) { await connectDB(); await Session.deleteOne({ tokenHash: digest(token) }); }
  store.set(SESSION_COOKIE, "", { ...cookieOptions(appOrigin()), expires: new Date(0), maxAge: 0 });
}
// Atomic fixed-window counters shared across server processes. No reliance on spoofable IP headers.
export async function rateAllowed(scope: string, key: string, limit: number) {
  const windowMs = 10 * 60 * 1000;
  const windowId = Math.floor(Date.now() / windowMs);
  const id = `${scope}:${windowId}:${digest(key)}`;
  const filter = { _id: id };
  const update = { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((windowId + 1) * windowMs) } };
  let record;
  try { record = await AuthRateLimit.findOneAndUpdate(filter, update, { upsert: true, new: true }); }
  catch (error) { if (!duplicate(error)) throw error; record = await AuthRateLimit.findOneAndUpdate(filter, { $inc: { count: 1 } }, { new: true }); }
  return !!record && record.count <= limit;
}
