import { useEffect, useState } from 'react';
import api from '../api/axios';
import { 
  Trash2, RefreshCw, CheckCircle, Clock, 
  XCircle, Package, Truck, RotateCcw 
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/orders');
      setOrders(res.data);
    } catch (err) { 
      console.error(err); 
      toast.error("Ma'lumotlarni yuklashda xatolik!");
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const updateStatus = async (id, newStatus) => {
    try {
      await api.patch(`/orders/${id}`, { status: newStatus }); 
      toast.success(`Status yangilandi: ${newStatus}`);
      fetchOrders();
    } catch (err) { 
      toast.error("Statusni yangilashda xato!"); 
    }
  };

  const deleteOrder = async (id) => {
    if (!window.confirm("Buyurtmani butunlay o'chirishni xohlaysizmi?")) return;
    try {
      await api.delete(`/orders/${id}`);
      toast.success("Buyurtma o'chirildi");
      fetchOrders();
    } catch (err) { 
      toast.error("O'chirishda xato!"); 
    }
  };

  // Status uslublari va matnlari
  const getStatusConfig = (status) => {
    switch (status) {
      case 'pending': 
        return { label: 'Kutilmoqda', css: 'bg-yellow-100 text-yellow-600' };
      case 'processing': 
        return { label: 'Jarayonda', css: 'bg-blue-100 text-blue-600' };
      case 'delivering': 
        return { label: 'Yo\'lda', css: 'bg-purple-100 text-purple-600' };
      case 'completed': 
        return { label: 'Yakunlandi', css: 'bg-green-100 text-green-600' };
      case 'cancelled': 
        return { label: 'Bekor qilindi', css: 'bg-red-100 text-red-600' };
      default: 
        return { label: status, css: 'bg-slate-100 text-slate-600' };
    }
  };

  return (
    <div className="p-8 bg-[#f4f7fe] min-h-screen">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight italic uppercase">
            Order <span className="text-blue-600">Tracking</span>
          </h1>
          <p className="text-slate-500 font-medium italic">Barcha buyurtmalar va statuslar boshqaruvi</p>
        </div>
        <button 
          onClick={fetchOrders} 
          className="p-4 bg-white shadow-sm rounded-3xl text-slate-400 hover:text-blue-600 transition-all active:scale-95"
        >
          <RefreshCw size={22} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="p-6 text-[10px] font-black uppercase text-slate-400">Mijoz / Tel</th>
              <th className="p-6 text-[10px] font-black uppercase text-slate-400">Summa</th>
              <th className="p-6 text-[10px] font-black uppercase text-slate-400">Status</th>
              <th className="p-6 text-[10px] font-black uppercase text-slate-400">Sana</th>
              <th className="p-6 text-[10px] font-black uppercase text-slate-400 text-right">Boshqaruv</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {orders.map(order => {
              const config = getStatusConfig(order.status);
              return (
                <tr key={order.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="p-6">
                    <div className="font-bold text-slate-800 italic">{order.customer_name}</div>
                    <div className="text-xs text-slate-400 font-medium">{order.phone_number}</div>
                  </td>
                  <td className="p-6 font-black text-slate-900">
                    {Number(order.total_amount).toLocaleString()} <span className="text-[10px] text-slate-400">UZS</span>
                  </td>
                  <td className="p-6">
                    <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-wider ${config.css}`}>
                      {config.label}
                    </span>
                  </td>
                  <td className="p-6 text-xs text-slate-400">
                    {new Date(order.created_at).toLocaleString('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                  </td>
                  <td className="p-6">
                    <div className="flex justify-end gap-1.5">
                      {/* Processing */}
                      <button onClick={() => updateStatus(order.id, 'processing')} title="Jarayonda" className="p-2.5 bg-blue-50 text-blue-500 rounded-xl hover:bg-blue-500 hover:text-white transition-all">
                        <RotateCcw size={16} />
                      </button>
                      
                      {/* Delivering */}
                      <button onClick={() => updateStatus(order.id, 'delivering')} title="Yo'lda" className="p-2.5 bg-purple-50 text-purple-500 rounded-xl hover:bg-purple-500 hover:text-white transition-all">
                        <Truck size={16} />
                      </button>

                      {/* Completed */}
                      <button onClick={() => updateStatus(order.id, 'completed')} title="Yakunlash" className="p-2.5 bg-green-50 text-green-500 rounded-xl hover:bg-green-500 hover:text-white transition-all">
                        <CheckCircle size={16} />
                      </button>

                      {/* Cancelled */}
                      <button onClick={() => updateStatus(order.id, 'cancelled')} title="Bekor qilish" className="p-2.5 bg-red-50 text-red-400 rounded-xl hover:bg-red-500 hover:text-white transition-all">
                        <XCircle size={16} />
                      </button>

                      <div className="w-px h-8 bg-slate-100 mx-1" />

                      {/* Delete */}
                      <button onClick={() => deleteOrder(order.id)} title="O'chirish" className="p-2.5 text-slate-300 hover:text-red-600 transition-all">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {orders.length === 0 && !loading && (
          <div className="p-20 text-center text-slate-300">
            <Package size={48} className="mx-auto mb-4 opacity-20" />
            <p className="font-bold italic uppercase tracking-widest text-sm">Hozircha buyurtmalar mavjud emas</p>
          </div>
        )}
      </div>
    </div>
  );
}