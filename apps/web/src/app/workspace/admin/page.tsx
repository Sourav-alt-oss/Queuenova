import Link from "next/link";
import { redirect } from "next/navigation";
import { currentAccount } from "@/lib/auth/server";
import { adminOverview } from "@/lib/auth/admin";
import { isAdmin } from "@/lib/auth/policy.mjs";
import s from "@/components/auth/auth.module.css";
export const runtime = "nodejs";
export default async function AdminPage() {
  const account = await currentAccount(); if (!account) redirect("/login");
  if (!isAdmin(account.role)) return <><h1>Access denied</h1><p>This page requires an administrator role.</p><Link href="/workspace" className={s.outline}>Return to your workspace</Link></>;
  const overview = await adminOverview(account);
  return <><span className={s.role}>Authorized · {account.role}</span><h1>Administrator overview</h1><p>Read-only, database-backed overview of your assigned organization and branches.</p><div className={s.workspaceGrid}><article className={s.workspaceCard}><h2>Accessible accounts</h2><strong>{overview.userCount}</strong></article><article className={s.workspaceCard}><h2>Accessible branches</h2><strong>{overview.branches.length}</strong></article></div><div className={s.branchList}><h2>Branches</h2>{overview.branches.length === 0 && <p>No assigned branches.</p>}{overview.branches.map(b => <article className={s.workspaceCard} key={b.id}><div><h3>{b.name}</h3><small>{b.code} · {b.timezone}</small></div><span className={s.role}>{b.isActive ? "Active" : "Inactive"}</span></article>)}</div><div className={s.workspaceLinks}><Link href="/workspace" className={s.outline}>Back to profile</Link><Link href="/dashboard" className={s.outline}>Public demo dashboard</Link></div></>;
}
