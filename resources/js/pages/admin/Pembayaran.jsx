import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';
import Modal from '../../components/Modal';

export default function AdminPembayaran() {
    const [data, setData] = useState([]);
    const [rekamMedisList, setRekamMedisList] = useState([]);
    const [modal, setModal] = useState(false);
    const [form, setForm] = useState({ rekam_medis_id: '', biaya_periksa: '' });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [preview, setPreview] = useState(null);

    const fetchData = async () => {
        const [pb, rm] = await Promise.all([
            axios.get('/api/pembayarans'),
            axios.get('/api/rekam-medis'),
        ]);
        setData(pb.data.data);
        // Hanya rekam medis yang belum punya pembayaran
        const sudahBayar = pb.data.data.map(p => p.rekam_medis_id);
        setRekamMedisList(rm.data.data.filter(r => !sudahBayar.includes(r.id)));
    };

    useEffect(() => { fetchData(); }, []);

    // Preview estimasi biaya obat saat pilih rekam medis
    const handlePilihRekamMedis = (id) => {
        setForm({ ...form, rekam_medis_id: id });
        const rm = rekamMedisList.find(r => r.id === Number(id));
        if (rm) {
            const biayaObat = rm.resep_obat?.reduce((sum, r) => sum + (r.subtotal || 0), 0) || 0;
            setPreview({ pasien: rm.nama_pasien, dokter: rm.nama_dokter, tanggal: rm.tanggal_periksa, biayaObat });
        } else {
            setPreview(null);
        }
    };

    const handleSubmit = async () => {
        setLoading(true); setErrors({});
        try {
            await axios.post('/api/pembayarans', form);
            setModal(false);
            setForm({ rekam_medis_id: '', biaya_periksa: '' });
            setPreview(null);
            fetchData();
        } catch (e) {
            setErrors(e.response?.data?.errors || {});
        } finally { setLoading(false); }
    };

    const handleLunas = async (id) => {
        await axios.put(`/api/pembayarans/${id}`, { status: 'lunas' });
        fetchData();
    };

    const filtered = data.filter(d =>
        d.rekam_medis?.pasien?.nama?.toLowerCase().includes(search.toLowerCase()) ||
        String(d.total).includes(search)
    );

    const totalLunas = data.filter(d => d.status === 'lunas').reduce((s, d) => s + d.total, 0);
    const totalBelum = data.filter(d => d.status === 'belum').reduce((s, d) => s + d.total, 0);

    return (
        <div className="layout">
            <Sidebar />
            <main className="main">
                <div className="page-header">
                    <h1>Pembayaran</h1>
                    <p>Proses pembayaran pasien setelah pemeriksaan.</p>
                </div>

                {/* Ringkasan */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: '#f0fdf4', fontSize: '18px' }}>✅</div>
                        <div className="stat-value" style={{ fontSize: '20px' }}>Rp {totalLunas.toLocaleString('id-ID')}</div>
                        <div className="stat-label">Total Sudah Lunas</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: '#fefce8', fontSize: '18px' }}>⏳</div>
                        <div className="stat-value" style={{ fontSize: '20px' }}>Rp {totalBelum.toLocaleString('id-ID')}</div>
                        <div className="stat-label">Total Belum Bayar</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: '#eff6ff', fontSize: '18px' }}>📋</div>
                        <div className="stat-value" style={{ fontSize: '20px' }}>{data.length}</div>
                        <div className="stat-label">Total Transaksi</div>
                    </div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <input
                            className="form-control"
                            style={{ width: '260px' }}
                            placeholder="Cari nama pasien..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                        <button className="btn btn-primary" onClick={() => { setModal(true); setErrors({}); setPreview(null); setForm({ rekam_medis_id: '', biaya_periksa: '' }); }}>
                            + Input Pembayaran
                        </button>
                    </div>
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Pasien</th>
                                    <th>Dokter</th>
                                    <th>Biaya Periksa</th>
                                    <th>Biaya Obat</th>
                                    <th>Total</th>
                                    <th>Status</th>
                                    <th>Tgl Bayar</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.length === 0 ? (
                                    <tr><td colSpan={9} className="empty-state">Belum ada data pembayaran.</td></tr>
                                ) : filtered.map((d, i) => (
                                    <tr key={d.id}>
                                        <td>{i + 1}</td>
                                        <td><strong>{d.rekam_medis?.pasien?.nama || '-'}</strong></td>
                                        <td>{d.rekam_medis?.dokter?.nama || '-'}</td>
                                        <td>Rp {Number(d.biaya_periksa).toLocaleString('id-ID')}</td>
                                        <td>Rp {Number(d.biaya_obat).toLocaleString('id-ID')}</td>
                                        <td><strong>Rp {Number(d.total).toLocaleString('id-ID')}</strong></td>
                                        <td>
                                            <span className={`badge ${d.status === 'lunas' ? 'badge-success' : 'badge-warning'}`}>
                                                {d.status}
                                            </span>
                                        </td>
                                        <td>{d.tanggal_bayar || '-'}</td>
                                        <td>
                                            {d.status === 'belum' && (
                                                <button className="btn btn-success btn-sm" onClick={() => handleLunas(d.id)}>
                                                    Tandai Lunas
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>

            {modal && (
                <Modal
                    title="Input Pembayaran Baru"
                    onClose={() => setModal(false)}
                    footer={
                        <>
                            <button className="btn btn-secondary" onClick={() => setModal(false)}>Batal</button>
                            <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
                                {loading ? 'Menyimpan...' : 'Simpan Pembayaran'}
                            </button>
                        </>
                    }
                >
                    <div className="form-group">
                        <label className="form-label">Pilih Rekam Medis</label>
                        <select
                            className={`form-control ${errors.rekam_medis_id ? 'error' : ''}`}
                            value={form.rekam_medis_id}
                            onChange={e => handlePilihRekamMedis(e.target.value)}
                        >
                            <option value="">-- Pilih Rekam Medis --</option>
                            {rekamMedisList.map(r => (
                                <option key={r.id} value={r.id}>
                                    {r.nama_pasien} — {r.tanggal_periksa} — {r.nama_dokter}
                                </option>
                            ))}
                        </select>
                        {errors.rekam_medis_id && <small style={{ color: 'red' }}>{errors.rekam_medis_id[0]}</small>}
                    </div>

                    {preview && (
                        <div style={{ padding: '12px', background: '#f0fdf4', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
                            <div style={{ fontWeight: 600, marginBottom: '4px' }}>{preview.pasien}</div>
                            <div style={{ color: '#6b7280' }}>{preview.dokter} · {preview.tanggal}</div>
                            <div style={{ marginTop: '8px', color: '#15803d' }}>
                                Estimasi biaya obat: <strong>Rp {preview.biayaObat.toLocaleString('id-ID')}</strong>
                            </div>
                        </div>
                    )}

                    <div className="form-group">
                        <label className="form-label">Biaya Periksa (Rp)</label>
                        <input
                            className={`form-control ${errors.biaya_periksa ? 'error' : ''}`}
                            type="number"
                            min="0"
                            value={form.biaya_periksa}
                            onChange={e => setForm({ ...form, biaya_periksa: e.target.value })}
                            placeholder="Contoh: 75000"
                        />
                        {errors.biaya_periksa && <small style={{ color: 'red' }}>{errors.biaya_periksa[0]}</small>}
                    </div>

                    {form.biaya_periksa && preview && (
                        <div style={{ padding: '12px', background: '#eff6ff', borderRadius: '8px', fontSize: '13px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                <span style={{ color: '#6b7280' }}>Biaya Periksa</span>
                                <span>Rp {Number(form.biaya_periksa).toLocaleString('id-ID')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                <span style={{ color: '#6b7280' }}>Biaya Obat</span>
                                <span>Rp {preview.biayaObat.toLocaleString('id-ID')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, borderTop: '1px solid #bfdbfe', paddingTop: '8px' }}>
                                <span>Total</span>
                                <span>Rp {(Number(form.biaya_periksa) + preview.biayaObat).toLocaleString('id-ID')}</span>
                            </div>
                        </div>
                    )}
                </Modal>
            )}
        </div>
    );
}