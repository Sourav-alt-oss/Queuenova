"use client";
import { useState } from "react";
import { motion, MotionConfig, AnimatePresence } from "motion/react";
import {
  Activity,
  CheckCircle2,
  Clock3,
  LayoutDashboard,
  ListOrdered,
  Moon,
  Plus,
  Radio,
  RotateCcw,
  Sun,
  Ticket,
  Users,
  ArrowRight,
  Play,
} from "lucide-react";
import { activeToken, queueStats, type TokenStatus } from "@queuenova/shared";
import { dispatchDemo, useDemoQueue } from "@/lib/demo-store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
const labels: Record<TokenStatus, string> = {
  waiting: "Waiting",
  called: "Called",
  serving: "Serving",
  completed: "Completed",
};
const badge: Record<TokenStatus, string> = {
  waiting: "bg-amber-100 text-amber-900",
  called: "bg-blue-100 text-blue-900",
  serving: "bg-cyan-100 text-cyan-900",
  completed: "bg-green-100 text-green-900",
};
export function DemoDashboard() {
  const queue = useDemoQueue();
  const stats = queueStats(queue);
  const active = activeToken(queue);
  const [dark, setDark] = useState(false);
  const metrics = [
    { label: "Total tokens", value: stats.total, icon: Ticket },
    { label: "Waiting", value: stats.waiting, icon: Clock3 },
    { label: "At counter", value: stats.active, icon: Users },
    { label: "Completed", value: stats.completed, icon: CheckCircle2 },
  ];
  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`${dark ? "dark" : ""} min-h-screen bg-background text-foreground lg:flex`}
      >
        <aside className="bg-sidebar text-white p-5 lg:w-60 lg:shrink-0">
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 font-black text-xl">
              Q
            </div>
            <div>
              <p className="font-bold text-xl">QueueNova</p>
              <p className="text-xs text-slate-300">Operations workspace</p>
            </div>
          </div>
          <nav
            aria-label="Dashboard sections"
            className="mt-6 flex flex-wrap gap-2 lg:flex-col"
          >
            <a
              href="#overview"
              className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-3 text-sm"
            >
              <LayoutDashboard size={18} /> Overview
            </a>
            <a
              href="#queue"
              className="flex items-center gap-2 rounded-lg px-3 py-3 text-sm hover:bg-white/10"
            >
              <ListOrdered size={18} /> Live queue demo
            </a>
          </nav>
          <p className="mt-8 hidden text-xs leading-relaxed text-slate-300 lg:block">
            Phase 1 · Foundation
            <br />
            Local fictional data only.
          </p>
        </aside>
        <main className="min-w-0 flex-1 p-4 sm:p-7 lg:p-9">
          <header
            id="overview"
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Queue management / Overview
              </p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight">
                Operations dashboard
              </h1>
            </div>
            <Button
              variant="outline"
              onClick={() => setDark((d) => !d)}
              aria-pressed={dark}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}{" "}
              {dark ? "Light" : "Dark"} mode
            </Button>
          </header>
          <div className="mt-6 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3 text-sm">
            <Radio size={18} className="text-primary" />
            <strong>Local demo mode</strong>
            <span className="text-muted-foreground">
              No database, authentication or live server connection. Sample
              records only.
            </span>
          </div>
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
            aria-label="Queue statistics"
          >
            {metrics.map(({ label, value, icon: Icon }) => (
              <Card key={label}>
                <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
                  <span>{label}</span>
                  <Icon className="text-primary" size={20} />
                </div>
                <motion.p
                  key={value}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 text-4xl font-bold tabular-nums"
                >
                  {value}
                </motion.p>
              </Card>
            ))}
          </motion.section>
          <section
            id="queue"
            className="mt-7 grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]"
          >
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">
                    Live queue demonstration
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    FIFO · General consultation · Counter 01
                  </p>
                </div>
                <Button onClick={() => dispatchDemo("add")}>
                  <Plus size={18} /> Generate token
                </Button>
              </div>
              <div className="mt-5 space-y-2" aria-live="polite">
                <AnimatePresence initial={false}>
                  {queue.tokens.map((t) => (
                    <motion.div
                      layout
                      key={t.id}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="rounded-lg bg-muted px-3 py-2 font-bold tabular-nums">
                          {t.number}
                        </span>
                        <span className="text-sm">{t.service}</span>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${badge[t.status]}`}
                      >
                        {labels[t.status]}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </Card>
            <Card>
              <div className="flex items-center gap-2">
                <Activity className="text-primary" size={20} />
                <h2 className="text-xl font-bold">Counter 01</h2>
              </div>
              <div
                className="mt-4 rounded-xl bg-muted p-5 text-center"
                aria-live="polite"
              >
                <p className="text-sm text-muted-foreground">Current token</p>
                <p className="mt-2 text-4xl font-bold tabular-nums">
                  {active?.number ?? "—"}
                </p>
                <p className="mt-1 text-sm">
                  {active ? labels[active.status] : "Available"}
                </p>
              </div>
              <div className="mt-4 grid gap-2">
                <Button
                  disabled={!!active || stats.waiting === 0}
                  onClick={() => dispatchDemo("call")}
                >
                  <ArrowRight size={18} /> Call next
                </Button>
                <Button
                  variant="outline"
                  disabled={active?.status !== "called"}
                  onClick={() => dispatchDemo("start")}
                >
                  <Play size={18} /> Start service
                </Button>
                <Button
                  variant="outline"
                  disabled={active?.status !== "serving"}
                  onClick={() => dispatchDemo("complete")}
                >
                  <CheckCircle2 size={18} /> Complete service
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    if (window.confirm("Reset fictional demo records?"))
                      dispatchDemo("reset");
                  }}
                >
                  <RotateCcw size={16} /> Reset demo
                </Button>
              </div>
            </Card>
          </section>
          <footer className="mt-7 text-xs text-muted-foreground">
            QueueNova v0.1 · Phase 1 · Browser-local demonstration
          </footer>
        </main>
      </div>
    </MotionConfig>
  );
}
