import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';

export default function DokterObat() {
    const [data, setData] = useState([]);
    const [search, setSearch] = useState('');

    useEffect(() => {
        axios.get('/api/obats').then(r => setData(r.data.data));
    }, []);

    const filtered = data.filter(d =>
        d.nama_obat.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="layout">
            <Sidebar />
            <main className="main">
                <div className="page-header">
                    <h1>Daftar Obat</h1>
                    <p>Referensi stok obat yang tersedia untuk diresepkan.</p>
                </div>

                <div className="card">
                    <div className="card-header">
                        <input
                            className="form-control"
                            style={{ width: '260px' }}
                            placeholder="Cari nama obat..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Nama Obat</th>
                                    <th>Satuan</th>
                                    <th>Stok</th>
                                    <th>Harga Satuan</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.length === 0 ? (
                                    <tr><td colSpan={5} className="empty-state">Tidak ada data obat.</td></tr>
                                ) : filtered.map((d, i) => (
                                    <tr key={d.id}>
                                        <td>{i + 1}</td>
                                        <td><strong>{d.nama_obat}</strong></td>
                                        <td>{d.satuan}</td>
                                        <td>
                                            <span className={`badge ${d.stok < 10 ? 'badge-warning' : 'badge-success'}`}>
                                                {d.stok} {d.stok < 10 ? '⚠️' : ''}
                                            </span>
                                        </td>
                                        <td>Rp {Number(d.harga).toLocaleString('id-ID')}</td>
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