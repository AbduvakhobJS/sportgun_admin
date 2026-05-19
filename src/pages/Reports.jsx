import { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  Calendar, 
  Download,
  ArrowUpRight,
  Filter
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../api/axios';

export default function Report() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalAmount: 0,
    totalOrders: 0,
    referralSales: 0
  });

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await api.get('/reports/sales');
      setSales(res.data);
      
      // Statistikani hisoblash
      const total = res.data.reduce((sum, item) => sum + Number(item.total_amount), 0);
      const refSales = res.data.filter(item => item.referrer_name).length;
      
      setStats({
        totalAmount: total,
        totalOrders: res.data.length,
        referralSales: refSales
      });
    } catch (err) {
      toast.error("Hisobotlarni yuklashda xato yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8 bg-[#fcfcfc] min-h-screen">
      {/* Sarlavha qismi */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
        <div>
          <h1 className="text-4xl font-black uppercase italic tracking-tighter text-zinc-900">
            Savdo <span className="text-blue-600 underline">Hisoboti</span>
          </h1>
          <p className="text-zinc-400 text-sm font-medium mt-1">Platformadagi barcha moliyaviy amallar va tahlillar</p>
        </div>
        
        
      </div>

      {/* Statistika Kartalari */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <StatCard 
          title="Umumiy Tushum" 
          value={`${stats.totalAmount.toLocaleString()} UZS`} 
          icon={<TrendingUp className="text-green-600" />}
          bgColor="bg-green-50"
        />
        <StatCard 
          title="Jami Buyurtmalar" 
          value={`${stats.totalOrders} ta`} 
          icon={<ShoppingBag className="text-blue-600" />}
          bgColor="bg-blue-50"
        />
        <StatCard 
          title="Referal Sotuvlar" 
          value={`${stats.referralSales} ta`} 
          icon={<Users className="text-purple-600" />}
          bgColor="bg-purple-50"
        />
      </div>

      {/* Asosiy Jadval */}
      <div className="bg-white rounded-[2rem] border-2 border-zinc-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
          <h3 className="font-black uppercase text-xs tracking-widest text-zinc-500">Sotuvlar Tarixi</h3>
          <Filter size={16} className="text-zinc-400" />
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-100">
                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-zinc-400">Sana / Vaqt</th>
                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-zinc-400">Mijoz</th>
                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-zinc-400">Summa</th>
                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-zinc-400">Manba (Referal)</th>
                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-zinc-400">Holat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50">
              {sales.map((sale) => (
                <tr key={sale.order_id} className="hover:bg-zinc-50/50 transition-colors group">
                  <td className="p-6">
                    <div className="flex items-center gap-2 text-zinc-500">
                      <Calendar size={14} />
                      <span className="text-xs font-bold uppercase">
                        {new Date(sale.created_at).toLocaleString('uz-UZ', { 
                          day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' 
                        })}
                      </span>
                    </div>
                  </td>
                  <td className="p-6">
                    <p className="font-bold text-zinc-900 text-sm">{sale.customer_name}</p>
                    <p className="text-[10px] text-zinc-400 font-medium">ID: #{sale.order_id}</p>
                  </td>
                  <td className="p-6">
                    <p className="font-black text-zinc-900 text-sm">
                      {Number(sale.total_amount).toLocaleString()} <span className="text-[10px]">UZS</span>
                    </p>
                  </td>
                  <td className="p-6">
                    {sale.referrer_name ? (
                      <div className="flex items-center gap-1.5 bg-blue-50 text-blue-700 w-fit px-3 py-1 rounded-full border border-blue-100">
                        <Users size={12} />
                        <span className="text-[10px] font-black uppercase">{sale.referrer_name}</span>
                      </div>
                    ) : (
                      <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-tighter italic">Organik sotuv</span>
                    )}
                  </td>
                  <td className="p-6">
                    <div className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-widest ${
                      sale.status === 'completed' ? 'text-green-600' : 'text-amber-500'
                    }`}>
                      <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                        sale.status === 'completed' ? 'bg-green-600' : 'bg-amber-500'
                      }`} />
                      {sale.status}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Yordamchi Komponent: Statistika Kartasi
function StatCard({ title, value, icon, bgColor }) {
  return (
    <div className="bg-white p-6 rounded-[2rem] border-2 border-zinc-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
      <div className={`absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <div className={`${bgColor} w-12 h-12 rounded-2xl flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1">{title}</p>
      <h3 className="text-2xl font-black text-zinc-900 tracking-tighter">{value}</h3>
      <div className="flex items-center gap-1 mt-2 text-[10px] font-bold text-green-600">
        <ArrowUpRight size={12} /> +12.5% o'sish
      </div>
    </div>
  );
}