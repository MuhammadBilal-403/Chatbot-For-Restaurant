"use client";

import { useState } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface MenuItem {
    id: string;
    name: string;
    category: string;
    price: number;
    description: string;
    image?: string;
}

interface MenuDisplayProps {
    items: MenuItem[];
}

export default function MenuDisplay({ items }: MenuDisplayProps) {
    const [isOpen, setIsOpen] = useState(false);

    // Group items by category
    const categories = Array.from(new Set(items.map(item => item.category)));
    const groupedItems = categories.map(cat => ({
        name: cat,
        items: items.filter(item => item.category === cat)
    }));

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="px-8 py-3 rounded-full border border-input bg-background hover:bg-accent hover:text-accent-foreground transition-colors font-medium"
            >
                View Menu
            </button>

            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        />

                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-5xl max-h-[90vh] bg-background rounded-xl shadow-2xl overflow-hidden flex flex-col"
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between p-6 border-b">
                                <div>
                                    <h2 className="text-2xl font-bold">Our Menu</h2>
                                    <p className="text-muted-foreground">Delicious choices for every taste</p>
                                </div>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-2 hover:bg-muted rounded-full transition-colors"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            {/* Scrollable Content */}
                            <div className="overflow-y-auto p-6 flex-1">
                                <div className="space-y-10">
                                    {groupedItems.map((category) => (
                                        <section key={category.name}>
                                            <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-primary">
                                                <span className="h-6 w-1 bg-primary rounded-full"></span>
                                                {category.name}
                                            </h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                                {category.items.map((item) => (
                                                    <div key={item.id} className="group bg-card border rounded-lg overflow-hidden hover:shadow-lg transition-all">
                                                        <div className="aspect-video relative overflow-hidden bg-muted">
                                                            {item.image ? (
                                                                <img
                                                                    src={item.image}
                                                                    alt={item.name}
                                                                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                                                                />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                                                    <span>No Image</span>
                                                                </div>
                                                            )}
                                                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-12">
                                                                <span className="text-white font-bold">PKR {item.price}</span>
                                                            </div>
                                                        </div>
                                                        <div className="p-4">
                                                            <h4 className="font-bold text-lg mb-1">{item.name}</h4>
                                                            <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </section>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
}
