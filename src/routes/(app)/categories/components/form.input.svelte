<script lang="ts">
	import { showToast } from "../../../../stores/toast";


    export let name: string = '';
    export let description: string = '';
    export let handleSubmit: () => Promise<{ success: boolean; message?: string }> = async () => ({ success: false });
    export let openForm: boolean = false;

    export let type: 'create' | 'edit' = 'create';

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
			><span class="ml-2">{type === 'create' ? 'Create New Category' : 'Edit Category'}</span>
		</h2>
		<p class="mt-1 text-slate-500">
            {type === 'create' ? 'Add a new product category to your inventory.' : 'Edit the product category.'}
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
			<label for="description" class="mb-2 block text-sm font-semibold text-slate-700"
				>Description</label
			>
			<textarea
				class="block w-full rounded-md border-slate-300 px-4 py-3 text-sm text-slate-800 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
				id="description"
				placeholder="Enter a brief description for the category"
				rows="4"
				bind:value={description}
			></textarea>
		</div>

		<div class="mt-2 flex items-center justify-end gap-x-3 border-t border-slate-200 pt-4">
			<button
				type="button"
				class="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
				on:click={() => (openForm = false)}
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
