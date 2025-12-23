import fs from 'fs';
import path from 'path';
import { DatabaseSchema, MenuItem, Order, OrderStatus } from '@/types';

const DB_PATH = path.join(process.cwd(), 'src/db/data.json');

// Interface used internally for reading the JSON, might differ from the app's internal types
interface RawDB {
    kb: {
        menu: {
            categories: {
                name: string;
                items: { id: string; name: string; price: number; description?: string; image?: string }[];
            }[];
        };
        faq?: { question: string; answer: string }[];
    }[];
    orders: Order[];
}

function readDb(): any {
    try {
        if (!fs.existsSync(DB_PATH)) {
            return { kb: {}, orders: [] };
        }
        const data = fs.readFileSync(DB_PATH, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading DB:', error);
        return { kb: {}, orders: [] };
    }
}

function writeDb(data: any) {
    try {
        fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('Error writing DB:', error);
    }
}

export const db = {
    getMenu: (): MenuItem[] => {
        const data = readDb();
        const categories = data.kb?.menu?.categories || [];
        const flattenedMenu: MenuItem[] = [];

        // Flatten categories into a single list
        categories.forEach((cat: any) => {
            cat.items.forEach((item: any) => {
                flattenedMenu.push({
                    id: item.id,
                    name: item.name,
                    category: cat.name,
                    price: item.price,
                    description: item.description || `Delicious ${item.name} from our ${cat.name} section.`,
                    image: item.image
                });
            });
        });

        return flattenedMenu;
    },

    getFAQs: () => {
        const data = readDb();
        return data.kb?.faq || [];
    },

    getRestaurantInfo: () => {
        const data = readDb();
        return data.kb?.restaurant_info || {};
    },

    getOrders: (): Order[] => {
        const data = readDb();
        return (data.orders || []).sort((a: Order, b: Order) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },

    getOrder: (id: string): Order | undefined => {
        const data = readDb();
        return (data.orders || []).find((o: Order) => o.id === id);
    },

    createOrder: (order: Order): Order => {
        const data = readDb();
        if (!data.orders) data.orders = [];
        data.orders.push(order);
        writeDb(data);
        return order;
    },

    updateOrderStatus: (id: string, status: OrderStatus): Order | null => {
        const data = readDb();
        if (!data.orders) return null;

        const orderIndex = data.orders.findIndex((o: Order) => o.id === id);
        if (orderIndex === -1) return null;

        data.orders[orderIndex].status = status;
        writeDb(data);
        return data.orders[orderIndex];
    }
};
