import { db } from '@/server/db';
import { json } from '@sveltejs/kit';
import { ObjectId } from 'mongodb';
import { uploadFile } from '../../../helpers/upload.js';

export async function GET({ url }) {
	const query = url.searchParams;
	const page = query.get('page');
	const limit = query.get('limit');
	const key = query.get('key');
	const keywords = query.get('keywords');

	const filter: Record<string, any> = {};
	if (key && key !== 'categoryName' && keywords) {
		filter[key] = { $regex: keywords, $options: 'i' };
	}

	try {
		// get data from db
		const pipeline: any[] = [
				{ $match: filter },
				{
					$addFields: {
						categoryObjId: {
							$cond: {
								if: { $eq: [{ $type: '$category' }, 'objectId'] },
								then: '$category',
								else: { $toObjectId: '$category' }
							}
						}
					}
				},

				{
					$lookup: {
						from: 'categories',
						localField: 'categoryObjId',
						foreignField: '_id',
						as: 'category'
					}
				},
				{ $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
			]

		if (key === 'categoryName') {
			pipeline.push({
				$match: {
					'category.name': { $regex: keywords, $options: 'i' }
				}
			});
		}
		// pagination & sorting
		pipeline.push({ $sort: { createdAt: -1 } }, { $skip: (Number(page) - 1) * Number(limit) }, { $limit: Number(limit) });

		const collection = db.collection('products');

		const total = await collection.aggregate([...pipeline, { $count: 'count' }]).toArray();
		const products = await collection.aggregate(pipeline).toArray();

		const lastPage = Math.ceil((total[0]?.count || 0) / Number(limit));
		const hasNextPage = Number(page) < lastPage;

		const rows = products.map((product) => ({
			id: product._id,
			name: product.name,
			price: product.price,
			description: product.description,
			category: product.category._id,
			image: product.image,
			createdAt: product.createdAt,
			categoryName: product.category ? product.category.name : 'Unknown'
		}));

		const data = {
			rows: rows,
			total: total[0]?.count || 0,
			page: Number(page),
			lastPage: Math.ceil(Number(total[0]?.count || 0) / Number(limit)),
			hasNextPage: hasNextPage
		};

		return json(data);
	} catch (error) {
		console.log('Error fetching products:', error);
		return json({ message: 'Internal Server Error' }, { status: 500 });
	}
}

export async function POST({ request }) {
	const body = await request.formData();
	const { name, description, price, category } = Object.fromEntries(body);

    if (!name || !description || !price || !category) {
        return json({ error: 'All fields are required' }, { status: 400 });
    }

    let imageUrl = null;

    if (body.get('image')) {
        imageUrl = await uploadFile(body.get('image') as File);
        if (!imageUrl) {
            return json({ error: 'Error uploading image' }, { status: 500 });
        }
    }

	try {

		// $10.00
		// convert to number
		const priceStr = String(price).replace(/[^0-9.-]+/g, '');
		const priceNum = Number(priceStr);

		const collection = db.collection('products');
		const result = await collection.insertOne({
			name,
			description,
			price: priceNum,
			category: new ObjectId(String(category)),
			image: imageUrl,
			createdAt: new Date(),
			updatedAt: new Date()
		});

		return json({ id: result.insertedId }, { status: 201 });
	} catch (error) {
		console.log('Error creating product:', error);
		return json({ message: 'Internal Server Error' }, { status: 500 });
	}
}

export async function PUT({ request }) {
	const body = await request.formData();
	const { name, description, price, category, id } = Object.fromEntries(body);

    if (!name || !description || !price || !category) {
        return json({ error: 'All fields are required' }, { status: 400 });
    }

    let imageUrl = null;

    if (body.get('image')) {
        imageUrl = await uploadFile(body.get('image') as File);
        if (!imageUrl) {
            return json({ error: 'Error uploading image' }, { status: 500 });
        }
    }

	// $10.00
	// convert to number
	const priceStr = String(price).replace(/[^0-9.-]+/g, '');
	const priceNum = Number(priceStr);

	try {
		const collection = db.collection('products');
		await collection.updateOne(
			{ _id: new ObjectId(String(id)) },
			{
				$set: {
					name,
					description,
					price: priceNum,
					category: new ObjectId(String(category)),
					image: imageUrl,
					updatedAt: new Date()
				}
			}
		);

		return json({ id }, { status: 200 });
	} catch (error) {
		console.log('Error updating product:', error);
		return json({ message: 'Internal Server Error' }, { status: 500 });
	}
}

export async function DELETE({ request }) {
	const body = await request.json();
	const { id } = body;

	if (!id) {
		return json({ error: 'ID is required' }, { status: 400 });
	}

	try {
		const product = await db.collection('products').findOne({ _id: new ObjectId(id) });
		if (!product) {
			return json({ error: 'Product not found' }, { status: 404 });
		}

		const collection = db.collection('products');
		await collection.deleteOne({ _id: product._id });

		return json({ id }, { status: 200 });
	} catch (error) {
		console.log('Error deleting product:', error);
		return json({ message: 'Internal Server Error' }, { status: 500 });
	}
}
