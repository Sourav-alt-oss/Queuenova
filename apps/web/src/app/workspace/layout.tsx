import type { ReactNode } from "react";
import Link from "next/link";
import { LogoutButton } from "@/components/auth/logout-button";
import s from "@/components/auth/auth.module.css";
export const dynamic = "force-dynamic";
export default function WorkspaceLayout({ children }: { children: ReactNode }) { return <div className={s.workspace}><header className={s.workspaceHeader}><Link href="/">QueueNova</Link><Link href="/workspace">My workspace</Link><LogoutButton/></header><main className={s.workspaceMain}>{children}</main></div>; }
