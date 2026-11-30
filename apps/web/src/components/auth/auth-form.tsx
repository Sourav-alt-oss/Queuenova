"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  ShieldCheck,
  Ticket,
  Activity,
  CheckCircle2,
  LoaderCircle,
  Moon,
  Sun,
} from "lucide-react";
import { MotionConfig, motion, AnimatePresence } from "motion/react";
import s from "./auth.module.css";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const register = mode === "register";
  const router = useRouter();
  const [dark, setDark] = useState(false);
  const [show, setShow] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [success, setSuccess] = useState(false);
  const checks = [
    password.length >= 12,
    /[a-z]/i.test(password),
    /[0-9]/.test(password),
    /[^a-z0-9]/i.test(password),
  ];
  const strength = password ? checks.filter(Boolean).length : 0;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setNotice("");
    setSuccess(false);
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email") ?? "");
    if (register && password !== String(fields.get("confirm") ?? "")) {
      setNotice("Passwords do not match.");
      return;
    }
    if (
      register &&
      (password.length < 12 || new TextEncoder().encode(password).length > 72)
    ) {
      setNotice("Use at least 12 characters and no more than 72 UTF-8 bytes.");
      return;
    }
    const payload = register
      ? { fullName: String(fields.get("fullName") ?? ""), email, password }
      : { email, password };
    setBusy(true);
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        setNotice(
          typeof data.message === "string" ? data.message : "Request failed.",
        );
        return;
      }
      setSuccess(true);
      setNotice(
        register
          ? "Account created. You can now sign in."
          : "Signed in. Opening your workspace…",
      );
      setPassword("");
      if (!register) {
        router.replace("/workspace");
        router.refresh();
      }
    } catch {
      setNotice("Unable to reach QueueNova. Check that the server is running.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <MotionConfig reducedMotion="user">
      <main className={s.shell} data-theme={dark ? "dark" : "light"}>
        <aside className={s.visual}>
          <div className={s.orb} aria-hidden="true" />
          <div className={s.orbTwo} aria-hidden="true" />
          <Link href="/" className={s.brand}>
            <span>Q</span>QueueNova
          </Link>
          <div className={s.visualContent}>
            <div className={s.eyebrow}>
              <ShieldCheck size={16} /> Local connected workspace
            </div>
            <h1>
              Better service.
              <br />
              <em>Less waiting.</em>
            </h1>
            <p>
              One place to manage your service journey. Your real account is
              separate from our interactive demo.
            </p>
            <motion.div
              className={s.floatCard}
              initial={false}
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <Ticket size={25} />
              <div>
                <small>Digital queue preview</small>
                <strong>A024</strong>
              </div>
              <span className={s.pill}>Waiting</span>
            </motion.div>
            <div className={s.visualStats}>
              <Activity size={22} />
              <div>
                <b>Connected accounts</b>
                <small>Database-backed sessions</small>
              </div>
              <CheckCircle2 size={22} />
            </div>
          </div>
          <p className={s.visualFooter}>
            Smarter queues. Shorter waits. Better experiences.
          </p>
        </aside>
        <section className={s.formPanel}>
          <header className={s.top}>
            <Link href="/" className={s.back}>
              <ArrowLeft size={16} /> Home
            </Link>
            <button
              type="button"
              className={s.icon}
              onClick={() => setDark(!dark)}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {dark ? <Sun size={19} /> : <Moon size={19} />}
            </button>
          </header>
          <div className={s.formCard}>
            <div className={s.eyebrow}>
              <ShieldCheck size={15} />{" "}
              {register ? "Create a customer account" : "Secure sign in"}
            </div>
            <h2>{register ? "Join QueueNova" : "Welcome back"}</h2>
            <p>
              {register
                ? "Create your real account in the local workspace."
                : "Sign in to your account and access your workspace."}
            </p>
            {success && register ? (
              <div className={s.successBox}>
                <CheckCircle2 size={34} />
                <h3>You&apos;re registered</h3>
                <p>Sign in with your new email and password.</p>
                <Link className={s.primary} href="/login">
                  Go to sign in <ArrowRight size={18} />
                </Link>
              </div>
            ) : (
              <form method="post" onSubmit={submit} className={s.form}>
                {register && (
                  <label>
                    Full name
                    <input
                      name="fullName"
                      autoComplete="name"
                      required
                      minLength={2}
                      maxLength={80}
                      placeholder="Your full name"
                    />
                  </label>
                )}
                <label>
                  Email address
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    placeholder="you@example.com"
                  />
                </label>
                <div className={s.passwordField}>
                  <label htmlFor="qn-auth-password">Password</label>
                  <div className={s.passwordWrap}>
                    <input
                      id="qn-auth-password"
                      name="password"
                      type={show ? "text" : "password"}
                      autoComplete={
                        register ? "new-password" : "current-password"
                      }
                      required
                      minLength={register ? 12 : 1}
                      maxLength={72}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        register ? "At least 12 characters" : "Your password"
                      }
                    />
                    <button
                      className={s.eye}
                      type="button"
                      aria-label={show ? "Hide password" : "Show password"}
                      onClick={() => setShow(!show)}
                    >
                      {show ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>
                {register && (
                  <>
                    <div className={s.strength}>
                      <div className={s.strengthTrack} aria-hidden="true">
                        {[1, 2, 3, 4].map((i) => (
                          <span
                            key={i}
                            className={strength >= i ? s.filled : ""}
                          />
                        ))}
                      </div>
                      <small>
                        Strength hints: {strength}/4 · 12+ characters, at most
                        72 UTF-8 bytes.
                      </small>
                    </div>
                    <label>
                      Confirm password
                      <input
                        name="confirm"
                        type={show ? "text" : "password"}
                        autoComplete="new-password"
                        required
                        maxLength={72}
                        placeholder="Repeat your password"
                      />
                    </label>
                  </>
                )}
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className={s.primary}
                  disabled={busy || success}
                >
                  {busy ? (
                    <>
                      <LoaderCircle className={s.spinner} size={19} />{" "}
                      {register ? "Creating account…" : "Signing in…"}
                    </>
                  ) : (
                    <>
                      {register ? "Create account" : "Sign in"}
                      <ArrowRight size={19} />
                    </>
                  )}
                </motion.button>
              </form>
            )}
            <AnimatePresence initial={false}>
              {notice && (
                <motion.p
                  key={notice}
                  initial={{ y: 5 }}
                  animate={{ y: 0 }}
                  exit={{ opacity: 0 }}
                  className={success ? s.good : s.bad}
                  role={success ? "status" : "alert"}
                >
                  {notice}
                </motion.p>
              )}
            </AnimatePresence>
            <p className={s.switch}>
              {register ? (
                <>
                  Already registered? <Link href="/login">Sign in</Link>
                </>
              ) : (
                <>
                  New to QueueNova?{" "}
                  <Link href="/register">Create an account</Link>
                </>
              )}
            </p>
            <div className={s.demoNote}>
              <Link href="/demo">Explore public demo</Link>
              <span> · No account required</span>
            </div>
          </div>
          <footer className={s.formFooter}>
            QueueNova · Phase 3 · Local development
          </footer>
        </section>
      </main>
    </MotionConfig>
  );
}
