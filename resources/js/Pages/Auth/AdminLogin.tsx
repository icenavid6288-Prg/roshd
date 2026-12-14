import type { ReactNode } from 'react';
import Login from './Login';

export default function AdminLogin() {
    return <Login requiredRole="admin" nextPath="/admin" isAdminLogin={true} />;
}

AdminLogin.layout = (page: ReactNode) => page;
