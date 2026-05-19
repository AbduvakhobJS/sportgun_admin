import { useEffect, useState } from 'react';
import axios from 'axios'; // To'g'ridan-to'g'ri localhost:7000 ga yuborish uchun
import api from '../api/axios';
import { 
  Trash2, Plus, Image as ImageIcon, RefreshCw, 
  Edit3, X, Zap, Weight, Settings, 
  AlertTriangle, Info, AlignLeft, Ruler, Hammer
} from 'lucide-react';
import Swal from 'sweetalert2'; // 1. SweetAlert2 ni import qilamiz

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [syncLoading, setSyncLoading] = useState(false); // 1. Sinxronizatsiya loading holati
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);

  const [formData, setFormData] = useState({
    name: '', brand: '', category_id: '', price: '',
    fps: '', weight: '', gearbox: '', 
    description: '', material: '', length: '',
    images: [] 
  });
  const [files, setFiles] = useState([]);

  // 2. Billz sinxronizatsiyasi funksiyasi (YANGILANDI)
  const handleSync = async () => {
    setSyncLoading(true);
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/billz/sync`);
      
      // Chiroyli muvaffaqiyatli alert animatsiyasi
      Swal.fire({
        title: "Muvaffaqiyatli!",
        text: "Billz tizimidan mahsulotlar muvaffaqiyatli sinxronizatsiya qilindi.",
        icon: "success",
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false,
        background: '#ffffff',
        customClass: {
          popup: 'rounded-[2rem] font-sans text-left'
        }
      });

      fetchData(); 
    } catch (err) {
      console.error(err);
      
      // Chiroyli xatolik alert animatsiyasi
      Swal.fire({
        title: "Xatolik yuz berdi!",
        text: err.response?.data?.error || err.message,
        icon: "error",
        confirmButtonColor: "#0f172a",
        customClass: {
          popup: 'rounded-[2rem] font-sans text-left',
          confirmButton: 'rounded-xl px-6 py-3 font-bold'
        }
      });
    } finally {
      setSyncLoading(false);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([api.get('/products'), api.get('/categories')]);
      setProducts(pRes.data);
      setCategories(cRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const isWeapon = () => {
    const selectedCat = categories.find(c => c.id === parseInt(formData.category_id));
    return selectedCat?.type === 'weapon'; 
  };

  const getImageUrl = (path) => {
    if (!path) return '/placeholder.jpg';
    return path.startsWith('http') ? path : `${import.meta.env.VITE_API_URL}/${path.replace(/\\/g, '/').replace('src/', '')}`;
  };

  const openModal = (product = null) => {
    if (product) {
      setEditId(product.id);
      setFormData({ 
        name: product.name || '', brand: product.brand || '', category_id: product.category_id || '',
        price: product.price || '', fps: product.fps || '', weight: product.weight || '',
        gearbox: product.gearbox || '', description: product.description || '', material: product.material || '',
        length: product.length || '', images: product.images || [] 
      });
    } else {
      setEditId(null);
      setFormData({
        name: '', brand: '', category_id: '', price: '',
        fps: '', weight: '', gearbox: '', description: '', material: '', length: '',
        images: []
      });
    }
    setFiles([]);
    setIsModalOpen(true);
  };

  // 3. Mahsulot qo'shish/tahrirlash funksiyasi (YANGILANDI)
  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();

    Object.keys(formData).forEach(key => {
      if (key !== 'images') {
        let value = formData[key];
        if (['price', 'fps', 'category_id'].includes(key)) {
          if (value === '' || value === null) value = '0';
        }
        if (value !== null && value !== undefined && value !== '') {
          data.append(key, value);
        }
      }
    });

    if (files.length > 0) {
      files.forEach(file => data.append('images', file));
    } else if (editId && formData.images.length > 0) {
      data.append('keepExistingImages', 'true');
    }

    try {
      if (editId) {
        await api.put(`/products/${editId}`, data);
        Swal.fire({
          title: "Yangilandi!",
          text: "Mahsulot muvaffaqiyatli o'zgartirildi.",
          icon: "success",
          toast: true,
          position: "top-end",
          showConfirmButton: false,
          timer: 3000
        });
      } else {
        await api.post('/products', data);
        Swal.fire({
          title: "Qo'shildi!",
          text: "Yangi mahsulot arsenalga muvaffaqiyatli qo'shildi.",
          icon: "success",
          toast: true,
          position: "top-end",
          showConfirmButton: false,
          timer: 3000
        });
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      Swal.fire({
        title: "Xatolik!",
        text: err.response?.data?.error || "Xatolik yuz berdi",
        icon: "error",
        confirmButtonColor: "#0f172a"
      });
    }
  };

  const confirmDelete = (p) => { setProductToDelete(p); setIsDeleteModalOpen(true); };
  
  // 4. O'chirish funksiyasi (YANGILANDI)
  const executeDelete = async () => {
    try { 
      await api.delete(`/products/${productToDelete.id}`); 
      setIsDeleteModalOpen(false); 
      fetchData(); 

      // O'chirilganda chiroyli kichkina burchakdan chiquvchi bildirishnoma (Toast)
      Swal.fire({
        title: "O'chirildi",
        text: "Mahsulot bazadan olib tashlandi.",
        icon: "success",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000
      });
    } 
    catch (err) { 
      Swal.fire({
        title: "Xato!",
        text: "O'chirishda muammo bo'ldi",
        icon: "error"
      });
    }
  };

  return (
    <div className="p-8 bg-[#f4f7fe] min-h-screen font-sans">
      {/* HEADER QISMI */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4 text-left">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight italic uppercase">
            Airsoft <span className="text-blue-600">Armory</span>
          </h1>
          <p className="text-slate-500 font-medium italic">Arsenal boshqaruv paneli</p>
        </div>
        <div className="flex gap-3">
          {/* 3. YANGI QO'SHILGAN BILLZ SYNC TUGMASI */}
          <button 
            onClick={handleSync} 
            disabled={syncLoading}
            className={`px-6 py-4 rounded-[2rem] font-black shadow-lg transition-all flex items-center gap-2 border text-sm uppercase italic active:scale-95 ${
              syncLoading 
                ? "bg-amber-100 text-amber-600 border-amber-200 cursor-not-allowed" 
                : "bg-white text-amber-500 border-amber-100 hover:bg-amber-500 hover:text-white hover:border-transparent"
            }`}
            title="Billz tizimidan mahsulotlarni yangilash"
          >
            <Zap size={18} className={syncLoading ? "animate-bounce" : ""} />
            {syncLoading ? "Sinxronizatsiya..." : "Billz Sync"}
          </button>

          <button onClick={fetchData} className="p-4 bg-white shadow-sm rounded-3xl text-slate-400 hover:text-blue-600 transition-all active:scale-90">
            <RefreshCw size={22} className={loading ? "animate-spin" : ""} />
          </button>
          
          <button onClick={() => openModal()} className="bg-slate-900 text-white px-8 py-4 rounded-[2rem] font-black hover:bg-blue-600 shadow-xl transition-all flex items-center gap-2">
            <Plus size={20} /> QO'SHISH
          </button>
        </div>
      </div>

      {/* PRODUCT GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 text-left">
        {products.map(p => (
          <div key={p.id} className="group bg-white rounded-[2.5rem] p-5 border border-slate-100 shadow-sm hover:shadow-2xl transition-all duration-500 relative">
             <div className="h-52 bg-slate-50 rounded-[2rem] mb-5 overflow-hidden relative">
              <img 
                src={getImageUrl(p.images?.[0])} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                alt={p.name}
              />
            </div>
            <div className="px-2">
              <div className="flex justify-between items-start mb-4">
                <div className="max-w-[60%]">
                  <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-1">{p.brand}</p>
                  <h3 className="text-lg font-black text-slate-800 leading-none truncate italic uppercase">{p.name}</h3>
                </div>
                <p className="font-black text-slate-900 text-sm">{Number(p.price).toLocaleString()} UZS</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openModal(p)} className="flex-1 bg-slate-50 text-slate-600 py-4 rounded-2xl font-bold hover:bg-blue-50 hover:text-blue-600 transition-all flex items-center justify-center gap-2">
                  <Edit3 size={16} /> TAHRIR
                </button>
                <button onClick={() => confirmDelete(p)} className="w-14 bg-red-50 text-red-400 py-4 rounded-2xl hover:bg-red-500 hover:text-white transition-all flex items-center justify-center">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CREATE/EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-4 text-left">
          <div className="bg-white rounded-[3rem] w-full max-w-3xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center">
              <h2 className="text-2xl font-black text-slate-900 uppercase italic tracking-tight">
                {editId ? "Ma'lumotni Tahrirlash" : "Yangi Mahsulot"}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-3 bg-slate-50 text-slate-400 rounded-full hover:bg-red-50 hover:text-red-500 transition-all"><X size={24} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 overflow-y-auto space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1">
                   <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Nomi</label>
                   <input className="w-full bg-slate-50 p-5 rounded-2xl outline-none focus:ring-2 ring-blue-500/20 font-bold" value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} required />
                </div>
                <div className="space-y-1">
                   <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Brend</label>
                   <input className="w-full bg-slate-50 p-5 rounded-2xl outline-none focus:ring-2 ring-blue-500/20 font-bold" value={formData.brand} onChange={e=>setFormData({...formData, brand: e.target.value})} required />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1">
                   <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Kategoriya</label>
                   <select className="w-full bg-slate-50 p-5 rounded-2xl outline-none font-bold focus:ring-2 ring-blue-500/20" value={formData.category_id} onChange={e=>setFormData({...formData, category_id: e.target.value})} required>
                     <option value="">Tanlang...</option>
                     {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                   </select>
                </div>
                <div className="space-y-1">
                   <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Narxi (UZS)</label>
                   <input type="number" className="w-full bg-slate-50 p-5 rounded-2xl outline-none font-bold text-blue-600" value={formData.price} onChange={e=>setFormData({...formData, price: e.target.value})} required />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-2 flex items-center gap-1">
                  <AlignLeft size={12} /> Mahsulot tavsifi
                </label>
                <textarea 
                  className="w-full bg-slate-50 p-5 rounded-2xl outline-none focus:ring-2 ring-blue-500/20 font-bold min-h-[120px] resize-none" 
                  placeholder="Mahsulot haqida batafsil ma'lumot..." 
                  value={formData.description} 
                  onChange={e => setFormData({...formData, description: e.target.value})} 
                />
              </div>

              {isWeapon() && (
                <div className="bg-blue-50/50 p-8 rounded-[2.5rem] border border-blue-100/50 space-y-4 animate-in slide-in-from-top-4 duration-500">
                   <div className="flex items-center gap-2 mb-2">
                     <Settings size={18} className="text-blue-500" />
                     <h4 className="text-xs font-black text-blue-600 uppercase tracking-widest italic">Texnik Xususiyatlar</h4>
                   </div>
                   <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                     <input className="bg-white p-4 rounded-xl text-center font-bold shadow-sm outline-none" placeholder="FPS" value={formData.fps} onChange={e=>setFormData({...formData, fps: e.target.value})} />
                     <input className="bg-white p-4 rounded-xl text-center font-bold shadow-sm outline-none" placeholder="Vazn (g)" value={formData.weight} onChange={e=>setFormData({...formData, weight: e.target.value})} />
                     <input className="bg-white p-4 rounded-xl text-center font-bold shadow-sm outline-none" placeholder="Gearbox" value={formData.gearbox} onChange={e=>setFormData({...formData, gearbox: e.target.value})} />
                     <div className="relative">
                        <Hammer size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                        <input className="bg-white p-4 pl-9 w-full rounded-xl text-center font-bold shadow-sm outline-none" placeholder="Material" value={formData.material} onChange={e=>setFormData({...formData, material: e.target.value})} />
                     </div>
                     <div className="relative">
                        <Ruler size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                        <input className="bg-white p-4 pl-9 w-full rounded-xl text-center font-bold shadow-sm outline-none" placeholder="Uzunligi (mm)" value={formData.length} onChange={e=>setFormData({...formData, length: e.target.value})} />
                     </div>
                   </div>
                </div>
              )}

              {editId && formData.images?.length > 0 && (
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-2 italic">Hozirgi rasmlar</label>
                  <div className="flex gap-3 px-2">
                    {formData.images.map((img, i) => (
                      <div key={i} className="w-16 h-16 rounded-xl overflow-hidden border border-slate-100 shadow-sm">
                        <img src={getImageUrl(img)} className="w-full h-full object-cover" alt="current" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="relative group border-2 border-dashed border-slate-200 rounded-[2.5rem] p-8 text-center hover:bg-blue-50/20 transition-all cursor-pointer">
                <input type="file" multiple className="absolute inset-0 opacity-0 cursor-pointer" onChange={e=>setFiles(Array.from(e.target.files).slice(0, 3))} />
                <ImageIcon size={32} className="mx-auto text-slate-300 mb-2 group-hover:text-blue-500" />
                <p className="text-slate-400 font-bold italic">
                  {files.length > 0 ? `${files.length} rasm tanlandi` : editId ? "Rasmlarni yangilash uchun bosing" : "Rasmlarni yuklang (Max 3 ta)"}
                </p>
              </div>

              <button type="submit" className="w-full bg-slate-900 text-white font-black py-6 rounded-[2rem] hover:bg-blue-600 shadow-2xl transition-all uppercase italic">
                {editId ? "O'zgarishlarni Saqlash" : "Arsenalga Qo'shish"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] w-full max-w-md p-10 text-center shadow-2xl animate-in zoom-in-95">
            <div className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6"><AlertTriangle size={48} /></div>
            <h2 className="text-2xl font-black text-slate-900 mb-2 uppercase italic">O'chirilsinmi?</h2>
            <p className="text-slate-400 font-medium mb-10 leading-relaxed italic">"{productToDelete?.name}" butunlay o'chiriladi.</p>
            <div className="flex gap-4">
              <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 bg-slate-100 text-slate-500 font-black py-5 rounded-2xl">BEKOR</button>
              <button onClick={executeDelete} className="flex-1 bg-red-500 text-white font-black py-5 rounded-2xl shadow-lg shadow-red-200">O'CHIR</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}