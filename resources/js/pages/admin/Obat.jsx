import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';

const emptyForm = { nama_obat: '', satuan: '', stok: '', harga: '' };
const satuanList = ['tablet', 'kapsul', 'botol', 'unit', 'sachet', 'ampul', 'tube'];

export default function AdminObat() {
    const [data, setData] = useState([]);
    const [modal, setModal] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [editId, setEditId] = useState(null);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const [search, setSearch] = useState('');

    const fetch = async () => {
        const r = await axios.get('/api/obats');
        setData(r.data.data);
    };

    useEffect(() => { fetch(); }, []);

    const openAdd = () => { setForm(emptyForm); setEditId(null); setErrors({}); setModal(true); };
    const openEdit = (d) => {
        setForm({ nama_obat: d.nama_obat, satuan: d.satuan, stok: d.stok, harga: d.harga });
        setEditId(d.id); setErrors({}); setModal(true);
    };

    const handleSubmit = async () => {
        setLoading(true); setErrors({});
        try {
            if (editId) {
                await axios.put(`/api/obats/${editId}`, form);
            } else {
                await axios.post('/api/obats', form);
            }
            setModal(false); fetch();
        } catch (e) {
            setErrors(e.response?.data?.errors || {});
        } finally { setLoading(false); }
    };

    const handleDelete = async () => {
        await axios.delete(`/api/obats/${deleteId}`);
        setDeleteId(null); fetch();
    };

    const filtered = data.filter(d => d.nama_obat.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="layout">
            <Sidebar />
            <main className="main">
                <div className="page-header">
                    <h1>Data Obat</h1>
                    <p>Kelola stok dan harga obat klinik.</p>
                </div>

                <div className="card">
                    <div className="card-header">
                        <input className="form-control" style={{ width: '260px' }} placeholder="Cari nama obat..." value={search} onChange={e => setSearch(e.target.value)} />
                        <button className="btn btn-primary" onClick={openAdd}>+ Tambah Obat</button>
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
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.length === 0 ? (
                                    <tr><td colSpan={6} className="empty-state">Tidak ada data obat.</td></tr>
                                ) : filtered.map((d, i) => (
                                    <tr key={d.id}>
                                        <td>{i + 1}</td>
                                        <td><strong>{d.nama_obat}</strong></td>
                                        <td>{d.satuan}</td>
                                        <td>
                                            <span className={`badge ${d.stok < 10 ? 'badge-warning' : 'badge-success'}`}>
                                                {d.stok}
                                            </span>
                                        </td>
                                        <td>Rp {Number(d.harga).toLocaleString('id-ID')}</td>
                                        <td style={{ display: 'flex', gap: '6px' }}>
                                            <button className="btn btn-secondary btn-sm" onClick={() => openEdit(d)}>Edit</button>
                                            <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(d.id)}>Hapus</button>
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
                    title={editId ? 'Edit Data Obat' : 'Tambah Obat Baru'}
                    onClose={() => setModal(false)}
                    footer={
                        <>
                            <button className="btn btn-secondary" onClick={() => setModal(false)}>Batal</button>
                            <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
                                {loading ? 'Menyimpan...' : 'Simpan'}
                            </button>
                        </>
                    }
                >
                    <div className="form-group">
                        <label className="form-label">Nama Obat</label>
                        <input className={`form-control ${errors.nama_obat ? 'error' : ''}`} value={form.nama_obat} onChange={e => setForm({ ...form, nama_obat: e.target.value })} placeholder="Paracetamol 500mg" />
                        {errors.nama_obat && <small style={{ color: 'red' }}>{errors.nama_obat[0]}</small>}
                    </div>
                    <div className="form-group">
                        <label className="form-label">Satuan</label>
                        <select className="form-control" value={form.satuan} onChange={e => setForm({ ...form, satuan: e.target.value })}>
                            <option value="">-- Pilih Satuan --</option>
                            {satuanList.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        {errors.satuan && <small style={{ color: 'red' }}>{errors.satuan[0]}</small>}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div className="form-group">
                            <label className="form-label">Stok</label>
                            <input className={`form-control ${errors.stok ? 'error' : ''}`} type="number" min="0" value={form.stok} onChange={e => setForm({ ...form, stok: e.target.value })} />
                            {errors.stok && <small style={{ color: 'red' }}>{errors.stok[0]}</small>}
                        </div>
                        <div className="form-group">
                            <label className="form-label">Harga (Rp)</label>
                            <input className={`form-control ${errors.harga ? 'error' : ''}`} type="number" min="0" value={form.harga} onChange={e => setForm({ ...form, harga: e.target.value })} />
                            {errors.harga && <small style={{ color: 'red' }}>{errors.harga[0]}</small>}
                        </div>
                    </div>
                </Modal>
            )}

            {deleteId && (
                <ConfirmDialog
                    message="Yakin ingin menghapus data obat ini?"
                    onConfirm={handleDelete}
                    onCancel={() => setDeleteId(null)}
                />
            )}
        </div>
    );
}