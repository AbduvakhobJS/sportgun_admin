import { useEffect, useState } from 'react';
import api from '../api/axios';
import { 
  Package, 
  Layers, 
  ShoppingCart, 
  FileText, 
  TrendingUp, 
  Clock, 
  ChevronRight,
  LayoutDashboard
} from 'lucide-react';

// StatCard komponenti - Ikonka va ranglar bilan boyitilgan
const StatCard = ({ title, value, color, icon: Icon }) => (
  <div className="bg-white p-6 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-50 flex items-center gap-5 group hover:scale-[1.02] transition-all duration-300">
    <div className={`p-4 rounded-2xl text-white shadow-lg`} style={{ backgroundColor: color }}>
      <Icon size={24} strokeWidth={2.5} />
    </div>
    <div>
      <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">{title}</p>
      <p className="text-2xl font-black text-slate-800 leading-none tracking-tight">{value}</p>
    </div>
  </div>
);

export default function Dashboard() {
  const [stats, setStats] = useState({
    products: 0,
    categories: 0,
    orders: 0,
    blogs: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Ma'lumotlarni parallel ravishda yig'amiz
        const [pRes, cRes, oRes, bRes] = await Promise.all([
          api.get('/products'),
          api.get('/categories'),
          api.get('/orders'),
          api.get('/blogs')
        ]);

        setStats({
          products: pRes.data.length,
          categories: cRes.data.length,
          orders: oRes.data.length,
          blogs: bRes.data.length
        });

        // Oxirgi 5 ta buyurtmani saralab olish
        const sortedOrders = oRes.data
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
          .slice(0, 5);
        setRecentOrders(sortedOrders);

        setLoading(false);
      } catch (err) {
        console.error("Dashboard yuklashda xato:", err);
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Sarlavha qismi */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <LayoutDashboard className="text-blue-600" size={32} />
            Boshqaruv paneli
          </h1>
          <p className="text-slate-400 text-sm font-medium mt-1">Tizimning umumiy holati va oxirgi harakatlar</p>
        </div>
        <div className="hidden md:flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-xl border border-blue-100">
          <TrendingUp size={16} />
          <span className="text-xs font-black uppercase tracking-wider">Jonli statistika</span>
        </div>
      </div>

      {/* Statistika kartalari */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Mahsulotlar" value={`${stats.products} ta`} color="#3b82f6" icon={Package} />
        <StatCard title="Kategoriyalar" value={`${stats.categories} ta`} color="#10b981" icon={Layers} />
        <StatCard title="Buyurtmalar" value={`${stats.orders} ta`} color="#f59e0b" icon={ShoppingCart} />
        <StatCard title="Bloglar" value={`${stats.blogs} ta`} color="#8b5cf6" icon={FileText} />
      </div>

      {/* Oxirgi buyurtmalar jadvali */}
      <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between">
          <h3 className="text-lg font-black text-slate-800 flex items-center gap-3">
            <Clock className="text-blue-600" size={20} />
            Oxirgi buyurtmalar
          </h3>
          <button className="text-blue-600 text-xs font-black uppercase tracking-widest hover:underline flex items-center gap-1">
            Barchasi <ChevronRight size={14} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">ID</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Mijoz</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Sana</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Summa</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-5 text-sm font-black text-slate-400 italic">#{order.id}</td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold text-xs">
                        {order.full_name?.charAt(0)}
                      </div>
                      <span className="text-sm font-bold text-slate-700">{order.full_name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-sm font-medium text-slate-500">
                    {new Date(order.created_at).toLocaleDateString('uz-UZ')}
                  </td>
                  <td className="px-8 py-5 text-sm font-black text-slate-900">
                    {Number(order.total_amount).toLocaleString()} <span className="text-[10px] text-blue-600">UZS</span>
                  </td>
                  <td className="px-8 py-5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                      order.status === 'completed' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                      order.status === 'pending' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                      'bg-slate-50 text-slate-500 border-slate-100'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {recentOrders.length === 0 && (
          <div className="p-20 text-center text-slate-400 italic font-medium">
            Hozircha buyurtmalar mavjud emas.
          </div>
        )}
      </div>
    </div>
  );
}