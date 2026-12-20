import { NextRequest, NextResponse } from "next/server";
import { getDb, shareableJson } from "@/db";
import { eq, and, or, isNull, gt, sql } from "drizzle-orm";

const invalid = () =>
  NextResponse.json(
    { error: "Invalid JSON, title or expiration" },
    { status: 400 },
  );

// Best effort per server instance. Keep the number of tracked clients bounded.
const clients = new Map<string, number>();
let reset = 0;
function allowShare(ip: string) {
  const now = Date.now();
  if (now >= reset) {
    clients.clear();
    reset = now + 60_000;
  }
  if (clients.size >= 10000 && !clients.has(ip)) return false;
  const count = clients.get(ip) ?? 0;
  if (count >= 20) return false;
  clients.set(ip, count + 1);
  return true;
}

// POST - Create a shareable link
export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-vercel-forwarded-for") || "local";
    if (!allowShare(ip))
      return NextResponse.json(
        { error: "Try again in a minute" },
        { status: 429 },
      );
    const reader = request.body?.getReader();
    if (!reader) return invalid();
    const decoder = new TextDecoder();
    let raw = "";
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 1024 * 1024) {
        await reader.cancel();
        return NextResponse.json(
          { error: "Request exceeds 1 MiB" },
          { status: 413 },
        );
      }
      raw += decoder.decode(value, { stream: true });
    }
    const body = JSON.parse(raw + decoder.decode());
    if (typeof body?.json_data !== "string") return invalid();
    const { json_data, expires_at, title } = body;
    JSON.parse(json_data);
    if (title != null && (typeof title !== "string" || title.length > 200))
      return invalid();
    if (
      expires_at != null &&
      (typeof expires_at !== "string" || !(Date.parse(expires_at) > Date.now()))
    )
      return invalid();

    const db = getDb();

    const [result] = await db
      .insert(shareableJson)
      .values({
        jsonData: json_data,
        expiresAt: expires_at ? new Date(expires_at) : null,
        isPublic: true,
        accessCount: 0,
        title: title || "Shared JSON",
      })
      .returning({ id: shareableJson.id });

    return NextResponse.json({ id: result.id }, { status: 201 });
  } catch (error) {
    if (error instanceof SyntaxError) return invalid();
    console.error("Error creating shareable link");
    return NextResponse.json(
      { error: "Failed to create shareable link" },
      { status: 500 },
    );
  }
}

// GET - Retrieve shared JSON by ID
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id)) {
      return NextResponse.json({ error: "Valid ID required" }, { status: 400 });
    }

    const db = getDb();

    const [data] = await db
      .update(shareableJson)
      .set({ accessCount: sql`coalesce(${shareableJson.accessCount}, 0) + 1` })
      .where(
        and(
          eq(shareableJson.id, id),
          eq(shareableJson.isPublic, true),
          or(
            isNull(shareableJson.expiresAt),
            gt(shareableJson.expiresAt, new Date()),
          ),
        ),
      )
      .returning();

    if (!data) {
      return NextResponse.json(
        { error: "Shared JSON not found" },
        { status: 404 },
      );
    }

    // Transform to match expected interface
    return NextResponse.json({
      id: data.id,
      json_data: data.jsonData,
      created_at: data.createdAt?.toISOString(),
      expires_at: data.expiresAt?.toISOString(),
      is_public: data.isPublic,
      access_count: data.accessCount,
      title: data.title,
    });
  } catch {
    console.error("Error retrieving shared JSON");
    return NextResponse.json(
      { error: "Failed to retrieve shared JSON" },
      { status: 500 },
    );
  }
}
