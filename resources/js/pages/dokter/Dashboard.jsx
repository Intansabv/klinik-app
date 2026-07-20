import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function DokterDashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [rekamMedisList, setRekamMedisList] = useState([]);

    useEffect(() => {
        axios.get('/api/rekam-medis').then(r => {
            setRekamMedisList(r.data.data.slice(0, 5));
        }).catch(console.error);
    }, []);

    return (
        <div className="layout">
            <Sidebar />
            <main className="main">
                <div className="page-header">
                    <h1>Dashboard Dokter</h1>
                    <p>Selamat datang, {user?.name}</p>
                </div>

                <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                    <button className="btn btn-primary" onClick={() => navigate('/dokter/rekam-medis/buat')}>
                        + Buat Rekam Medis Baru
                    </button>
                </div>

                <div className="card">
                    <div className="card-header"><h3>Rekam Medis Terbaru</h3></div>
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Pasien</th>
                                    <th>Tanggal</th>
                                    <th>Keluhan</th>
                                    <th>Diagnosa</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rekamMedisList.length === 0 ? (
                                    <tr><td colSpan={4} style={{ textAlign: 'center', color: '#9ca3af' }}>Belum ada data</td></tr>
                                ) : rekamMedisList.map(r => (
                                    <tr key={r.id}>
                                        <td>{r.nama_pasien}</td>
                                        <td>{r.tanggal_periksa}</td>
                                        <td>{r.keluhan}</td>
                                        <td>{r.diagnosa || '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
}