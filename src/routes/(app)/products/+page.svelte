<script lang="ts">
	import DynamicCrud from '../../../components/DynamicCRUD.svelte';
	import { fetcherClient } from '../../../helpers/fetcher.client';
	import ProcessButton from './components/process.button.svelte';
	import FormInput from './components/form.input.svelte';
	import { useQueryClient } from '@tanstack/svelte-query';
	import * as Dialog from '$lib/components/ui/dialog';
	import Button from '@/components/ui/button/button.svelte';
	import { setLoading } from '@/hooks/loading';
	import { showToast } from '../../../stores/toast';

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
			label: 'Price',
			type: 'numeric',
			placeholder: 'Enter the price',
			id: 'price',
			key: 'price',
			value: '',
			errorMessage: '',
			options: {
				canFilter: true
			},
			validation: {
				required: true
			}
		},
		{
			label: 'Category',
			type: 'select',
			placeholder: 'Select a category',
			id: 'category',
			key: 'category',
			value: '',
			errorMessage: '',
			options: {
				hideTable: true
			},
			validation: {
				required: true
			}
		},
		{
			label: 'Image',
			type: 'file',
			placeholder: 'Upload an image',
			id: 'image',
			key: 'image',
			value: '',
			errorMessage: '',
			options: {
				hideTable: true
			},
			validation: {
				required: true
			}
		},
		{
			label: 'Category',
			type: 'text',
			placeholder: 'Enter category',
			id: 'categoryName',
			key: 'categoryName',
			value: '',
			errorMessage: '',
			options: {
				hideInput: true,
				canFilter: true
			},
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
	let price = '';
	let category = '';
	let image : FileList | null = null;
	let imageUrl = '';
	let selectedId = '';

	// data state
	let data: any = [];

	async function handleSubmit() {
		setLoading(true, 'Loading...');
		if (selectedId) {

			const formData = new FormData();
			formData.append('name', name);
			formData.append('description', description);
			formData.append('price', price);
			formData.append('category', category);
			formData.append('id', selectedId);

			if (image) {
				formData.append('image', image[0]);
			}

			await fetch('/api/products', {
				method: 'PUT',
				body: formData
			});
		} else {
			const formData = new FormData();
			formData.append('name', name);
			formData.append('description', description);
			formData.append('price', price);
			formData.append('category', category);

			if (image) {
				formData.append('image', image[0]);
			}
			
			const response = await fetch('/api/products', {
				method: 'POST',
				body: formData
			});			

			if (!response.ok) {
				let errorData;

				try {
					errorData = await response.json();
				} catch (error) {
					errorData = { error: 'Failed to parse error response' };
				}
				
				console.error('Error creating form:', errorData);
				setLoading(false);

				showToast('Error', errorData.error || 'Unknown error', 'error');
				return {
					success: false,
					error: errorData.error || 'Unknown error',
					message: 'Failed to create form'
				};
			}
		}
		setLoading(false);
		// Invalidate and refetch
		queryClient.invalidateQueries({ queryKey: ['products'] });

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

		setLoading(true, 'Loading...');
		const res = await fetch(`/api/products`, {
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

		queryClient.invalidateQueries({ queryKey: ['products'] });
		showToast('Success', 'Form deleted successfully', 'success');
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
			url: `/api/products`,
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
	let openDelete = false;
</script>

{#if openFormCreate}
	<!-- Custom Create Form -->
	<FormInput
		type="create"
		bind:name
		bind:description
		bind:price
		bind:category
		bind:image
		{handleSubmit}
		bind:openForm={openFormCreate}
	/>
{:else if openFormUpdate}
	<!-- Custom Update Form -->
	<FormInput
		type="edit"
		bind:name
		bind:description
		bind:price
		bind:category
		bind:image
		bind:imageUrl
		{handleSubmit}
		bind:openForm={openFormUpdate}
	/>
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
			dataKey="products"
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
			onDelete={(id) => {
				openDelete = true;
			}}
			{data}
			on:rowSelect={(event) => {
				// on this event
				// you can get selected row data from <DynamicCrud />
				const selectedRow = event.detail;
				console.log('Selected Row:', selectedRow);
				
				selectedId = selectedRow.id;
				name = selectedRow.name;
				description = selectedRow.description;
				price = selectedRow.price;
				category = selectedRow.category;
				imageUrl = selectedRow.image;
			}}
		/>
	</div>
{/if}
