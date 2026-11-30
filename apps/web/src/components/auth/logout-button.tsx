"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import s from "./auth.module.css";
export function LogoutButton() {
  const router = useRouter(); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  async function logout() { setBusy(true); setError(""); try { const res = await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" }); if (!res.ok) throw new Error(); router.replace("/login"); router.refresh(); } catch { setError("Sign out failed. Try again."); } finally { setBusy(false); } }
  return <div><button type="button" className={s.outline} disabled={busy} onClick={logout}><LogOut size={17}/>{busy ? "Signing out…" : "Sign out"}</button>{error && <p role="alert">{error}</p>}</div>;
}
