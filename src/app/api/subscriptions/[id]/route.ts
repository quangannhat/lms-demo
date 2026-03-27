import { db } from "@/db";
import { subscriptions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const [subscription] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.id, Number(id)));

  if (!subscription) {
    return NextResponse.json({ error: "Subscription not found" }, { status: 404 });
  }

  const now = new Date().toISOString();
  const isActive =
    subscription.startDate <= now &&
    subscription.endDate >= now &&
    subscription.usedSessions < subscription.totalSessions;

  return NextResponse.json({
    ...subscription,
    remainingSessions: subscription.totalSessions - subscription.usedSessions,
    isActive,
  });
}
