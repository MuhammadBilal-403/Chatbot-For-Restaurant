import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
    try {
        const orders = db.getOrders();
        return NextResponse.json(orders);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { items, totalAmount, customerDetail, status } = body;

        // Basic validation
        if (!items || items.length === 0) {
            return NextResponse.json({ error: 'No items in order' }, { status: 400 });
        }

        const newOrder = db.createOrder({
            id: uuidv4(),
            items,
            totalAmount,
            status: status || 'pending',
            customerDetail,
            createdAt: new Date().toISOString()
        });

        return NextResponse.json(newOrder, { status: 201 });
    } catch (error) {
        console.error('Order Error:', error);
        return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
    }
}
