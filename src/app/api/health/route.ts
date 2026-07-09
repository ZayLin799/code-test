import { json } from "@/server/api";

export const runtime = "nodejs";

export async function GET() {
  return json({
    ok: true,
    time: new Date().toISOString(),
  });
}
