"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';

export interface CartItem {
    cartId: string; // Unique ID in cart (to handle same item added multiple times differently if needed, or just combine)
    id: string; // Menu Item ID
    name: string;
    price: number;
    quantity: number;
    image?: string;
}

interface CartContextType {
    items: CartItem[];
    addItem: (item: Omit<CartItem, 'cartId'>) => void;
    removeItem: (cartId: string) => void;
    updateQuantity: (cartId: string, quantity: number) => void;
    clearCart: () => void;
    total: number;
    itemCount: number;
    isOpen: boolean;
    toggleCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([]);
    const [isOpen, setIsOpen] = useState(false);

    // Load cart from local storage? Optional. Let's skip persistence for MVP speed or add it later.

    const addItem = (newItem: Omit<CartItem, 'cartId'>) => {
        console.log('Adding item to cart:', newItem);
        setItems(prev => {
            // Check if item already exists
            const existing = prev.find(i => i.name === newItem.name);
            if (existing) {
                const updated = prev.map(i => i.name === newItem.name ? { ...i, quantity: i.quantity + newItem.quantity } : i);
                console.log('Updated existing item, new cart:', updated);
                return updated;
            }
            const newCart = [...prev, { ...newItem, cartId: uuidv4() }];
            console.log('Added new item, new cart:', newCart);
            return newCart;
        });
        setIsOpen(true); // Open cart when item added
    };

    const removeItem = (cartId: string) => {
        setItems(prev => prev.filter(i => i.cartId !== cartId));
    };

    const updateQuantity = (cartId: string, quantity: number) => {
        if (quantity < 1) {
            removeItem(cartId);
            return;
        }
        setItems(prev => prev.map(i => i.cartId === cartId ? { ...i, quantity } : i));
    };

    const clearCart = () => setItems([]);
    const toggleCart = () => setIsOpen(prev => !prev);

    const total = items.reduce((acc, item) => {
        const itemTotal = Number(item.price) * Number(item.quantity);
        console.log(`Item: ${item.name}, Price: ${item.price}, Qty: ${item.quantity}, Subtotal: ${itemTotal}`);
        return acc + itemTotal;
    }, 0);
    const itemCount = items.reduce((acc, item) => acc + Number(item.quantity), 0);

    console.log('Cart Total:', total, 'Item Count:', itemCount);

    return (
        <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, total, itemCount, isOpen, toggleCart }}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => {
    const context = useContext(CartContext);
    if (undefined === context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};
