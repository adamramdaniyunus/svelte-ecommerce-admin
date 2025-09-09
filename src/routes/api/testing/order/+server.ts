import { db } from '@/server/db';
import { json } from '@sveltejs/kit';
import { ObjectId } from 'mongodb';

export async function POST({ request }) {
	const body = await request.json();
	const { userId, products } = body;

	if (!userId || !products || !Array.isArray(products) || products.length === 0) {
		return json({ error: 'All fields are required' }, { status: 400 });
	}

	try {
		products.forEach((product: any) => {
			if (!product.productId || !product.quantity) {
				throw new Error('Each product must have productId and quantity');
			}
		});

		const orderItems = await Promise.all(
			products.map(async (item: any) => {
				const product = await db
					.collection('products')
					.findOne({ _id: new ObjectId(String(item.productId)) });

				if (!product) {
					throw new Error(`Product with ID ${item.productId} not found`);
				}

				return {
					productId: item.productId,
					quantity: item.quantity,
					price: product.price
				};
			})
		);

		// Calculate total amount
		const totalAmount = orderItems.reduce((total, item) => total + item.price * item.quantity, 0);

		// Calculate total quantity
		const totalQuantity = orderItems.reduce((total, item) => total + item.quantity, 0);

		const newOrder = {
			userId,
			items: orderItems,
			totalAmount,
			totalQuantity,
			status: 'pending',
			createdAt: new Date(),
			updatedAt: new Date()
		};

		const collection = db.collection('orders');
		const result = await collection.insertOne(newOrder);

		return json({ id: result.insertedId }, { status: 201 });
	} catch (error) {
		console.log('Error creating order:', error);
		return json({ message: 'Internal Server Error' }, { status: 500 });
	}
}
export async function GET() {
	try {
		const orders = await db.collection('orders').find().toArray();
		return json({ data: orders });
	} catch (error) {
		console.log('Error fetching orders:', error);
		return json({ message: 'Internal Server Error' }, { status: 500 });
	}
}


export async function PUT({ request }) {
	const body = await request.json();
	const { id, status } = body;

	if (!id || !status) {
		return json({ error: 'Order ID and status are required' }, { status: 400 });
	}

	try {
		const collection = db.collection('orders');
		const result = await collection.updateOne(
			{ _id: new ObjectId(String(id)) },
			{ $set: { status, updatedAt: new Date() } }
		);

		if (result.matchedCount === 0) {
			return json({ error: 'Order not found' }, { status: 404 });
		}

		return json({ message: 'Order updated successfully' });
	} catch (error) {
		console.log('Error updating order:', error);
		return json({ message: 'Internal Server Error' }, { status: 500 });
	}
}