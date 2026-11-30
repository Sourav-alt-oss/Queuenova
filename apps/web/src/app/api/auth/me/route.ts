import { currentAccount } from "@/lib/auth/server";
import { reply, failure, unavailable } from "@/lib/auth/http";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() { try { const account = await currentAccount(); return account ? reply({ user: account }) : failure("Sign in required.", 401); } catch (error) { return unavailable(error); } }
