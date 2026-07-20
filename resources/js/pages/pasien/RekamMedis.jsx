import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';

export default function PasienRekamMedis() {
    const [data, setData] = useState([]);
    const [detail, setDetail] = useState(null);

    useEffect(() => {
        axios.get('/api/rekam-medis').then(r => setData(r.data.data));
    }, []);

    return (
        <div className="layout">
            <Sidebar />
            <main className="main">
                <div className="page-header">
                    <h1>Riwayat Rekam Medis</h1>
                    <p>Seluruh riwayat pemeriksaan Anda di klinik ini.</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {data.length === 0 ? (
                        <div className="card"><div className="card-body empty-state"><p>Belum ada riwayat pemeriksaan.</p></div></div>
                    ) : data.map(d => (
                        <div key={d.id} className="card" style={{ cursor: 'pointer' }} onClick={() => setDetail(d)}>
                            <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <div style={{ fontWeight: 600, fontSize: '14px' }}>{d.tanggal_periksa}</div>
                                    <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '2px' }}>{d.keluhan}</div>
                                    <div style={{ fontSize: '12px', color: '#2563eb', marginTop: '2px' }}>{d.nama_dokter} · {d.diagnosa || 'Diagnosa belum diisi'}</div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    {d.pembayaran ? (
                                        <span className={`badge ${d.pembayaran.status === 'lunas' ? 'badge-success' : 'badge-warning'}`}>{d.pembayaran.status}</span>
                                    ) : <span className="badge" style={{ background: '#f3f4f6', color: '#9ca3af' }}>Belum ada tagihan</span>}
                                    <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px' }}>Klik untuk detail →</div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </main>

            {detail && (
                <div className="modal-overlay" onClick={() => setDetail(null)}>
                    <div className="modal" style={{ maxWidth: '560px' }} onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Detail Kunjungan</h3>
                            <button onClick={() => setDetail(null)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#9ca3af' }}>×</button>
                        </div>
                        <div className="modal-body">
                            <p style={{ fontSize: '13px', marginBottom: '6px' }}><strong>Tanggal:</strong> {detail.tanggal_periksa}</p>
                            <p style={{ fontSize: '13px', marginBottom: '6px' }}><strong>Dokter:</strong> {detail.nama_dokter}</p>
                            <p style={{ fontSize: '13px', marginBottom: '6px' }}><strong>Keluhan:</strong> {detail.keluhan}</p>
                            <p style={{ fontSize: '13px', marginBottom: '12px' }}><strong>Diagnosa:</strong> {detail.diagnosa || '-'}</p>
                            {detail.resep_obat?.length > 0 && (
                                <>
                                    <div style={{ fontSize: '11px', fontWeight: 600, color: '#9ca3af', marginBottom: '6px' }}>RESEP OBAT</div>
                                    {detail.resep_obat.map(r => (
                                        <div key={r.id} style={{ padding: '8px 12px', background: '#f9fafb', borderRadius: '6px', marginBottom: '6px', fontSize: '13px' }}>
                                            {r.nama_obat} · {r.jumlah} {r.satuan} · <span style={{ color: '#6b7280' }}>{r.instruksi}</span>
                                        </div>
                                    ))}
                                </>
                            )}
                            {detail.pembayaran && (
                                <div style={{ marginTop: '12px', padding: '12px', background: '#f9fafb', borderRadius: '8px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                                        <span style={{ color: '#6b7280' }}>Biaya Periksa</span>
                                        <span>Rp {detail.pembayaran.biaya_periksa?.toLocaleString('id-ID')}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
                                        <span style={{ color: '#6b7280' }}>Biaya Obat</span>
                                        <span>Rp {detail.pembayaran.biaya_obat?.toLocaleString('id-ID')}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '14px', borderTop: '1px solid #e5e7eb', paddingTop: '8px' }}>
                                        <span>Total</span>
                                        <span>Rp {detail.pembayaran.total?.toLocaleString('id-ID')}</span>
                                    </div>
                                    <div style={{ textAlign: 'center', marginTop: '8px' }}>
                                        <span className={`badge ${detail.pembayaran.status === 'lunas' ? 'badge-success' : 'badge-warning'}`}>{detail.pembayaran.status}</span>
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