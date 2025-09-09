import { db } from "@/server/db";
import { signJwt } from "@/server/jwt.js";
import { json } from "@sveltejs/kit";
import bcrypt from "bcryptjs";

export async function POST({ request, cookies }) {
	const { username, password } = await request.json();
    const user = await db.collection("users").findOne({ username });

    if(!user) return json({ success: false, message: 'Invalid username or password', status: 401 });

    // only allow admin user to login
    // still return 401 and invalid username or password message to prevent user enumeration
    if(user.username !== 'admin') return json({ success: false, message: 'Invalid username or password', status: 401 });

    // compare password
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return json({ success: false, message: 'Invalid username or password', status: 401 });

    const token = signJwt({ userId: user._id });

    cookies.set("token", token, {
        path: "/", // set to root path
        httpOnly: true, // set to true to prevent client-side access
        sameSite: "strict", // set to strict to prevent CSRF
        secure: process.env.NODE_ENV === "production", // set to true if production
        maxAge: 60 * 60 * 24 // 1 day
    });

	return json({ success: true, message: 'Login Successfully', status: 200 });
}
