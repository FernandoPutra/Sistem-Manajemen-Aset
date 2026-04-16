import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/axios';
import { useToast } from '../../context/ToastContext';

// ── Modal Konfirmasi Simpan ─────────────────────────────────────────
function ConfirmModal({ show, onConfirm, onCancel, itemName }) {
  if (!show) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-8 w-full max-w-sm border border-gray-100 text-center">
        <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-5 ring-4 ring-blue-50">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v14a2 2 0 01-2 2z"/>
            <polyline points="17 21 17 13 7 13 7 21"/>
            <polyline points="7 3 7 8 15 8"/>
          </svg>
        </div>
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Simpan aset ini?</h2>
        <p className="text-sm text-gray-500 mb-4">Kamu akan menambahkan aset baru:</p>
        <div className="bg-gray-50 rounded-xl px-4 py-3 mb-6 text-left">
          <p className="font-semibold text-gray-800 text-sm">{itemName}</p>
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
            className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-all"
          >
            Ya, simpan
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Modal Sukses ────────────────────────────────────────────────────
function SuccessModal({ show, itemName, onClose }) {
  if (!show) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-8 w-full max-w-sm border border-gray-100 text-center">
        <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-5 ring-4 ring-green-50">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Aset berhasil ditambahkan!</h2>
        <p className="text-sm text-gray-500 mb-4">Aset berikut sudah tersimpan di sistem:</p>
        <div className="bg-gray-50 rounded-xl px-4 py-3 mb-6">
          <p className="font-semibold text-gray-800 text-sm">{itemName}</p>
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
export default function AssetsAdd() {
  const navigate = useNavigate();
  const toast    = useToast();

  const [rooms, setRooms]           = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(false);
  const [errors, setErrors]         = useState({});
  const [preview, setPreview]       = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const [form, setForm] = useState({
    room_id: '', category_id: '', item_name: '',
    brand: '', purchase_year: new Date().getFullYear(),
    condition: 'Baik', photo: null,
  });

  useEffect(() => {
    api.get('/rooms').then(r => setRooms(r.data));
    api.get('/categories').then(r => setCategories(r.data));
  }, []);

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

  // Klik "Simpan Aset" → validasi dulu, lalu tampilkan modal konfirmasi
  const handleSubmitClick = (e) => {
    e.preventDefault();
    setShowConfirm(true);
  };

  // Klik "Ya, simpan" di modal → baru kirim ke API
  const handleConfirm = async () => {
    setShowConfirm(false);
    setLoading(true);
    setErrors({});

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (v !== null && v !== '') fd.append(k, v);
    });

    try {
      await api.post('/assets', fd);
      setShowSuccess(true);
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
        toast.error('Periksa kembali isian form.');
      } else {
        toast.error('Gagal menyimpan aset. Coba lagi.');
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full border ${errors[field] ? 'border-red-400' : 'border-gray-300'} rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500`;

  const years = Array.from({ length: 30 }, (_, i) => new Date().getFullYear() - i);

  return (
    <div className="max-w-2xl">

      <ConfirmModal
        show={showConfirm}
        itemName={form.item_name || '(nama belum diisi)'}
        onConfirm={handleConfirm}
        onCancel={() => setShowConfirm(false)}
      />

      <SuccessModal
        show={showSuccess}
        itemName={form.item_name}
        onClose={() => navigate('/assets')}
      />

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Tambah Aset Baru</h1>
        <p className="text-gray-500 mt-1">Kode aset akan dibuat otomatis oleh sistem</p>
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
            <input
              type="text"
              value={form.item_name}
              onChange={e => handleChange('item_name', e.target.value)}
              className={inputClass('item_name')}
              placeholder="Contoh: Kursi Kerja, Laptop, Lemari Arsip"
              required
            />
            {errors.item_name && <p className="text-red-500 text-sm mt-1">{errors.item_name[0]}</p>}
          </div>

          <div>
            <label className="block text-base font-medium text-gray-700 mb-2">Merk / Brand</label>
            <input
              type="text"
              value={form.brand}
              onChange={e => handleChange('brand', e.target.value)}
              className={inputClass('brand')}
              placeholder="Contoh: Chitose, ASUS, Brother"
            />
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
                <button
                  key={c} type="button"
                  onClick={() => handleChange('condition', c)}
                  className={`py-3 rounded-xl border-2 text-base font-medium transition-all ${
                    form.condition === c
                      ? c === 'Baik'           ? 'border-green-500 bg-green-50 text-green-700'
                        : c === 'Rusak Ringan' ? 'border-yellow-500 bg-yellow-50 text-yellow-700'
                        : 'border-red-500 bg-red-50 text-red-700'
                      : 'border-gray-200 text-gray-500 hover:border-gray-300'
                  }`}
                >
                  {c === 'Baik' ? '✅' : c === 'Rusak Ringan' ? '⚠️' : '❌'} {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-base font-medium text-gray-700 mb-2">Foto Barang</label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhoto}
              className="w-full text-base text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            {preview && (
              <img src={preview} alt="preview" className="mt-3 w-40 h-40 object-cover rounded-xl border border-gray-200" />
            )}
          </div>

          {form.room_id && form.category_id && form.purchase_year && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-sm text-blue-700">
                ℹ️ Kode aset akan dibuat otomatis dengan format: <strong>[KODE_RUANGAN]-[TAHUN]-[KODE_KATEGORI][NOMOR]</strong>
              </p>
            </div>
          )}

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
              {loading ? '⏳ Menyimpan...' : '💾 Simpan Aset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}