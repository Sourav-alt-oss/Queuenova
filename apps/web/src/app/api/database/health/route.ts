import { NextResponse } from "next/server";
import { connectDB } from "@/lib/database/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const startTime = Date.now();

  try {
    const mongoose = await connectDB();

    const db = mongoose.connection.db;

    if (!db) {
      throw new Error("MongoDB database unavailable.");
    }

    await db.admin().ping();

    return NextResponse.json(
      {
        status: "success",
        message: "MongoDB connected successfully",
        application: "QueueNova",
        database: mongoose.connection.name,
        connection: "connected",
        responseTimeMs: Date.now() - startTime,
        timestamp: new Date().toISOString(),
      },
      { status: 200 },
    );
  } catch (error) {
    console.error(
      "[QueueNova] Database health check failed:",
      error instanceof Error ? error.name : "Unknown error",
    );

    return NextResponse.json(
      {
        status: "error",
        message: "MongoDB connection failed",
        connection: "disconnected",
        timestamp: new Date().toISOString(),
      },
      { status: 503 },
    );
  }
}
