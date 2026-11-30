import { currentAccount } from "@/lib/auth/server";
import { adminOverview } from "@/lib/auth/admin";
import { isAdmin } from "@/lib/auth/policy.mjs";
import { reply, failure, unavailable } from "@/lib/auth/http";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() { try { const account = await currentAccount(); if (!account) return failure("Sign in required.", 401); if (!isAdmin(account.role)) return failure("Administrator access required.", 403); return reply(await adminOverview(account)); } catch (error) { return unavailable(error); } }
