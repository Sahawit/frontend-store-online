"use client";
import { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      // 1. ส่งแค่ email และ password ไปตรวจสอบ (ไม่ต้องส่ง role ไปแล้ว)
      const res = await axios.post('http://localhost:3000/auth/login', { 
        email, 
        password,
      });
      
      // 2. บันทึก Token ลงเครื่อง
      localStorage.setItem('token', res.data.access_token);
      
      // 3. ✅ บันทึก Role ที่ได้จากฐานข้อมูลจริง (ห้ามใส่ || 'admin' แล้ว)
      const userRole = res.data.role; 
      localStorage.setItem('role', userRole);
      
      alert('เข้าสู่ระบบสำเร็จ!');
      router.push('/dashboard'); 
    } catch (err) {
      console.log("Error details:", err.response?.data); 
      alert('ล็อกอินไม่สำเร็จ: ' + (err.response?.data?.message || 'ข้อมูลไม่ถูกต้อง'));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <form onSubmit={handleLogin} className="p-8 bg-white shadow-lg rounded-lg w-96 text-black">
        <h1 className="text-2xl font-bold mb-6 text-center text-blue-600">Store Login</h1>
        
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">Email</label>
          <input 
            type="email" 
            placeholder="admin@test.com" 
            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            value={email}
            onChange={(e) => setEmail(e.target.value.trim())}
            required 
          />
        </div>
        
        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2">Password</label>
          <input 
            type="password" 
            placeholder="******" 
            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required 
          />
        </div>
        
        <button className="w-full bg-blue-500 text-white p-2 rounded font-bold hover:bg-blue-600 transition duration-200">
          Login
        </button>
      </form>
    </div>
  );
}