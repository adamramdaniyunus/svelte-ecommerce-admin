<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import {
		Chart,
		BarController,
		BarElement,
		LineController,
		LineElement,
		PointElement,
		CategoryScale,
		LinearScale,
		Tooltip,
		Legend
	} from 'chart.js';

	export let data: { _id: string; revenue: number, orders: number }[] = [];

	let chartCanvas: HTMLCanvasElement;
	let chartInstance: Chart;


	import type { ChartData } from 'chart.js';
	
	$: formattedData = {
		labels: data.map((d) => {
			return new Date(d._id).toLocaleDateString('en-GB', { month: 'short' });
		}),
		datasets: [
			{
				type: 'line' as const,
				label: 'Orders',
				data: data.map((d) => d.orders),
				borderColor: '#10b981',
				backgroundColor: 'rgba(16,185,129,0.2)',
				fill: false,
				yAxisID: 'y'
			},
			{
				type: 'bar' as const,
				label: 'Revenue',
				data: data.map((d) => d.revenue),
				backgroundColor: '#6366f1',
				yAxisID: 'y1'
			},
		]
	} as ChartData<'bar' | 'line', number[], string>;


	onMount(() => {
		Chart.register(BarController, BarElement, LineController, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend);
		const ctx = chartCanvas.getContext('2d');
		if (!ctx) return;

		chartInstance = new Chart(ctx, {
			type: 'bar', // tipe utama, dataset bisa campuran
			data: formattedData,
			options: {
				responsive: true,
				plugins: {
					legend: { display: true },
					tooltip: { enabled: true }
				},
				scales: {
					y: {
						type: 'linear',
						position: 'left',
						title: { display: true, text: 'Sales' }
					},
					y1: {
						type: 'linear',
						position: 'right',
						grid: { drawOnChartArea: false },
						title: { display: true, text: 'Revenue' }
					}
				}
			}
		});
	});

	$: if (chartInstance && formattedData) {
		chartInstance.data.labels = formattedData.labels;
		chartInstance.data.datasets[0].data = formattedData.datasets[0].data;
		chartInstance.data.datasets[1].data = formattedData.datasets[1].data;
		chartInstance.update();
	}

	onDestroy(() => {
		if (chartInstance) {
			chartInstance.destroy();
		}
	});
</script>

<canvas bind:this={chartCanvas}></canvas>
