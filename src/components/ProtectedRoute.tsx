"use client";

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';

export default function ProtectedRoute({ children, roleRequired }: { children: React.ReactNode, roleRequired?: 'admin' | 'customer' }) {
    const { user, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading && !user) {
            router.push('/login');
        } else if (!isLoading && user && roleRequired && user.role !== roleRequired) {
            if (user.role === 'customer') router.push('/'); // Admin trying to access, redirect to home
            // if customer trying to access admin, effectively they get bounced or unauthorized
            if (roleRequired === 'admin' && user.role !== 'admin') {
                alert("Access Denied: Admins Only");
                router.push('/');
            }
        }
    }, [user, isLoading, router, roleRequired]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="animate-spin text-primary" size={48} />
            </div>
        );
    }

    if (!user) return null;

    return <>{children}</>;
}
