"use client";
import { useSyncExternalStore } from "react";
import { applyAction, isQueue, seedQueue, type Queue, type QueueAction } from "@queuenova/shared";
const KEY = "queuenova.demo.v1";
const INITIAL = JSON.stringify(seedQueue());
let fallback = INITIAL;
const listeners = new Set<() => void>();
function snapshot() { try { return localStorage.getItem(KEY) ?? fallback; } catch { return fallback; } }
function parse(raw:string):Queue { try { const value:unknown = JSON.parse(raw); return isQueue(value) ? value : seedQueue(); } catch { return seedQueue(); } }
function subscribe(listener:()=>void) {
  listeners.add(listener);
  const onStorage = (event:StorageEvent) => { if(event.key === KEY || event.key === null) { fallback = INITIAL; listener(); } };
  window.addEventListener("storage",onStorage);
  return () => { listeners.delete(listener); window.removeEventListener("storage",onStorage); };
}
export function useDemoQueue() { return parse(useSyncExternalStore(subscribe,snapshot,()=>INITIAL)); }
export function dispatchDemo(action:QueueAction) {
  const current = parse(snapshot());
  const next = applyAction(current,action);
  fallback = JSON.stringify(next);
  try { localStorage.setItem(KEY,fallback); } catch { /* remains in memory */ }
  listeners.forEach(listener=>listener());
}
