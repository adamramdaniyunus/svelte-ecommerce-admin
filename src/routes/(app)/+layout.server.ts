import { fetcherClient } from '../../helpers/fetcher.client';

export async function load({ locals, fetch }) {
    // here u can fetch data like sidebar menu
    // const sidebarMenu = await fetchSidebarMenuData();

    const { data } = await fetcherClient(
        {
            method: 'GET',
            url: '/api/user/me'
        },
        { fetch }
    );

    return {
        user: data || null
        // sidebarMenu
    };
}
