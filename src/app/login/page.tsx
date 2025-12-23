"use client";

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { User, ShieldCheck, ChefHat } from 'lucide-react';

export default function LoginPage() {
    const { login } = useAuth();
    const [role, setRole] = useState<'customer' | 'admin'>('customer');
    const [name, setName] = useState('');
    const [password, setPassword] = useState(''); // Only for admin logic mockup

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (role === 'admin' && password !== 'admin123') {
            alert('Invalid Admin Password (use admin123)');
            return;
        }
        const finalName = role === 'admin' ? 'Admin User' : (name || 'Valued Guest');
        login(finalName, role);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-muted/20 p-4">
            <div className="bg-background w-full max-w-md p-8 rounded-xl shadow-2xl border border-border">
                <div className="text-center mb-8">
                    <div className="mx-auto h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary">
                        {role === 'customer' ? <User size={32} /> : <ShieldCheck size={32} />}
                    </div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
                        Welcome Back
                    </h1>
                    <p className="text-muted-foreground mt-2">Please login to continue to Smart Bites</p>
                </div>

                {/* Role Toggle */}
                <div className="flex bg-muted rounded-lg p-1 mb-6">
                    <button
                        onClick={() => setRole('customer')}
                        className={`flex-1 py-2 rounded-md font-medium transition-all ${role === 'customer' ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                        Customer
                    </button>
                    <button
                        onClick={() => setRole('admin')}
                        className={`flex-1 py-2 rounded-md font-medium transition-all ${role === 'admin' ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                        Admin
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {role === 'customer' && (
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Your Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your name"
                                className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-primary/50 outline-none bg-background"
                            />
                        </div>
                    )}

                    {role === 'admin' && (
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Admin Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter admin password"
                                className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-primary/50 outline-none bg-background"
                            />
                        </div>
                    )}

                    <button
                        type="submit"
                        className="w-full py-3 bg-primary text-primary-foreground font-bold rounded-lg hover:opacity-90 transition-opacity"
                    >
                        {role === 'customer' ? 'Start Ordering' : 'Access Dashboard'}
                    </button>
                </form>
            </div>
        </div>
    );
}
