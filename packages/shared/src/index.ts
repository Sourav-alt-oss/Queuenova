export const statuses = ["waiting", "called", "serving", "completed"] as const;
export type TokenStatus = (typeof statuses)[number];
export type Token = {
  id: string;
  number: string;
  service: string;
  status: TokenStatus;
};
export type Queue = { sequence: number; tokens: Token[] };
export type QueueAction = "add" | "call" | "start" | "complete" | "reset";
export function seedQueue(): Queue {
  return {
    sequence: 3,
    tokens: [
      {
        id: "demo-1",
        number: "A001",
        service: "General consultation",
        status: "completed",
      },
      {
        id: "demo-2",
        number: "A002",
        service: "General consultation",
        status: "waiting",
      },
      {
        id: "demo-3",
        number: "A003",
        service: "General consultation",
        status: "waiting",
      },
    ],
  };
}
export function activeToken(queue: Queue) {
  return queue.tokens.find(
    (t) => t.status === "called" || t.status === "serving",
  );
}
export function applyAction(queue: Queue, action: QueueAction): Queue {
  if (action === "reset") return seedQueue();
  if (action === "add") {
    const sequence = queue.sequence + 1;
    return {
      sequence,
      tokens: [
        ...queue.tokens,
        {
          id: `demo-${sequence}`,
          number: `A${String(sequence).padStart(3, "0")}`,
          service: "General consultation",
          status: "waiting",
        },
      ],
    };
  }
  const active = activeToken(queue);
  let target: Token | undefined;
  let status: TokenStatus;
  switch (action) {
    case "call":
      if (active) return queue;
      target = queue.tokens.find((t) => t.status === "waiting");
      status = "called";
      break;
    case "start":
      if (active?.status !== "called") return queue;
      target = active;
      status = "serving";
      break;
    case "complete":
      if (active?.status !== "serving") return queue;
      target = active;
      status = "completed";
      break;
    default:
      return queue;
  }
  if (!target) return queue;
  return {
    ...queue,
    tokens: queue.tokens.map((t) =>
      t.id === target.id ? { ...t, status } : t,
    ),
  };
}
export function queueStats(queue: Queue) {
  return {
    total: queue.tokens.length,
    waiting: queue.tokens.filter((t) => t.status === "waiting").length,
    active: queue.tokens.filter(
      (t) => t.status === "called" || t.status === "serving",
    ).length,
    completed: queue.tokens.filter((t) => t.status === "completed").length,
  };
}
export function isQueue(value: unknown): value is Queue {
  if (typeof value !== "object" || value === null) return false;
  const q = value as Partial<Queue>;
  if (
    !Number.isSafeInteger(q.sequence) ||
    (q.sequence ?? -1) < 0 ||
    !Array.isArray(q.tokens)
  )
    return false;
  return (
    q.tokens.every(
      (t) =>
        t &&
        typeof t.id === "string" &&
        typeof t.number === "string" &&
        typeof t.service === "string" &&
        statuses.includes(t.status),
    ) &&
    new Set(q.tokens.map((t) => t.id)).size === q.tokens.length &&
    q.tokens.filter((t) => t.status === "called" || t.status === "serving")
      .length <= 1 &&
    q.tokens.length === q.sequence &&
    q.tokens.every(
      (t, i) =>
        t.id === `demo-${i + 1}` &&
        t.number === `A${String(i + 1).padStart(3, "0")}`,
    )
  );
}
