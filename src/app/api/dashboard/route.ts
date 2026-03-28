import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getDashboardSnapshot } from "@/lib/services/dashboard";

export async function GET() {
  const user = await requireUser();
  const snapshot = await getDashboardSnapshot(user.id);
  return NextResponse.json(snapshot);
}
