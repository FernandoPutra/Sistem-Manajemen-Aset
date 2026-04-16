import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import logo from '../../pages/Public/logoLoginPage.png';

const navItems = [
  { to: '/dashboard',   icon: '📊', label: 'Dashboard' },
  { to: '/assets',      icon: '📦', label: 'Data Aset' },
  { to: '/assets/add',  icon: '➕', label: 'Tambah Aset' },
  { to: '/rooms',       icon: '🏠', label: 'Ruangan' },
  { to: '/categories',  icon: '🏷️', label: 'Kategori' },
  { to: '/print/qr',    icon: '📱', label: 'Cetak QR Code' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 flex flex-col shadow-sm z-10">
      {/* Logo */}
     <div className="flex flex-col items-center">
  <img
    src={logo}
    alt="Logo"
    className="h-100 object-contain"
  />
  <p className="text-xs text-blue-600 mt-1 font-semibold">SIMA-BPPMHKP</p>
</div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-all ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
          >
            <span className="text-xl">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User info + logout */}
      <div className="p-4 border-t border-gray-100">
        <div className="px-4 py-3 bg-gray-50 rounded-xl mb-2">
          <p className="text-sm font-semibold text-gray-800 truncate">{user?.name}</p>
          <p className="text-xs text-gray-500">{user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Operator'}</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium text-red-600 hover:bg-red-50 transition-all"
        >
          <span className="text-xl">🚪</span>
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}