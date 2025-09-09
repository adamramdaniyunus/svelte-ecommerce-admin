<script lang="ts">
	import Button from '@/components/ui/button/button.svelte';
	import { showToast } from '../../../../stores/toast';
	import { EyeIcon, PenIcon, PlusIcon, TrashIcon } from '@lucide/svelte';

	/**
	 * props will be passed from dynamicCrud component
	 * if u want passed another props, u must add here and update the dynamicCrud component
	 */
	export let selectedRow: Record<string, unknown> = {};

	export let onCreate: () => void = () => {};
	export let onUpdate: () => void = () => {};
	export let onDelete: () => void = () => {};
</script>

<div class="flex gap-4">
	<Button variant="secondary" class="bg-indigo-500 text-white" onclick={onCreate}>
		<PlusIcon /> Add New
	</Button>

	<Button
		variant="secondary"
		class="bg-yellow-500 text-white"
		onclick={onUpdate}
		disabled={!selectedRow}
	>
		<PenIcon /> Update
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
