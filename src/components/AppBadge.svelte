<script lang="ts">
	export let data : { label: string; className: string };
	const { label, className } = data;
</script>

<span class={`${className}`}>{@html label}</span>
