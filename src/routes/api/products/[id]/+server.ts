import { db } from '@/server/db.js';
import { json } from '@sveltejs/kit';
import { ObjectId } from 'mongodb';

export async function GET({ params }) {
    const { id } = params;

    try {
        const collection = db.collection('products');
        const productAggregate = await collection.aggregate([
            { $match: { _id: new ObjectId(id) } },
            {
                $lookup: {
                    from: 'categories',
                    localField: 'category',
                    foreignField: '_id',
                    as: 'category'
                }
            },
            { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } }
        ]).toArray();

        if (productAggregate.length === 0) {
            return json({ message: 'Product not found' }, { status: 404 });
        }

        const product = productAggregate[0];

        if (!product) {
            return json({ message: 'Product not found' }, { status: 404 });
        }

        return json({
            id: product._id,
            name: product.name,
            description: product.description,
            price: product.price,
            category: product.category.name || null,
            image: product.image,
            createdAt: product.createdAt,
            updatedAt: product.updatedAt
        });
    } catch (error) {
        console.log('Error fetching product:', error);
        return json({ message: 'Internal Server Error' }, { status: 500 });
    }
}