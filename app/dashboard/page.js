"use client";
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [userRole, setUserRole] = useState('');
  const router = useRouter();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const [newProduct, setNewProduct] = useState({ name: '', description: '', price: '', stock: '' });
  const [editingProduct, setEditingProduct] = useState({ _id: '', name: '', description: '', price: '', stock: '' });

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    setUserRole(role || '');
    if (!token) { router.push('/'); return; } 
    try {
      const res = await axios.get('http://localhost:3000/products', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts(res.data);
    } catch (err) {
      localStorage.clear();
      router.push('/');
    }
  };

  useEffect(() => { fetchData(); }, [router]);

  const handleAddProduct = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      await axios.post('http://localhost:3000/products', 
        { ...newProduct, price: Number(newProduct.price), stock: Number(newProduct.stock) }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('เพิ่มสินค้าสำเร็จ! ✨');
      setIsAddModalOpen(false);
      setNewProduct({ name: '', description: '', price: '', stock: '' });
      fetchData();
    } catch (err) { alert('ผิดพลาด: ' + (err.response?.data?.message || 'Error')); }
  };

  const openEditModal = (product) => { setEditingProduct({ ...product }); setIsEditModalOpen(true); };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      await axios.patch(`http://localhost:3000/products/${editingProduct._id}`, 
        { name: editingProduct.name, description: editingProduct.description, price: Number(editingProduct.price), stock: Number(editingProduct.stock) }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('อัปเดตเรียบร้อย! ✏️');
      setIsEditModalOpen(false);
      fetchData();
    } catch (err) { alert('แก้ไขไม่สำเร็จ'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('ยืนยันการลบ?')) return;
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`http://localhost:3000/products/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchData();
    } catch (err) { alert('ลบไม่ได้'); }
  };

  const handleOrder = async (id, name, stock) => {
    if (stock <= 0) return alert('สินค้าหมด');
    const token = localStorage.getItem('token');
    try {
      await axios.post('http://localhost:3000/orders', { productId: id, productName: name, quantity: 1 }, { headers: { Authorization: `Bearer ${token}` } });
      alert(`สั่งซื้อสำเร็จ! 🛒`);
      fetchData();
    } catch (err) { alert('สั่งซื้อไม่สำเร็จ'); }
  };

  return (
    <div className="p-6 md:p-12 bg-slate-50 min-h-screen text-slate-800 font-sans">
      
      {/* --- NAV BAR --- */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-12 bg-white/80 backdrop-blur-md p-6 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-white sticky top-6 z-40">
        <div>
          <h1 className="text-3xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Nexus Store</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Status: {userRole}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 mt-4 md:mt-0">
          {userRole === 'admin' && (
            <>
              {/* ปุ่มดู Order สำหรับ Admin */}
              <button 
                onClick={() => router.push('/order')}
                className="bg-blue-50 text-blue-600 px-6 py-3 rounded-2xl font-bold hover:bg-blue-100 transition-all border border-blue-100"
              >
                📑 View Orders
              </button>
              
              <button 
                onClick={() => setIsAddModalOpen(true)} 
                className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold hover:bg-blue-600 transition-all active:scale-95 shadow-lg shadow-slate-200"
              >
                + New Product
              </button>
            </>
          )}
          
          <button 
            onClick={() => {localStorage.clear(); router.push('/');}} 
            className="bg-white border border-slate-200 px-6 py-3 rounded-2xl font-bold hover:bg-red-50 hover:text-red-600 transition-all shadow-sm"
          >
            Logout
          </button>
        </div>
      </div>

      {/* --- PRODUCT GRID --- (คงเดิม) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {products.map((item) => (
          <div key={item._id} className="group bg-white p-2 rounded-[2.5rem] shadow-sm hover:shadow-2xl transition-all duration-500 border border-slate-100 flex flex-col relative overflow-hidden">
            <div className="p-6 flex-1">
              <div className="flex justify-between items-start mb-4">
                <span className={`text-[10px] font-bold px-3 py-1 rounded-full ${item.stock > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                  {item.stock > 0 ? `STOCKS: ${item.stock}` : 'OUT OF STOCK'}
                </span>
                {userRole === 'admin' && (
                  <div className="flex gap-1">
                    <button onClick={() => openEditModal(item)} className="p-2 hover:bg-blue-50 text-blue-500 rounded-xl transition">✏️</button>
                    <button onClick={() => handleDelete(item._id)} className="p-2 hover:bg-red-50 text-red-500 rounded-xl transition">🗑️</button>
                  </div>
                )}
              </div>
              <h2 className="text-2xl font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{item.name}</h2>
              <p className="text-slate-400 text-sm mt-2 line-clamp-2 h-10">{item.description || "Premium quality product."}</p>
              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-3xl font-black text-slate-900">{item.price?.toLocaleString()}</span>
                <span className="text-xs font-bold text-slate-400">THB</span>
              </div>
            </div>
            
            <button 
              onClick={() => handleOrder(item._id, item.name, item.stock)}
              disabled={item.stock <= 0}
              className={`m-4 py-4 rounded-[1.5rem] font-bold transition-all ${item.stock > 0 ? 'bg-blue-600 text-white hover:bg-indigo-600 shadow-lg shadow-blue-100' : 'bg-slate-100 text-slate-300 cursor-not-allowed'}`}
            >
              {item.stock > 0 ? 'Add to Cart 🛒' : 'Sold Out'}
            </button>
          </div>
        ))}
      </div>

      {/* --- MODALS (Add/Edit) --- (คงเดิมตามสไตล์ที่ส่งให้ก่อนหน้า) */}
      {(isAddModalOpen || isEditModalOpen) && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex justify-center items-center p-4">
          <div className="bg-white rounded-[3rem] p-10 w-full max-w-md shadow-2xl border border-white animate-in zoom-in duration-300">
            <h2 className="text-3xl font-black mb-2 text-slate-800">{isAddModalOpen ? 'Create' : 'Edit'} Product</h2>
            <form onSubmit={isAddModalOpen ? handleAddProduct : handleUpdateProduct} className="space-y-4">
              <input type="text" placeholder="Product Name" required className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 outline-none" value={isAddModalOpen ? newProduct.name : editingProduct.name} onChange={(e) => isAddModalOpen ? setNewProduct({...newProduct, name: e.target.value}) : setEditingProduct({...editingProduct, name: e.target.value})} />
              <div className="grid grid-cols-2 gap-4">
                <input type="number" placeholder="Price" required className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 outline-none" value={isAddModalOpen ? newProduct.price : editingProduct.price} onChange={(e) => isAddModalOpen ? setNewProduct({...newProduct, price: e.target.value}) : setEditingProduct({...editingProduct, price: e.target.value})} />
                <input type="number" placeholder="Stock" required className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 outline-none" value={isAddModalOpen ? newProduct.stock : editingProduct.stock} onChange={(e) => isAddModalOpen ? setNewProduct({...newProduct, stock: e.target.value}) : setEditingProduct({...editingProduct, stock: e.target.value})} />
              </div>
              <textarea placeholder="Description" rows="3" className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 outline-none" value={isAddModalOpen ? newProduct.description : editingProduct.description} onChange={(e) => isAddModalOpen ? setNewProduct({...newProduct, description: e.target.value}) : setEditingProduct({...editingProduct, description: e.target.value})} />
              <div className="flex gap-4 mt-8">
                <button type="button" onClick={() => {setIsAddModalOpen(false); setIsEditModalOpen(false);}} className="flex-1 py-4 text-slate-400 font-bold hover:text-slate-600 transition">Discard</button>
                <button type="submit" className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition active:scale-95">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}