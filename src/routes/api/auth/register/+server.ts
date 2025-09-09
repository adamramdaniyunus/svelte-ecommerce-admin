import { db } from '@/server/db';
import bcrypt from 'bcryptjs';
import { json } from '@sveltejs/kit';


async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
}

export async function POST({ request }) {
  const body = await request.json();
  const { email, password, username } = body;

  const user = await db.collection("users").findOne({ email });

  // Validate user input
  if (!email || !password || !username) {
    return json({ error: "Invalid input" }, { status: 400 });
  }

  // Check if user already exists
  const existingUser = user;
  if (existingUser) {
    return json({ error: "User already exists" }, { status: 409 });
  }

  // Create new user
  const newUser = await db.collection("users").insertOne({
    email,
    password: await hashPassword(password),
    username,
    createdAt: new Date(),
    updatedAt: new Date()
  });

  return json({ data: newUser });
}
