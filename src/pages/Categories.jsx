import { useEffect, useState } from 'react';
import api from '../api/axios';
import { 
  Trash2, Plus, Image as ImageIcon, RefreshCw, 
  Edit3, X, Folder, Layers, AlertTriangle, ShieldCheck 
} from 'lucide-react';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [catToDelete, setCatToDelete] = useState(null);

  const [formData, setFormData] = useState({ name: '', type: 'general' });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null); // Yangi rasm ko'rinishi uchun
  const [existingImage, setExistingImage] = useState(null); // Eskisini saqlash uchun
  
  const API_URL = import.meta.env.VITE_API_URL;

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/categories');
      setCategories(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const openModal = (cat = null) => {
    if (cat) {
      setEditId(cat.id);
      setFormData({ name: cat.name, type: cat.type || 'general' });
      setExistingImage(cat.icon); // Tahrirlashda mavjud rasmni eslab qolamiz
    } else {
      setEditId(null);
      setFormData({ name: '', type: 'general' });
      setExistingImage(null);
    }
    setFile(null);
    setPreview(null);
    setIsModalOpen(true);
  };

  // Fayl tanlanganda preview yaratish
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('name', formData.name);
    data.append('type', formData.type);
    
    // AGAR YANGI FAYL TANLANGAN BO'LSA - Uni append qilamiz
    // Tanlanmagan bo'lsa, backendga image bormaydi va eskisi qoladi
    if (file) {
      data.append('image', file);
    }

    try {
      if (editId) {
        await api.put(`/categories/${editId}`, data);
      } else {
        await api.post('/categories', data);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) { alert("Xatolik yuz berdi!"); }
  };

  const executeDelete = async () => {
    try {
      await api.delete(`/categories/${catToDelete.id}`);
      setIsDeleteModalOpen(false);
      fetchData();
    } catch (err) { alert("O'chirishda xato!"); }
  };

  return (
    <div className="p-8 bg-[#f4f7fe] min-h-screen font-sans">
      {/* --- HEADER --- */}
      <div className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight italic uppercase flex items-center gap-3 text-left">
            <Layers className="text-blue-600" size={32} />
            Toifalar
          </h1>
          <p className="text-slate-500 font-medium italic text-sm text-left">Qurollar iyerarxiyasini boshqarish</p>
        </div>
        <div className="flex gap-3">
          <button onClick={fetchData} className="p-4 bg-white shadow-sm rounded-3xl text-slate-400 hover:text-blue-600 transition-all active:scale-90">
            <RefreshCw size={22} className={loading ? "animate-spin" : ""} />
          </button>
          <button 
            onClick={() => openModal()} 
            className="bg-slate-900 text-white px-8 py-4 rounded-[1.8rem] font-black hover:bg-blue-600 shadow-xl transition-all active:scale-95 flex items-center gap-2"
          >
            <Plus size={20} /> QO'SHISH
          </button>
        </div>
      </div>

      {/* --- CATEGORY LIST --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 text-left">
        {categories.map(c => (
          <div key={c.id} className="group bg-white rounded-[2rem] p-5 border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 relative">
            <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-tighter ${c.type === 'weapon' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'}`}>
              {c.type === 'weapon' ? '🎯 Qurol' : '📦 Umumiy'}
            </div>

            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center overflow-hidden border border-slate-50 shadow-inner text-left">
                {c.icon ? (
                  <img 
                    src={`${API_URL}/${c.icon.replace(/\\/g, '/').replace('src/', '')}`} 
                    className="w-full h-full object-cover" 
                    alt="" 
                  />
                ) : (
                  <Folder className="text-slate-300" size={24} />
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-[16px] font-black text-slate-800 uppercase italic leading-tight">{c.name}</h3>
                <p className="text-[10px] font-bold text-slate-400 tracking-tighter uppercase mt-1">ID: #{c.id.toString().slice(-4)}</p>
              </div>
            </div>

            <div className="flex gap-2 text-left">
              <button onClick={() => openModal(c)} className="flex-1 bg-slate-50 text-slate-500 py-3 rounded-xl font-bold hover:bg-blue-50 hover:text-blue-600 transition-all flex items-center justify-center gap-2 text-xs">
                <Edit3 size={14} /> TAHRIR
              </button>
              <button onClick={() => {setCatToDelete(c); setIsDeleteModalOpen(true);}} className="w-12 bg-slate-50 text-slate-300 py-3 rounded-xl hover:bg-red-50 hover:text-red-500 transition-all flex items-center justify-center text-xs">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* --- ADD/EDIT MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-300 overflow-hidden">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center text-left">
              <h2 className="text-xl font-black text-slate-900 uppercase italic">Toifa Ma'lumoti</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 bg-slate-50 text-slate-400 rounded-full hover:bg-red-50 hover:text-red-500 transition-all"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-6 text-left">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-2 tracking-widest">Kategoriya Nomi</label>
                <input 
                  className="w-full bg-slate-50 p-5 rounded-2xl outline-none focus:ring-2 ring-blue-500/20 font-bold" 
                  placeholder="Masalan: Avtomatlar" 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})} 
                  required 
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-2 tracking-widest">Kategoriya Turi</label>
                <div className="grid grid-cols-2 gap-3">
                    <button 
                        type="button"
                        onClick={() => setFormData({...formData, type: 'general'})}
                        className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${formData.type === 'general' ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-slate-50 bg-slate-50 text-slate-400'}`}
                    >
                        <Folder size={20} />
                        <span className="text-[10px] font-black uppercase">Umumiy</span>
                    </button>
                    <button 
                        type="button"
                        onClick={() => setFormData({...formData, type: 'weapon'})}
                        className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${formData.type === 'weapon' ? 'border-orange-500 bg-orange-50 text-orange-600' : 'border-slate-50 bg-slate-50 text-slate-400'}`}
                    >
                        <ShieldCheck size={20} />
                        <span className="text-[10px] font-black uppercase">Qurol</span>
                    </button>
                </div>
              </div>

              {/* RASM QISMI - YANGILANGAN LOGIKA */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-2 tracking-widest">Ikonka (Optional)</label>
                <div className="relative group border-2 border-dashed border-slate-100 rounded-[2rem] p-6 text-center hover:bg-slate-50 transition-all flex items-center justify-center">
                  <input type="file" id="cat-icon" className="hidden" onChange={handleFileChange} />
                  <label htmlFor="cat-icon" className="cursor-pointer flex flex-col items-center gap-2 w-full">
                    {preview ? (
                      <div className="relative w-20 h-20">
                        <img src={preview} className="w-full h-full object-cover rounded-2xl shadow-md" alt="Preview" />
                        <div className="absolute -top-2 -right-2 bg-blue-600 text-white p-1 rounded-full"><RefreshCw size={12} /></div>
                      </div>
                    ) : existingImage ? (
                      <div className="relative w-20 h-20 group-hover:opacity-75 transition-opacity">
                        <img 
                          src={`${API_URL}/${existingImage.replace(/\\/g, '/').replace('src/', '')}`} 
                          className="w-full h-full object-cover rounded-2xl opacity-50" 
                          alt="Current" 
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <ImageIcon size={20} className="text-slate-400" />
                        </div>
                        <span className="text-[8px] font-black text-slate-400 block mt-1 uppercase">O'zgartirish</span>
                      </div>
                    ) : (
                      <>
                        <ImageIcon size={28} className="text-slate-200" />
                        <span className="font-bold text-[12px] text-slate-400 uppercase">Yuklash</span>
                      </>
                    )}
                  </label>
                </div>
              </div>

              <button type="submit" className="w-full bg-slate-900 text-white font-black py-5 rounded-[1.5rem] hover:bg-blue-600 shadow-xl transition-all uppercase italic tracking-widest text-sm">
                BAZAGA SAQLASH
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- DELETE MODAL --- */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 text-left">
          <div className="bg-white rounded-[2.5rem] w-full max-sm p-10 text-center shadow-2xl animate-in zoom-in-95">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={36} />
            </div>
            <h2 className="text-xl font-black text-slate-900 mb-2 uppercase italic">O'chirilsinmi?</h2>
            <p className="text-slate-400 mb-8 font-medium text-sm leading-relaxed italic">
               Ushbu toifani o'chirish undagi mahsulotlarga ta'sir qilishi mumkin.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 bg-slate-100 text-slate-500 py-4 rounded-2xl font-bold">BEKOR</button>
              <button onClick={executeDelete} className="flex-1 bg-red-500 text-white py-4 rounded-2xl font-bold shadow-lg shadow-red-200">O'CHIR</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}