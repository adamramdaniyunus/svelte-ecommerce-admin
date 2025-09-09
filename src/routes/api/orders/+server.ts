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
		const totalAmount = orderItems.reduce(
			(total, item) => total + item.price * item.quantity,
			0
		);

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

export async function GET({ url, cookies }) {
	const query = url.searchParams;
	const page = query.get('page') || '1';
	const limit = query.get('limit') || '10';
	const key = query.get('key');
	const keywords = query.get('keywords');

	const enumKey: Record<string, string> = {
		productName: 'product.name',
		userName: 'user.username',
		userEmail: 'user.email'
	};

	const filter: Record<string, any> = {};
	if (key && !enumKey[key]) {
		filter[key] = { $regex: keywords, $options: 'i' };
	}

	try {
		const collection = db.collection('orders');
		const total = await collection.countDocuments(filter);

		const aggregatePipeline = [
			{ $match: filter },
			{
				$addFields: { productId: { $toObjectId: '$productId' }, userId: { $toObjectId: '$userId' } }
			},
			{
				$lookup: {
					from: 'products',
					localField: 'productId',
					foreignField: '_id',
					as: 'product'
				}
			},
			{
				$lookup: {
					from: 'users',
					localField: 'userId',
					foreignField: '_id',
					as: 'user'
				}
			},
			{ $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
			{ $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
			{
				$project: {
					id: '$_id',
					totalQuantity: 1,
					status: 1,
					totalAmount: 1,
					createdAt: 1,
					updatedAt: 1,
					user: {
						_id: '$user._id',
						username: '$user.username',
						email: '$user.email'
					},
					product: {
						_id: '$product._id',
						name: '$product.name',
						price: '$product.price'
					}
				}
			},
			{ $sort: { createdAt: -1 } },
			{ $skip: (Number(page) - 1) * Number(limit) },
			{ $limit: Number(limit) }
		];

		if (key && enumKey[key] && keywords) {
			aggregatePipeline.splice(aggregatePipeline.length - 4, 0, {
				$match: { [enumKey[key]]: { $regex: keywords, $options: 'i' } }
			});
		}

		const orders = await collection.aggregate(aggregatePipeline).toArray();

		const lastPage = Math.ceil(total / Number(limit));
		const hasNextPage = Number(page) < lastPage;

		const rows = orders.map((order) => ({
			id: order.id,
			quantity: order.totalQuantity,
			status: order.status,
			totalAmount: order.totalAmount,
			createdAt: order.createdAt,
			updatedAt: order.updatedAt,
			user: order.user || null,
			product: order.product || null,
			userName: order.user ? order.user.username : null,
			userEmail: order.user ? order.user.email : null,
		}));

		const data = {
			rows: rows,
			total: total,
			page: Number(page),
			lastPage: Math.ceil(total / Number(limit)),
			hasNextPage: hasNextPage
		};

		return json(data);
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

export async function DELETE({ request }) {
	const body = await request.json();
	const { id } = body;

	if (!id) {
		return json({ error: 'Order ID is required' }, { status: 400 });
	}

	try {
		const collection = db.collection('orders');
		const result = await collection.deleteOne({ _id: new ObjectId(String(id)) });

		if (result.deletedCount === 0) {
			return json({ error: 'Order not found' }, { status: 404 });
		}

		return json({ message: 'Order deleted successfully' });
	} catch (error) {
		console.log('Error deleting order:', error);
		return json({ message: 'Internal Server Error' }, { status: 500 });
	}
}
