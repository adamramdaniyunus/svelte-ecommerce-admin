<script lang="ts">
	import DynamicCrud from '../../../components/DynamicCRUD.svelte';
	import { fetcherClient } from '../../../helpers/fetcher.client';
	import ProcessButton from './components/process.button.svelte';
	import FormInput from './components/form.input.svelte';
	import { useQueryClient } from '@tanstack/svelte-query';
	import * as Dialog from '$lib/components/ui/dialog';
	import Button from '@/components/ui/button/button.svelte';
	import { setLoading } from '@/hooks/loading';

	const queryClient = useQueryClient();

	let fields: DefaultType[] = [
		{
			label: 'Name',
			type: 'text',
			placeholder: 'Enter your name',
			id: 'name',
			key: 'name',
			value: '',
			errorMessage: '',
			options: {
				canFilter: true
			},
			validation: {
				required: false
			}
		},
		{
			label: 'Description',
			type: 'textarea',
			placeholder: 'Enter a brief description',
			id: 'description',
			key: 'description',
			value: '',
			errorMessage: '',
			options: {
				canFilter: false
			},
			validation: {
				required: true
			}
		}
	];

	// form state
	let name = '';
	let description = '';
	let selectedId = '';

	// data state
	let data: any = [];

	async function handleSubmit() {
		setLoading(true, "Loading...");
		if (selectedId) {
			await fetch('/api/categories', {
				method: 'PUT',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					name: name,
					description: description,
					id: selectedId
				})
			});
		} else {
			await fetch('/api/categories', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					name: name,
					description: description
				})
			});
		}
		setLoading(false);
		// Invalidate and refetch
		queryClient.invalidateQueries({ queryKey: ['categories'] });

		return {
			success: true,
			data: fields,
			message: 'Data ' + (selectedId ? 'updated' : 'created') + ' successfully'
		};
	}

	async function handleDelete(id: string | number | null): Promise<{
		success: boolean;
		data?: unknown;
		error?: string;
		message?: string;
		description?: string;
	}> {
		if (id === null) {
			return {
				success: false,
				error: 'No ID provided',
				message: 'Failed to delete form'
			};
		}

		setLoading(true, "Loading...");
		const res = await fetch(`/api/categories`, {
			method: 'DELETE',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ id })
		});
		setLoading(false);

		if (!res.ok) {
			const errorData = await res.json();
			console.error('Error deleting form:', errorData);
			return {
				success: false,
				error: errorData.error || 'Unknown error',
				message: 'Failed to delete form'
			};
		}

		const responseData = await res.json();

		queryClient.invalidateQueries({ queryKey: ['categories'] });
		return {
			success: true,
			data: responseData.data,
			message: responseData.message || 'Form deleted successfully',
			description: responseData.description
		};
	}

	const fetchData = async (page?: number, limit?: number, filter?: Filter) => {
		let filterParams = '';
		if (filter?.key) {
			filterParams = `&key=${filter.key}&keywords=${encodeURIComponent(filter.keyWords)}`;
		}
		const res = await fetcherClient({
			method: 'GET',
			url: `/api/categories`,
			queryParams: {
				page: page?.toString() || '1',
				limit: limit?.toString() || '10',
				...(filter?.key ? { key: filter.key, keywords: filter.keyWords } : {})
			}
		});
		return res;
	};

	// state custom components
	let openFormCreate = false;
	let openFormUpdate = false;
	let openFormDetail = false;
	let openDelete = false;
</script>

{#if openFormCreate}
	<!-- Custom Create Form -->
	<FormInput
		type="create"
		bind:name
		bind:description
		{handleSubmit}
		bind:openForm={openFormCreate}
	/>
{:else if openFormUpdate}
	<!-- Custom Update Form -->
	<FormInput type="edit" bind:name bind:description {handleSubmit} bind:openForm={openFormUpdate} />
{:else if openFormDetail}
	<!-- Custom Detail Form -->
	<div class="mb-4 rounded-t-md border">
		<div class="w-full rounded-t-md bg-blue-400 p-4 text-white">
			<h2 class="mb-2 text-xl font-bold">Custom Detail</h2>
		</div>

		<p class="p-4 text-sm">Name: {name}</p>

		<div class="flex w-full justify-end p-4" on:click={() => (openFormDetail = false)}>
			<button class="rounded-md bg-gray-300 px-4 py-2 text-sm text-black hover:bg-gray-500">
				Back
			</button>
		</div>
	</div>
{:else}
	{#if openDelete}
		<Dialog.Root open={openDelete} onOpenChange={(open) => (openDelete = open)}>
			<Dialog.Content>
				<Dialog.Header>
					<Dialog.Title>Delete Confirmation</Dialog.Title>
				</Dialog.Header>
				<Dialog.Description>Are you sure you want to delete this entry?</Dialog.Description>

				<Dialog.Footer>
					<Button
						onclick={() => {
							openDelete = false;
							handleDelete(selectedId);
						}}
						variant="destructive"
					>
						Delete
					</Button>
					<Button onclick={() => (openDelete = false)}>Cancel</Button>
				</Dialog.Footer>
			</Dialog.Content>
		</Dialog.Root>
	{/if}
	<div class="p-4">
		<DynamicCrud
			{fields}
			onGetData={fetchData}
			dataKey="categories"
			customComponent={{
				create: true, // custom component for create action
				update: true, // custom component for update action
				delete: false, // custom component for delete action
				detail: true // custom component for detail action
			}}
			customActions={{
				// add custom function here
			}}
			customProcess={true}
			processComponent={ProcessButton}
			onUpdate={(id) => {
				openFormUpdate = true;
			}}
			onCreate={() => {
				name = '';
				description = '';
				openFormCreate = true;
			}}
			onDeleteSubmit={handleDelete}
			onDetail={(id) => {
				openFormDetail = true;
			}}
			onDelete={(id) => {
				openDelete = true;
			}}
			{data}
			on:rowSelect={(event) => {
				// on this event
				// you can get selected row data from <DynamicCrud />
				const selectedRow = event.detail;
				selectedId = selectedRow.id;
				name = selectedRow.name;
				description = selectedRow.description;
			}}
		/>
	</div>
{/if}
