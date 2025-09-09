import jwt from 'jsonwebtoken';
import { json } from '@sveltejs/kit';
import { db } from '@/server/db';
import { ObjectId } from 'mongodb';
import { JWT_SECRET } from '$env/static/private';

export async function GET({ cookies }) {
	try {
		const token = cookies.get('token');

		if (!token) {
			return json({ message: 'Unauthorized' }, { status: 401 });
		}

		const decode = jwt.verify(token, JWT_SECRET) as { userId: string };
		const id = decode.userId;

		if (!id) {
			return json({ message: 'User ID is required' }, { status: 400 });
		}

		const user = await db.collection('users').findOne({ _id: new ObjectId(id) });
		if (!user) {
			return json({ message: 'User not found' }, { status: 404 });
		}

		return json({
			data: {
				id: user._id.toString(),
				email: user.email,
				username: user.username
			}
		});
	} catch (err) {
		console.error('Error in /api/user/me:', err);
		return json({ message: 'Internal Server Error' }, { status: 500 });
	}
}
