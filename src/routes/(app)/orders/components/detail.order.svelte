<script lang="ts">
	import { showToast } from '../../../../stores/toast';
	import { useQueryClient } from '@tanstack/svelte-query';

	const queryClient = useQueryClient();

	export let productDetail: any;
	export let errorDetail: string | null = null;

	function formatDate(dateStr: string) {
		const date = new Date(dateStr);
		return date.toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	}

	function formatCurrency(value: number): string {
		if (value === null || value === undefined) return '-';
		const valueNumber = Number(value);
		// convert to dollar format or you can change to other currency
		return isNaN(valueNumber)
			? '-'
			: new Intl.NumberFormat('en-US', {
					style: 'currency',
					currency: 'USD',
					minimumFractionDigits: 0
				}).format(valueNumber);
	}

	async function updateStatus(newStatus: string) {
		if (!productDetail) return;
		try {
			const response = await fetch(`/api/orders`, {
				method: 'PUT',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ status: newStatus, id: productDetail._id })
			});
			if (!response.ok) {
				throw new Error('Failed to update status');
			}
			productDetail.status = newStatus;
            queryClient.invalidateQueries({ queryKey: ['orders'] });
			showToast('Success', 'Order status updated successfully', 'success');
		} catch (error) {
			console.error('Error updating status:', error);
			showToast('Error', 'Failed to update order status', 'error');
		}
	}
</script>

<div class="flex flex-col p-2">
	<div class="mb-6 flex items-center justify-between">
		<div>
			<nav class="mb-2 text-sm text-gray-500">
				<a href="#" class="hover:underline">Orders</a>
				<span class="mx-2">/</span>
				<span>Order #12345</span>
			</nav>
			<h1 class="text-xl font-bold text-gray-800">Order #12345</h1>
		</div>
		<div class="flex items-center gap-4">
			<button class="rounded-lg bg-blue-700 px-4 py-2 text-white hover:bg-blue-800">
				Print Invoice
			</button>
		</div>
	</div>

	<div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
		<div class="space-y-6 lg:col-span-2">
			<div class="rounded-lg bg-white p-6 shadow-md">
				<h2 class="text-md mb-4 font-bold text-gray-800">Products Ordered</h2>
				<div class="space-y-4">
					{#if productDetail && productDetail.products.length > 0}
						{#each productDetail.products as product (product._id)}
							<div class="flex items-center justify-between border-b pb-4">
								<div class="flex items-center">
									<img
										src={product.image || 'https://via.placeholder.com/150'}
										alt="Product"
										class="mr-4 h-16 w-16 rounded-md"
									/>
									<div>
										<p class="font-semibold text-gray-800">{product.name}</p>
										<p class="text-sm text-gray-500">SKU: {product.sku || 'Unknown'}</p>
									</div>
								</div>
								<div class="text-right">
									<p class="text-gray-700">{formatCurrency(product.price)} x {product.qty}</p>
									<p class="font-bold text-gray-800">{formatCurrency(product.totalPrice)}</p>
								</div>
							</div>
						{/each}
					{:else if errorDetail}
						<p class="text-red-500">{errorDetail}</p>
					{:else}
						<p class="text-gray-600">No products found in this order.</p>
					{/if}
				</div>
				<div class="mt-6 space-y-2 border-t pt-4">
					<div class="flex justify-between text-gray-600">
						<span>Subtotal</span>
						<span>{formatCurrency(productDetail.totalAmount)}</span>
					</div>
					<div class="flex justify-between text-gray-600">
						<span>Shipping</span>
						<span>$0</span>
					</div>
					<div class="flex justify-between text-gray-600">
						<span>Tax</span>
						<span>$0</span>
					</div>
					<div class="mt-2 flex justify-between text-lg font-bold text-gray-800">
						<span>Grand Total</span>
						<span>{formatCurrency(productDetail.totalAmount)}</span>
					</div>
				</div>
			</div>
		</div>

		<div class="space-y-6 lg:col-span-1">
			<div class="rounded-lg bg-white p-6 shadow-md">
				<h2 class="mb-4 text-xl font-bold text-gray-800">Order Information</h2>
				<div class="space-y-3">
					<div class="flex justify-between">
						<span class="text-gray-600">Order ID:</span>
						<span class="font-medium text-gray-800">#12345</span>
					</div>
					<div class="flex justify-between">
						<span class="text-gray-600">Order Date:</span>
						<span class="font-medium text-gray-800">{formatDate(productDetail.createdAt)}</span>
					</div>
					<div class="flex items-center justify-between">
						<span class="text-gray-600">Status:</span>
						<select
							class="rounded-md border px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
							bind:value={productDetail.status}
							on:change={(e: Event) => updateStatus((e.target as HTMLSelectElement).value)}
							disabled={productDetail.status === 'completed' || productDetail.status === 'cancelled'}
						>
							<option value="completed">Completed</option>
							<option value="shipped">Shipped</option>
							<option value="delivered">Delivered</option>
							<option value="cancelled">Cancelled</option>
						</select>
					</div>
				</div>
			</div>
			<div class="rounded-lg bg-white p-6 shadow-md">
				<h2 class="mb-4 text-xl font-bold text-gray-800">Customer Details</h2>
				<div class="space-y-3">
					<div class="flex items-center">
						<img
							src="https://i.pravatar.cc/80"
							alt="Customer"
							class="mr-4 h-12 w-12 rounded-full"
						/>
						<div>
							<p class="font-semibold text-gray-800">{productDetail.user.username}</p>
							<p class="text-sm text-gray-500">{productDetail.user.email}</p>
						</div>
					</div>
					<div class="pt-2">
						<h3 class="font-semibold text-gray-700">Shipping Address</h3>
						<p class="text-gray-600">123 Main St, Anytown, USA 12345</p>
					</div>
				</div>
			</div>
			<div class="rounded-lg bg-white p-6 shadow-md">
				<h2 class="mb-4 text-xl font-bold text-gray-800">Shipping Information</h2>
				<div class="space-y-3">
					<div class="flex justify-between">
						<span class="text-gray-600">Method:</span>
						<span class="font-medium text-gray-800">Standard Shipping</span>
					</div>
					<div class="flex justify-between">
						<span class="text-gray-600">Tracking:</span>
						<a href="#" class="font-medium text-blue-600 hover:underline">TRK123456789</a>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>
