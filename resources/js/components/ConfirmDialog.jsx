import React from 'react';
import Modal from './Modal';

export default function ConfirmDialog({ message, onConfirm, onCancel }) {
    return (
        <Modal
            title="Konfirmasi"
            onClose={onCancel}
            footer={
                <>
                    <button className="btn btn-secondary" onClick={onCancel}>Batal</button>
                    <button className="btn btn-danger" onClick={onConfirm}>Ya, Hapus</button>
                </>
            }
        >
            <p style={{ fontSize: '13px', color: '#4b5563' }}>{message}</p>
        </Modal>
    );
}