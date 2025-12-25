import { NextRequest, NextResponse } from "next/server";
import { getDb, shareableJson } from "@/db";
import { lt } from "drizzle-orm";

// This endpoint is called by Vercel Cron to cleanup expired shares
// Vercel automatically includes the CRON_SECRET header for verification
export async function GET(request: NextRequest) {
  try {
    // Verify the request is from Vercel Cron
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    // If CRON_SECRET is set, verify it matches
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getDb();

    // Delete all expired entries
    const result = await db
      .delete(shareableJson)
      .where(lt(shareableJson.expiresAt, new Date()))
      .returning({ id: shareableJson.id });

    console.log(`[Cron Cleanup] Deleted ${result.length} expired shares`);

    return NextResponse.json({
      success: true,
      deleted: result.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[Cron Cleanup] Error:", error);
    return NextResponse.json(
      { error: "Cleanup failed", details: String(error) },
      { status: 500 }
    );
  }
}
