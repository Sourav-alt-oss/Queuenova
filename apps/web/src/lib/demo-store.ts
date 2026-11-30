"use client";
import { useMemo, useSyncExternalStore } from "react";
import {
  applyAction,
  isQueue,
  seedQueue,
  type Queue,
  type QueueAction,
} from "@queuenova/shared";

const KEY = "queuenova.demo.v1";
const INITIAL = JSON.stringify(seedQueue());
let memory = INITIAL;
let storageFailed = false;
const listeners = new Set<() => void>();
function snapshot() {
  if (storageFailed) return memory;
  try {
    return localStorage.getItem(KEY) ?? INITIAL;
  } catch {
    return memory;
  }
}
function serverSnapshot() {
  return INITIAL;
}
function parse(raw: string): Queue {
  try {
    const value: unknown = JSON.parse(raw);
    return isQueue(value) ? value : seedQueue();
  } catch {
    return seedQueue();
  }
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (!storageFailed && (event.key === KEY || event.key === null)) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}
const subscribeReady = () => () => {};
const clientReady = () => true;
const serverReady = () => false;
export function useDemoReady() {
  return useSyncExternalStore(subscribeReady, clientReady, serverReady);
}
export function useDemoQueue() {
  const raw = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  return useMemo(() => parse(raw), [raw]);
}
export function dispatchDemo(action: QueueAction): boolean {
  const current = parse(snapshot());
  const next = applyAction(current, action);
  if (next === current) return false;
  memory = JSON.stringify(next);
  try {
    localStorage.setItem(KEY, memory);
    storageFailed = false;
  } catch {
    storageFailed = true;
  }
  listeners.forEach((listener) => listener());
  return true;
}
