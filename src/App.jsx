import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Categories from './pages/Categories'; // Yangi sahifa
import AdminLayout from './layouts/AdminLayout';
import Products from './pages/Products';
import Blogs from './pages/Blogs';
import Orders from './pages/Order';
import Referrals from './pages/Referrals';
import Users from './pages/Users';
import Reports from './pages/Reports';
function App() {
  // Token borligini tekshirish
  const isAuthenticated = !!localStorage.getItem('token');

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* Himoyalangan Admin yo'llari */}
        <Route path="/admin" element={isAuthenticated ? <AdminLayout /> : <Navigate to="/login" />}>
          <Route index element={<Dashboard />} />
          <Route path="categories" element={<Categories />} />
          <Route path="products" element={<Products />} />
          <Route path="blogs" element={<Blogs />} />
          <Route path="orders" element={<Orders />} />
          <Route path="referral" element={<Referrals />} />
          <Route path="users" element={<Users />} />
          <Route path="sales" element={<Reports />} />
          {/* Bularni ham sekin-sekin to'ldiramiz */}
          
        </Route>

        <Route path="*" element={<Navigate to="/admin" />} />
      </Routes>
    </Router>
  );
}

export default App;