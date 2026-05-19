import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Search, UserCheck, ShieldCheck, ShieldAlert, Trash2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users/all');
      setUsers(res.data);
    } catch (err) {
      toast.error("Foydalanuvchilarni yuklashda xatolik!");
    } finally {
      setLoading(false);
    }
  };

  // --- O'CHIRISH FUNKSIYASI ---
  const handleDelete = async (userId) => {
    if (window.confirm("Haqiqatan ham ushbu foydalanuvchini o'chirib tashlamoqchimisiz?")) {
      try {
        const res = await api.delete(`/users/${userId}`); // Backenddagi deleteUser route-ga so'rov
        
        if (res.status === 200) {
          toast.success("Foydalanuvchi o'chirildi");
          // State-dan o'chirilgan user-ni olib tashlash
          setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));
        }
      } catch (err) {
        const errorMsg = err.response?.data?.error || "O'chirishda xatolik yuz berdi";
        toast.error(errorMsg);
      }
    }
  };

  const toggleAffiliate = async (userId, currentStatus) => {
    try {
      const res = await api.post('/users/toggle-affiliate', { userId });
      if (res.status === 200) {
        toast.success(res.data.message);
        setUsers(prevUsers => 
          prevUsers.map(user => 
            user.id === userId ? { ...user, is_affiliate: !currentStatus } : user
          )
        );
      }
    } catch (err) {
      toast.error("Amalni bajarib bo'lmadi");
    }
  };

  const filteredUsers = users.filter(user => 
    user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.phone_number?.includes(searchTerm)
  );

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-4xl font-black uppercase italic text-zinc-900">
            Foydalanuvchilar <span className="text-blue-600">.</span>
          </h1>
          <p className="text-zinc-400 text-sm font-medium">Barcha mijozlar va hamkorlar ro'yxati</p>
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <input 
            type="text" 
            placeholder="Ism yoki telefon..." 
            className="pl-12 pr-6 py-3 bg-zinc-100 border-none rounded-2xl w-80 outline-none focus:ring-2 ring-blue-500/20 transition-all"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-zinc-100 shadow-xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-zinc-50/50 border-b border-zinc-100">
              <th className="p-6 text-[10px] font-black uppercase tracking-widest text-zinc-400">Foydalanuvchi</th>
              <th className="p-6 text-[10px] font-black uppercase tracking-widest text-zinc-400">Telefon</th>
              <th className="p-6 text-[10px] font-black uppercase tracking-widest text-zinc-400">Roli / Holati</th>
              <th className="p-6 text-[10px] font-black uppercase tracking-widest text-zinc-400 text-center">Hamkorlik</th>
              <th className="p-6 text-[10px] font-black uppercase tracking-widest text-zinc-400 text-right">Amallar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-50">
            {filteredUsers.map((user) => (
              <tr key={user.id} className="hover:bg-zinc-50/30 transition-all group">
                <td className="p-6">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-xs ${user.is_affiliate ? 'bg-blue-600 text-white' : 'bg-zinc-200 text-zinc-500'}`}>
                      {user.full_name?.[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-zinc-900">{user.full_name}</p>
                      <p className="text-[10px] text-zinc-400 font-bold uppercase">ID: #{user.id}</p>
                    </div>
                  </div>
                </td>
                <td className="p-6 font-medium text-zinc-600">{user.phone_number}</td>
                <td className="p-6">
                  {user.is_affiliate ? (
                    <span className="flex items-center gap-1 text-blue-600 font-bold text-[10px] uppercase">
                      <ShieldCheck size={14} /> Hamkor
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-zinc-400 font-bold text-[10px] uppercase">
                      <UserCheck size={14} /> Oddiy User
                    </span>
                  )}
                </td>
                <td className="p-6">
                  <div className="flex justify-center">
                    <button 
                      onClick={() => toggleAffiliate(user.id, user.is_affiliate)}
                      className={`px-4 py-2 rounded-xl font-black text-[9px] uppercase tracking-tighter transition-all ${
                        user.is_affiliate 
                        ? 'bg-red-50 text-red-500 hover:bg-red-500 hover:text-white' 
                        : 'bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white'
                      }`}
                    >
                      {user.is_affiliate ? "Hamkorlikdan olish" : "Hamkor qilish"}
                    </button>
                  </div>
                </td>
                {/* --- O'CHIRISH TUGMASI --- */}
                <td className="p-6 text-right">
                  <button 
                    onClick={() => handleDelete(user.id)}
                    className="p-2.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                    title="O'chirish"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {filteredUsers.length === 0 && (
          <div className="p-20 text-center text-zinc-400 font-medium">
            Foydalanuvchilar topilmadi...
          </div>
        )}
      </div>
    </div>
  );
}