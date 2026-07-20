import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';

export default function PasienDashboard() {
    const { user } = useAuth();
    const [rekamMedisList, setRekamMedisList] = useState([]);
    const [pembayaranList, setPembayaranList] = useState([]);

    useEffect(() => {
        Promise.all([
            axios.get('/api/rekam-medis'),
            axios.get('/api/pembayarans'),
        ]).then(([rm, pb]) => {
            setRekamMedisList(rm.data.data.slice(0, 3));
            setPembayaranList(pb.data.data.slice(0, 3));
        }).catch(console.error);
    }, []);

    return (
        <div className="layout">
            <Sidebar />
            <main className="main">
                <div className="page-header">
                    <h1>Halo, {user?.name} 👋</h1>
                    <p>Berikut ringkasan riwayat kesehatan Anda.</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div className="card">
                        <div className="card-header"><h3>Riwayat Kunjungan</h3></div>
                        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {rekamMedisList.length === 0 ? (
                                <p style={{ color: '#9ca3af', fontSize: '13px' }}>Belum ada riwayat kunjungan.</p>
                            ) : rekamMedisList.map(r => (
                                <div key={r.id} style={{ padding: '12px', background: '#f9fafb', borderRadius: '8px' }}>
                                    <div style={{ fontWeight: 600, fontSize: '13px' }}>{r.tanggal_periksa}</div>
                                    <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>{r.keluhan}</div>
                                    <div style={{ fontSize: '12px', color: '#2563eb', marginTop: '2px' }}>dr. {r.nama_dokter}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header"><h3>Status Pembayaran</h3></div>
                        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {pembayaranList.length === 0 ? (
                                <p style={{ color: '#9ca3af', fontSize: '13px' }}>Belum ada data pembayaran.</p>
                            ) : pembayaranList.map(p => (
                                <div key={p.id} style={{ padding: '12px', background: '#f9fafb', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <div style={{ fontWeight: 600, fontSize: '13px' }}>Rp {p.total?.toLocaleString('id-ID')}</div>
                                        <div style={{ fontSize: '12px', color: '#6b7280' }}>{p.tanggal_bayar || 'Belum dibayar'}</div>
                                    </div>
                                    <span className={`badge ${p.status === 'lunas' ? 'badge-success' : 'badge-warning'}`}>
                                        {p.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}