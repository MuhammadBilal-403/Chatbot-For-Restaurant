"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, RefreshCw, ShoppingBag } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Order } from '@/types';
import { cn } from '@/lib/utils';

import ProtectedRoute from '@/components/ProtectedRoute';

export default function Dashboard() {
    return (
        <ProtectedRoute roleRequired="admin">
            <DashboardContent />
        </ProtectedRoute>
    );
}

function DashboardContent() {
    // ... existing content moved here ...
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/orders');
            const data = await res.json();
            if (Array.isArray(data)) {
                setOrders(data);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
        const interval = setInterval(fetchOrders, 5000); // Poll every 5s
        return () => clearInterval(interval);
    }, []);

    // Stats
    const totalRevenue = orders.reduce((acc, o) => acc + (o.status !== 'cancelled' ? (o.totalAmount || 0) : 0), 0);
    const totalOrders = orders.length;
    const activeOrders = orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled').length;

    // Chart Data (Orders per status)
    const chartData = [
        { name: 'Pending', count: orders.filter(o => o.status === 'pending').length },
        { name: 'Confirmed', count: orders.filter(o => o.status === 'confirmed').length },
        { name: 'Completed', count: orders.filter(o => o.status === 'completed').length },
        { name: 'Cancelled', count: orders.filter(o => o.status === 'cancelled').length },
    ];

    return (
        <div className="min-h-screen bg-muted/20 p-8">
            <div className="max-w-7xl mx-auto space-y-8">

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                        <p className="text-muted-foreground">Overview of restaurant performance and live orders.</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <Link href="/" className="text-sm font-medium hover:underline flex items-center gap-1">
                            <ArrowLeft size={16} /> Back to Home
                        </Link>
                        <button
                            onClick={fetchOrders}
                            className="p-2 bg-background border rounded hover:bg-accent transition-colors"
                        >
                            <RefreshCw size={20} className={cn(loading && "animate-spin")} />
                        </button>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card title="Total Revenue" value={`PKR ${totalRevenue.toFixed(2)}`} icon={<ShoppingBag className="text-green-500" />} />
                    <Card title="Total Orders" value={totalOrders.toString()} icon={<ShoppingBag className="text-blue-500" />} />
                    <Card title="Active Orders" value={activeOrders.toString()} icon={<ShoppingBag className="text-orange-500" />} />
                </div>

                <div className="grid gap-4 md:grid-cols-7 lg:grid-cols-7">

                    {/* Chart */}
                    <div className="col-span-4 bg-card border rounded-xl p-6 shadow-sm">
                        <h3 className="font-semibold mb-4">Order Status Distribution</h3>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                                    <YAxis fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                                    <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px' }} />
                                    <Bar dataKey="count" fill="currentColor" radius={[4, 4, 0, 0]} className="fill-primary" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Recent Orders List */}
                    <div className="col-span-3 bg-card border rounded-xl p-6 shadow-sm overflow-hidden flex flex-col">
                        <h3 className="font-semibold mb-4">Recent Orders</h3>
                        <div className="flex-1 overflow-y-auto space-y-4">
                            {orders.length === 0 ? (
                                <p className="text-muted-foreground text-sm">No orders yet.</p>
                            ) : (
                                orders.slice(0, 10).map((order) => (
                                    <OrderCard
                                        key={order.id}
                                        order={order}
                                        onStatusUpdate={fetchOrders}
                                    />
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function Card({ title, value, icon }: { title: string, value: string, icon: React.ReactNode }) {
    return (
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm p-6">
            <div className="flex flex-row items-center justify-between space-y-0 pb-2">
                <h3 className="tracking-tight text-sm font-medium">{title}</h3>
                {icon}
            </div>
            <div className="text-2xl font-bold">{value}</div>
        </div>
    );
}

function OrderCard({ order, onStatusUpdate }: { order: Order, onStatusUpdate: () => void }) {
    const [isUpdating, setIsUpdating] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState<string>(order.status);

    const handleStatusChange = async (newStatus: string) => {
        setIsUpdating(true);
        try {
            const response = await fetch(`/api/orders/${order.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });

            if (response.ok) {
                setSelectedStatus(newStatus);
                onStatusUpdate(); // Refresh orders
            } else {
                alert('Failed to update order status');
            }
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Error updating order status');
        } finally {
            setIsUpdating(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed': return 'bg-green-100 text-green-800 border-green-200';
            case 'completed': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
            default: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        }
    };

    return (
        <div className="p-4 bg-muted/50 rounded-lg border space-y-3">
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="font-medium text-sm">{order.customerDetail}</p>
                    <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleString()}</p>
                    <div className="mt-2 text-xs text-muted-foreground">
                        {order.items.map((item: any, idx: number) => (
                            <div key={idx}>• {item.name} x{item.quantity}</div>
                        ))}
                    </div>
                </div>
                <div className="text-right">
                    <p className="font-bold text-sm">PKR {(order.totalAmount || 0).toFixed(2)}</p>
                </div>
            </div>

            <div className="flex items-center gap-2">
                <label className="text-xs font-medium">Status:</label>
                <select
                    value={selectedStatus}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    disabled={isUpdating}
                    className={cn(
                        "text-xs font-semibold px-3 py-1 rounded-full border cursor-pointer disabled:opacity-50",
                        getStatusColor(selectedStatus)
                    )}
                >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                </select>
                {isUpdating && <span className="text-xs text-muted-foreground">Updating...</span>}
            </div>
        </div>
    );
}
