import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../lib/axios';
import { useToast } from '../../context/ToastContext';

// ── Modal Konfirmasi Update ─────────────────────────────────────────
function ConfirmModal({ show, onConfirm, onCancel, itemName, itemCode }) {
  if (!show) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-8 w-full max-w-sm border border-gray-100 text-center">
        <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-5 ring-4 ring-amber-50">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </div>
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Perbarui aset ini?</h2>
        <p className="text-sm text-gray-500 mb-4">Kamu akan menyimpan perubahan pada aset:</p>
        <div className="bg-gray-50 rounded-xl px-4 py-3 mb-6 text-left">
          <p className="font-semibold text-gray-800 text-sm mb-1">{itemName}</p>
          <span className="font-mono text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-md">
            {itemCode}
          </span>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium transition-all"
          >
            Ya, perbarui
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Modal Sukses ────────────────────────────────────────────────────
function SuccessModal({ show, itemName, itemCode, onClose }) {
  if (!show) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-8 w-full max-w-sm border border-gray-100 text-center">
        <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-5 ring-4 ring-green-50">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Aset berhasil diperbarui!</h2>
        <p className="text-sm text-gray-500 mb-4">Perubahan sudah tersimpan di sistem:</p>
        <div className="bg-gray-50 rounded-xl px-4 py-3 mb-6 text-left">
          <p className="font-semibold text-gray-800 text-sm mb-1">{itemName}</p>
          <span className="font-mono text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-md">
            {itemCode}
          </span>
        </div>
        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-medium transition-all"
        >
          Oke, kembali ke daftar
        </button>
      </div>
    </div>
  );
}

// ── Komponen Utama ──────────────────────────────────────────────────
export default function AssetsEdit() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const toast    = useToast();

  const [rooms, setRooms]           = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(false);
  const [fetching, setFetching]     = useState(true);
  const [errors, setErrors]         = useState({});
  const [preview, setPreview]       = useState(null);
  const [currentCode, setCurrentCode] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const [form, setForm] = useState({
    room_id: '', category_id: '', item_name: '',
    brand: '', purchase_year: new Date().getFullYear(),
    condition: 'Baik', photo: null,
  });

  useEffect(() => {
    Promise.all([
      api.get('/rooms'),
      api.get('/categories'),
      api.get(`/assets/${id}`),
    ]).then(([r, c, a]) => {
      setRooms(r.data);
      setCategories(c.data);
      const asset = a.data;
      setCurrentCode(asset.item_code);
      setForm({
        room_id: asset.room_id, category_id: asset.category_id,
        item_name: asset.item_name, brand: asset.brand || '',
        purchase_year: asset.purchase_year, condition: asset.condition,
        photo: null,
      });
      if (asset.photo_url) setPreview(asset.photo_url);
    }).finally(() => setFetching(false));
  }, [id]);

  const handleChange = (key, val) => {
    setForm(f => ({ ...f, [key]: val }));
    setErrors(e => ({ ...e, [key]: null }));
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    handleChange('photo', file);
    setPreview(URL.createObjectURL(file));
  };

  // Klik "Perbarui Aset" → tampilkan modal konfirmasi
  const handleSubmitClick = (e) => {
    e.preventDefault();
    setShowConfirm(true);
  };

  // Klik "Ya, perbarui" di modal → kirim ke API
  const handleConfirm = async () => {
    setShowConfirm(false);
    setLoading(true);
    setErrors({});

    const fd = new FormData();
    fd.append('_method', 'PUT');
    Object.entries(form).forEach(([k, v]) => {
      if (v !== null && v !== '') fd.append(k, v);
    });

    try {
      await api.post(`/assets/${id}`, fd);
      setShowSuccess(true);
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
        toast.error('Periksa kembali isian form.');
      } else {
        toast.error('Gagal memperbarui aset. Coba lagi.');
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full border ${errors[field] ? 'border-red-400' : 'border-gray-300'} rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500`;

  const years = Array.from({ length: 30 }, (_, i) => new Date().getFullYear() - i);

  if (fetching) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-2xl">

      <ConfirmModal
        show={showConfirm}
        itemName={form.item_name}
        itemCode={currentCode}
        onConfirm={handleConfirm}
        onCancel={() => setShowConfirm(false)}
      />

      <SuccessModal
        show={showSuccess}
        itemName={form.item_name}
        itemCode={currentCode}
        onClose={() => navigate('/assets')}
      />

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Edit Aset</h1>
        <p className="text-gray-500 mt-1">
          Kode aset: <span className="font-mono font-semibold text-blue-700">{currentCode}</span>
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <form onSubmit={handleSubmitClick} className="space-y-5">

          <div>
            <label className="block text-base font-medium text-gray-700 mb-2">Ruangan <span className="text-red-500">*</span></label>
            <select value={form.room_id} onChange={e => handleChange('room_id', e.target.value)} className={inputClass('room_id')} required>
              <option value="">-- Pilih Ruangan --</option>
              {rooms.map(r => <option key={r.id} value={r.id}>{r.name} ({r.code})</option>)}
            </select>
            {errors.room_id && <p className="text-red-500 text-sm mt-1">{errors.room_id[0]}</p>}
          </div>

          <div>
            <label className="block text-base font-medium text-gray-700 mb-2">Kategori <span className="text-red-500">*</span></label>
            <select value={form.category_id} onChange={e => handleChange('category_id', e.target.value)} className={inputClass('category_id')} required>
              <option value="">-- Pilih Kategori --</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
            </select>
            {errors.category_id && <p className="text-red-500 text-sm mt-1">{errors.category_id[0]}</p>}
          </div>

          <div>
            <label className="block text-base font-medium text-gray-700 mb-2">Nama Barang <span className="text-red-500">*</span></label>
            <input type="text" value={form.item_name} onChange={e => handleChange('item_name', e.target.value)} className={inputClass('item_name')} required />
            {errors.item_name && <p className="text-red-500 text-sm mt-1">{errors.item_name[0]}</p>}
          </div>

          <div>
            <label className="block text-base font-medium text-gray-700 mb-2">Merk / Brand</label>
            <input type="text" value={form.brand} onChange={e => handleChange('brand', e.target.value)} className={inputClass('brand')} />
          </div>

          <div>
            <label className="block text-base font-medium text-gray-700 mb-2">Tahun Perolehan <span className="text-red-500">*</span></label>
            <select value={form.purchase_year} onChange={e => handleChange('purchase_year', e.target.value)} className={inputClass('purchase_year')} required>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
            {errors.purchase_year && <p className="text-red-500 text-sm mt-1">{errors.purchase_year[0]}</p>}
          </div>

          <div>
            <label className="block text-base font-medium text-gray-700 mb-2">Kondisi <span className="text-red-500">*</span></label>
            <div className="grid grid-cols-3 gap-3">
              {['Baik', 'Rusak Ringan', 'Rusak Berat'].map(c => (
                <button key={c} type="button" onClick={() => handleChange('condition', c)}
                  className={`py-3 rounded-xl border-2 text-base font-medium transition-all ${
                    form.condition === c
                      ? c === 'Baik'           ? 'border-green-500 bg-green-50 text-green-700'
                        : c === 'Rusak Ringan' ? 'border-yellow-500 bg-yellow-50 text-yellow-700'
                        : 'border-red-500 bg-red-50 text-red-700'
                      : 'border-gray-200 text-gray-500 hover:border-gray-300'
                  }`}>
                  {c === 'Baik' ? '✅' : c === 'Rusak Ringan' ? '⚠️' : '❌'} {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-base font-medium text-gray-700 mb-2">Foto Barang</label>
            <input type="file" accept="image/*" onChange={handlePhoto}
              className="w-full text-base text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            {preview && <img src={preview} alt="preview" className="mt-3 w-40 h-40 object-cover rounded-xl border border-gray-200" />}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/assets')}
              className="flex-1 py-4 rounded-xl border-2 border-gray-200 text-base font-semibold text-gray-600 hover:bg-gray-50 transition-all"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white text-base font-semibold transition-all"
            >
              {loading ? '⏳ Menyimpan...' : '💾 Perbarui Aset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}