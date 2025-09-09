import { db } from '@/server/db.js';
import { json } from '@sveltejs/kit';
import { ObjectId } from 'mongodb';

export async function GET({ url, cookies }) {
	const query = url.searchParams;
	const page = query.get('page');
	const limit = query.get('limit');
	const key = query.get('key');
	const keywords = query.get('keywords');

	const filter: Record<string, any> = {};
	if (key) {
		filter[key] = { $regex: keywords, $options: 'i' };
	}

	// get data from db
	const collection = db.collection('categories');
	const total = await collection.countDocuments(filter);

	const categories = await collection
		.find(filter)
		.skip((Number(page) - 1) * Number(limit))
		.limit(Number(limit))
		.toArray();

	const lastPage = Math.ceil(total / Number(limit));
	const hasNextPage = Number(page) < lastPage;

	const rows = categories.map((category) => ({
		id: category._id,
		name: category.name,
		description: category.description
	}));

	const data = {
		rows: rows,
		total: total,
		page: Number(page),
		lastPage: Math.ceil(total / Number(limit)),
		hasNextPage: hasNextPage
	};

	return json(data);
}

export async function POST({ request }) {
	const body = await request.json();
	const { name, description } = body;

	if (!name || !description) {
		return json({ error: 'Name and description are required' }, { status: 400 });
	}

	const collection = db.collection('categories');
	const result = await collection.insertOne({ name, description, createdAt: new Date(), updatedAt: new Date() });

	return json({ id: result.insertedId, name, description });
}

export async function PUT({ request }) {
	const body = await request.json();
	const { id, name, description } = body;

	if (!id || !name || !description) {
		return json({ error: 'ID, name, and description are required' }, { status: 400 });
	}

	const collection = db.collection('categories');
	const result = await collection.updateOne(
		{ _id: new ObjectId(id) }, // filter
		{ $set: { name, description, updatedAt: new Date() } }
	);

	if (result.matchedCount === 0) {
		return json({ error: 'Category not found' }, { status: 404 });
	}

	return json({ id, name, description });
}

export async function DELETE({ request }) {
	const body = await request.json();
	const { id } = body;

	if (!id) {
		return json({ error: 'ID is required' }, { status: 400 });
	}

	const collection = db.collection('categories');
	const result = await collection.deleteOne({ _id: new ObjectId(id) });

	if (!result.acknowledged || result.deletedCount === 0) {
		return json({ error: 'Category not found' }, { status: 404 });
	}

	return json({ message: 'Category deleted successfully' });
}
