<script lang="ts">
	import { onMount } from 'svelte';
	import { fetcherClient } from '../../../../helpers/fetcher.client';
	import { showToast } from '../../../../stores/toast';
	import { Image } from '@lucide/svelte';

	export let name: string = '';
	export let price: string = '';
	export let description: string = '';
	export let category: string = '';
	export let image: FileList | null = null;

	export let imageUrl: string = '';

	export let handleSubmit: () => Promise<{ success: boolean; message?: string }> = async () => ({
		success: false
	});
	export let openForm: boolean = false;

	export let type: 'create' | 'edit' = 'create';

	let categories: Array<{ id: string; name: string }> = [];

	// get data categories
	async function getCategories() {
		const response = await fetcherClient({
			method: 'GET',
			url: '/api/categories',
			queryParams: {
				limit: '100',
				page: '1'
			}
		});

		if (response.rows) {
			const data = response.rows;

			const formatted = data.map((category: { id: string; name: string }) => ({
				id: category.id,
				name: category.name
			}));

			return formatted;
		} else {
			console.error('Error fetching categories:', response.statusText);
			return [];
		}
	}

	onMount(async () => {
		categories = await getCategories();
	});
</script>

<div class="rounded-md border border-slate-200 bg-white p-6 shadow-lg sm:p-8">
	<div class="mb-6 border-b border-slate-200 pb-4">
		<h2 class="flex items-center text-2xl font-bold text-slate-800">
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
				class="mr-3 h-6 w-6 text-indigo-500"><path d="M12 5v14" /><path d="M5 12h14" /></svg
			><span class="ml-2">{type === 'create' ? 'Create New Product' : 'Edit Product'}</span>
		</h2>
		<p class="mt-1 text-slate-500">
			{type === 'create' ? 'Add a new product to your inventory.' : 'Edit the product.'}
		</p>
	</div>

	<form
		class="space-y-6"
		on:submit|preventDefault={async () => {
			const result = await handleSubmit();
			if (result.success) {
				openForm = false;
				name = '';
				description = '';
				price = '';
				category = '';
				image = null;

				showToast('Success', result.message || 'Created successfully', 'success');
			}
		}}
	>
		<div>
			<label for="name" class="mb-2 block text-sm font-semibold text-slate-700">Name</label>
			<input
				class="block w-full rounded-md border-slate-300 px-4 py-3 text-sm text-slate-800 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
				type="text"
				id="name"
				placeholder="e.g., Electronics, T-Shirts"
				bind:value={name}
			/>
		</div>

		<div>
			<label for="price" class="mb-2 block text-sm font-semibold text-slate-700">Price</label>
			<input
				class="block w-full rounded-md border-slate-300 px-4 py-3 text-sm text-slate-800 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
				type="text"
				id="price"
				placeholder="e.g., 100, 200"
				bind:value={price}
				on:input={() => {
					price = price.replace(/[^0-9]/g, '');
					// format to currency
					price = new Intl.NumberFormat('en-US', {
						style: 'currency',
						currency: 'USD'
					}).format(Number(price) / 100);
				}}
			/>
		</div>

		<div>
			<label for="category" class="mb-2 block text-sm font-semibold text-slate-700">Category</label>
			<select
				class="block w-full rounded-md border-slate-300 px-4 py-3 text-sm text-slate-800 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
				id="category"
				bind:value={category}
			>
				<option value="" disabled>Select a category</option>
				{#each categories as cat}
					<option value={cat.id}>{cat.name}</option>
				{/each}
			</select>
		</div>

		<div>
			<label for="description" class="mb-2 block text-sm font-semibold text-slate-700"
				>Description</label
			>
			<textarea
				class="block w-full rounded-md border-slate-300 px-4 py-3 text-sm text-slate-800 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
				id="description"
				placeholder="Enter a brief description for the Product"
				rows="4"
				bind:value={description}
			></textarea>
		</div>

		<div>
			<label for="image" class="mb-2 block text-sm font-semibold text-slate-700">Image</label>
			<div class="relative flex items-center gap-3  w-full rounded-md border-slate-300 px-4 py-3 text-sm text-slate-800 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">
				<input
					class="block w-full"
					type="file"
					id="image"
					bind:files={image}
				/>
				<!-- icon -->
				<label for="image" class="absolute right-4 cursor-pointer text-slate-400 hover:text-slate-600"
					><Image size="18" />
				</label>
			</div>

			{#if imageUrl}
				<img src={imageUrl} loading="lazy" alt="Preview" class="mt-2 h-20 w-20 rounded-md object-cover" />
			{/if}
		</div>

		<div class="mt-2 flex items-center justify-end gap-x-3 border-t border-slate-200 pt-4">
			<button
				type="button"
				class="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
				on:click={() => {
					openForm = false;
					name = '';
					description = '';
					price = '';
					category = '';
					image = null;
				}}
			>
				Cancel
			</button>
			<button
				type="submit"
				class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
			>
				{type === 'create' ? 'Create' : 'Update'}
			</button>
		</div>
	</form>
</div>
