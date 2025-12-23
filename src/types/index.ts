export interface MenuItem {
    id: string;
    name: string;
    category: string;
    price: number;
    description: string;
    image?: string;
}

export interface OrderItem {
    id: string; // SKU or Menu Item ID
    name: string;
    quantity: number;
    price: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'completed' | 'cancelled';

export interface Order {
    id: string;
    items: OrderItem[];
    totalAmount: number;
    status: OrderStatus;
    customerDetail: string; // Could be just a name/table number for now
    createdAt: string;
}

export interface DatabaseSchema {
    menu: MenuItem[];
    orders: Order[];
}
