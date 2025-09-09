import { db } from "@/server/db";

export async function GET() {
  const user = await db.collection("users").find().toArray();
  return new Response(JSON.stringify({ data: user }), { status: 200 });
}