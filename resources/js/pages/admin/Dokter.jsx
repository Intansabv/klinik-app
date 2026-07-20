import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';

const emptyForm = { name: '', email: '', password: '', nama: '', spesialisasi: '', no_str: '', no_telp: '' };
const spesialisasiList = ['Umum', 'Anak', 'Penyakit Dalam', 'Gigi', 'THT', 'Kulit & Kelamin', 'Kandungan', 'Bedah'];

export default function AdminDokter() {
    const [data, setData] = useState([]);
    const [modal, setModal] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [editId, setEditId] = useState(null);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const [search, setSearch] = useState('');

    const fetch = async () => {
        const r = await axios.get('/api/dokters');
        setData(r.data.data);
    };

    useEffect(() => { fetch(); }, []);

    const openAdd = () => { setForm(emptyForm); setEditId(null); setErrors({}); setModal(true); };
    const openEdit = (d) => {
        setForm({ name: '', email: '', password: '', nama: d.nama, spesialisasi: d.spesialisasi, no_str: d.no_str, no_telp: d.no_telp || '' });
        setEditId(d.id); setErrors({}); setModal(true);
    };

    const handleSubmit = async () => {
        setLoading(true); setErrors({});
        try {
            if (editId) {
                await axios.put(`/api/dokters/${editId}`, form);
            } else {
                await axios.post('/api/dokters', form);
            }
            setModal(false); fetch();
        } catch (e) {
            setErrors(e.response?.data?.errors || {});
        } finally { setLoading(false); }
    };

    const handleDelete = async () => {
        await axios.delete(`/api/dokters/${deleteId}`);
        setDeleteId(null); fetch();
    };

    const filtered = data.filter(d => d.nama.toLowerCase().includes(search.toLowerCase()) || d.spesialisasi.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="layout">
            <Sidebar />
            <main className="main">
                <div className="page-header">
                    <h1>Data Dokter</h1>
                    <p>Kelola data dokter dan akun login mereka.</p>
                </div>

                <div className="card">
                    <div className="card-header">
                        <input className="form-control" style={{ width: '260px' }} placeholder="Cari nama / spesialisasi..." value={search} onChange={e => setSearch(e.target.value)} />
                        <button className="btn btn-primary" onClick={openAdd}>+ Tambah Dokter</button>
                    </div>
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Nama</th>
                                    <th>Spesialisasi</th>
                                    <th>No. STR</th>
                                    <th>No. Telp</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.length === 0 ? (
                                    <tr><td colSpan={6} className="empty-state">Tidak ada data dokter.</td></tr>
                                ) : filtered.map((d, i) => (
                                    <tr key={d.id}>
                                        <td>{i + 1}</td>
                                        <td><strong>{d.nama}</strong><br /><span style={{ fontSize: '11px', color: '#9ca3af' }}>{d.email}</span></td>
                                        <td><span className="badge badge-info">{d.spesialisasi}</span></td>
                                        <td>{d.no_str}</td>
                                        <td>{d.no_telp || '-'}</td>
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
                    title={editId ? 'Edit Data Dokter' : 'Tambah Dokter Baru'}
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
                    {!editId && (
                        <>
                            <div className="form-group">
                                <label className="form-label">Nama Lengkap (untuk akun)</label>
                                <input className={`form-control ${errors.name ? 'error' : ''}`} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nama lengkap" />
                                {errors.name && <small style={{ color: 'red' }}>{errors.name[0]}</small>}
                            </div>
                            <div className="form-group">
                                <label className="form-label">Email Login</label>
                                <input className={`form-control ${errors.email ? 'error' : ''}`} type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@contoh.com" />
                                {errors.email && <small style={{ color: 'red' }}>{errors.email[0]}</small>}
                            </div>
                            <div className="form-group">
                                <label className="form-label">Password</label>
                                <input className={`form-control ${errors.password ? 'error' : ''}`} type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Min. 6 karakter" />
                                {errors.password && <small style={{ color: 'red' }}>{errors.password[0]}</small>}
                            </div>
                        </>
                    )}
                    <div className="form-group">
                        <label className="form-label">Nama Dokter</label>
                        <input className={`form-control ${errors.nama ? 'error' : ''}`} value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })} placeholder="dr. Nama Lengkap" />
                        {errors.nama && <small style={{ color: 'red' }}>{errors.nama[0]}</small>}
                    </div>
                    <div className="form-group">
                        <label className="form-label">Spesialisasi</label>
                        <select className="form-control" value={form.spesialisasi} onChange={e => setForm({ ...form, spesialisasi: e.target.value })}>
                            <option value="">-- Pilih Spesialisasi --</option>
                            {spesialisasiList.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        {errors.spesialisasi && <small style={{ color: 'red' }}>{errors.spesialisasi[0]}</small>}
                    </div>
                    <div className="form-group">
                        <label className="form-label">No. STR</label>
                        <input className={`form-control ${errors.no_str ? 'error' : ''}`} value={form.no_str} onChange={e => setForm({ ...form, no_str: e.target.value })} placeholder="STR-XXXXXXXX" />
                        {errors.no_str && <small style={{ color: 'red' }}>{errors.no_str[0]}</small>}
                    </div>
                    <div className="form-group">
                        <label className="form-label">No. Telp</label>
                        <input className="form-control" value={form.no_telp} onChange={e => setForm({ ...form, no_telp: e.target.value })} placeholder="08xxxxxxxxxx" />
                    </div>
                </Modal>
            )}

            {deleteId && (
                <ConfirmDialog
                    message="Yakin ingin menghapus data dokter ini? Akun login dokter juga akan terhapus."
                    onConfirm={handleDelete}
                    onCancel={() => setDeleteId(null)}
                />
            )}
        </div>
    );
}