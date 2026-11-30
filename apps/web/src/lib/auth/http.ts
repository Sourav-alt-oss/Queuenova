import { NextResponse } from "next/server";
import { z } from "zod";
import { appOrigin, sameOrigin, validPassword } from "./policy.mjs";

export function reply(data: Record<string, unknown>, status = 200, extra: Record<string, string> = {}) { return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store", ...extra } }); }
export function failure(message: string, status: number) { return reply({ message }, status); }
export function unavailable(error: unknown) { console.error("[QueueNova auth]", error instanceof Error ? error.name : "Unknown error"); return failure("Authentication service unavailable. Please try again.", 503); }
export function checkOrigin(request: Request) { return sameOrigin(request.headers.get("origin"), appOrigin()); }
export const emailSchema = z.string().trim().max(254).email().transform(v => v.toLowerCase());
const passwordSchema = z.string().min(12).max(72).refine(validPassword, "Password must contain 12 or more characters and at most 72 UTF-8 bytes.");
export const registrationSchema = z.object({ fullName: z.string().trim().min(2).max(80), email: emailSchema, password: passwordSchema }).strict();
export const loginSchema = z.object({ email: emailSchema, password: z.string().min(1).max(72).refine(v => Buffer.byteLength(v, "utf8") <= 72) }).strict();
export async function body(request: Request): Promise<unknown> {
  if (request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !== "application/json") throw new Error("Expected JSON");
  if (!request.body) throw new Error("Missing body");
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let text = "", size = 0;
  try {
    while (true) { const { value, done } = await reader.read(); if (done) break; size += value.byteLength; if (size > 8192) { await reader.cancel(); throw new Error("Body too large"); } text += decoder.decode(value, { stream: true }); }
    text += decoder.decode(); return JSON.parse(text) as unknown;
  } finally { reader.releaseLock(); }
}
