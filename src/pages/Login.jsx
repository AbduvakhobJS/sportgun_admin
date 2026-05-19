import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Lock, User } from 'lucide-react';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      // Backend URL'ingni tekshir: http://localhost:5000/api/auth/login
      const res = await axios.post('http://localhost:5000/api/auth/login', { 
        username, 
        password 
      });
      
      // Tokenni saqlaymiz
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('adminName', res.data.username);
      
      // Dashboardga o'tkazamiz
      navigate('/admin');
      window.location.reload(); 
    } catch (err) {
      setError(err.response?.data?.message || "Login yoki parol noto'g'ri!");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f172a]">
      <div className="max-w-md w-full bg-[#1e293b] p-8 rounded-2xl shadow-2xl border border-gray-700">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Sportgun Admin</h1>
          <p className="text-gray-400">Tizimga kirish uchun ma'lumotlarni kiriting</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 p-3 rounded-lg mb-6 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-gray-300 mb-2 text-sm">Admin Login</label>
            <div className="relative">
              <User className="absolute left-3 top-3 text-gray-500" size={20} />
              <input 
                type="text" 
                className="w-full bg-[#334155] border border-gray-600 rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-blue-500 outline-none transition"
                placeholder="Username..."
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-300 mb-2 text-sm">Parol</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-gray-500" size={20} />
              <input 
                type="password" 
                className="w-full bg-[#334155] border border-gray-600 rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-blue-500 outline-none transition"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition duration-200 transform active:scale-[0.98]"
          >
            Kirish
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;