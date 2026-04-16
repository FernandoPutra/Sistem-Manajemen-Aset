import { useState, useEffect } from 'react';
import api from '../../lib/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function RoomsIndex() {
  const { user }  = useAuth();
  const toast     = useToast();

  const [rooms, setRooms]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState(null);
  const [form, setForm]         = useState({ name: '', code: '', description: '' });
  const [errors, setErrors]     = useState({});
  const [saving, setSaving]     = useState(false);
  const [deleteId, setDeleteId] = useState(null); // ← modal konfirmasi hapus

  const fetchRooms = () => {
    setLoading(true);
    api.get('/rooms').then(r => setRooms(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchRooms(); }, []);

  const openAdd  = () => { setEditing(null); setForm({ name: '', code: '', description: '' }); setErrors({}); setShowForm(true); };
  const openEdit = (r) => { setEditing(r); setForm({ name: r.name, code: r.code, description: r.description || '' }); setErrors({}); setShowForm(true); };

  const handleSave = async () => {
    setSaving(true); setErrors({});
    try {
      if (editing) {
        await api.put(`/rooms/${editing.id}`, form);
        toast.success('Data ruangan berhasil diperbarui!');
      } else {
        await api.post('/rooms', form);
        toast.success('Ruangan baru berhasil ditambahkan!');
      }
      setShowForm(false);
      fetchRooms();
    } catch (e) {
      if (e.response?.status === 422) {
        setErrors(e.response.data.errors || {});
        toast.error('Periksa kembali isian form.');
      } else {
        toast.error('Gagal menyimpan data ruangan.');
      }
    } finally { setSaving(false); }
  };

  const handleDelete = async (r) => {
    setDeleteId(null);
    try {
      await api.delete(`/rooms/${r.id}`);
      toast.success(`Ruangan "${r.name}" berhasil dihapus.`);
      fetchRooms();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Gagal menghapus ruangan.');
    }
  };

  const inputClass = (f) =>
    `w-full border ${errors[f] ? 'border-red-400' : 'border-gray-300'} rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500`;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Manajemen Ruangan</h1>
          <p className="text-gray-500 mt-1">Kelola data ruangan untuk QR Code</p>
        </div>
        <button onClick={openAdd} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-3 rounded-xl text-base">
          ➕ Tambah Ruangan
        </button>
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-xl font-semibold text-gray-800 mb-5">{editing ? '✏️ Edit Ruangan' : '➕ Tambah Ruangan'}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Nama Ruangan *</label>
                <input type="text" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} className={inputClass('name')} placeholder="Contoh: Ruang Kepala" />
                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name[0]}</p>}
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Kode Ruangan * <span className="text-gray-400 text-sm">(untuk QR & kode aset)</span></label>
                <input type="text" value={form.code} onChange={e => setForm(f => ({...f, code: e.target.value.toUpperCase()}))} className={inputClass('code')} placeholder="Contoh: KTU, RKP, GDG" maxLength={10} />
                {errors.code && <p className="text-red-500 text-sm mt-1">{errors.code[0]}</p>}
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Keterangan</label>
                <textarea value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} className={inputClass('description')} rows={3} placeholder="Deskripsi ruangan (opsional)" />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowForm(false)} className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-base font-semibold text-gray-600 hover:bg-gray-50">Batal</button>
              <button onClick={handleSave} disabled={saving} className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white text-base font-semibold">
                {saving ? '⏳ Menyimpan...' : '💾 Simpan'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus — lebih bagus dari confirm() */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl text-center">
            <div className="text-5xl mb-3">🗑️</div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Hapus Ruangan?</h2>
            <p className="text-gray-500 text-base mb-5">
              Ruangan <strong>"{deleteId.name}"</strong> akan dihapus permanen.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-base font-semibold text-gray-600 hover:bg-gray-50">Batal</button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-base font-semibold">Ya, Hapus</button>
            </div>
          </div>
        </div>
      )}

      {/* Tabel */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>{['Kode', 'Nama Ruangan', 'Keterangan', 'Jumlah Aset', 'Aksi'].map(h => <th key={h} className="px-4 py-3 text-left text-sm font-semibold text-gray-600">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rooms.map(r => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4"><span className="font-mono bg-blue-50 text-blue-700 px-2 py-1 rounded-lg text-sm">{r.code}</span></td>
                  <td className="px-4 py-4 text-base font-medium text-gray-800">{r.name}</td>
                  <td className="px-4 py-4 text-sm text-gray-500">{r.description || '-'}</td>
                  <td className="px-4 py-4"><span className="text-base font-semibold text-blue-700">{r.assets_count}</span> aset</td>
                  <td className="px-4 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(r)} className="bg-blue-50 text-blue-700 hover:bg-blue-100 px-3 py-2 rounded-lg text-sm font-medium">✏️ Edit</button>
                      {user?.role === 'SUPER_ADMIN' && (
                        <button onClick={() => setDeleteId(r)} className="bg-red-50 text-red-700 hover:bg-red-100 px-3 py-2 rounded-lg text-sm font-medium">🗑️ Hapus</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {rooms.length === 0 && <tr><td colSpan={5} className="text-center py-12 text-gray-400 text-base">Belum ada ruangan</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}