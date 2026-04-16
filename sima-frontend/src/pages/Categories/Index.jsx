import { useState, useEffect } from 'react';
import api from '../../lib/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function CategoriesIndex() {
  const { user }  = useAuth();
  const toast     = useToast();

  const [cats, setCats]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState(null);
  const [form, setForm]         = useState({ name: '', code: '' });
  const [errors, setErrors]     = useState({});
  const [saving, setSaving]     = useState(false);
  const [deleteId, setDeleteId] = useState(null); // ← modal konfirmasi hapus

  const fetchCats = () => {
    setLoading(true);
    api.get('/categories').then(r => setCats(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchCats(); }, []);

  const openAdd  = () => { setEditing(null); setForm({ name: '', code: '' }); setErrors({}); setShowForm(true); };
  const openEdit = (c) => { setEditing(c); setForm({ name: c.name, code: c.code }); setErrors({}); setShowForm(true); };

  const handleSave = async () => {
    setSaving(true); setErrors({});
    try {
      if (editing) {
        await api.put(`/categories/${editing.id}`, form);
        toast.success('Kategori berhasil diperbarui!');
      } else {
        await api.post('/categories', form);
        toast.success('Kategori baru berhasil ditambahkan!');
      }
      setShowForm(false);
      fetchCats();
    } catch (e) {
      if (e.response?.status === 422) {
        setErrors(e.response.data.errors || {});
        toast.error('Periksa kembali isian form.');
      } else {
        toast.error('Gagal menyimpan kategori.');
      }
    } finally { setSaving(false); }
  };

  const handleDelete = async (c) => {
    setDeleteId(null);
    try {
      await api.delete(`/categories/${c.id}`);
      toast.success(`Kategori "${c.name}" berhasil dihapus.`);
      fetchCats();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Gagal menghapus kategori.');
    }
  };

  const inputClass = (f) =>
    `w-full border ${errors[f] ? 'border-red-400' : 'border-gray-300'} rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500`;

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Manajemen Kategori</h1>
          <p className="text-gray-500 mt-1">Kategori digunakan untuk kode aset otomatis</p>
        </div>
        <button
          onClick={openAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-3 rounded-xl text-base transition-all"
        >
          ➕ Tambah Kategori
        </button>
      </div>

      {/* Modal Form Tambah/Edit */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="text-xl font-semibold text-gray-800 mb-5">
              {editing ? '✏️ Edit Kategori' : '➕ Tambah Kategori'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Nama Kategori *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className={inputClass('name')}
                  placeholder="Contoh: Elektronik, Furnitur"
                />
                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name[0]}</p>}
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">
                  Kode Kategori * <span className="text-gray-400 text-sm">(maks 10 karakter)</span>
                </label>
                <input
                  type="text"
                  value={form.code}
                  onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                  className={inputClass('code')}
                  placeholder="Contoh: ELK, FRN, ATK"
                  maxLength={10}
                />
                {errors.code && <p className="text-red-500 text-sm mt-1">{errors.code[0]}</p>}
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setShowForm(false)}
                className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-base font-semibold text-gray-600 hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white text-base font-semibold"
              >
                {saving ? '⏳ Menyimpan...' : '💾 Simpan'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl text-center">
            <div className="text-5xl mb-3">🗑️</div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Hapus Kategori?</h2>
            <p className="text-gray-500 text-base mb-5">
              Kategori <strong>"{deleteId.name}"</strong> akan dihapus permanen.
              Tindakan ini tidak bisa dibatalkan.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-base font-semibold text-gray-600 hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(deleteId)}
                className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-base font-semibold"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tabel */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Kode', 'Nama Kategori', 'Jumlah Aset', 'Aksi'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-sm font-semibold text-gray-600">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {cats.map(c => (
                <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-4">
                    <span className="font-mono bg-purple-50 text-purple-700 px-2 py-1 rounded-lg text-sm">{c.code}</span>
                  </td>
                  <td className="px-4 py-4 text-base font-medium text-gray-800">{c.name}</td>
                  <td className="px-4 py-4">
                    <span className="text-base font-semibold text-blue-700">{c.assets_count}</span>
                    <span className="text-sm text-gray-400 ml-1">aset</span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEdit(c)}
                        className="bg-blue-50 text-blue-700 hover:bg-blue-100 px-3 py-2 rounded-lg text-sm font-medium transition-all"
                      >
                        ✏️ Edit
                      </button>
                      {user?.role === 'SUPER_ADMIN' && (
                        <button
                          onClick={() => setDeleteId(c)}
                          className="bg-red-50 text-red-700 hover:bg-red-100 px-3 py-2 rounded-lg text-sm font-medium transition-all"
                        >
                          🗑️ Hapus
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {cats.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center py-12 text-gray-400 text-base">
                    <div className="text-4xl mb-2">🏷️</div>
                    Belum ada kategori
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}