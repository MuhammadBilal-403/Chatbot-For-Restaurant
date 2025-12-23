"use client";

import { useAuth } from '@/context/AuthContext';
import Cart from '@/components/Cart';
import { LogIn, LogOut } from 'lucide-react';
import Link from 'next/link';
import MenuDisplay from '@/components/MenuDisplay';
import ChatWidget from '@/components/ChatWidget'; // Ensure this uses default export

export default function ClientHome({ menuItems }: { menuItems: any[] }) {
    const { user, logout } = useAuth();

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-background to-muted/20 relative overflow-hidden">

            {/* Background decoration */}
            <div className="absolute inset-0 z-0 opacity-10 bg-[radial-gradient(#4b5563_1px,transparent_1px)] [background-size:16px_16px]"></div>

            {/* Auth Header */}
            <div className="absolute top-4 right-4 z-20">
                {user ? (
                    <div className="flex items-center gap-4">
                        <span className="text-sm font-medium">Hi, {user.name}</span>
                        <button onClick={logout} className="p-2 hover:bg-accent rounded-full" title="Logout">
                            <LogOut size={20} />
                        </button>
                    </div>
                ) : (
                    <Link href="/login" className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:opacity-90">
                        <LogIn size={16} /> Login
                    </Link>
                )}
            </div>

            <main className="z-10 text-center px-4 max-w-4xl">
                <h1 className="text-6xl font-extrabold tracking-tight bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent mb-6 drop-shadow-sm">
                    Spice & Grill
                </h1>
                <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto italic">
                    "Taste the Tradition, Feel the Grill."
                </p>

                <div className="flex gap-4 justify-center flex-wrap">
                    {user?.role === 'admin' && (
                        <Link
                            href="/dashboard"
                            className="px-8 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity"
                        >
                            View Admin Dashboard
                        </Link>
                    )}

                    {user ? (
                        <MenuDisplay items={menuItems} />
                    ) : (
                        <Link href="/login" className="px-8 py-3 rounded-full border border-input bg-background hover:bg-accent hover:text-accent-foreground transition-colors">
                            Login to View Menu
                        </Link>
                    )}
                </div>
            </main>

            {/* Only show chat & cart if logged in */}
            {user && (
                <>
                    <ChatWidget />
                    <Cart />
                </>
            )}
        </div>
    );
}
