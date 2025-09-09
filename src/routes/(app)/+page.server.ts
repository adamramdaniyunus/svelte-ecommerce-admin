import { fetcherClient } from '../../helpers/fetcher.client';

export async function load({ locals, fetch }) {
    // here u can fetch data like sidebar menu
    // const sidebarMenu = await fetchSidebarMenuData();
const { data } = await fetcherClient(
        {
            method: 'GET',
            url: '/api/summary'
        },
        { fetch }
    );

const {data: newOrderData} = await fetcherClient(
        {
            method: 'GET',
            url: '/api/summary/new-order'
        },
        { fetch }
    );

    return {
        summary: data || null,
        newOrders: newOrderData || null
        // sidebarMenu
    };
}
