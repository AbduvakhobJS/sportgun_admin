import { useState, useEffect } from 'react';
import api from '../api/axios';
import { UserPlus, Copy, Check, Search } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function Referrals() {
  const [referrals, setReferrals] = useState([]);
  const [userId, setUserId] = useState(''); // Yangi hamkor uchun kiritiladigan ID
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    fetchReferrals();
  }, []);

  const fetchReferrals = async () => {
    try {
      const res = await api.get('/referrals/all');
      setReferrals(res.data);
    } catch (err) {
      toast.error("Ma'lumotni yuklashda xato!");
    }
  };

  const handleCreateAffiliate = async (e) => {
    e.preventDefault();
    if (!userId) return toast.error("User ID kiriting");

    try {
      const res = await api.post('/referrals/create-affiliate', { userId });
      toast.success("Yangi hamkor yaratildi!");
      setUserId('');
      fetchReferrals(); // Ro'yxatni yangilash
    } catch (err) {
      toast.error(err.response?.data?.error || "Xatolik yuz berdi");
    }
  };

  const copyToClipboard = (id) => {
    const host = import.meta.env.VITE_REF_HOST_URL || window.location.host;
    const link = `${host}/?ref=${id}`;
    navigator.clipboard.writeText(link);  
    setCopiedId(id);
    toast.success("Link nusxalandi!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
          <h1 className="text-4xl font-black uppercase italic tracking-tighter text-zinc-900">
            Referal <span className="text-blue-600 underline">Tizimi</span>
          </h1>
          <p className="text-zinc-400 text-sm mt-2 font-medium">Hamkorlarni boshqarish va link yaratish</p>
        </div>

        {/* Tezkor hamkor yaratish formasi */}
        <form onSubmit={handleCreateAffiliate} className="flex gap-2 bg-zinc-100 p-2 rounded-2xl border border-zinc-200">
          <input 
            type="number" 
            placeholder="User ID kiriting..." 
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="bg-transparent pl-4 outline-none text-sm w-40"
          />
          <button type="submit" className="bg-zinc-900 text-white px-6 py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-blue-600 transition-all flex items-center gap-2">
            <UserPlus size={14} /> Qo'shish
          </button>
        </form>
      </div>

      {/* Referallar Jadvali */}
      <div className="bg-white rounded-[2.5rem] border border-zinc-100 shadow-2xl shadow-zinc-200/50 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-zinc-50/50 border-b border-zinc-100">
            <tr>
              <th className="p-6 text-[10px] font-black uppercase tracking-widest text-zinc-400">Hamkor ma'lumoti</th>
              <th className="p-6 text-[10px] font-black uppercase tracking-widest text-zinc-400">Kelgan mijoz</th>
              <th className="p-6 text-[10px] font-black uppercase tracking-widest text-zinc-400">Summa</th>
              <th className="p-6 text-[10px] font-black uppercase tracking-widest text-zinc-400">Holat</th>
              <th className="p-6 text-[10px] font-black uppercase tracking-widest text-zinc-400">Amal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-50">
  {referrals.length > 0 ? referrals.map((ref) => (
    <tr key={ref.referrer_id} className="hover:bg-zinc-50/30 transition-all group">
      <td className="p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-zinc-900 rounded-full flex items-center justify-center text-white font-black text-xs">
            {ref.referrer_name?.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-zinc-900 text-sm">{ref.referrer_name}</p>
            <p className="text-[10px] text-blue-600 font-bold uppercase">ID: #{ref.referrer_id}</p>
          </div>
        </div>
      </td>
      <td className="p-6 text-center">
        <p className="font-bold text-zinc-800 text-sm">{ref.total_customers || 0} ta</p>
        <p className="text-[10px] text-zinc-400 font-medium italic">Olib kelgan mijozlar</p>
      </td>
      <td className="p-6">
        <p className="font-black text-zinc-900 text-sm">
          {Number(ref.total_sales || 0).toLocaleString()} UZS
        </p>
        <p className="text-[10px] text-green-600 font-bold">Jami daromad</p>
      </td>
      <td className="p-6">
        <span className="px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-blue-100 text-blue-700">
          Aktiv Hamkor
        </span>
      </td>
      <td className="p-6 text-right">
        <button 
          onClick={() => copyToClipboard(ref.referrer_id)}
          className={`p-3 rounded-2xl transition-all ${
            copiedId === ref.referrer_id ? 'bg-green-500 text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-900 hover:text-white'
          }`}
        >
          {copiedId === ref.referrer_id ? <Check size={16} /> : <Copy size={16} />}
        </button>
      </td>
    </tr>
  )) : (
    <tr>
      <td colSpan="5" className="p-20 text-center text-zinc-400 font-medium italic text-sm">
        Hamkorlar topilmadi...
      </td>
    </tr>
  )}
</tbody>
        </table>
      </div>
    </div>
  );
}