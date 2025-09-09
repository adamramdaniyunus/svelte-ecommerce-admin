<script lang="ts">
	import Button from '@/components/ui/button/button.svelte';
	import { showToast } from '../../../../stores/toast';
	import { EyeIcon, PenIcon, PlusIcon, TrashIcon } from '@lucide/svelte';

	/**
	 * props will be passed from dynamicCrud component
	 * if u want passed another props, u must add here and update the dynamicCrud component
	 */
	export let selectedRow: { id: string; name: string; description: string } = { id: '', name: '', description: '' };

	export let onDetail: (id:string) => void = () => {};
	export let onUpdate: () => void = () => {};
	export let onDelete: () => void = () => {};
</script>

<div class="flex gap-4">
	<Button variant="secondary" disabled={!selectedRow} class="bg-indigo-500 text-white" onclick={() => onDetail(selectedRow.id)}>
		<EyeIcon /> Detail
	</Button>

	<Button
		variant="secondary"
		class="bg-red-500 text-white"
		onclick={onDelete}
		disabled={!selectedRow}
	>
		<TrashIcon /> Delete
	</Button>
</div>
