import "server-only";
import { Branch, User } from "@/models/auth-models";
import type { Account } from "./server";
import { isAdmin } from "./policy.mjs";
export async function adminOverview(account: Account) {
  if (!isAdmin(account.role)) throw new Error("Forbidden");
  const organizationId = account.organizationId;
  const branchFilter = account.role === "super-admin" ? { organizationId } : { organizationId, _id: { $in: account.branchIds } };
  const userFilter = account.role === "super-admin" ? { organizationId } : { organizationId, branchIds: { $in: account.branchIds } };
  const [branches, userCount] = await Promise.all([Branch.find(branchFilter).sort({ name: 1 }).select("name code timezone isActive").lean(), User.countDocuments(userFilter)]);
  return { userCount, branches: branches.map(b => ({ id: String(b._id), name: b.name, code: b.code, timezone: b.timezone, isActive: b.isActive })) };
}
