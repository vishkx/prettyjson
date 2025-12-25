import { NextRequest, NextResponse } from "next/server";
import { getDb, shareableJson } from "@/db";
import { eq, and, lt } from "drizzle-orm";

// POST - Create a shareable link
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { json_data, expires_at, title } = body;

    if (!json_data) {
      return NextResponse.json(
        { error: "json_data is required" },
        { status: 400 }
      );
    }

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
    console.error("Error creating shareable link:", error);
    return NextResponse.json(
      { error: "Failed to create shareable link" },
      { status: 500 }
    );
  }
}

// GET - Retrieve shared JSON by ID
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    const db = getDb();

    const [data] = await db
      .select()
      .from(shareableJson)
      .where(and(eq(shareableJson.id, id), eq(shareableJson.isPublic, true)))
      .limit(1);

    if (!data) {
      return NextResponse.json(
        { error: "Shared JSON not found" },
        { status: 404 }
      );
    }

    // Check if expired
    if (data.expiresAt && new Date(data.expiresAt) < new Date()) {
      // Delete expired entry
      await db.delete(shareableJson).where(eq(shareableJson.id, id));
      return NextResponse.json(
        { error: "Shared JSON has expired" },
        { status: 404 }
      );
    }

    // Increment access count (fire and forget)
    db.update(shareableJson)
      .set({ accessCount: (data.accessCount || 0) + 1 })
      .where(eq(shareableJson.id, id))
      .then(() => {})
      .catch((err) => console.warn("Failed to increment access count:", err));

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
  } catch (error) {
    console.error("Error retrieving shared JSON:", error);
    return NextResponse.json(
      { error: "Failed to retrieve shared JSON" },
      { status: 500 }
    );
  }
}

// DELETE - Delete shared JSON or cleanup expired entries
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const cleanup = searchParams.get("cleanup");

    const db = getDb();

    if (cleanup === "true") {
      // Cleanup expired entries
      await db
        .delete(shareableJson)
        .where(lt(shareableJson.expiresAt, new Date()));
      return NextResponse.json({ message: "Cleanup completed" });
    }

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    await db.delete(shareableJson).where(eq(shareableJson.id, id));

    return NextResponse.json({ message: "Deleted successfully" });
  } catch (error) {
    console.error("Error deleting shared JSON:", error);
    return NextResponse.json(
      { error: "Failed to delete shared JSON" },
      { status: 500 }
    );
  }
}
