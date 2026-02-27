"use client";
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

export default function OrderPage() {
  const [orders, setOrders] = useState([]);
  const router = useRouter();

  const fetchOrders = async () => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    // ตรวจสอบสิทธิ์ (ถ้าไม่ใช่ Admin ให้กลับไปหน้า Dashboard)
    if (role !== 'admin') {
      router.push('/dashboard');
      return;
    }

    try {
      const res = await axios.get('http://localhost:3000/orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(res.data);
    } catch (err) {
      console.error('Error fetching orders');
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // --- เพิ่มฟังก์ชันสำหรับลบ Order ---
  const handleDeleteOrder = async (orderId) => {
    if (!confirm('ยืนยันที่จะลบรายการสั่งซื้อนี้หรือไม่?')) return;

    const token = localStorage.getItem('token');
    try {
      await axios.delete(`http://localhost:3000/orders/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('ลบรายการสั่งซื้อสำเร็จ! 🗑️');
      fetchOrders(); // รีโหลดข้อมูลใหม่
    } catch (err) {
      alert('ลบไม่สำเร็จ: ' + (err.response?.data?.message || 'Error'));
    }
  };

  return (
    <div className="p-10 bg-slate-50 min-h-screen text-slate-800 font-sans">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-900">Customer Orders 📑</h1>
            <p className="text-slate-500">ตรวจสอบและจัดการรายการสั่งซื้อทั้งหมดในระบบ</p>
          </div>
          <button 
            onClick={() => router.push('/dashboard')}
            className="bg-white border border-slate-200 px-6 py-2 rounded-xl font-bold hover:bg-slate-50 transition shadow-sm"
          >
            Back to Dashboard
          </button>
        </div>

        <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 overflow-hidden border border-white">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-900 text-white">
              <tr>
                <th className="p-6 font-bold uppercase text-[10px] tracking-widest">Order ID</th>
                <th className="p-6 font-bold uppercase text-[10px] tracking-widest">Product Name</th>
                <th className="p-6 font-bold uppercase text-[10px] tracking-widest text-center">Quantity</th>
                <th className="p-6 font-bold uppercase text-[10px] tracking-widest text-center">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.length > 0 ? orders.map((order) => (
                <tr key={order._id} className="hover:bg-slate-50 transition">
                  <td className="p-6 text-[10px] font-mono text-slate-400">{order._id}</td>
                  <td className="p-6 font-bold text-slate-800">{order.productName}</td>
                  <td className="p-6 text-center">
                    <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full font-bold text-xs">
                      {order.quantity}
                    </span>
                  </td>
                  <td className="p-6 text-center">
                    {/* ปุ่มลบรายการ */}
                    <button 
                      onClick={() => handleDeleteOrder(order._id)}
                      className="bg-red-50 text-red-500 px-4 py-2 rounded-xl font-bold hover:bg-red-500 hover:text-white transition-all active:scale-90 text-xs"
                    >
                      🗑️ Delete
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" className="p-20 text-center text-slate-400">ยังไม่มีรายการสั่งซื้อ...</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}