import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';
import { useNavigate } from 'react-router-dom';

const emptyResep = { obat_id: '', jumlah: 1, instruksi: '' };

export default function BuatRekamMedis() {
    const navigate = useNavigate();
    const [pasiens, setPasiens] = useState([]);
    const [obats, setObats] = useState([]);
    const [form, setForm] = useState({ pasien_id: '', tanggal_periksa: new Date().toISOString().split('T')[0], keluhan: '', diagnosa: '', catatan: '' });
    const [resep, setResep] = useState([]);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        Promise.all([
            axios.get('/api/pasiens'),
            axios.get('/api/obats'),
        ]).then(([p, o]) => {
            setPasiens(p.data.data);
            setObats(o.data.data);
        });
    }, []);

    const addResep = () => setResep([...resep, { ...emptyResep }]);
    const removeResep = (i) => setResep(resep.filter((_, idx) => idx !== i));
    const updateResep = (i, field, val) => {
        const updated = [...resep];
        updated[i] = { ...updated[i], [field]: val };
        setResep(updated);
    };

    const hitungTotal = () => {
        return resep.reduce((sum, r) => {
            const obat = obats.find(o => o.id === Number(r.obat_id));
            return sum + (obat ? obat.harga * r.jumlah : 0);
        }, 0);
    };

    const handleSubmit = async () => {
        setLoading(true); setErrors({});
        try {
            await axios.post('/api/rekam-medis', { ...form, resep });
            navigate('/dokter/rekam-medis');
        } catch (e) {
            setErrors(e.response?.data?.errors || {});
            if (e.response?.data?.message) alert(e.response.data.message);
        } finally { setLoading(false); }
    };

    return (
        <div className="layout">
            <Sidebar />
            <main className="main">
                <div className="page-header">
                    <h1>Buat Rekam Medis</h1>
                    <p>Isi data pemeriksaan dan resep obat pasien.</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '20px', alignItems: 'start' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div className="card">
                            <div className="card-header"><h3>Data Pemeriksaan</h3></div>
                            <div className="card-body">
                                <div className="form-group">
                                    <label className="form-label">Pasien</label>
                                    <select className={`form-control ${errors.pasien_id ? 'error' : ''}`} value={form.pasien_id} onChange={e => setForm({ ...form, pasien_id: e.target.value })}>
                                        <option value="">-- Pilih Pasien --</option>
                                        {pasiens.map(p => <option key={p.id} value={p.id}>{p.nama} — {p.nik}</option>)}
                                    </select>
                                    {errors.pasien_id && <small style={{ color: 'red' }}>{errors.pasien_id[0]}</small>}
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Tanggal Periksa</label>
                                    <input className="form-control" type="date" value={form.tanggal_periksa} onChange={e => setForm({ ...form, tanggal_periksa: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Keluhan</label>
                                    <textarea className={`form-control ${errors.keluhan ? 'error' : ''}`} rows={3} value={form.keluhan} onChange={e => setForm({ ...form, keluhan: e.target.value })} placeholder="Keluhan utama pasien..." />
                                    {errors.keluhan && <small style={{ color: 'red' }}>{errors.keluhan[0]}</small>}
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Diagnosa</label>
                                    <textarea className="form-control" rows={2} value={form.diagnosa} onChange={e => setForm({ ...form, diagnosa: e.target.value })} placeholder="Diagnosa dokter..." />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Catatan Tambahan</label>
                                    <textarea className="form-control" rows={2} value={form.catatan} onChange={e => setForm({ ...form, catatan: e.target.value })} placeholder="Opsional..." />
                                </div>
                            </div>
                        </div>

                        <div className="card">
                            <div className="card-header">
                                <h3>Resep Obat</h3>
                                <button className="btn btn-secondary btn-sm" onClick={addResep}>+ Tambah Obat</button>
                            </div>
                            <div className="card-body">
                                {resep.length === 0 ? (
                                    <div className="empty-state"><p>Belum ada obat yang diresepkan.</p></div>
                                ) : resep.map((r, i) => (
                                    <div key={i} style={{ padding: '12px', background: '#f9fafb', borderRadius: '8px', marginBottom: '10px' }}>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px', gap: '8px', marginBottom: '8px' }}>
                                            <div className="form-group" style={{ marginBottom: 0 }}>
                                                <label className="form-label">Obat</label>
                                                <select className="form-control" value={r.obat_id} onChange={e => updateResep(i, 'obat_id', e.target.value)}>
                                                    <option value="">-- Pilih --</option>
                                                    {obats.map(o => <option key={o.id} value={o.id}>{o.nama_obat} (stok: {o.stok})</option>)}
                                                </select>
                                            </div>
                                            <div className="form-group" style={{ marginBottom: 0 }}>
                                                <label className="form-label">Jumlah</label>
                                                <input className="form-control" type="number" min="1" value={r.jumlah} onChange={e => updateResep(i, 'jumlah', Number(e.target.value))} />
                                            </div>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px', alignItems: 'end' }}>
                                            <div className="form-group" style={{ marginBottom: 0 }}>
                                                <label className="form-label">Instruksi</label>
                                                <input className="form-control" value={r.instruksi} onChange={e => updateResep(i, 'instruksi', e.target.value)} placeholder="3x sehari setelah makan" />
                                            </div>
                                            <button className="btn btn-danger btn-sm" onClick={() => removeResep(i)}>Hapus</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="card" style={{ position: 'sticky', top: '32px' }}>
                        <div className="card-header"><h3>Ringkasan</h3></div>
                        <div className="card-body">
                            <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '12px' }}>
                                <strong>{resep.length}</strong> item obat diresepkan
                            </div>
                            {resep.map((r, i) => {
                                const obat = obats.find(o => o.id === Number(r.obat_id));
                                if (!obat) return null;
                                return (
                                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                                        <span>{obat.nama_obat} × {r.jumlah}</span>
                                        <span>Rp {(obat.harga * r.jumlah).toLocaleString('id-ID')}</span>
                                    </div>
                                );
                            })}
                            <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '10px', marginTop: '10px', display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '14px' }}>
                                <span>Estimasi Obat</span>
                                <span>Rp {hitungTotal().toLocaleString('id-ID')}</span>
                            </div>
                            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '16px', padding: '11px' }} onClick={handleSubmit} disabled={loading}>
                                {loading ? 'Menyimpan...' : 'Simpan Rekam Medis'}
                            </button>
                            <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }} onClick={() => navigate(-1)}>
                                Batal
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}