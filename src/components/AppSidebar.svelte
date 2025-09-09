<script lang="ts">
	import * as Sidebar from '$lib/components/ui/sidebar';
	import * as Dropdown from '$lib/components/ui/dropdown-menu';
	import {
		Rocket,
		User,
		CreditCard,
		Bell,
		LogOut,
		Package2,
		ChevronRight,
		BoxIcon,
		ShoppingBasket,
		LayoutDashboard
	} from '@lucide/svelte';
	import * as Avatar from '$lib/components/ui/avatar';
	import * as Collapsible from '$lib/components/ui/collapsible';
	import { page } from '$app/stores';
	import AppLink from './AppLink.svelte';
	import NavLink from './NavLink.svelte';
	import { showToast } from '../stores/toast';
	import { goto } from '$app/navigation';
	import { user } from '../helpers/user';

	async function handleLogout() {
		try {
			await fetch('/api/auth/logout', {
				method: 'POST'
			});
			goto('/signin');
			showToast('Success', 'Logged out successfully', 'success');
		} catch (error) {
			showToast('Error', 'Failed to log out', 'error');
		}
	}

	// Menu items.
	const items = [
		{
			title: 'Dashboard',
			url: '/',
			icon: LayoutDashboard
		},
		{
			title: 'Inventory',
			url: '#',
			icon: Package2,
			subMenu: [
				{
					icon: BoxIcon,
					title: 'Products',
					url: '/products'
				},
				{
					icon: BoxIcon,
					title: 'Categories',
					url: '/categories'
				}
			]
		},
		{
			title: 'Orders',
			url: '/orders',
			icon: ShoppingBasket
		}
	];

	let openMenus: Record<string, boolean> = {};

	// Gunakan $page.url.pathname agar currentPath selalu reactive
	$: currentPath = $page.url.pathname;

	// Fungsi untuk cek apakah subMenu aktif
	const isSubActive = (subItem: { url: string }) => subItem.url === currentPath;
	// Fungsi untuk cek apakah group menu aktif
	const isGroupActive = (item: (typeof items)[number]) =>
		item.subMenu?.some((subItem) => isSubActive(subItem));

	function toggleMenu(item: (typeof items)[number]) {
		const isOpen = openMenus[item.title] ?? false;
		openMenus = { ...openMenus, [item.title]: !isOpen };
	}

	$: {
		let clone = { ...openMenus };
		for (const item of items) {
			if (item.subMenu && !(item.title in clone)) {
				clone[item.title] = isGroupActive(item) ?? false;
			}
		}
		openMenus = clone;
	}
</script>

<Sidebar.Root>
	<div class="flex h-full flex-col justify-between bg-gradient-to-br from-blue-500 to-indigo-700 text-white">
		<Sidebar.Header>
			<div class="w-full py-3">
				<Dropdown.DropdownMenu>
					<Dropdown.DropdownMenuTrigger class="w-full">
						<div
							class="flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-2 transition hover:bg-gray-200"
						>
							<div class="flex items-center gap-3">
								<div class="rounded-md bg-blue-600 p-2">
									<Package2 class="h-5 w-5 text-white" />
								</div>
								<div class="flex flex-col text-left">
									<span class="text-sm font-medium">SvelteEcm</span>
									<span class="text-xs text-gray-200">dashboard</span>
								</div>
							</div>
							<div class="">
								<svg
									class="h-4 w-4 -rotate-90"
									fill="none"
									stroke="currentColor"
									stroke-width={2}
									viewBox="0 0 24 24"
								>
									<path d="M19 9l-7 7-7-7" />
								</svg>
							</div>
						</div>
					</Dropdown.DropdownMenuTrigger>

					<Dropdown.DropdownMenuContent
						side="top"
						align="end"
						class="ml-[50%] w-64  border border-gray-200 bg-white"
					>
						<Dropdown.DropdownMenuLabel class="flex items-center gap-3 px-2 py-1.5">
							<div class="rounded-md bg-blue-600 p-2">
								<Package2 class="h-5 w-5 text-white" />
							</div>
							<div>
								<p class="text-sm font-medium">Svelte Ecommerce</p>
								<p class="text-xs text-gray-400">Dashboard Admin</p>
							</div>
						</Dropdown.DropdownMenuLabel>
						<Dropdown.DropdownMenuSeparator />
						<Dropdown.DropdownMenuItem>
							<Rocket class="mr-2 h-4 w-4" />
							Upgrade to Pro
						</Dropdown.DropdownMenuItem>
						<Dropdown.DropdownMenuItem>
							<User class="mr-2 h-4 w-4" />
							Account
						</Dropdown.DropdownMenuItem>
						<Dropdown.DropdownMenuItem>
							<CreditCard class="mr-2 h-4 w-4" />
							Billing
						</Dropdown.DropdownMenuItem>
						<Dropdown.DropdownMenuItem>
							<Bell class="mr-2 h-4 w-4" />
							Notifications
						</Dropdown.DropdownMenuItem>
						<Dropdown.DropdownMenuSeparator />
						<Dropdown.DropdownMenuItem onclick={handleLogout}>
							<LogOut class="mr-2 h-4 w-4" />
							Log out
						</Dropdown.DropdownMenuItem>
					</Dropdown.DropdownMenuContent>
				</Dropdown.DropdownMenu>
			</div>
		</Sidebar.Header>
		<Sidebar.Content>
			<Sidebar.Group>
				<Sidebar.GroupLabel class="text-gray-200">Application</Sidebar.GroupLabel>
				<Sidebar.GroupContent>
					<Sidebar.Menu class="group/collapsible select-none">
						{#each items as item (item.title)}
							{#if item.subMenu}
								<Collapsible.Root>
									<Collapsible.CollapsibleTrigger
										class="w-full text-sm"
										onclick={() => toggleMenu(item)}
									>
										<Sidebar.SidebarMenuItem class="group w-full select-none">
											<Sidebar.SidebarMenuButton class="w-full">
												<div
													class="flex w-full cursor-pointer items-center gap-1 text-sm select-none"
												>
													<item.icon class="size-5" />
													<span class="flex w-full items-center justify-between">
														{item.title}
														<ChevronRight
															class={`h-4 w-4 transition-transform duration-200 
															${openMenus[item.title] ? 'rotate-90' : ''}
														`}
														/>
													</span>
												</div>
											</Sidebar.SidebarMenuButton>
										</Sidebar.SidebarMenuItem>
									</Collapsible.CollapsibleTrigger>
									<Collapsible.CollapsibleContent>
										<Sidebar.MenuSub>
											{#each item.subMenu as subItem}
												<Sidebar.MenuSubItem
													class={`w-full rounded-md p-2 hover:bg-gray-100 hover:text-black ${currentPath === subItem.url ? 'bg-gray-100 text-black' : ''}`}
												>
													<AppLink href={subItem.url}>
														<NavLink {subItem} />
													</AppLink>
												</Sidebar.MenuSubItem>
											{/each}
										</Sidebar.MenuSub>
									</Collapsible.CollapsibleContent>
								</Collapsible.Root>
							{:else}
								<Sidebar.MenuItem>
									<Sidebar.MenuButton class={`w-full rounded-md p-2 hover:bg-gray-100 hover:text-black ${currentPath === item.url ? 'bg-gray-100 text-black' : ''}`}>
										{#snippet child({ props })}
											<a href={item.url} {...props}>
												<item.icon />
												<span>{item.title}</span>
											</a>
										{/snippet}
									</Sidebar.MenuButton>
								</Sidebar.MenuItem>
							{/if}
						{/each}
					</Sidebar.Menu>
				</Sidebar.GroupContent>
			</Sidebar.Group>
		</Sidebar.Content>
		<!-- Footer -->
		<Sidebar.Footer>
			<div class="w-full py-3">
				<Dropdown.DropdownMenu>
					<Dropdown.DropdownMenuTrigger class="w-full">
						<div
							class="flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-2 transition hover:bg-gray-200"
						>
							<div class="flex items-center gap-3">
								<Avatar.Avatar class="h-8 w-8 rounded-md">
									<Avatar.AvatarImage src="https://github.com/shadcn.png" alt="avatar" />
									<Avatar.AvatarFallback>SH</Avatar.AvatarFallback>
								</Avatar.Avatar>
								<div class="flex flex-col text-left">
									<span class="text-sm font-medium">{$user.username}</span>
									<span class="text-xs text-gray-200">{$user.email}</span>
								</div>
							</div>
							<div class="">
								<svg
									class="h-4 w-4 -rotate-90"
									fill="none"
									stroke="currentColor"
									stroke-width={2}
									viewBox="0 0 24 24"
								>
									<path d="M19 9l-7 7-7-7" />
								</svg>
							</div>
						</div>
					</Dropdown.DropdownMenuTrigger>

					<Dropdown.DropdownMenuContent
						side="top"
						align="end"
						class="ml-[50%] w-64  border border-gray-200 bg-white"
					>
						<Dropdown.DropdownMenuLabel class="flex items-center gap-3 px-2 py-1.5">
							<Avatar.Avatar class="h-8 w-8">
								<Avatar.AvatarImage src="https://github.com/shadcn.png" alt="avatar" />
								<Avatar.AvatarFallback>SH</Avatar.AvatarFallback>
							</Avatar.Avatar>
							<div>
								<p class="text-sm font-medium">{$user.username}</p>
								<p class="text-xs text-gray-400">{$user.email}</p>
							</div>
						</Dropdown.DropdownMenuLabel>
						<Dropdown.DropdownMenuSeparator />
						<Dropdown.DropdownMenuItem>
							<Rocket class="mr-2 h-4 w-4" />
							Upgrade to Pro
						</Dropdown.DropdownMenuItem>
						<Dropdown.DropdownMenuItem>
							<User class="mr-2 h-4 w-4" />
							Account
						</Dropdown.DropdownMenuItem>
						<Dropdown.DropdownMenuItem>
							<CreditCard class="mr-2 h-4 w-4" />
							Billing
						</Dropdown.DropdownMenuItem>
						<Dropdown.DropdownMenuItem>
							<Bell class="mr-2 h-4 w-4" />
							Notifications
						</Dropdown.DropdownMenuItem>
						<Dropdown.DropdownMenuSeparator />
						<Dropdown.DropdownMenuItem onclick={handleLogout}>
							<LogOut class="mr-2 h-4 w-4" />
							Log out
						</Dropdown.DropdownMenuItem>
					</Dropdown.DropdownMenuContent>
				</Dropdown.DropdownMenu>
			</div>
		</Sidebar.Footer>
	</div>
</Sidebar.Root>
