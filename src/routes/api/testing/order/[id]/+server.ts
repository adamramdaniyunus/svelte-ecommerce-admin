import { db } from '@/server/db';
import { json } from '@sveltejs/kit';
import { ObjectId } from 'mongodb';

export async function GET({ params }) {
    const { id } = params;

    const aggregate = [
        {
            $addFields: {
                userObjId: {
                    $cond: {
                        if: { $eq: [{ $type: '$userId' }, 'objectId'] },
                        then: '$userId',
                        else: { $toObjectId: '$userId' }
                    }
                },
                productObjIds: {
                    $map: {
                        input: '$items',
                        as: 'p',
                        in: {
                            $cond: {
                                if: { $eq: [{ $type: '$$p.productId' }, 'objectId'] },
                                then: '$$p.productId',
                                else: { $toObjectId: '$$p.productId' }
                            }
                        }
                    }
                }
            }
        },
        { $match: { _id: new ObjectId(id) } },
        {
            $lookup: {
                from: 'users',
                localField: 'userObjId',
                foreignField: '_id',
                as: 'user'
            }
        },
        { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
        {
            $lookup: {
                from: 'products',
                localField: 'productObjIds',
                foreignField: '_id',
                as: 'products'
            }
        },
        { $project: {
            totalAmount: 1,
            totalQuantity: 1,
            status: 1,
            createdAt: 1,
            updatedAt: 1,
            user: {
                _id: '$user._id',
                username: '$user.username',
                email: '$user.email',
                image: '$user.image'
            },
            products: {
                $map: {
                    input: '$products',
                    as: 'prod',
                    in: {
                        _id: '$$prod._id',
                        name: '$$prod.name',
                        price: '$$prod.price',
                        image: '$$prod.image',
                        qty: {
                            $let: {
                                vars: {
                                    matchedItem: {
                                        $arrayElemAt: [
                                            {
                                                $filter: {
                                                    input: '$items',
                                                    as: 'item',
                                                    cond: {
                                                        $eq: [
                                                            {
                                                                $cond: {
                                                                    if: { $eq: [{ $type: '$$item.productId' }, 'objectId'] },
                                                                    then: '$$item.productId',
                                                                    else: { $toObjectId: '$$item.productId' }
                                                                }
                                                            },
                                                            '$$prod._id'
                                                        ]
                                                    }
                                                }
                                            },
                                            0
                                        ]
                                    }
                                },
                                in: '$$matchedItem.quantity'
                            }
                        }
                    }
                }
            }
        } }
    ];

    try {
        const order = await db.collection('orders').aggregate(aggregate).toArray();
        if (order.length === 0) {
            return json({ message: 'Order not found' }, { status: 404 });
        }

        const orderDetail = order[0];

        const formattedProductDetail = {
            ...orderDetail,
            products: orderDetail.products.map((product: { price: number; qty: number }) => ({
                ...product,
                totalPrice: product.price * product.qty
            }))
        }

        return json({ data: formattedProductDetail });
    } catch (error) {
        console.log('Error fetching order details:', error);
        return json({ message: 'Internal Server Error' }, { status: 500 });   
    }
}