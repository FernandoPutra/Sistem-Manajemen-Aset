import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider }  from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute    from './components/Layout/ProtectedRoute';

import Login           from './pages/Login';
import Dashboard       from './pages/Dashboard';
import AssetsIndex     from './pages/Assets/Index';
import AssetsAdd       from './pages/Assets/Add';
import AssetsEdit      from './pages/Assets/Edit';
import RoomsIndex      from './pages/Rooms/Index';
import CategoriesIndex from './pages/Categories/Index';
import PrintQR         from './pages/PrintQR';
import RoomView        from './pages/Public/RoomView';

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/login"     element={<Login />} />
            <Route path="/cek/:code" element={<RoomView />} />

            {/* Protected */}
            <Route element={<ProtectedRoute />}>
              <Route path="/"                element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard"       element={<Dashboard />} />
              <Route path="/assets"          element={<AssetsIndex />} />
              <Route path="/assets/add"      element={<AssetsAdd />} />
              <Route path="/assets/:id/edit" element={<AssetsEdit />} />
              <Route path="/rooms"           element={<RoomsIndex />} />
              <Route path="/categories"      element={<CategoriesIndex />} />
              <Route path="/print/qr"        element={<PrintQR />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}