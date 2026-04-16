import { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

const icons  = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
const colors = {
  success: 'bg-green-50 border-green-400 text-green-800',
  error:   'bg-red-50 border-red-400 text-red-800',
  warning: 'bg-yellow-50 border-yellow-400 text-yellow-800',
  info:    'bg-blue-50 border-blue-400 text-blue-800',
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success', title = '', duration = 3000) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type, title }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const toast = {
    success: (msg, title = 'Berhasil!')  => addToast(msg, 'success', title),
    error:   (msg, title = 'Gagal!')     => addToast(msg, 'error',   title),
    warning: (msg, title = 'Perhatian!') => addToast(msg, 'warning', title),
    info:    (msg, title = 'Info')       => addToast(msg, 'info',    title),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}

      {/* Tampilan notifikasi pojok kanan atas */}
      <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-3 w-80">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-start gap-3 px-4 py-4 rounded-2xl border-l-4 shadow-lg ${colors[t.type]}`}
            style={{ animation: 'slideIn 0.3s ease-out' }}
          >
            <span className="text-xl flex-shrink-0">{icons[t.type]}</span>
            <div className="flex-1 min-w-0">
              {t.title && <p className="font-semibold text-base">{t.title}</p>}
              <p className="text-sm mt-0.5 leading-snug">{t.message}</p>
            </div>
            <button
              onClick={() => removeToast(t.id)}
              className="text-gray-400 hover:text-gray-600 flex-shrink-0 text-xl leading-none"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
      `}</style>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);