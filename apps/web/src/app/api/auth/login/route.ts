import bcrypt from "bcryptjs";
import { Organization, User } from "@/models/auth-models";
import { prepareAuth, issueSession, rateAllowed } from "@/lib/auth/server";
import { DUMMY_HASH } from "@/lib/auth/policy.mjs";
import { body, checkOrigin, loginSchema, failure, reply, unavailable } from "@/lib/auth/http";
export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    if (!checkOrigin(request)) return failure("Request origin not allowed.", 403);
    let input: unknown; try { input = await body(request); } catch { return failure("Invalid JSON request.", 400); }
    const parsed = loginSchema.safeParse(input);
    if (!parsed.success) return failure("Invalid email or password.", 401);
    await prepareAuth();
    if (!(await rateAllowed("login-global", "all", 100)) || !(await rateAllowed("login-email", parsed.data.email, 8))) return reply({ message: "Too many attempts. Try again later." }, 429, { "Retry-After": "600" });
    const user = await User.findOne({ email: parsed.data.email }).select("+passwordHash");
    const matches = await bcrypt.compare(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !matches || !user.isActive || !(await Organization.exists({ _id: user.organizationId, isActive: true }))) return failure("Invalid email or password.", 401);
    await User.updateOne({ _id: user._id }, { $set: { lastLogin: new Date() } });
    await issueSession(String(user._id));
    return reply({ message: "Signed in.", redirectTo: "/workspace" });
  } catch (error) { return unavailable(error); }
}
