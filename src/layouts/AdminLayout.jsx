import { useState } from 'react'; // 👈 1. useState qo'shdik
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Layers, 
  FileText, 
  LogOut,
  Menu,
  X, // 👈 2. Yopish ikonkasini ham olib kirdik
  Box,
  User
} from 'lucide-react';

const AdminLayout = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false); // 👈 3. Menyuni ochish/yopish holati

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const menuItems = [
    { name: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={20} /> },
    { name: 'Mahsulotlar', path: '/admin/products', icon: <ShoppingBag size={20} /> },
    { name: 'Kategoriyalar', path: '/admin/categories', icon: <Layers size={20} /> },
    { name: 'Bloglar', path: '/admin/blogs', icon: <FileText size={20} /> },
    { name: 'Buyurtmalar', path: '/admin/orders', icon: <Box size={20} /> },
    { name: 'Referral', path: '/admin/referral', icon: <Box size={20} /> },
    { name: 'Foydalanuvchilar', path: '/admin/users', icon: <User size={20} /> },
    { name: 'Sotuvlar', path: '/admin/sales', icon: <ShoppingBag size={20} /> },
  ];

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      
      {/* 4. MOBIL QURILMALAR UCHUN ORQA FON (ZATEMNENIE) */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* 5. SIDEBAR (Katta ekranda statik, mobilda yondan chiquvchi bo'ldi) */}
      <aside className={`
        fixed inset-y-0 left-0 w-64 bg-gray-900 text-white flex flex-col z-50 transition-transform duration-300 transform
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} 
        md:relative md:translate-x-0 md:flex
      `}>
        <div className="p-6 text-2xl font-bold border-b border-gray-800 text-blue-400 flex justify-between items-center">
          <span>Sportgun Admin</span>
          {/* Mobilda yopish tugmasi */}
          <button className="md:hidden text-white" onClick={() => setIsOpen(false)}>
            <X size={24} />
          </button>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)} // 👈 Menyu bosilganda avtomatik yopiladi
              className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-800 transition-colors"
            >
              {item.icon}
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>
        
        <button 
          onClick={handleLogout}
          className="m-4 flex items-center space-x-3 p-3 rounded-lg bg-red-600 hover:bg-red-700 transition"
        >
          <LogOut size={20} />
          <span>Chiqish</span>
        </button>
      </aside>

      {/* Asosiy Content qismi */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navbar */}
        <header className="h-16 bg-white shadow-sm flex items-center justify-between px-6 md:px-8">
          
          {/* 6. BURGER TUGMASI (onClick hodisasi ulandi) */}
          <button 
            onClick={() => setIsOpen(true)} 
            className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            <Menu size={24} />
          </button>

          <div className="text-gray-600 font-medium">Xush kelibsiz!</div>
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
            AV
          </div>
        </header>

        {/* Sahifalar almashadigan joy */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-8 bg-gray-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;