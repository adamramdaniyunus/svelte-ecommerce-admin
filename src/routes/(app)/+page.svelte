<script lang="ts">
	import { user } from '../../helpers/user.js';
	import Chart from './components/Chart.svelte';

	export let data;

	const summary = data?.summary || { kpis: {}, chartData: [] };
	const newOrders = data?.newOrders || [];

	const chartData = summary.chartData || [];

	function formatDate(dateStr: string) {
		const date = new Date(dateStr);
		return date.toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}

	function formatTime(dateStr: string) {
		const now = new Date();
		const date = new Date(dateStr);
		const diffMs = now.getTime() - date.getTime();
		const diffSec = Math.floor(diffMs / 1000);
		if (diffSec < 60) return `${diffSec} seconds ago`;
		const diffMin = Math.floor(diffSec / 60);
		if (diffMin < 60) return `${diffMin} minutes ago`;
		const diffHour = Math.floor(diffMin / 60);
		if (diffHour < 24) return `${diffHour} hours ago`;
		const diffDay = Math.floor(diffHour / 24);
		return `${diffDay} days ago`;
	}

	function profileInitial(name: string) {
		if (!name) return '';
		return name.charAt(0).toUpperCase();
	}

	function formatCurrency(value: number) {
		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: 'USD',
			minimumFractionDigits: 0
		}).format(value);
	}

	function formatNumber(value: number) {
		return new Intl.NumberFormat('en-US', {
			minimumFractionDigits: 0
		}).format(value);
	}
</script>

<div class="min-h-screen w-full p-4 font-sans sm:p-6 md:p-8">
	<header class="mb-8">
		<h1 class="text-3xl font-bold text-slate-800">Dashboard</h1>
		<p class="mt-1 text-slate-500">
			Welcome back, <strong>{$user.username}</strong>! Here's your business snapshot.
		</p>
	</header>

	<div class="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
		<div
			class="flex items-start justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-md"
		>
			<div>
				<p class="text-sm font-medium text-slate-500">Total Revenue</p>
				<p class="mt-1 text-3xl font-bold text-slate-800">
					{formatCurrency(summary.kpis.totalRevenue.value)}
				</p>
				<p class={`mt-2 text-xs ${summary.kpis.totalRevenue.change > 0 ? 'text-green-500' : 'text-red-500'}`}>
					{summary.kpis.totalRevenue.change}% from last month
				</p>
			</div>
			<div class="rounded-lg bg-indigo-100 p-2">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					width="24"
					height="24"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="h-6 w-6 text-indigo-600"
					><line x1="12" x2="12" y1="2" y2="22" /><path
						d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"
					/></svg
				>
			</div>
		</div>

		<div
			class="flex items-start justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-md"
		>
			<div>
				<p class="text-sm font-medium text-slate-500">Orders</p>
				<p class="mt-1 text-3xl font-bold text-slate-800">
					{formatNumber(summary.kpis.totalOrders.value)}
				</p>
				<p class={`mt-2 text-xs ${summary.kpis.totalOrders.change > 0 ? 'text-green-500' : 'text-red-500'}`}>
					{summary.kpis.totalOrders.change}% from last month
				</p>
			</div>
			<div class="rounded-lg bg-sky-100 p-2">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					width="24"
					height="24"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="h-6 w-6 text-sky-600"
					><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path
						d="M16 10a4 4 0 0 1-8 0"
					/></svg
				>
			</div>
		</div>

		<div
			class="flex items-start justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-md"
		>
			<div>
				<p class="text-sm font-medium text-slate-500">New Customers</p>
				<p class="mt-1 text-3xl font-bold text-slate-800">
					{formatNumber(summary.kpis.newCustomers.value)}
				</p>
				<p class={`mt-2 text-xs ${summary.kpis.newCustomers.change > 0 ? 'text-green-500' : 'text-red-500'}`}>{summary.kpis.newCustomers.change}% from last month</p>
			</div>
			<div class="rounded-lg bg-purple-100 p-2">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					width="24"
					height="24"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="h-6 w-6 text-purple-600"
					><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path
						d="M22 21v-2a4 4 0 0 0-3-3.87"
					/><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg
				>
			</div>
		</div>

		<div
			class="flex items-start justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-md"
		>
			<div>
				<p class="text-sm font-medium text-slate-500">Products Sold</p>
				<p class="mt-1 text-3xl font-bold text-slate-800">
					{formatNumber(summary.kpis.productsSold.value)}
				</p>
				<p class={`mt-2 text-xs ${summary.kpis.productsSold.change > 0 ? 'text-green-500' : 'text-red-500'}`}>
					{summary.kpis.productsSold.change}% from last month
				</p>
			</div>
			<div class="rounded-lg bg-emerald-100 p-2">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					width="24"
					height="24"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="h-6 w-6 text-emerald-600"
					><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></svg
				>
			</div>
		</div>
	</div>

	<div class="grid grid-cols-1 gap-8 lg:grid-cols-3">
		<div class="rounded-xl border border-slate-200 bg-white p-6 shadow-md lg:col-span-2">
			<h3 class="mb-4 text-xl font-bold text-slate-800">Sales Overview</h3>
			<div class="flex h-80 items-center justify-center text-slate-400">
				<Chart data={chartData} />
			</div>
		</div>

		<div class="rounded-xl border border-slate-200 bg-white p-6 shadow-md">
			<h3 class="mb-4 text-xl font-bold text-slate-800">Recent Orders</h3>
			<ul class="space-y-4">
				{#each newOrders as order (order.id)}
					<li class="flex items-center justify-between">
						<div class="flex items-center">
							<div
								class="mr-3 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100"
							>
								<span class="font-bold text-slate-600">{profileInitial(order.user?.username)}</span>
							</div>
							<div>
								<p class="font-semibold text-slate-700">{order.user?.username}</p>
								<p class="text-xs text-slate-500">{formatTime(order.createdAt)}</p>
							</div>
						</div>
						<p class="font-bold text-slate-800">{formatCurrency(order.totalAmount)}</p>
					</li>
				{/each}
			</ul>
		</div>
	</div>
</div>
