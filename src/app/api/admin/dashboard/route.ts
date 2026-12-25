import { NextResponse } from "next/server";
import { denyIfNotAdmin } from "@/lib/admin-api";
import { getAdminStats } from "@/lib/admin-stats";

// GET /api/admin/dashboard — /admin 화면과 같은 숫자
export async function GET() {
  return (await denyIfNotAdmin()) ?? NextResponse.json(await getAdminStats());
}
