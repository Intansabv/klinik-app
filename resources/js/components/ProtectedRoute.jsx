import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, roles }) {
    const { user, loading } = useAuth();

    if (loading) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
            <p style={{ color: '#6b7280' }}>Memuat...</p>
        </div>
    );

    if (!user) return <Navigate to="/login" replace />;

    if (roles && !roles.includes(user.role)) return <Navigate to="/unauthorized" replace />;

    return children;
}