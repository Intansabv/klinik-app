import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';
import { useNavigate } from 'react-router-dom';

export default function DokterRekamMedis() {
    const navigate = useNavigate();
    const [data, setData] = useState([]);
    const [detail, setDetail] = useState(null);
    const [search, setSearch] = useState('');

    useEffect(() => {
        axios.get('/api/rekam-medis').then(r => setData(r.data.data));
    }, []);

    const filtered = data.filter(d => d.nama_pasien?.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="layout">
            <Sidebar />
            <main className="main">
                <div className="page-header">
                    <h1>Rekam Medis Saya</h1>
                    <p>Daftar rekam medis yang pernah Anda buat.</p>
                </div>

                <div className="card">
                    <div className="card-header">
                        <input className="form-control" style={{ width: '260px' }} placeholder="Cari nama pasien..." value={search} onChange={e => setSearch(e.target.value)} />
                        <button className="btn btn-primary" onClick={() => navigate('/dokter/rekam-medis/buat')}>+ Buat Rekam Medis</button>
                    </div>
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>#</th><th>Pasien</th><th>Tgl Periksa</th><th>Keluhan</th><th>Diagnosa</th><th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.length === 0 ? (
                                    <tr><td colSpan={6} className="empty-state">Belum ada rekam medis.</td></tr>
                                ) : filtered.map((d, i) => (
                                    <tr key={d.id}>
                                        <td>{i + 1}</td>
                                        <td><strong>{d.nama_pasien}</strong></td>
                                        <td>{d.tanggal_periksa}</td>
                                        <td>{d.keluhan}</td>
                                        <td>{d.diagnosa || '-'}</td>
                                        <td><button className="btn btn-secondary btn-sm" onClick={() => setDetail(d)}>Detail</button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>

            {detail && (
                <div className="modal-overlay" onClick={() => setDetail(null)}>
                    <div className="modal" style={{ maxWidth: '580px' }} onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Detail — {detail.nama_pasien}</h3>
                            <button onClick={() => setDetail(null)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#9ca3af' }}>×</button>
                        </div>
                        <div className="modal-body">
                            <p style={{ fontSize: '13px', marginBottom: '4px' }}><strong>Tanggal:</strong> {detail.tanggal_periksa}</p>
                            <p style={{ fontSize: '13px', marginBottom: '4px' }}><strong>Keluhan:</strong> {detail.keluhan}</p>
                            <p style={{ fontSize: '13px', marginBottom: '12px' }}><strong>Diagnosa:</strong> {detail.diagnosa || '-'}</p>
                            {detail.resep_obat?.length > 0 && (
                                <>
                                    <div style={{ fontSize: '11px', fontWeight: 600, color: '#9ca3af', marginBottom: '6px' }}>RESEP OBAT</div>
                                    {detail.resep_obat.map(r => (
                                        <div key={r.id} style={{ padding: '8px 12px', background: '#f9fafb', borderRadius: '6px', marginBottom: '6px', fontSize: '13px' }}>
                                            <strong>{r.nama_obat}</strong> — {r.jumlah} {r.satuan} — {r.instruksi}
                                        </div>
                                    ))}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}