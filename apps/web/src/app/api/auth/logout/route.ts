import { revokeSession } from "@/lib/auth/server";
import { checkOrigin, failure, reply, unavailable } from "@/lib/auth/http";
export const runtime = "nodejs";
export async function POST(request: Request) {
  try { if (!checkOrigin(request)) return failure("Request origin not allowed.", 403); await revokeSession(); return reply({ message: "Signed out." }); }
  catch (error) { return unavailable(error); }
}
