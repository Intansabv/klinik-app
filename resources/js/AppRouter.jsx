import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';

// Admin
import AdminDashboard from './pages/admin/Dashboard';
import AdminDokter from './pages/admin/Dokter';
import AdminPasien from './pages/admin/Pasien';
import AdminObat from './pages/admin/Obat';
import AdminRekamMedis from './pages/admin/RekamMedis';
import AdminPembayaran from './pages/admin/Pembayaran';

// Dokter
import DokterDashboard from './pages/dokter/Dashboard';
import DokterRekamMedis from './pages/dokter/RekamMedis';
import BuatRekamMedis from './pages/dokter/BuatRekamMedis';
import DokterObat from './pages/dokter/Obat';

// Pasien
import PasienDashboard from './pages/pasien/Dashboard';
import PasienRekamMedis from './pages/pasien/RekamMedis';
import PasienPembayaran from './pages/pasien/Pembayaran';

export default function AppRouter() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/" element={<Navigate to="/login" replace />} />

                    {/* Admin */}
                    <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
                    <Route path="/admin/dokter" element={<ProtectedRoute roles={['admin']}><AdminDokter /></ProtectedRoute>} />
                    <Route path="/admin/pasien" element={<ProtectedRoute roles={['admin']}><AdminPasien /></ProtectedRoute>} />
                    <Route path="/admin/obat" element={<ProtectedRoute roles={['admin']}><AdminObat /></ProtectedRoute>} />
                    <Route path="/admin/rekam-medis" element={<ProtectedRoute roles={['admin']}><AdminRekamMedis /></ProtectedRoute>} />
                    <Route path="/admin/pembayaran" element={<ProtectedRoute roles={['admin']}><AdminPembayaran /></ProtectedRoute>} />

                    {/* Dokter */}
                    <Route path="/dokter/dashboard" element={<ProtectedRoute roles={['dokter']}><DokterDashboard /></ProtectedRoute>} />
                    <Route path="/dokter/rekam-medis" element={<ProtectedRoute roles={['dokter']}><DokterRekamMedis /></ProtectedRoute>} />
                    <Route path="/dokter/rekam-medis/buat" element={<ProtectedRoute roles={['dokter']}><BuatRekamMedis /></ProtectedRoute>} />
                    <Route path="/dokter/obat" element={<ProtectedRoute roles={['dokter']}><DokterObat /></ProtectedRoute>} />

                    {/* Pasien */}
                    <Route path="/pasien/dashboard" element={<ProtectedRoute roles={['pasien']}><PasienDashboard /></ProtectedRoute>} />
                    <Route path="/pasien/rekam-medis" element={<ProtectedRoute roles={['pasien']}><PasienRekamMedis /></ProtectedRoute>} />
                    <Route path="/pasien/pembayaran" element={<ProtectedRoute roles={['pasien']}><PasienPembayaran /></ProtectedRoute>} />

                    <Route path="/unauthorized" element={
                        <div style={{ textAlign: 'center', padding: '80px', color: '#9ca3af' }}>
                            <h2>403 — Akses Ditolak</h2>
                            <p>Anda tidak memiliki izin mengakses halaman ini.</p>
                        </div>
                    } />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}