"use client";
import { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:3000/auth/login', { email, password });
      localStorage.setItem('token', res.data.access_token);
      localStorage.setItem('role', res.data.role);
      alert('Welcome Back! 🚀');
      router.push('/dashboard');
    } catch (err) { alert('Invalid credentials'); }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:3000/auth/signup', { email: regEmail, password: regPassword, role: 'user' });
      alert('Account Created! 🚀');
      setIsRegisterOpen(false);
    } catch (err) { alert('Registration failed'); }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 relative text-slate-900 overflow-hidden font-sans">
      {/* Background Decoration */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-400/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2"></div>

      {/* --- Login Card --- */}
      <div className="relative z-10 p-1 bg-white/40 backdrop-blur-xl rounded-[3rem] shadow-2xl border border-white">
        <form onSubmit={handleLogin} className="p-10 bg-white shadow-sm rounded-[2.8rem] w-[400px]">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-black tracking-tighter text-blue-600 mb-2">Nexus Store</h1>
            <p className="text-slate-400 text-sm">Please sign in to your account</p>
          </div>
          
          <div className="space-y-4">
            <input type="email" placeholder="Email" required className="w-full p-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20 transition-all" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input type="password" placeholder="Password" required className="w-full p-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20 transition-all" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          
          <button className="w-full bg-blue-600 text-white p-4 rounded-2xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-200 active:scale-95 mt-8 mb-6">
            Sign In
          </button>

          <p className="text-center text-sm text-slate-400">
            Don't have an account? <button type="button" onClick={() => setIsRegisterOpen(true)} className="text-blue-600 font-bold hover:underline underline-offset-4">Create Account</button>
          </p>
        </form>
      </div>

      {/* --- Register Modal --- */}
      {isRegisterOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-white p-10 rounded-[3rem] w-full max-w-md shadow-2xl animate-in zoom-in duration-300">
            <div className="flex justify-between items-start mb-8">
              <div>
                <h2 className="text-3xl font-black text-slate-800">Join Us</h2>
                <p className="text-sm text-slate-400 mt-1">Setup your personal account</p>
              </div>
              <button onClick={() => setIsRegisterOpen(false)} className="text-slate-300 hover:text-red-500 transition text-2xl">✕</button>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <input type="email" placeholder="Email Address" required className="w-full p-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} />
              <input type="password" placeholder="Choose Password" required className="w-full p-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} />
              <button className="w-full bg-slate-900 text-white p-4 rounded-2xl font-bold hover:bg-blue-600 transition shadow-xl mt-6 active:scale-95">
                Create Account 🚀
              </button>
              <button type="button" onClick={() => setIsRegisterOpen(false)} className="w-full text-slate-400 text-sm font-medium pt-2">Back to Login</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}