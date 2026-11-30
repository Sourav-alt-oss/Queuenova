import { describe, expect, it } from "vitest";
import { applyAction, seedQueue, activeToken, queueStats, isQueue } from "../src/index";
describe("demo queue", () => {
  it("adds unique sequential tokens", () => { const q = applyAction(applyAction(seedQueue(), "add"), "add"); expect(q.tokens.at(-1)?.number).toBe("A005"); expect(new Set(q.tokens.map(t => t.id)).size).toBe(5); expect(isQueue(q)).toBe(true); });
  it("runs FIFO service workflow", () => { let q = applyAction(seedQueue(), "call"); expect(activeToken(q)?.number).toBe("A002"); q = applyAction(q, "start"); expect(activeToken(q)?.status).toBe("serving"); q = applyAction(q, "complete"); expect(queueStats(q)).toEqual({total:3, waiting:1, active:0, completed:2}); });
  it("rejects invalid actions and a second claim", () => { const q = seedQueue(); expect(applyAction(q,"start")).toBe(q); const called = applyAction(q,"call"); expect(applyAction(called,"call")).toBe(called); expect(applyAction(called,"complete")).toBe(called); });
  it("resets to deterministic seed and rejects corrupt data", () => { expect(applyAction(applyAction(seedQueue(),"add"),"reset")).toEqual(seedQueue()); expect(isQueue({sequence:0,tokens:[{}]})).toBe(false); });
});
