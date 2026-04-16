import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const conditionBadge = {
  'Baik':         'bg-green-100 text-green-700',
  'Rusak Ringan': 'bg-yellow-100 text-yellow-700',
  'Rusak Berat':  'bg-red-100 text-red-700',
};

// ── Modal Konfirmasi Hapus ──────────────────────────────────────────
function DeleteModal({ target, onConfirm, onCancel }) {
  if (!target) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-8 w-full max-w-sm border border-gray-100 text-center">
        <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-5 ring-4 ring-red-50">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
            <path d="M10 11v6M14 11v6"/>
            <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
          </svg>
        </div>
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Hapus aset ini?</h2>
        <p className="text-sm text-gray-500 mb-4">Kamu akan menghapus aset berikut secara permanen:</p>
        <div className="bg-gray-50 rounded-xl px-4 py-3 mb-4 text-left">
          <p className="font-semibold text-gray-800 text-sm mb-1">{target.item_name}</p>
          <span className="font-mono text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-md">
            {target.item_code}
          </span>
        </div>
        <p className="text-xs text-red-500 mb-6">Tindakan ini tidak dapat dibatalkan.</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl bg-red-50 text-red-600 border border-red-200 text-sm font-medium hover:bg-red-100 transition-all"
          >
            Ya, hapus
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Modal Sukses ────────────────────────────────────────────────────
function SuccessModal({ message, onClose }) {
  if (!message) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-8 w-full max-w-sm border border-gray-100 text-center">
        <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-5 ring-4 ring-green-50">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Berhasil!</h2>
        <p className="text-sm text-gray-500 mb-6">{message}</p>
        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-medium transition-all"
        >
          Oke
        </button>
      </div>
    </div>
  );
}

// ── Komponen Utama ──────────────────────────────────────────────────
export default function AssetsIndex() {
  const { user } = useAuth();
  const toast    = useToast();

  const [assets, setAssets]         = useState([]);
  const [rooms, setRooms]           = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [meta, setMeta]             = useState({});
  const [page, setPage]             = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [successMsg, setSuccessMsg]     = useState('');

  const [filters, setFilters] = useState({
    search: '', room_id: '', category_id: '', condition: '',
  });

  const fetchAssets = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, per_page: 15, ...filters };
      const res = await api.get('/assets', { params });
      setAssets(res.data.data);
      setMeta(res.data.meta || { last_page: res.data.last_page, total: res.data.total });
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [page, filters]);

  useEffect(() => { fetchAssets(); }, [fetchAssets]);

  useEffect(() => {
    api.get('/rooms').then(r => setRooms(r.data));
    api.get('/categories').then(r => setCategories(r.data));
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/assets/${deleteTarget.id}`);
      setDeleteTarget(null);
      setSuccessMsg(`Aset "${deleteTarget.item_name}" berhasil dihapus.`);
      fetchAssets();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Gagal menghapus aset.');
      setDeleteTarget(null);
    }
  };

  const handleFilterChange = (key, val) => {
    setFilters(f => ({ ...f, [key]: val }));
    setPage(1);
  };

  return (
    <div className="space-y-5">

      <DeleteModal
        target={deleteTarget}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <SuccessModal
        message={successMsg}
        onClose={() => setSuccessMsg('')}
      />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Data Aset</h1>
          <p className="text-gray-500 mt-1">Kelola seluruh inventaris aset kantor</p>
        </div>
        <Link
          to="/assets/add"
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-3 rounded-xl text-base transition-all flex items-center gap-2"
        >
          ➕ Tambah Aset
        </Link>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="🔍 Cari nama / kode / merk..."
            value={filters.search}
            onChange={e => handleFilterChange('search', e.target.value)}
            className="border border-gray-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={filters.room_id}
            onChange={e => handleFilterChange('room_id', e.target.value)}
            className="border border-gray-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Semua Ruangan</option>
            {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
          <select
            value={filters.category_id}
            onChange={e => handleFilterChange('category_id', e.target.value)}
            className="border border-gray-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Semua Kategori</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select
            value={filters.condition}
            onChange={e => handleFilterChange('condition', e.target.value)}
            className="border border-gray-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Semua Kondisi</option>
            <option value="Baik">Baik</option>
            <option value="Rusak Ringan">Rusak Ringan</option>
            <option value="Rusak Berat">Rusak Berat</option>
          </select>
        </div>
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : assets.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-3">📭</div>
            <p className="text-lg">Tidak ada aset ditemukan</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['Kode', 'Nama Barang', 'Ruangan', 'Kategori', 'Thn', 'Kondisi', 'Aksi'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-sm font-semibold text-gray-600">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {assets.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4">
                      <span className="font-mono text-sm bg-blue-50 text-blue-700 px-2 py-1 rounded-lg">{a.item_code}</span>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium text-gray-800 text-base">{a.item_name}</p>
                      {a.brand && <p className="text-sm text-gray-400">{a.brand}</p>}
                    </td>
                    <td className="px-4 py-4 text-base text-gray-600">{a.room?.name}</td>
                    <td className="px-4 py-4 text-base text-gray-600">{a.category?.name}</td>
                    <td className="px-4 py-4 text-base text-gray-600">{a.purchase_year}</td>
                    <td className="px-4 py-4">
                      <span className={`text-sm px-3 py-1 rounded-full font-medium ${conditionBadge[a.condition]}`}>
                        {a.condition}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex gap-2">
                        <Link
                          to={`/assets/${a.id}/edit`}
                          className="bg-blue-50 text-blue-700 hover:bg-blue-100 px-3 py-2 rounded-lg text-sm font-medium transition-all"
                        >
                          ✏️ Edit
                        </Link>
                        {user?.role === 'SUPER_ADMIN' && (
                          <button
                            onClick={() => setDeleteTarget(a)}
                            className="bg-red-50 text-red-700 hover:bg-red-100 px-3 py-2 rounded-lg text-sm font-medium transition-all"
                          >
                            🗑️ Hapus
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {meta.last_page > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-sm text-gray-500">Total: {meta.total} aset</p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium disabled:opacity-40 hover:bg-gray-50"
              >
                ← Prev
              </button>
              <span className="px-4 py-2 text-sm text-gray-600">{page} / {meta.last_page}</span>
              <button
                onClick={() => setPage(p => Math.min(meta.last_page, p + 1))}
                disabled={page === meta.last_page}
                className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium disabled:opacity-40 hover:bg-gray-50"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}