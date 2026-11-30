import Link from "next/link";
import { redirect } from "next/navigation";
import { currentAccount } from "@/lib/auth/server";
import { isAdmin } from "@/lib/auth/policy.mjs";
import s from "@/components/auth/auth.module.css";
export const runtime = "nodejs";
export default async function WorkspacePage() {
  const account = await currentAccount(); if (!account) redirect("/login");
  return <><span className={s.role}>{account.role}</span><h1>Welcome, {account.fullName}</h1><p>You are signed in to a real MongoDB-backed account. This workspace is independent of the public demo.</p><div className={s.workspaceGrid}><article className={s.workspaceCard}><h2>Profile</h2><small>Full name</small><p>{account.fullName}</p><small>Email address</small><p>{account.email}</p></article><article className={s.workspaceCard}><h2>Access</h2><small>Role</small><p>{account.role}</p><small>Assigned branches</small><strong>{account.branchIds.length}</strong></article><article className={s.workspaceCard}><h2>Account status</h2><strong>Active</strong><p>Session verified on the server.</p></article></div><div className={s.workspaceLinks}>{isAdmin(account.role) && <Link className={s.primary} href="/workspace/admin">Administrator overview</Link>}<Link href="/dashboard" className={s.outline}>Public demo dashboard</Link><Link href="/demo" className={s.outline}>Interactive demo</Link></div><p>Connected queue processing, appointments and staff operations will be introduced in later phases. Demo changes do not affect this account.</p></>;
}
