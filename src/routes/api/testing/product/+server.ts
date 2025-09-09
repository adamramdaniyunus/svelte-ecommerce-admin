import { db } from "@/server/db";

export async function GET() {
  const products = await db.collection("products").find().toArray();
  return new Response(JSON.stringify({ data: products }), { status: 200 });
}
