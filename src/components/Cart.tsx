"use client";

import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { ShoppingCart, X, Plus, Minus, Trash2, ShoppingBag, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

export default function Cart() {
    const { items, total, itemCount, isOpen, toggleCart, updateQuantity, removeItem, clearCart } = useCart();
    const { user } = useAuth();
    const [isCheckingOut, setIsCheckingOut] = useState(false);

    const handleCheckout = async () => {
        setIsCheckingOut(true);

        // Calculate total to ensure it's correct
        const calculatedTotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        // Clean items - remove cartId and only send necessary fields
        const cleanItems = items.map(item => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price
        }));

        console.log('Checkout Data:', {
            items: cleanItems,
            totalAmount: calculatedTotal,
            customerDetail: user?.name || "Guest"
        });

        try {
            const response = await fetch('/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    items: cleanItems,
                    totalAmount: calculatedTotal,
                    customerDetail: user?.name || "Guest",
                    status: 'pending'
                })
            });

            if (response.ok) {
                const order = await response.json();
                console.log('Order created:', order);
                alert(`Order Placed Successfully! Total: PKR ${calculatedTotal.toFixed(2)}`);
                clearCart();
                toggleCart();
            } else {
                const error = await response.json();
                console.error('Order failed:', error);
                alert('Failed to place order. Please try again.');
            }
        } catch (e) {
            console.error('Checkout error:', e);
            alert('Error placing order.');
        } finally {
            setIsCheckingOut(false);
        }
    };

    return (
        <>
            {/* Floating Toggle Button */}
            {itemCount > 0 && (
                <button
                    onClick={toggleCart}
                    className="fixed bottom-6 left-6 h-14 w-14 rounded-full bg-accent text-accent-foreground shadow-lg flex items-center justify-center transition-transform hover:scale-105 z-50 border border-primary/20"
                >
                    <ShoppingCart size={24} />
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold h-6 w-6 rounded-full flex items-center justify-center border-2 border-background">
                        {itemCount}
                    </span>
                </button>
            )}

            {/* Cart Drawer */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={toggleCart}
                            className="fixed inset-0 bg-black/50 z-[60] backdrop-blur-sm"
                        />
                        {/* Drawer */}
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            className="fixed top-0 right-0 h-full w-full max-w-md bg-background shadow-2xl z-[70] p-6 flex flex-col"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold flex items-center gap-2">
                                    <ShoppingCart /> Your Bill
                                </h2>
                                <button onClick={toggleCart} className="p-2 hover:bg-muted rounded-full">
                                    <X size={24} />
                                </button>
                            </div>

                            {/* Items List */}
                            <div className="flex-1 overflow-y-auto space-y-4">
                                {items.length === 0 ? (
                                    <div className="text-center text-muted-foreground py-10">
                                        <p>Your cart is empty.</p>
                                        <p className="text-sm">Add some delicious items from the menu!</p>
                                    </div>
                                ) : (
                                    items.map((item) => (
                                        <div key={item.cartId} className="flex items-center gap-4 bg-muted/30 p-4 rounded-lg border">
                                            {item.image && (
                                                <img src={item.image} alt={item.name} className="h-16 w-16 object-cover rounded-md" />
                                            )}
                                            <div className="flex-1">
                                                <h4 className="font-semibold">{item.name}</h4>
                                                <p className="text-sm text-muted-foreground">PKR {item.price}</p>
                                            </div>
                                            <div className="flex flex-col items-end gap-2">
                                                <div className="flex items-center gap-2 bg-background rounded-md border px-1">
                                                    <button onClick={() => updateQuantity(item.cartId, item.quantity - 1)} className="p-1 hover:text-red-500"><Minus size={14} /></button>
                                                    <span className="text-sm w-4 text-center">{item.quantity}</span>
                                                    <button onClick={() => updateQuantity(item.cartId, item.quantity + 1)} className="p-1 hover:text-green-500"><Plus size={14} /></button>
                                                </div>
                                                <button onClick={() => removeItem(item.cartId)} className="text-muted-foreground hover:text-red-500">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            {/* Footer */}
                            <div className="mt-6 border-t pt-4 space-y-4">
                                <div className="flex justify-between text-lg font-bold">
                                    <span>Total</span>
                                    <span>PKR {total}</span>
                                </div>
                                <button
                                    onClick={handleCheckout}
                                    disabled={items.length === 0 || isCheckingOut}
                                    className="w-full py-4 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {isCheckingOut ? 'Processing...' : 'Checkout & Place Order'}
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}
