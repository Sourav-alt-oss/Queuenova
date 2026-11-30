"use client";
import Link from "next/link";
import s from "@/components/auth/auth.module.css";
export default function WorkspaceError({ reset }: { reset: () => void }) { return <><h1>Workspace temporarily unavailable</h1><p>Check your local MongoDB service and try again.</p><div className={s.workspaceLinks}><button className={s.outline} onClick={reset}>Retry</button><Link className={s.outline} href="/login">Sign in</Link></div></>; }
