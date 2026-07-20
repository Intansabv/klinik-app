import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const icons = {
    dashboard: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
    dokter: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    pasien: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
    obat: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"/></svg>,
    rekam: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>,
    bayar: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>,
    logout: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
};

const menuByRole = {
    admin: [
        { label: 'Dashboard', path: '/admin/dashboard', icon: icons.dashboard },
        { label: 'Data Dokter', path: '/admin/dokter', icon: icons.dokter },
        { label: 'Data Pasien', path: '/admin/pasien', icon: icons.pasien },
        { label: 'Data Obat', path: '/admin/obat', icon: icons.obat },
        { label: 'Rekam Medis', path: '/admin/rekam-medis', icon: icons.rekam },
        { label: 'Pembayaran', path: '/admin/pembayaran', icon: icons.bayar },
    ],
    dokter: [
        { label: 'Dashboard', path: '/dokter/dashboard', icon: icons.dashboard },
        { label: 'Rekam Medis', path: '/dokter/rekam-medis', icon: icons.rekam },
        { label: 'Data Obat', path: '/dokter/obat', icon: icons.obat },
    ],
    pasien: [
        { label: 'Dashboard', path: '/pasien/dashboard', icon: icons.dashboard },
        { label: 'Rekam Medis Saya', path: '/pasien/rekam-medis', icon: icons.rekam },
        { label: 'Pembayaran Saya', path: '/pasien/pembayaran', icon: icons.bayar },
    ],
};

const roleLabel = { admin: 'Administrator', dokter: 'Dokter', pasien: 'Pasien' };

export default function Sidebar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const menus = menuByRole[user?.role] || [];

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div className="sidebar">
            <div className="sidebar-brand">
                <h2>🏥 Klinik App</h2>
                <p>{user?.name}</p>
            </div>

            <nav className="sidebar-nav">
                <span className="nav-label">{roleLabel[user?.role]}</span>
                {menus.map(m => (
                    <NavLink
                        key={m.path}
                        to={m.path}
                        className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                    >
                        {m.icon}{m.label}
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                <button className="nav-item" onClick={handleLogout} style={{ color: '#ef4444' }}>
                    {icons.logout} Keluar
                </button>
            </div>
        </div>
    );
}