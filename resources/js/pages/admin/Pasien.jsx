import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';

const emptyForm = { name: '', email: '', password: '', nama: '', nik: '', tgl_lahir: '', alamat: '', no_telp: '' };

export default function AdminPasien() {
    const [data, setData] = useState([]);
    const [modal, setModal] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [editId, setEditId] = useState(null);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const [search, setSearch] = useState('');

    const fetch = async () => {
        const r = await axios.get('/api/pasiens');
        setData(r.data.data);
    };

    useEffect(() => { fetch(); }, []);

    const openAdd = () => { setForm(emptyForm); setEditId(null); setErrors({}); setModal(true); };
    const openEdit = (d) => {
        setForm({ name: '', email: '', password: '', nama: d.nama, nik: d.nik, tgl_lahir: d.tgl_lahir, alamat: d.alamat || '', no_telp: d.no_telp || '' });
        setEditId(d.id); setErrors({}); setModal(true);
    };

    const handleSubmit = async () => {
        setLoading(true); setErrors({});
        try {
            if (editId) {
                await axios.put(`/api/pasiens/${editId}`, form);
            } else {
                await axios.post('/api/pasiens', form);
            }
            setModal(false); fetch();
        } catch (e) {
            setErrors(e.response?.data?.errors || {});
        } finally { setLoading(false); }
    };

    const handleDelete = async () => {
        await axios.delete(`/api/pasiens/${deleteId}`);
        setDeleteId(null); fetch();
    };

    const filtered = data.filter(d =>
        d.nama.toLowerCase().includes(search.toLowerCase()) ||
        d.nik.includes(search)
    );

    return (
        <div className="layout">
            <Sidebar />
            <main className="main">
                <div className="page-header">
                    <h1>Data Pasien</h1>
                    <p>Kelola data pasien yang terdaftar di klinik.</p>
                </div>

                <div className="card">
                    <div className="card-header">
                        <input className="form-control" style={{ width: '260px' }} placeholder="Cari nama / NIK..." value={search} onChange={e => setSearch(e.target.value)} />
                        <button className="btn btn-primary" onClick={openAdd}>+ Daftarkan Pasien</button>
                    </div>
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Nama</th>
                                    <th>NIK</th>
                                    <th>Tgl Lahir</th>
                                    <th>No. Telp</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.length === 0 ? (
                                    <tr><td colSpan={6} className="empty-state">Tidak ada data pasien.</td></tr>
                                ) : filtered.map((d, i) => (
                                    <tr key={d.id}>
                                        <td>{i + 1}</td>
                                        <td><strong>{d.nama}</strong><br /><span style={{ fontSize: '11px', color: '#9ca3af' }}>{d.email}</span></td>
                                        <td style={{ fontFamily: 'monospace' }}>{d.nik}</td>
                                        <td>{d.tgl_lahir}</td>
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
                    title={editId ? 'Edit Data Pasien' : 'Daftarkan Pasien Baru'}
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
                                <label className="form-label">Nama (untuk akun)</label>
                                <input className={`form-control ${errors.name ? 'error' : ''}`} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                                {errors.name && <small style={{ color: 'red' }}>{errors.name[0]}</small>}
                            </div>
                            <div className="form-group">
                                <label className="form-label">Email Login</label>
                                <input className={`form-control ${errors.email ? 'error' : ''}`} type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                                {errors.email && <small style={{ color: 'red' }}>{errors.email[0]}</small>}
                            </div>
                            <div className="form-group">
                                <label className="form-label">Password</label>
                                <input className={`form-control ${errors.password ? 'error' : ''}`} type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
                                {errors.password && <small style={{ color: 'red' }}>{errors.password[0]}</small>}
                            </div>
                        </>
                    )}
                    <div className="form-group">
                        <label className="form-label">Nama Lengkap Pasien</label>
                        <input className={`form-control ${errors.nama ? 'error' : ''}`} value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })} />
                        {errors.nama && <small style={{ color: 'red' }}>{errors.nama[0]}</small>}
                    </div>
                    <div className="form-group">
                        <label className="form-label">NIK</label>
                        <input className={`form-control ${errors.nik ? 'error' : ''}`} value={form.nik} onChange={e => setForm({ ...form, nik: e.target.value })} placeholder="16 digit NIK" maxLength={16} />
                        {errors.nik && <small style={{ color: 'red' }}>{errors.nik[0]}</small>}
                    </div>
                    <div className="form-group">
                        <label className="form-label">Tanggal Lahir</label>
                        <input className="form-control" type="date" value={form.tgl_lahir} onChange={e => setForm({ ...form, tgl_lahir: e.target.value })} />
                        {errors.tgl_lahir && <small style={{ color: 'red' }}>{errors.tgl_lahir[0]}</small>}
                    </div>
                    <div className="form-group">
                        <label className="form-label">Alamat</label>
                        <textarea className="form-control" rows={2} value={form.alamat} onChange={e => setForm({ ...form, alamat: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">No. Telp</label>
                        <input className="form-control" value={form.no_telp} onChange={e => setForm({ ...form, no_telp: e.target.value })} />
                    </div>
                </Modal>
            )}

            {deleteId && (
                <ConfirmDialog
                    message="Yakin ingin menghapus data pasien ini? Semua rekam medis terkait juga akan terhapus."
                    onConfirm={handleDelete}
                    onCancel={() => setDeleteId(null)}
                />
            )}
        </div>
    );
}