import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import api from '../lib/axios';
import { useAuth } from '../context/AuthContext';

const conditionColor = { 'Baik': '#22c55e', 'Rusak Ringan': '#f59e0b', 'Rusak Berat': '#ef4444' };
const conditionBg    = { 'Baik': 'bg-green-50 border-green-200', 'Rusak Ringan': 'bg-yellow-50 border-yellow-200', 'Rusak Berat': 'bg-red-50 border-red-200' };
const conditionText  = { 'Baik': 'text-green-700', 'Rusak Ringan': 'text-yellow-700', 'Rusak Berat': 'text-red-700' };

export default function Dashboard() {
  const { user }    = useAuth();
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard')
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const { summary, assets_by_room, condition_by_room, recent_assets } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 mt-1">Selamat datang, <strong>{user?.name}</strong></p>
      </div>

      {/* Kartu statistik */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Total Aset',    value: summary.total_assets,     icon: '📦', color: 'bg-blue-50 border-blue-200',   text: 'text-blue-700' },
          { label: 'Kondisi Baik',  value: summary.good_condition,   icon: '✅', color: 'bg-green-50 border-green-200', text: 'text-green-700' },
          { label: 'Rusak Ringan',  value: summary.minor_damage,     icon: '⚠️', color: 'bg-yellow-50 border-yellow-200', text: 'text-yellow-700' },
          { label: 'Rusak Berat',   value: summary.major_damage,     icon: '❌', color: 'bg-red-50 border-red-200',    text: 'text-red-700' },
          { label: 'Total Ruangan', value: summary.total_rooms,      icon: '🏠', color: 'bg-purple-50 border-purple-200', text: 'text-purple-700' },
          { label: 'Kategori',      value: summary.total_categories, icon: '🏷️', color: 'bg-indigo-50 border-indigo-200', text: 'text-indigo-700' },
        ].map((s) => (
          <div key={s.label} className={`${s.color} border rounded-2xl p-4`}>
            <div className="text-2xl mb-2">{s.icon}</div>
            <div className={`text-3xl font-bold ${s.text}`}>{s.value}</div>
            <div className="text-sm text-gray-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Chart kondisi per ruangan */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Kondisi Aset per Ruangan</h2>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={condition_by_room} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="room" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="Baik"         fill="#22c55e" radius={[4,4,0,0]} />
            <Bar dataKey="Rusak Ringan" fill="#f59e0b" radius={[4,4,0,0]} />
            <Bar dataKey="Rusak Berat"  fill="#ef4444" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Aset per ruangan */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Jumlah Aset per Ruangan</h2>
          <div className="space-y-3">
            {assets_by_room.map((r) => (
              <div key={r.code} className="flex items-center gap-3">
                <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded text-gray-600 w-14 text-center">{r.code}</span>
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-gray-700">{r.room}</span>
                    <span className="text-sm font-semibold text-blue-700">{r.count}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full">
                    <div
                      className="h-2 bg-blue-500 rounded-full transition-all"
                      style={{ width: `${summary.total_assets ? (r.count / summary.total_assets) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Aset terbaru */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Aset Terbaru Diinput</h2>
          <div className="space-y-3">
            {recent_assets.map((a) => (
              <div key={a.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{a.item_name}</p>
                  <p className="text-xs text-gray-500">{a.item_code} · {a.room}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-lg border font-medium ${conditionBg[a.condition]} ${conditionText[a.condition]}`}>
                  {a.condition}
                </span>
              </div>
            ))}
            {recent_assets.length === 0 && (
              <p className="text-gray-400 text-sm text-center py-4">Belum ada aset</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}