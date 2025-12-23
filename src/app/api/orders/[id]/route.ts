import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { status } = await req.json();
        const { id: orderId } = await params;

        if (!status || !orderId) {
            return NextResponse.json({ error: 'Missing status or order ID' }, { status: 400 });
        }

        const updated = db.updateOrderStatus(orderId, status);

        if (updated) {
            return NextResponse.json({ success: true, order: updated });
        } else {
            return NextResponse.json({ error: 'Order not found' }, { status: 404 });
        }
    } catch (error) {
        console.error('Update order status error:', error);
        return NextResponse.json({ error: 'Failed to update order status' }, { status: 500 });
    }
}
