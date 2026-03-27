import { db } from "@/db";
import { subscriptions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function PATCH(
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
  if (subscription.endDate < now) {
    return NextResponse.json({ error: "Subscription has expired" }, { status: 409 });
  }

  if (subscription.usedSessions >= subscription.totalSessions) {
    return NextResponse.json({ error: "No remaining sessions" }, { status: 409 });
  }

  const [updated] = await db
    .update(subscriptions)
    .set({ usedSessions: subscription.usedSessions + 1 })
    .where(eq(subscriptions.id, Number(id)))
    .returning();

  return NextResponse.json({
    ...updated,
    remainingSessions: updated.totalSessions - updated.usedSessions,
  });
}
