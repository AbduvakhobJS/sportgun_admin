import { useEffect, useState } from 'react';
import api from '../api/axios';
import { 
  Trash2, Plus, Image as ImageIcon, RefreshCw, 
  Edit3, X, User, AlertTriangle 
} from 'lucide-react';

export default function Blogs() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [blogToDelete, setBlogToDelete] = useState(null);

  // Faqat kerakli maydonlar qoldi
  const [formData, setFormData] = useState({ title: '', content: '' });
  const [file, setFile] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/blogs');
      setBlogs(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const openModal = (blog = null) => {
    if (blog) {
      setEditId(blog.id);
      setFormData({ 
        title: blog.title || '', 
        content: blog.content || '' 
      });
    } else {
      setEditId(null);
      setFormData({ title: '', content: '' });
    }
    setFile(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    
    // Asosiy ma'lumotlar
    data.append('title', formData.title);
    data.append('content', formData.content);
    
    // Avtomatik maydonlar
    data.append('author', 'Admin'); 
    const generatedSlug = formData.title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '') // Maxsus belgilarni o'chirish
      .replace(/[\s_-]+/g, '-') // Bo'shliqlarni chiziqcha bilan almashtirish
      .replace(/^-+|-+$/g, ''); // Boshidagi va oxiridagi chiziqlarni o'chirish
    
    data.append('slug', generatedSlug);

    if (file) data.append('image', file);

    try {
      if (editId) {
        await api.put(`/blogs/${editId}`, data);
      } else {
        await api.post('/blogs', data);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) { alert("Xatolik yuz berdi!"); }
  };

  const executeDelete = async () => {
    try {
      await api.delete(`/blogs/${blogToDelete.id}`);
      setIsDeleteModalOpen(false);
      fetchData();
    } catch (err) { alert("O'chirishda xato!"); }
  };

  return (
    <div className="p-8 bg-[#f4f7fe] min-h-screen font-sans">
      {/* --- HEADER --- */}
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight italic uppercase">
            News & <span className="text-blue-600">Blogs</span>
          </h1>
          <p className="text-slate-500 font-medium italic">Maqolalar boshqaruvi</p>
        </div>
        <div className="flex gap-3">
          <button onClick={fetchData} className="p-4 bg-white shadow-sm rounded-3xl text-slate-400 hover:text-blue-600 transition-all active:scale-90">
            <RefreshCw size={22} className={loading ? "animate-spin" : ""} />
          </button>
          <button onClick={() => openModal()} className="bg-slate-900 text-white px-8 py-4 rounded-[2rem] font-black hover:bg-blue-600 shadow-xl transition-all flex items-center gap-2">
            <Plus size={20} /> QO'SHISH
          </button>
        </div>
      </div>

      {/* --- BLOG GRID --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {blogs.map(blog => (
          <div key={blog.id} className="bg-white rounded-[2.5rem] p-5 border border-slate-100 shadow-sm hover:shadow-2xl transition-all duration-500">
            <div className="h-48 bg-slate-50 rounded-[2rem] mb-5 overflow-hidden">
              <img 
                src={blog.image ? `${import.meta.env.VITE_API_URL}/${blog.image.replace(/\\/g, '/').replace('src/', '')}` : '/placeholder-blog.jpg'} 
                className="w-full h-full object-cover" 
                alt={blog.title}
              />
            </div>
            <div className="px-2">
              <div className="flex items-center gap-2 text-blue-500 text-[10px] font-bold uppercase mb-2">
                <User size={12} /> {blog.author}
              </div>
              <h3 className="text-xl font-black text-slate-800 leading-tight mb-3 line-clamp-2 uppercase italic">{blog.title}</h3>
              <p className="text-slate-500 text-sm mb-6 line-clamp-3 text-left">{blog.content}</p>
              
              <div className="flex gap-2">
                <button onClick={() => openModal(blog)} className="flex-1 bg-slate-50 text-slate-600 py-4 rounded-2xl font-bold hover:bg-blue-50 transition-all flex items-center justify-center gap-2">
                  <Edit3 size={16} /> TAHRIR
                </button>
                <button onClick={() => { setBlogToDelete(blog); setIsDeleteModalOpen(true); }} className="w-14 bg-red-50 text-red-400 py-4 rounded-2xl hover:bg-red-500 hover:text-white transition-all flex items-center justify-center">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* --- MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center">
              <h2 className="text-2xl font-black text-slate-900 uppercase italic">{editId ? "Tahrirlash" : "Yangi Maqola"}</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-3 bg-slate-50 text-slate-400 rounded-full hover:text-red-500 transition-all"><X size={24} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 overflow-y-auto space-y-6 text-left">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Sarlavha</label>
                <input 
                  className="w-full bg-slate-50 p-5 rounded-2xl outline-none focus:ring-2 ring-blue-500/20 font-bold" 
                  placeholder="Maqola sarlavhasi..." 
                  value={formData.title} 
                  onChange={e => setFormData({...formData, title: e.target.value})} 
                  required 
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Mazmuni</label>
                <textarea 
                  rows="8" 
                  className="w-full bg-slate-50 p-5 rounded-3xl outline-none font-medium" 
                  placeholder="Maqola matnini kiriting..." 
                  value={formData.content} 
                  onChange={e => setFormData({...formData, content: e.target.value})} 
                  required
                ></textarea>
              </div>

              <div className="relative border-2 border-dashed border-slate-200 rounded-[2.5rem] p-8 text-center hover:bg-blue-50/20 transition-all">
                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => setFile(e.target.files[0])} />
                <ImageIcon size={32} className="mx-auto text-slate-300 mb-2" />
                <p className="text-slate-400 font-bold">{file ? file.name : "Rasm yuklang"}</p>
              </div>

              <button type="submit" className="w-full bg-slate-900 text-white font-black py-6 rounded-[2rem] hover:bg-blue-600 transition-all uppercase tracking-widest active:scale-95 shadow-xl">
                {editId ? "Saqlash" : "Chop etish"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- DELETE CONFIRMATION --- */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] w-full max-w-md p-10 text-center shadow-2xl">
            <div className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6"><AlertTriangle size={48} /></div>
            <h2 className="text-2xl font-black text-slate-900 mb-2 uppercase italic">O'chirilsinmi?</h2>
            <p className="text-slate-400 font-medium mb-10 leading-relaxed italic italic">"{blogToDelete?.title}" butunlay o'chiriladi.</p>
            <div className="flex gap-4">
              <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 bg-slate-100 text-slate-500 font-black py-5 rounded-2xl">BEKOR</button>
              <button onClick={executeDelete} className="flex-1 bg-red-500 text-white font-black py-5 rounded-2xl shadow-lg">O'CHIR</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}