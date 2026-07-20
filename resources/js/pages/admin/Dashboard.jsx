import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState({ dokter: 0, pasien: 0, obat: 0, belumBayar: 0 });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [dokters, pasiens, obats, bayar] = await Promise.all([
                    axios.get('/api/dokters'),
                    axios.get('/api/pasiens'),
                    axios.get('/api/obats'),
                    axios.get('/api/pembayarans'),
                ]);
                const belum = bayar.data.data.filter(p => p.status === 'belum').length;
                setStats({
                    dokter: dokters.data.data.length,
                    pasien: pasiens.data.data.length,
                    obat: obats.data.data.length,
                    belumBayar: belum,
                });
            } catch (e) { console.error(e); }
        };
        fetchStats();
    }, []);

    const cards = [
        { label: 'Total Dokter', value: stats.dokter, color: '#eff6ff', icon: '👨‍⚕️' },
        { label: 'Total Pasien', value: stats.pasien, color: '#f0fdf4', icon: '🧑‍🤝‍🧑' },
        { label: 'Jenis Obat', value: stats.obat, color: '#fefce8', icon: '💊' },
        { label: 'Belum Bayar', value: stats.belumBayar, color: '#fff1f2', icon: '💳' },
    ];

    return (
        <div className="layout">
            <Sidebar />
            <main className="main">
                <div className="page-header">
                    <h1>Dashboard Admin</h1>
                    <p>Selamat datang, {user?.name} — {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>

                <div className="stats-grid">
                    {cards.map(c => (
                        <div className="stat-card" key={c.label}>
                            <div className="stat-icon" style={{ background: c.color, fontSize: '18px' }}>{c.icon}</div>
                            <div className="stat-value">{c.value}</div>
                            <div className="stat-label">{c.label}</div>
                        </div>
                    ))}
                </div>

                <div className="card">
                    <div className="card-header"><h3>Panduan Penggunaan</h3></div>
                    <div className="card-body">
                        <ol style={{ paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '8px', color: '#4b5563', fontSize: '13px', lineHeight: '1.6' }}>
                            <li>Input data <strong>Dokter</strong> dan buat akun login mereka via menu Data Dokter.</li>
                            <li>Daftarkan <strong>Pasien</strong> baru yang datang berobat via menu Data Pasien.</li>
                            <li>Dokter login dan membuat <strong>Rekam Medis</strong> beserta resep obat.</li>
                            <li>Proses <strong>Pembayaran</strong> setelah pasien selesai diperiksa.</li>
                        </ol>
                    </div>
                </div>
            </main>
        </div>
    );
}