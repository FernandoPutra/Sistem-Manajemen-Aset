import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import api from '../lib/axios';

export default function PrintQR() {
  const [rooms, setRooms]         = useState([]);
  const [selected, setSelected]   = useState([]);
  const [size, setSize]           = useState(150);
  const [loading, setLoading]     = useState(true);

  const BASE_URL = window.location.origin;

  useEffect(() => {
    api.get('/rooms').then(r => setRooms(r.data)).finally(() => setLoading(false));
  }, []);

  const toggleRoom = (id) => {
    setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  };

  const selectAll   = () => setSelected(rooms.map(r => r.id));
  const deselectAll = () => setSelected([]);

  const handlePrint = () => window.print();

  const selectedRooms = rooms.filter(r => selected.includes(r.id));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Cetak QR Code</h1>
        <p className="text-gray-500 mt-1">Generate label QR untuk ditempel di pintu ruangan</p>
      </div>

      {/* Pengaturan — disembunyikan saat print */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 print:hidden">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-700">Pilih Ruangan</h2>
          <div className="flex gap-2">
            <button onClick={selectAll} className="text-sm px-3 py-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100">Pilih Semua</button>
            <button onClick={deselectAll} className="text-sm px-3 py-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200">Reset</button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-8"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {rooms.map(r => (
              <label key={r.id} className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                selected.includes(r.id) ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
              }`}>
                <input
                  type="checkbox"
                  checked={selected.includes(r.id)}
                  onChange={() => toggleRoom(r.id)}
                  className="w-5 h-5 accent-blue-600"
                />
                <div>
                  <p className="text-sm font-semibold text-gray-800">{r.name}</p>
                  <p className="text-xs text-gray-500 font-mono">{r.code}</p>
                </div>
              </label>
            ))}
          </div>
        )}

        {/* Ukuran QR */}
        <div className="mt-5 flex items-center gap-4 flex-wrap">
          <span className="text-base font-medium text-gray-700">Ukuran QR:</span>
          {[{ label: '2×2 cm (kecil)', val: 100 }, { label: '5×5 cm (besar)', val: 200 }].map(s => (
            <label key={s.val} className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="size" value={s.val} checked={size === s.val} onChange={() => setSize(s.val)} className="w-5 h-5 accent-blue-600" />
              <span className="text-base text-gray-700">{s.label}</span>
            </label>
          ))}
        </div>

        <button
          onClick={handlePrint}
          disabled={selected.length === 0}
          className="mt-5 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-semibold py-4 rounded-xl text-base transition-all"
        >
          🖨️ Cetak {selected.length > 0 ? `${selected.length} Label QR` : 'QR Code'}
        </button>
      </div>

      {/* Preview & Area Cetak */}
      {selectedRooms.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <h2 className="text-lg font-semibold text-gray-700 mb-4 print:hidden">Preview Label QR</h2>
          <div className="flex flex-wrap gap-6 justify-center">
            {selectedRooms.map(r => (
              <div
                key={r.id}
                className="flex flex-col items-center p-4 border-2 border-dashed border-gray-300 rounded-2xl print:border-gray-400 print:rounded-none"
                style={{ width: size + 80 }}
              >
                <p className="text-xs font-bold text-gray-600 mb-1 text-center">SIMA-BPPMHKP</p>
                <QRCodeSVG
                  value={`${BASE_URL}/cek/${r.code}`}
                  size={size}
                  level="H"
                  includeMargin
                />
                <p className="text-sm font-bold text-gray-800 mt-2 text-center">{r.name}</p>
                <p className="text-xs text-gray-500 font-mono">{r.code}</p>
                <p className="text-xs text-gray-400 mt-1 text-center break-all">{BASE_URL}/cek/{r.code}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CSS Print */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .print\\:hidden { display: none !important; }
          .flex.flex-wrap { visibility: visible; position: fixed; top: 0; left: 0; width: 100%; }
          .flex.flex-wrap * { visibility: visible; }
        }
      `}</style>
    </div>
  );
}