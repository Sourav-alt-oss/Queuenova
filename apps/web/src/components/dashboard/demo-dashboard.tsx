"use client";
import { useState } from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from "motion/react";
import {
  Activity,
  ArrowRight,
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
  Play,
  Menu,
  X,
} from "lucide-react";
import {
  activeToken,
  queueStats,
  type QueueAction,
  type TokenStatus,
} from "@queuenova/shared";
import { dispatchDemo, useDemoQueue, useDemoReady } from "@/lib/demo-store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const labels: Record<TokenStatus, string> = {
  waiting: "Waiting",
  called: "Called",
  serving: "Serving",
  completed: "Completed",
};
const badges: Record<TokenStatus, string> = {
  waiting: "bg-amber-100 text-amber-900",
  called: "bg-blue-100 text-blue-900",
  serving: "bg-cyan-100 text-cyan-900",
  completed: "bg-green-100 text-green-900",
};
const messages: Record<QueueAction, string> = {
  add: "New token generated.",
  call: "Next customer called.",
  start: "Service started.",
  complete: "Service completed.",
  reset: "Demo records restored.",
};

export function DemoDashboard() {
  const ready = useDemoReady();
  const queue = useDemoQueue();
  const stats = queueStats(queue);
  const active = activeToken(queue);
  const reduced = useReducedMotion();
  const [dark, setDark] = useState(false);
  const [menu, setMenu] = useState(false);
  const [message, setMessage] = useState({ text: "", id: 0 });
  const [filter, setFilter] = useState<TokenStatus | "all">("all");
  const metrics = [
    {
      label: "Total tokens",
      value: stats.total,
      icon: Ticket,
      color: "from-blue-600 to-blue-500",
    },
    {
      label: "Waiting",
      value: stats.waiting,
      icon: Clock3,
      color: "from-amber-500 to-orange-500",
    },
    {
      label: "At counter",
      value: stats.active,
      icon: Users,
      color: "from-cyan-600 to-sky-500",
    },
    {
      label: "Completed",
      value: stats.completed,
      icon: CheckCircle2,
      color: "from-emerald-600 to-green-500",
    },
  ];
  const visible = queue.tokens.filter(
    (t) => filter === "all" || t.status === filter,
  );
  const progress = stats.total
    ? Math.round((stats.completed / stats.total) * 100)
    : 0;
  function run(action: QueueAction) {
    if (!ready) return;
    if (action === "reset" && !window.confirm("Reset fictional demo records?"))
      return;
    const changed = dispatchDemo(action);
    if (action === "add" || action === "reset") setFilter("all");
    setMessage((prev) => ({
      text: changed ? messages[action] : "That action is not available yet.",
      id: prev.id + 1,
    }));
  }
  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`${dark ? "dark" : ""} qn-shell min-h-screen bg-background text-foreground lg:flex`}
      >
        <aside className="qn-sidebar bg-sidebar text-white p-5 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="qn-logo grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 text-2xl font-black">
                Q
              </div>
              <div>
                <p className="text-xl font-bold">QueueNova</p>
                <p className="text-xs text-slate-300">Operations workspace</p>
              </div>
            </div>
            <button
              type="button"
              aria-label={menu ? "Close navigation" : "Open navigation"}
              aria-expanded={menu}
              aria-controls="qn-nav"
              onClick={() => setMenu((v) => !v)}
              disabled={!ready}
              className="rounded-lg p-2 hover:bg-white/10 lg:hidden"
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
          <nav
            id="qn-nav"
            aria-label="Dashboard sections"
            className={`${menu ? "flex" : "hidden"} mt-8 flex-col gap-2 lg:flex`}
          >
            <a
              href="#overview"
              onClick={() => setMenu(false)}
              className="qn-nav flex items-center gap-3 rounded-xl bg-white/10 px-3 py-3 text-sm"
            >
              <LayoutDashboard size={18} /> Overview
            </a>
            <a
              href="#queue"
              onClick={() => setMenu(false)}
              className="qn-nav flex items-center gap-3 rounded-xl px-3 py-3 text-sm hover:bg-white/10"
            >
              <ListOrdered size={18} /> Live queue
            </a>
            <a
              href="#counter"
              onClick={() => setMenu(false)}
              className="qn-nav flex items-center gap-3 rounded-xl px-3 py-3 text-sm hover:bg-white/10"
            >
              <Activity size={18} /> Counter 01
            </a>
          </nav>
          <div className="mt-10 hidden rounded-xl border border-white/10 bg-white/5 p-4 text-xs leading-relaxed text-slate-300 lg:block">
            <p className="font-semibold text-white">Phase 1 · Foundation</p>
            <p className="mt-1">
              Fictional browser-local records. No external services connected.
            </p>
          </div>
        </aside>
        <main className="min-w-0 flex-1 p-4 sm:p-7 lg:p-9">
          <header
            id="overview"
            className="qn-enter flex flex-wrap items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Queue management / Overview
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Operations dashboard
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Monitor your queue and keep service moving.
              </p>
            </div>
            <Button
              variant="outline"
              disabled={!ready}
              onClick={() => setDark((v) => !v)}
              aria-pressed={dark}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}{" "}
              {dark ? "Light" : "Dark"} mode
            </Button>
          </header>
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4 text-sm">
            <Radio size={18} className="text-primary" />
            <strong>Local demo mode</strong>
            <span className="text-muted-foreground">
              No database or live server connection.
            </span>
            <span
              role="status"
              className="ml-auto inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-xs font-semibold"
            >
              <span
                className={`size-2 rounded-full ${ready ? "qn-online bg-emerald-500" : "bg-amber-500"}`}
              />
              {ready ? "Client ready" : "Initializing client…"}
            </span>
          </div>
          <noscript>
            <p className="mt-3 rounded-xl bg-amber-100 p-3 text-amber-950">
              Enable JavaScript to use the interactive demo.
            </p>
          </noscript>
          <section
            className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
            aria-label="Queue statistics"
          >
            {metrics.map(({ label, value, icon: Icon, color }, i) => (
              <motion.div
                key={label}
                initial={false}
                whileHover={reduced ? undefined : { y: -4 }}
                className="qn-enter min-w-0"
                style={{ animationDelay: `${i * 65}ms` }}
              >
                <Card className="qn-metric relative h-full overflow-hidden">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-muted-foreground">
                      {label}
                    </span>
                    <span
                      className={`grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white ${color}`}
                    >
                      <Icon size={20} />
                    </span>
                  </div>
                  <p
                    key={value}
                    className="qn-number mt-4 text-4xl font-bold tabular-nums"
                  >
                    {value}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Current demo session
                  </p>
                </Card>
              </motion.div>
            ))}
          </section>
          <Card className="qn-enter mt-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">Queue completion</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {stats.completed} of {stats.total} tokens served
                </p>
              </div>
              <span
                key={progress}
                className="qn-number text-xl font-bold text-primary tabular-nums"
              >
                {progress}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Queue completion"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-4 h-3 overflow-hidden rounded-full bg-muted"
            >
              <motion.div
                initial={false}
                animate={{ width: `${progress}%` }}
                transition={{ duration: reduced ? 0 : 0.5 }}
                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400"
              />
            </div>
          </Card>
          <section
            id="queue"
            className="mt-6 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]"
          >
            <Card className="qn-enter min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">Live queue</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    FIFO · General consultation · Counter 01
                  </p>
                </div>
                <Button disabled={!ready} onClick={() => run("add")}>
                  <Plus size={18} /> Generate token
                </Button>
              </div>
              <div
                className="mt-4 flex flex-wrap gap-2"
                aria-label="Filter tokens"
              >
                {(
                  ["all", "waiting", "called", "serving", "completed"] as const
                ).map((f) => (
                  <button
                    type="button"
                    key={f}
                    disabled={!ready}
                    aria-pressed={filter === f}
                    onClick={() => setFilter(f)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${filter === f ? "border-primary bg-primary text-white" : "border-border bg-card hover:bg-muted"}`}
                  >
                    {f === "all" ? "All" : labels[f]}
                  </button>
                ))}
              </div>
              <div className="mt-5 max-h-[440px] space-y-2 overflow-y-auto p-1">
                <AnimatePresence initial={false}>
                  {visible.map((t) => (
                    <motion.div
                      layout={!reduced}
                      key={t.id}
                      initial={false}
                      animate={{ opacity: 1 }}
                      exit={reduced ? undefined : { opacity: 0, scale: 0.98 }}
                      className={`qn-token flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3 ${t.status === "called" ? "qn-called" : ""}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="rounded-lg bg-muted px-3 py-2 font-bold tabular-nums">
                          {t.number}
                        </span>
                        <span className="text-sm">{t.service}</span>
                      </div>
                      <span
                        key={t.status}
                        className={`qn-number rounded-full px-3 py-1 text-xs font-semibold ${badges[t.status]}`}
                      >
                        {labels[t.status]}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {visible.length === 0 && (
                  <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                    No tokens match this filter.
                  </p>
                )}
              </div>
            </Card>
            <Card className="qn-enter" id="counter">
              <div className="flex items-center gap-2">
                <Activity className="text-primary" size={20} />
                <h2 className="text-xl font-bold">Counter 01</h2>
              </div>
              <div
                className={`mt-4 rounded-xl bg-muted p-5 text-center ${active?.status === "called" ? "qn-called" : ""}`}
                aria-live="polite"
              >
                <p className="text-sm text-muted-foreground">Current token</p>
                <p
                  key={active?.number ?? "none"}
                  className="qn-number mt-3 text-5xl font-bold tabular-nums text-primary"
                >
                  {active?.number ?? "—"}
                </p>
                <p className="mt-2 text-sm">
                  {active ? labels[active.status] : "Available"}
                </p>
              </div>
              <div className="mt-4 grid gap-2">
                <Button
                  disabled={!ready || !!active || stats.waiting === 0}
                  onClick={() => run("call")}
                >
                  <ArrowRight size={18} /> Call next
                </Button>
                <Button
                  variant="outline"
                  disabled={!ready || active?.status !== "called"}
                  onClick={() => run("start")}
                >
                  <Play size={18} /> Start service
                </Button>
                <Button
                  variant="outline"
                  disabled={!ready || active?.status !== "serving"}
                  onClick={() => run("complete")}
                >
                  <CheckCircle2 size={18} /> Complete service
                </Button>
                <Button
                  variant="ghost"
                  disabled={!ready}
                  onClick={() => run("reset")}
                >
                  <RotateCcw size={16} /> Reset demo
                </Button>
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                {!ready
                  ? "Waiting for client initialization."
                  : active?.status === "called"
                    ? "Start service to continue."
                    : active?.status === "serving"
                      ? "Complete service when finished."
                      : stats.waiting
                        ? "Call the next waiting customer."
                        : "Generate a token to continue."}
              </p>
            </Card>
          </section>
          <div role="status" aria-live="polite" className="mt-4 min-h-10">
            {message.text && (
              <div
                key={message.id}
                className="qn-enter flex items-center gap-2 rounded-xl border border-border bg-card p-3 text-sm"
              >
                <CheckCircle2 className="text-primary" size={18} />
                {message.text}
                <button
                  type="button"
                  aria-label="Dismiss message"
                  className="ml-auto rounded p-1 hover:bg-muted"
                  onClick={() => setMessage((m) => ({ ...m, text: "" }))}
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>
          <footer className="mt-5 text-xs text-muted-foreground">
            QueueNova v0.1 · Phase 1 · Browser-local demonstration
          </footer>
        </main>
      </div>
    </MotionConfig>
  );
}
