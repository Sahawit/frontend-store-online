"use client";
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [userRole, setUserRole] = useState('');
  const router = useRouter();

  // 1. ฟังก์ชันดึงข้อมูลสินค้าทั้งหมด
  const fetchData = async () => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    setUserRole(role || '');

    if (!token) {
      router.push('/login');
      return;
    }

    try {
      const res = await axios.get('http://localhost:3000/products', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts(res.data);
    } catch (err) {
      console.error('Unauthorized access');
      localStorage.clear();
      router.push('/login');
    }
  };

  useEffect(() => {
    fetchData();
  }, [router]);

  // 2. 🛒 ฟังก์ชันสั่งซื้อ (ส่ง productId ไปที่ Backend เพื่อความแม่นยำ)
  const handleOrder = async (productId, productName, currentStock) => {
    // เช็คสต็อกหน้าบ้านก่อนเบื้องต้น
    if (currentStock <= 0) {
      alert('ขออภัย: สินค้าชิ้นนี้หมดสต็อกแล้ว');
      return;
    }

    const token = localStorage.getItem('token');
    try {
      // ✅ ส่งทั้ง productId และ productName ไปที่ Backend
      await axios.post('http://localhost:3000/orders', 
        { 
          productId: productId, 
          productName: productName, 
          quantity: 1 
        }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(`สั่งซื้อ ${productName} สำเร็จ!`);
      fetchData(); // 🔄 รีเฟรชเพื่ออัปเดตตัวเลขสต็อกบนหน้าจอทันที
    } catch (err) {
      // แสดงข้อความ Error จริงจาก Backend (เช่น "สินค้าหมดสต็อก")
      const errorMsg = err.response?.data?.message || 'การสั่งซื้อขัดข้อง';
      alert('เกิดข้อผิดพลาด: ' + errorMsg);
    }
  };

  // 3. 🗑️ ฟังก์ชันลบสินค้า (เฉพาะ Admin)
  const handleDelete = async (productId) => {
    if (userRole !== 'admin') {
      alert('เฉพาะ Admin เท่านั้นที่สามารถลบสินค้าได้');
      return;
    }

    if (!confirm('คุณแน่ใจหรือไม่ที่จะลบสินค้านี้ออกจากระบบ?')) return;

    const token = localStorage.getItem('token');
    try {
      await axios.delete(`http://localhost:3000/products/${productId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('ลบสินค้าสำเร็จ!');
      fetchData();
    } catch (err) {
      alert('ไม่สามารถลบสินค้าได้');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
  };

  return (
    <div className="p-10 bg-gray-50 min-h-screen text-black font-sans">
      {/* --- Header Section --- */}
      <div className="flex justify-between items-center mb-10 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">Store Dashboard</h1>
          <p className="text-sm text-gray-400 mt-1 uppercase tracking-widest">
            Logged in as: <span className="text-blue-600 font-bold">{userRole || 'Guest'}</span>
          </p>
        </div>
        <button 
          onClick={handleLogout} 
          className="bg-red-500 text-white px-6 py-2 rounded-xl font-bold hover:bg-red-600 transition shadow-lg shadow-red-100 active:scale-95"
        >
          Logout
        </button>
      </div>

      {/* --- Product Grid --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {products.map((item) => (
          <div key={item._id} className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-gray-200/40 border border-gray-50 flex flex-col justify-between relative hover:scale-[1.02] transition-transform duration-300">
            
            {/* 🔴 ปุ่มลบสำหรับ Admin */}
            {userRole === 'admin' && (
              <button 
                onClick={() => handleDelete(item._id)}
                className="absolute top-6 right-6 text-red-300 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-full"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            )}

            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">{item.name}</h2>
              <p className="text-gray-400 text-sm leading-relaxed mb-6 italic min-h-[40px]">
                {item.description || "No description provided."}
              </p>

              {/* ✨ Stock Status Badge */}
              <div className="mb-6">
                <span className={`text-[11px] font-black px-3 py-1 rounded-full tracking-tighter ${item.stock > 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                  {item.stock > 0 ? `IN STOCK: ${item.stock} UNITS` : 'OUT OF STOCK'}
                </span>
              </div>
              
              <div className="text-4xl font-black text-blue-600 mb-8">
                {item.price} <span className="text-sm font-medium text-gray-400">THB</span>
              </div>
            </div>
            
            {/* 🟢 Order Button: ปิดการใช้งานหากของหมด */}
            <button 
              onClick={() => handleOrder(item._id, item.name, item.stock)}
              disabled={item.stock <= 0} 
              className={`w-full py-4 rounded-2xl font-black tracking-widest transition-all duration-200 shadow-lg
                ${item.stock > 0 
                  ? 'bg-green-500 text-white hover:bg-green-600 hover:shadow-green-100 active:scale-95' 
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
            >
              {item.stock > 0 ? 'PURCHASE NOW 🛒' : 'UNAVAILABLE ❌'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}