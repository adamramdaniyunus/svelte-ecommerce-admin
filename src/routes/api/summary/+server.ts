import { db } from '@/server/db';
import { json } from '@sveltejs/kit';

// Function to calculate percentage change
function calculatePercentageChange(current: number, previous: number): number {
	if (previous === 0) {
		return current > 0 ? 100 : 0;
	}
	const change = ((current - previous) / previous) * 100;
	return parseFloat(change.toFixed(1));
}

export async function GET() {
	try {
		const now = new Date();
		const currentPeriodStart = new Date();
		currentPeriodStart.setDate(now.getDate() - 30);

		const previousPeriodStart = new Date();
		previousPeriodStart.setDate(now.getDate() - 60);

		// --- Query for current period ---
		const currentRevenuePromise = db
			.collection('orders')
			.aggregate([
				{ $match: { status: 'completed', createdAt: { $gte: currentPeriodStart } } },
				{ $group: { _id: null, total: { $sum: '$totalAmount' } } }
			])
			.toArray();

		const currentOrdersPromise = db
			.collection('orders')
			.aggregate([{ $match: { createdAt: { $gte: currentPeriodStart } } }, { $count: 'total' }])
			.toArray();

		const currentNewCustomersPromise = db
			.collection('users')
			.aggregate([{ $match: { createdAt: { $gte: currentPeriodStart } } }, { $count: 'total' }])
			.toArray();

		const currentProductsSoldPromise = db
			.collection('orders')
			.aggregate([
				{ $match: { status: 'completed', createdAt: { $gte: currentPeriodStart } } },
				{ $group: { _id: null, total: { $sum: '$totalQuantity' } } }
			])
			.toArray();

		// --- Query for previous data ---
		const previousRevenuePromise = db
			.collection('orders')
			.aggregate([
				{
					$match: {
						status: 'completed',
						createdAt: { $gte: previousPeriodStart, $lt: currentPeriodStart }
					}
				},
				{ $group: { _id: null, total: { $sum: '$totalAmount' } } }
			])
			.toArray();

		const previousOrdersPromise = db
			.collection('orders')
			.aggregate([
				{ $match: { createdAt: { $gte: previousPeriodStart, $lt: currentPeriodStart } } },
				{ $count: 'total' }
			])
			.toArray();

		const previousNewCustomersPromise = db
			.collection('users')
			.aggregate([
				{ $match: { createdAt: { $gte: previousPeriodStart, $lt: currentPeriodStart } } },
				{ $count: 'total' }
			])
			.toArray();

		const previousProductsSoldPromise = db
			.collection('orders')
			.aggregate([
				{
					$match: {
						status: 'completed',
						createdAt: { $gte: previousPeriodStart, $lt: currentPeriodStart }
					}
				},
				{ $unwind: '$items' },
				{ $group: { _id: null, total: { $sum: '$items.quantity' } } }
			])
			.toArray();

		const twelveMonthsAgo = new Date();
		twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

		const chartDataPromise = db
			.collection('orders')
			.aggregate([
				{
					$addFields: {
						convertedDate: { $toDate: '$createdAt' }
					}
				},
				{ $match: { status: 'completed', convertedDate: { $gte: twelveMonthsAgo } } },
				{
					$group: {
						_id: { $dateToString: { format: '%Y-%m', date: '$convertedDate' } },
						revenue: { $sum: '$totalAmount' },
						orders: { $sum: 1 }
					}
				},
				{ $sort: { _id: 1 } }
			])
			.toArray();

		const monthsList = [];
		const d = new Date();
		d.setDate(1);

		for (let i = 0; i < 12; i++) {
			monthsList.unshift(d.toISOString().slice(0, 7));
			d.setMonth(d.getMonth() - 1);
		}

		// Run all promises in parallel
		const [
			currentRevenue,
			currentOrders,
			currentNewCustomers,
			currentProductsSold,
			previousRevenue,
			previousOrders,
			previousNewCustomers,
			previousProductsSold,
			rawChartData
		] = await Promise.all([
			currentRevenuePromise,
			currentOrdersPromise,
			currentNewCustomersPromise,
			currentProductsSoldPromise,
			previousRevenuePromise,
			previousOrdersPromise,
			previousNewCustomersPromise,
			previousProductsSoldPromise,
			chartDataPromise
		]);

		const dbResultsMap = new Map(rawChartData.map((item) => [item._id, item]));

		// take the first element or 0 if undefined
		const currentValues = {
			revenue: currentRevenue[0]?.total || 0,
			orders: currentOrders[0]?.total || 0,
			newCustomers: currentNewCustomers[0]?.total || 0,
			productsSold: currentProductsSold[0]?.total || 0
		};

		const previousValues = {
			revenue: previousRevenue[0]?.total || 0,
			orders: previousOrders[0]?.total || 0,
			newCustomers: previousNewCustomers[0]?.total || 0,
			productsSold: previousProductsSold[0]?.total || 0
		};

		const formattedChartData = monthsList.map((month) => {
			if (dbResultsMap.has(month)) {
				return dbResultsMap.get(month);
			} else {
				return {
					_id: month,
					revenue: 0,
					orders: 0
				};
			}
		});

		// This is the final KPI object with percentage changes
		const kpis = {
			totalRevenue: {
				value: currentValues.revenue,
				change: calculatePercentageChange(currentValues.revenue, previousValues.revenue)
			},
			totalOrders: {
				value: currentValues.orders,
				change: calculatePercentageChange(currentValues.orders, previousValues.orders)
			},
			newCustomers: {
				value: currentValues.newCustomers,
				change: calculatePercentageChange(currentValues.newCustomers, previousValues.newCustomers)
			},
			productsSold: {
				value: currentValues.productsSold,
				change: calculatePercentageChange(currentValues.productsSold, previousValues.productsSold)
			}
		};

		return json({
			data: {
				kpis,
				chartData: formattedChartData
			}
		});
	} catch (error) {
		console.error('Error in /api/dashboard-summary:', error);
		return json({ message: 'Internal Server Error' }, { status: 500 });
	}
}
