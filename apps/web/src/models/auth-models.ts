import mongoose, { Schema, type Model, type Types } from "mongoose";

export const roles = ["super-admin", "branch-admin", "staff", "receptionist", "customer"] as const;
export type Role = (typeof roles)[number];
interface OrganizationDoc { name: string; slug: string; isActive: boolean }
interface BranchDoc { organizationId: Types.ObjectId; name: string; code: string; timezone: string; isActive: boolean }
interface UserDoc { organizationId: Types.ObjectId; branchIds: Types.ObjectId[]; fullName: string; email: string; passwordHash: string; role: Role; isActive: boolean; lastLogin?: Date; createdAt: Date }
interface SessionDoc { userId: Types.ObjectId; tokenHash: string; expiresAt: Date }
interface RateDoc { _id: string; count: number; expiresAt: Date }
const opts = { timestamps: true };
const organizationSchema = new Schema<OrganizationDoc>({ name: { type: String, required: true }, slug: { type: String, required: true, unique: true }, isActive: { type: Boolean, default: true } }, opts);
const branchSchema = new Schema<BranchDoc>({ organizationId: { type: Schema.Types.ObjectId, required: true, ref: "Organization" }, name: { type: String, required: true }, code: { type: String, required: true }, timezone: { type: String, default: "Asia/Kolkata" }, isActive: { type: Boolean, default: true } }, opts);
branchSchema.index({ organizationId: 1, code: 1 }, { unique: true });
const userSchema = new Schema<UserDoc>({ organizationId: { type: Schema.Types.ObjectId, required: true, ref: "Organization" }, branchIds: [{ type: Schema.Types.ObjectId, ref: "Branch" }], fullName: { type: String, required: true, trim: true, maxlength: 80 }, email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 }, passwordHash: { type: String, required: true, select: false }, role: { type: String, enum: [...roles], required: true, default: "customer" }, isActive: { type: Boolean, default: true }, lastLogin: Date }, opts);
userSchema.index({ organizationId: 1, role: 1 });
const sessionSchema = new Schema<SessionDoc>({ userId: { type: Schema.Types.ObjectId, required: true, index: true, ref: "User" }, tokenHash: { type: String, required: true, unique: true }, expiresAt: { type: Date, required: true } }, opts);
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
const rateSchema = new Schema<RateDoc>({ _id: { type: String, required: true }, count: { type: Number, required: true }, expiresAt: { type: Date, required: true } }, { versionKey: false });
rateSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const Organization = (mongoose.models.Organization as Model<OrganizationDoc> | undefined) ?? mongoose.model<OrganizationDoc>("Organization", organizationSchema, "organizations");
export const Branch = (mongoose.models.Branch as Model<BranchDoc> | undefined) ?? mongoose.model<BranchDoc>("Branch", branchSchema, "branches");
export const User = (mongoose.models.User as Model<UserDoc> | undefined) ?? mongoose.model<UserDoc>("User", userSchema, "users");
export const Session = (mongoose.models.Session as Model<SessionDoc> | undefined) ?? mongoose.model<SessionDoc>("Session", sessionSchema, "sessions");
export const AuthRateLimit = (mongoose.models.AuthRateLimit as Model<RateDoc> | undefined) ?? mongoose.model<RateDoc>("AuthRateLimit", rateSchema, "authratelimits");
