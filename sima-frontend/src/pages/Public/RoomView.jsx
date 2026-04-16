import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../lib/axios';

const conditionConfig = {
  'Baik':         { bg: 'bg-green-100',  text: 'text-green-700',  icon: '✅' },
  'Rusak Ringan': { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: '⚠️' },
  'Rusak Berat':  { bg: 'bg-red-100',    text: 'text-red-700',    icon: '❌' },
};

export default function RoomView() {
  const { code } = useParams();
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get(`/rooms/${code}/public`)
      .then(res => setData(res.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [code]);

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500 text-lg">Memuat data ruangan...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Ruangan Tidak Ditemukan</h1>
        <p className="text-gray-500">Kode ruangan <strong>{code}</strong> tidak ada dalam sistem.</p>
      </div>
    </div>
  );

  const filtered = data.assets.filter(a =>
    a.item_name.toLowerCase().includes(search.toLowerCase()) ||
    a.item_code.toLowerCase().includes(search.toLowerCase()) ||
    (a.brand || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-blue-700 text-white px-4 pt-8 pb-6">
        <div className="max-w-lg mx-auto">
          <p className="text-blue-200 text-sm mb-1">SIMA-BPPMHKP</p>
          <h1 className="text-2xl font-bold">{data.room.name}</h1>
          {data.room.description && <p className="text-blue-200 text-sm mt-1">{data.room.description}</p>}
          <div className="flex items-center gap-4 mt-4">
            <div className="bg-white/20 rounded-xl px-4 py-2 text-center">
              <div className="text-2xl font-bold">{data.total}</div>
              <div className="text-xs text-blue-200">Total Aset</div>
            </div>
            <div className="bg-white/20 rounded-xl px-4 py-2 text-center">
              <div className="text-2xl font-bold">{data.assets.filter(a => a.condition === 'Baik').length}</div>
              <div className="text-xs text-blue-200">Kondisi Baik</div>
            </div>
            <div className="bg-white/20 rounded-xl px-4 py-2 text-center">
              <div className="text-2xl font-bold">{data.assets.filter(a => a.condition !== 'Baik').length}</div>
              <div className="text-xs text-blue-200">Perlu Perhatian</div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-5">
        {/* Search */}
        <input
          type="text"
          placeholder="🔍 Cari nama / kode barang..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full border border-gray-300 rounded-2xl px-5 py-4 text-base focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm mb-4"
        />

        {/* List aset */}
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <div className="text-5xl mb-3">📭</div>
              <p className="text-lg">Tidak ada barang ditemukan</p>
            </div>
          ) : (
            filtered.map((a) => {
              const cond = conditionConfig[a.condition];
              return (
                <div key={a.id} className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
                  <div className="flex items-start gap-3">
                    {/* Foto */}
                    {a.photo_url ? (
                      <img src={`http://localhost:8000${a.photo_url}`} alt={a.item_name}
                        className="w-16 h-16 object-cover rounded-xl border border-gray-200 flex-shrink-0" />
                    ) : (
                      <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <span className="text-2xl">📦</span>
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-semibold text-gray-800 leading-tight">{a.item_name}</h3>
                        <span className={`flex-shrink-0 text-xs px-2 py-1 rounded-lg font-medium ${cond.bg} ${cond.text}`}>
                          {cond.icon} {a.condition}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded text-xs">{a.item_code}</span>
                        {a.brand && <span className="ml-2">{a.brand}</span>}
                      </p>
                      <div className="flex gap-3 mt-2 text-xs text-gray-400">
                        <span>🏷️ {a.category}</span>
                        <span>📅 {a.purchase_year} ({a.age} thn)</span>
                      </div>
                      {a.last_checked && (
                        <p className="text-xs text-gray-400 mt-1">🔍 Dicek: {a.last_checked}</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-8 pb-4">
          <p className="text-xs text-gray-400">Data diperbarui secara real-time</p>
          <p className="text-xs text-gray-400 mt-1">SIMA-BPPMHKP © {new Date().getFullYear()}</p>
        </div>
      </div>
    </div>
  );
}