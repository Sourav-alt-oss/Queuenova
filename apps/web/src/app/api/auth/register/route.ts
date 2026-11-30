import bcrypt from "bcryptjs";
import { Organization, User } from "@/models/auth-models";
import { prepareAuth, duplicate, rateAllowed } from "@/lib/auth/server";
import { BCRYPT_COST, ORG_SLUG } from "@/lib/auth/policy.mjs";
import { body, checkOrigin, registrationSchema, failure, reply, unavailable } from "@/lib/auth/http";
export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    if (!checkOrigin(request)) return failure("Request origin not allowed.", 403);
    let input: unknown; try { input = await body(request); } catch { return failure("Invalid JSON request.", 400); }
    const parsed = registrationSchema.safeParse(input);
    if (!parsed.success) return failure("Enter a valid name, email and password (12+ characters, max 72 UTF-8 bytes).", 400);
    await prepareAuth();
    if (!(await rateAllowed("register-global", "all", 40)) || !(await rateAllowed("register-email", parsed.data.email, 5))) return reply({ message: "Too many attempts. Try again later." }, 429, { "Retry-After": "600" });
    const organization = await Organization.findOne({ slug: ORG_SLUG, isActive: true }).lean();
    if (!organization) return failure("Local workspace is not initialized. Run the admin setup first.", 503);
    const passwordHash = await bcrypt.hash(parsed.data.password, BCRYPT_COST);
    try { await User.create({ fullName: parsed.data.fullName, email: parsed.data.email, passwordHash, role: "customer", organizationId: organization._id, branchIds: [], isActive: true }); }
    catch (error) { if (duplicate(error)) return failure("Unable to create this account. Try signing in or use another email.", 409); throw error; }
    return reply({ message: "Account created. Sign in to continue." }, 201);
  } catch (error) { return unavailable(error); }
}
