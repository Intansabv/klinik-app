import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';

export default function AdminRekamMedis() {
    const [data, setData] = useState([]);
    const [detail, setDetail] = useState(null);
    const [search, setSearch] = useState('');

    useEffect(() => {
        axios.get('/api/rekam-medis').then(r => setData(r.data.data));
    }, []);

    const filtered = data.filter(d =>
        d.nama_pasien?.toLowerCase().includes(search.toLowerCase()) ||
        d.nama_dokter?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="layout">
            <Sidebar />
            <main className="main">
                <div className="page-header">
                    <h1>Rekam Medis</h1>
                    <p>Lihat seluruh rekam medis pasien klinik.</p>
                </div>

                <div className="card">
                    <div className="card-header">
                        <input className="form-control" style={{ width: '260px' }} placeholder="Cari pasien / dokter..." value={search} onChange={e => setSearch(e.target.value)} />
                    </div>
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Pasien</th>
                                    <th>Dokter</th>
                                    <th>Tgl Periksa</th>
                                    <th>Keluhan</th>
                                    <th>Status Bayar</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.length === 0 ? (
                                    <tr><td colSpan={7} className="empty-state">Belum ada rekam medis.</td></tr>
                                ) : filtered.map((d, i) => (
                                    <tr key={d.id}>
                                        <td>{i + 1}</td>
                                        <td><strong>{d.nama_pasien}</strong></td>
                                        <td>{d.nama_dokter}</td>
                                        <td>{d.tanggal_periksa}</td>
                                        <td style={{ maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.keluhan}</td>
                                        <td>
                                            {d.pembayaran ? (
                                                <span className={`badge ${d.pembayaran.status === 'lunas' ? 'badge-success' : 'badge-warning'}`}>
                                                    {d.pembayaran.status}
                                                </span>
                                            ) : <span className="badge" style={{ background: '#f3f4f6', color: '#9ca3af' }}>Belum ada</span>}
                                        </td>
                                        <td>
                                            <button className="btn btn-secondary btn-sm" onClick={() => setDetail(d)}>Detail</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>

            {detail && (
                <div className="modal-overlay" onClick={() => setDetail(null)}>
                    <div className="modal" style={{ maxWidth: '620px' }} onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Detail Rekam Medis</h3>
                            <button onClick={() => setDetail(null)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#9ca3af' }}>×</button>
                        </div>
                        <div className="modal-body">
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                                <div><div style={{ fontSize: '11px', color: '#9ca3af', fontWeight: 600 }}>PASIEN</div><div style={{ fontWeight: 600 }}>{detail.nama_pasien}</div></div>
                                <div><div style={{ fontSize: '11px', color: '#9ca3af', fontWeight: 600 }}>DOKTER</div><div>{detail.nama_dokter}</div></div>
                                <div><div style={{ fontSize: '11px', color: '#9ca3af', fontWeight: 600 }}>TGL PERIKSA</div><div>{detail.tanggal_periksa}</div></div>
                                <div><div style={{ fontSize: '11px', color: '#9ca3af', fontWeight: 600 }}>DIAGNOSA</div><div>{detail.diagnosa || '-'}</div></div>
                            </div>
                            <div style={{ marginBottom: '12px' }}>
                                <div style={{ fontSize: '11px', color: '#9ca3af', fontWeight: 600, marginBottom: '4px' }}>KELUHAN</div>
                                <div style={{ fontSize: '13px' }}>{detail.keluhan}</div>
                            </div>
                            {detail.catatan && (
                                <div style={{ marginBottom: '12px' }}>
                                    <div style={{ fontSize: '11px', color: '#9ca3af', fontWeight: 600, marginBottom: '4px' }}>CATATAN</div>
                                    <div style={{ fontSize: '13px' }}>{detail.catatan}</div>
                                </div>
                            )}

                            {detail.resep_obat?.length > 0 && (
                                <div>
                                    <div style={{ fontSize: '11px', color: '#9ca3af', fontWeight: 600, marginBottom: '8px' }}>RESEP OBAT</div>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                                        <thead>
                                            <tr style={{ background: '#f9fafb' }}>
                                                <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: '11px', color: '#9ca3af' }}>Obat</th>
                                                <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: '11px', color: '#9ca3af' }}>Jumlah</th>
                                                <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: '11px', color: '#9ca3af' }}>Instruksi</th>
                                                <th style={{ padding: '8px 12px', textAlign: 'right', fontSize: '11px', color: '#9ca3af' }}>Subtotal</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {detail.resep_obat.map(r => (
                                                <tr key={r.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                                    <td style={{ padding: '8px 12px' }}>{r.nama_obat}</td>
                                                    <td style={{ padding: '8px 12px' }}>{r.jumlah} {r.satuan}</td>
                                                    <td style={{ padding: '8px 12px', color: '#6b7280' }}>{r.instruksi}</td>
                                                    <td style={{ padding: '8px 12px', textAlign: 'right' }}>Rp {r.subtotal?.toLocaleString('id-ID')}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {detail.pembayaran && (
                                <div style={{ marginTop: '16px', padding: '12px', background: '#f9fafb', borderRadius: '8px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                                        <span style={{ color: '#6b7280' }}>Biaya Periksa</span>
                                        <span>Rp {detail.pembayaran.biaya_periksa?.toLocaleString('id-ID')}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginTop: '4px' }}>
                                        <span style={{ color: '#6b7280' }}>Biaya Obat</span>
                                        <span>Rp {detail.pembayaran.biaya_obat?.toLocaleString('id-ID')}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 700, marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #e5e7eb' }}>
                                        <span>Total</span>
                                        <span>Rp {detail.pembayaran.total?.toLocaleString('id-ID')}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}