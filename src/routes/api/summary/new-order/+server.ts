import { db } from "@/server/db";
import { json } from "@sveltejs/kit";


export async function GET() {
    try {
        // get newest order 
        const aggregate = [
            {
                $addFields: {
                    userObjId: {
                        $cond: {
                            if: { $eq: [{ $type: '$userId' }, 'objectId'] },
                            then: '$userId',
                            else: { $toObjectId: '$userId' }
                        }
                    }
                }
            },
            { $sort: { createdAt: -1 } },
            { $limit: 5 },
            {
                $lookup: {
                    from: 'users',
                    localField: 'userObjId',
                    foreignField: '_id',
                    as: 'user'
                }
            },
            { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } }
        ];
        const newOrder = await db.collection('orders').aggregate(aggregate).toArray();

        const formattedOrders = newOrder.map(order => ({
            id: order._id,
            user: order.user ? {
                id: order.user._id,
                username: order.user.username,
                image: order.user.image || null
            } : null,
            total: order.total,
            status: order.status,
            createdAt: order.createdAt,
            totalAmount: order.totalAmount
        }));

        return json({ data: formattedOrders });
    } catch (error) {
        console.log('Error creating new order summary:', error);
        return json({ message: 'Internal Server Error' }, { status: 500 });
    }
}