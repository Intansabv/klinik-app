import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';

export default function PasienPembayaran() {
    const [data, setData] = useState([]);

    useEffect(() => {
        axios.get('/api/pembayarans').then(r => setData(r.data.data));
    }, []);

    return (
        <div className="layout">
            <Sidebar />
            <main className="main">
                <div className="page-header">
                    <h1>Pembayaran Saya</h1>
                    <p>Status tagihan pemeriksaan Anda.</p>
                </div>

                <div className="card">
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Biaya Periksa</th>
                                    <th>Biaya Obat</th>
                                    <th>Total</th>
                                    <th>Status</th>
                                    <th>Tgl Bayar</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.length === 0 ? (
                                    <tr><td colSpan={6} className="empty-state">Belum ada data pembayaran.</td></tr>
                                ) : data.map((d, i) => (
                                    <tr key={d.id}>
                                        <td>{i + 1}</td>
                                        <td>Rp {d.biaya_periksa?.toLocaleString('id-ID')}</td>
                                        <td>Rp {d.biaya_obat?.toLocaleString('id-ID')}</td>
                                        <td><strong>Rp {d.total?.toLocaleString('id-ID')}</strong></td>
                                        <td><span className={`badge ${d.status === 'lunas' ? 'badge-success' : 'badge-warning'}`}>{d.status}</span></td>
                                        <td>{d.tanggal_bayar || '-'}</td>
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