<script lang="ts">
	import DynamicCrud from '../../../components/DynamicCRUD.svelte';
	import { fetcherClient } from '../../../helpers/fetcher.client';
	import ProcessButton from './components/process.button.svelte';
	import { useQueryClient } from '@tanstack/svelte-query';
	import * as Dialog from '$lib/components/ui/dialog';
	import Button from '@/components/ui/button/button.svelte';
	import { setLoading } from '@/hooks/loading';
	import DetailOrder from './components/detail.order.svelte';

	const queryClient = useQueryClient();

	let fields: DefaultType[] = [
		{
			label: 'Status',
			type: 'text',
			placeholder: 'Enter order status',
			id: 'status',
			key: 'status',
			value: '',
			errorMessage: '',
			options: {
				canFilter: true
			},
			validation: {
				required: false
			},
			formatter: {
				pending: {
					label: 'Pending',
					class: 'inline-flex items-center justify-center rounded-sm text-xs bg-amber-100 px-2.5 py-0.5 text-emerald-700'
				},
				shipped: {
					label: 'Shipped',
					class: 'inline-flex items-center justify-center rounded-sm text-xs bg-amber-100 px-2.5 py-0.5 text-emerald-700'
				},
				completed: {
					label: 'Completed',
					class: 'inline-flex items-center justify-center rounded-sm text-xs bg-emerald-100 px-2.5 py-0.5 text-emerald-700'
				},
				delivered: {
					label: 'Delivered',
					class: 'inline-flex items-center justify-center rounded-sm text-xs bg-amber-100 px-2.5 py-0.5 text-emerald-700'
				},
				cancelled: {
					label: 'Cancelled',
					class: 'inline-flex items-center justify-center rounded-sm text-xs bg-red-100 px-2.5 py-0.5 text-emerald-700'
				}
			}
		},
		{
			label: 'Quantity',
			type: 'number',
			placeholder: 'Enter order quantity',
			id: 'quantity',
			key: 'quantity',
			value: '',
			errorMessage: '',
			options: {
				canFilter: false
			},
			validation: {
				required: true
			}
		},
		{
			label: 'Name Customer',
			type: 'text',
			placeholder: 'Enter customer name',
			id: 'userName',
			key: 'userName',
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
			label: 'Email Customer',
			type: 'text',
			placeholder: 'Enter customer email',
			id: 'userEmail',
			key: 'userEmail',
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
			label: 'Total Amount',
			type: 'numeric',
			placeholder: 'Enter total amount',
			id: 'totalAmount',
			key: 'totalAmount',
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
	let productDetail: any = null;
	let errorDetail: any = null;

	// data state
	let data: any = [];

	async function handleSubmit() {
		setLoading(true, 'Loading...');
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

		setLoading(true, 'Loading...');
		const res = await fetch(`/api/orders`, {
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
			url: `/api/orders`,
			queryParams: {
				page: page?.toString() || '1',
				limit: limit?.toString() || '10',
				...(filter?.key ? { key: filter.key, keywords: filter.keyWords } : {})
			}
		});
		return res;
	};

	// state custom components
	let openFormDetail = false;
	let openDelete = false;
</script>

{#if openFormDetail}
	<Dialog.Root open={openFormDetail} onOpenChange={(open) => (openFormDetail = open)}>
		<Dialog.Content class="max-h-[90vh] overflow-auto sm:max-w-[1025px]">
			<DetailOrder {productDetail} {errorDetail} />

			<Dialog.Footer>
				<Button onclick={() => (openFormDetail = false)}>Close</Button>
			</Dialog.Footer>
		</Dialog.Content>
	</Dialog.Root>
{/if}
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
		dataKey="orders"
		customComponent={{
			create: true, // custom component for create action
			update: true, // custom component for update action
			delete: false, // custom component for delete action
			detail: true // custom component for detail action
		}}
		customActions={{
			onDetail: async (id: string) => {
				try {
					setLoading(true, 'Load detail order, please wait...');
					const response = await fetcherClient({
						method: 'GET',
						url: `/api/orders/detail/${id}`
					});
					if (response.data) {
						productDetail = response.data;
					}

					console.log(response);
				} catch (error: unknown) {
					console.error('Error fetching product details:', error);
					productDetail = null;
					errorDetail =
						(error as Error).message || 'Failed to load product details. Please try again later.';
				} finally {
					setLoading(false);
				}
				openFormDetail = true;
			}
		}}
		customProcess={true}
		processComponent={ProcessButton}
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
