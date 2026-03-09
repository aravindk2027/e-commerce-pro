import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ShoppingBag, LayoutDashboard, Package, BarChart3, LogOut, User, Plus, X, Search, ChevronRight, ShieldCheck, Trash2, CreditCard, ShoppingCart, ArrowRight, Box, ArrowLeft, Layers, TrendingUp, Heart, Camera, Sparkles, Upload, CheckCircle2, Star, CheckCircle } from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import axios from 'axios';

export default function App() {
  const [view, setView] = useState('shop'); 
  const [user, setUser] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]); 
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [wishlist, setWishlist] = useState([]);
  const [isTryOnOpen, setIsTryOnOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('vibe_user');
    if (saved) setUser(JSON.parse(saved));
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/products');
      const data = await res.json();
      setProducts(data);
    } catch (err) { console.error("Fetch error:", err); }
  };

  useEffect(() => {
    if (user) {
      const url = user.role === 'admin' ? '/api/orders/all' : `/api/orders/user/${user.id}`;
      fetch(`http://localhost:5000${url}`).then(res => res.json()).then(setOrders).catch(() => {});
    }
  }, [user, view]);

  const categories = ["All", ...new Set(products.map(p => p.category).filter(Boolean))];

  const addToCart = (product) => {
    setCart([...cart, { ...product, cartId: Math.random() }]);
    toast.success(`${product.name} in bag!`);
  };

  const toggleWishlist = (product) => {
    if (wishlist.find(i => i._id === product._id)) {
      setWishlist(wishlist.filter(i => i._id !== product._id));
      toast.error("Removed from Wishlist");
    } else {
      setWishlist([...wishlist, product]);
      toast.success("Added to Wishlist!");
    }
  };

  const handleCheckout = () => {
    if (!user) {
      setIsAuthOpen(true);
      toast.error("Please sign in to checkout");
      return;
    }
    if (cart.length === 0) {
      toast.error("Your bag is empty!");
      return;
    }
    setIsCartOpen(false);
    setView('checkout');
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    try {
      const res = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok) {
        if (isLogin) {
          localStorage.setItem('vibe_user', JSON.stringify(data.user));
          setUser(data.user);
          setIsAuthOpen(false);
          toast.success("Login Successful!");
        } else {
          setIsLogin(true);
          toast.success("Account Created! Now Sign In.");
        }
      } else {
        toast.error(data.message || "Auth Failed");
      }
    } catch (err) {
      toast.error("Network error: Is your server running?");
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-slate-900 font-sans">
      <Toaster position="bottom-center" />

      {/* --- NAVBAR --- */}
      <nav className="bg-white/90 backdrop-blur-md border-b sticky top-0 z-[60] px-8 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-10">
          <h1 className="text-2xl font-black text-indigo-600 tracking-tighter cursor-pointer" onClick={() => setView('shop')}>VIBE.</h1>
          <div className="hidden lg:flex items-center bg-slate-100 px-4 py-2 rounded-2xl gap-3 w-80">
            <Search size={16} className="text-slate-400" />
            <input type="text" placeholder="Search products..." className="bg-transparent outline-none text-[11px] font-bold uppercase w-full" onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => setIsTryOnOpen(true)} className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:scale-105 transition-all">
            <Sparkles size={14}/> AI Try-On
          </button>
          <button onClick={() => setIsCartOpen(true)} className="relative p-2 bg-slate-50 rounded-xl hover:bg-indigo-50 transition-colors">
            <ShoppingBag size={20} />
            {cart.length > 0 && <span className="absolute -top-1 -right-1 bg-indigo-600 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-black">{cart.length}</span>}
          </button>
          {user?.role === 'admin' && <button onClick={() => setView('admin')} className="bg-rose-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg hover:scale-105 transition-transform"><ShieldCheck size={14}/> Admin</button>}
          {!user ? <button onClick={() => setIsAuthOpen(true)} className="bg-indigo-600 text-white px-6 py-2 rounded-xl text-sm font-bold shadow-lg shadow-indigo-100">Sign In</button> : <div className="flex items-center gap-3 border-l pl-4"><div onClick={() => setView('customer')} className="w-9 h-9 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-black cursor-pointer hover:bg-indigo-200 transition-all uppercase">{user.name[0]}</div><button onClick={() => { localStorage.clear(); setUser(null); setView('shop'); }} className="text-slate-300 hover:text-rose-500 transition-colors"><LogOut size={18}/></button></div>}
        </div>
      </nav>

      <main>
        {view === 'shop' && (
          <ShopView 
            products={products} 
            setCart={setCart} 
            cart={cart} 
            searchQuery={searchQuery}
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
            categories={categories}
            setSelectedProduct={setSelectedProduct}
            toggleWishlist={toggleWishlist}
            wishlist={wishlist}
          />
        )}
        {view === 'checkout' && <CheckoutView cart={cart} user={user} setView={setView} setCart={setCart} />}
        {view === 'admin' && <AdminView orders={orders} products={products} refresh={fetchProducts} setView={setView} />}
        {view === 'customer' && <CustomerView user={user} orders={orders} setView={setView} wishlist={wishlist} setWishlist={setWishlist} />}
      </main>

      {isCartOpen && <CartDrawer cart={cart} setCart={setCart} onCheckout={handleCheckout} onClose={() => setIsCartOpen(false)} />}
      {selectedProduct && <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} onAddToCart={addToCart} />}
      {isAuthOpen && <AuthModal isLogin={isLogin} setIsLogin={setIsLogin} handleAuth={handleAuth} setFormData={setFormData} formData={formData} onClose={() => setIsAuthOpen(false)} />}
      {isTryOnOpen && <AITryOnModal wishlist={wishlist} onClose={() => setIsTryOnOpen(false)} />}
    </div>
  );
}

// --- SHOP VIEW COMPONENT ---
function ShopView({ products, setCart, cart, searchQuery, activeCategory, setActiveCategory, categories, setSelectedProduct, toggleWishlist, wishlist }) {
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === "All" || p.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const addToBag = (product) => {
    setCart([...cart, { ...product, cartId: Math.random() }]);
    toast.success(`${product.name} added to bag!`);
  };

  return (
    <div className="max-w-7xl mx-auto p-12">
      <div className="mb-12">
        <h2 className="text-6xl font-black tracking-tighter italic">Essential <span className="text-indigo-600">Vibe.</span></h2>
        <div className="flex items-center gap-3 mt-10 overflow-x-auto pb-4 no-scrollbar">
          {categories.map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)} className={`px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border-2 ${activeCategory === cat ? "bg-indigo-600 text-white border-indigo-600 shadow-xl shadow-indigo-100" : "bg-white text-slate-400 border-slate-100 hover:border-indigo-200"}`}>{cat}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
        {filteredProducts.map(p => (
          <div key={p._id} className="group bg-white p-4 rounded-[3rem] border border-slate-100 hover:shadow-2xl transition-all duration-500">
            <div className="aspect-[3/4] rounded-[2.5rem] overflow-hidden relative bg-slate-50 mb-6">
              <img src={p.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 cursor-pointer" onClick={() => setSelectedProduct(p)} />
              <button onClick={() => toggleWishlist(p)} className={`absolute top-6 right-6 p-4 rounded-2xl transition-all shadow-xl ${wishlist.find(i => i._id === p._id) ? "bg-rose-500 text-white" : "bg-white text-slate-300 opacity-0 group-hover:opacity-100 hover:text-rose-500"}`}>
                <Heart size={18} fill={wishlist.find(i => i._id === p._id) ? "currentColor" : "none"} />
              </button>
            </div>
            <div className="px-2">
              <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">{p.category}</p>
              <h4 className="font-black text-xl text-slate-800">{p.name}</h4>
              <p className="text-indigo-600 font-black text-2xl mt-1">${p.price}</p>
              <button onClick={() => addToBag(p)} className="mt-4 w-full py-4 bg-slate-900 text-white rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-xl">Add To Bag</button>
            </div>
          </div>
        ))}
      </div>
      {filteredProducts.length === 0 && (
        <div className="text-center py-20">
          <Search size={40} className="mx-auto text-slate-200 mb-4" />
          <p className="font-black text-slate-300 uppercase tracking-widest">No products found</p>
        </div>
      )}
    </div>
  );
}

// --- AI TRY ON MODAL ---
function AITryOnModal({ wishlist, onClose }) {
  const [userPhotoPreview, setUserPhotoPreview] = useState(null);
  const [userPhotoBase64, setUserPhotoBase64] = useState(null);
  const [selectedOutfit, setSelectedOutfit] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUserPhotoPreview(URL.createObjectURL(file));
      const reader = new FileReader();
      reader.onloadend = () => setUserPhotoBase64(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!userPhotoBase64 || !selectedOutfit) return toast.error("Upload photo & select outfit!");
    const name = selectedOutfit.name.toLowerCase();
    const categoryType = (name.includes('jeans') || name.includes('pants')) ? 'lower_body' : 'upper_body';
    setIsGenerating(true);
    setGeneratedResult(null);
    try {
      const response = await axios.post('http://localhost:5000/api/ai/try-on', {
        personImage: userPhotoBase64, 
        garmentImage: selectedOutfit.image,
        category: categoryType
      });
      if (response.data.success) {
        setGeneratedResult(`${response.data.generatedImage}?t=${new Date().getTime()}`);
        toast.success("AI Generation Complete!");
      }
    } catch (err) { toast.error("AI Service Error"); } finally { setIsGenerating(false); }
  };

  const submitReview = async () => {
    if (rating === 0) return toast.error("Please select stars!");
    try {
      await axios.post('http://localhost:5000/api/reviews', { productId: selectedOutfit?._id, rating, comment });
      toast.success("Review Saved!");
      setRating(0); setComment("");
    } catch (err) { toast.error("Could not save review"); }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-2xl" onClick={onClose} />
      <div className="relative bg-white w-full max-w-6xl rounded-[4rem] overflow-hidden shadow-2xl flex flex-col md:flex-row h-[85vh] animate-in zoom-in-95">
        <button onClick={onClose} className="absolute top-8 right-8 z-10 p-3 bg-slate-50 rounded-full hover:bg-rose-50 text-slate-400 hover:text-rose-500 transition-all"><X size={24} /></button>
        <div className="md:w-1/4 border-r bg-slate-50/50 p-10 flex flex-col">
            <h3 className="text-2xl font-black italic mb-2 tracking-tighter text-slate-800">01. Upload</h3>
            <label className="flex-1 border-4 border-dashed border-slate-200 rounded-[3rem] flex flex-col items-center justify-center cursor-pointer hover:border-indigo-600 transition-all bg-white relative overflow-hidden group">
                {userPhotoPreview ? <img src={userPhotoPreview} className="w-full h-full object-cover" /> : <div className="text-center opacity-30"><Camera size={32} className="mx-auto mb-2 text-slate-900"/><p className="font-black text-[10px] uppercase text-slate-900">Browse</p></div>}
                <input type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
            </label>
        </div>
        <div className="md:w-1/4 border-r p-10 flex flex-col">
            <h3 className="text-2xl font-black italic mb-2 tracking-tighter text-slate-800">02. Outfit</h3>
            <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                {wishlist.length > 0 ? wishlist.map(p => (
                    <div key={p._id} onClick={() => setSelectedOutfit(p)} className={`p-3 rounded-2xl border-2 transition-all cursor-pointer flex items-center gap-3 ${selectedOutfit?._id === p._id ? "border-indigo-600 bg-indigo-50" : "border-slate-50"}`}>
                        <img src={p.image} className="w-12 h-16 rounded-xl object-cover" />
                        <p className="font-black text-[10px] truncate uppercase text-slate-800">{p.name}</p>
                    </div>
                )) : <p className="text-center py-20 text-slate-300 text-[10px] font-black uppercase tracking-widest">Wishlist Empty</p>}
            </div>
        </div>
        <div className="md:w-2/4 p-10 flex flex-col bg-slate-900 text-white overflow-y-auto">
            <h3 className="text-2xl font-black italic mb-2 tracking-tighter text-indigo-400 text-center uppercase">03. AI Vibe Mirror</h3>
            <div className="aspect-[4/5] w-full max-w-[320px] mx-auto rounded-[3rem] bg-slate-950 border border-slate-800 flex items-center justify-center relative overflow-hidden mb-6 shadow-2xl">
                {isGenerating ? <div className="text-center"><div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4 mx-auto"/> <p className="text-[10px] font-bold uppercase animate-pulse">Running AI Model...</p></div> : 
                 generatedResult ? <img src={generatedResult} className="w-full h-full object-contain" /> : <Sparkles className="opacity-10" size={50} />}
            </div>
            <button onClick={handleGenerate} disabled={isGenerating} className="w-full py-5 bg-indigo-600 rounded-[1.5rem] font-black uppercase text-[10px] tracking-widest mb-8 hover:bg-white hover:text-indigo-600 transition-all">
                {isGenerating ? "Processing..." : "Generate Preview"}
            </button>
            <div className="p-6 bg-slate-800 rounded-[2.5rem] border border-slate-700">
                <p className="text-[10px] font-black uppercase text-center text-slate-400 mb-4 tracking-widest">Rate the Vibe</p>
                <div className="flex justify-center gap-2 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} onClick={() => setRating(star)} className={`transition-all ${rating >= star ? "text-yellow-400 scale-110" : "text-slate-600 hover:text-slate-400"}`}>
                      <Star size={20} fill={rating >= star ? "currentColor" : "none"} />
                    </button>
                  ))}
                </div>
                <textarea className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-[10px] text-white focus:border-indigo-500 mb-3 outline-none" placeholder="Feedback..." value={comment} onChange={(e) => setComment(e.target.value)} />
                <button onClick={submitReview} className="w-full py-3 bg-white text-slate-900 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-400">Submit</button>
            </div>
        </div>
      </div>
    </div>
  );
}

// --- CHECKOUT VIEW (UPDATED WITH PAYMENT & SUCCESS) ---
function CheckoutView({ cart, user, setView, setCart }) {
  const [address, setAddress] = useState({
    fullName: user?.name || '',
    street: '',
    city: '',
    zip: '',
    phone: ''
  });
  
  // Steps: 'shipping', 'payment', 'success'
  const [checkoutStep, setCheckoutStep] = useState('shipping');
  const [isProcessing, setIsProcessing] = useState(false);
  const [method, setMethod] = useState('Credit Card');
  
  const total = cart.reduce((s, i) => s + i.price, 0);

  const handlePayment = async () => {
    setIsProcessing(true);
    try {
      const orderData = { 
        userId: user.id, 
        items: cart, 
        totalAmount: total, 
        shippingAddress: address, 
        paymentMethod: method 
      };
      
      const res = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      
      if (res.ok) {
        // Simulate a brief bank processing time
        setTimeout(() => {
          setIsProcessing(false);
          setCheckoutStep('success');
          setCart([]);
          toast.success("Payment Verified!");
        }, 2000);
      }
    } catch (err) { 
      toast.error("Payment failed. Please try again."); 
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-16 px-6 animate-in fade-in duration-500">
      
      {/* Header logic based on step */}
      {checkoutStep !== 'success' && (
        <div className="flex items-center gap-4 mb-10">
          <button onClick={() => checkoutStep === 'payment' ? setCheckoutStep('shipping') : setView('shop')} className="p-3 bg-white border rounded-full hover:bg-slate-50 transition-all">
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-4xl font-black italic uppercase tracking-tighter">
            {checkoutStep === 'shipping' ? 'Checkout' : 'Payment'}
          </h2>
        </div>
      )}

      {/* Main Checkout Grid */}
      {checkoutStep !== 'success' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          <div className="lg:col-span-2 space-y-6">
            
            {/* 01. SHIPPING FORM */}
            {checkoutStep === 'shipping' && (
               <div className="bg-white p-10 rounded-[3rem] border shadow-sm animate-in slide-in-from-left duration-300">
                  <h3 className="font-black flex items-center gap-2 uppercase text-xs tracking-widest text-slate-400 mb-6"><User size={16}/> 01. Shipping Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input className="p-4 bg-slate-50 rounded-2xl outline-none font-bold" placeholder="Full Name" value={address.fullName} onChange={e => setAddress({...address, fullName: e.target.value})} />
                    <input className="p-4 bg-slate-50 rounded-2xl outline-none font-bold" placeholder="Phone Number" onChange={e => setAddress({...address, phone: e.target.value})} />
                    <input className="md:col-span-2 p-4 bg-slate-50 rounded-2xl outline-none font-bold" placeholder="Street Address" onChange={e => setAddress({...address, street: e.target.value})} />
                    <input className="p-4 bg-slate-50 rounded-2xl outline-none font-bold" placeholder="City" onChange={e => setAddress({...address, city: e.target.value})} />
                    <input className="p-4 bg-slate-50 rounded-2xl outline-none font-bold" placeholder="Zip Code" onChange={e => setAddress({...address, zip: e.target.value})} />
                  </div>
               </div>
            )}

            {/* 02. PAYMENT SELECTION */}
            {checkoutStep === 'payment' && (
              <div className="bg-white p-10 rounded-[3rem] border shadow-sm animate-in slide-in-from-right duration-300">
                <h3 className="font-black flex items-center gap-2 uppercase text-xs tracking-widest text-slate-400 mb-6"><CreditCard size={16}/> 02. Payment Method</h3>
                <div className="space-y-4">
                  {['Credit Card', 'UPI / GPay', 'Apple Pay', 'PayPal'].map((payMethod) => (
                    <div 
                      key={payMethod} 
                      onClick={() => setMethod(payMethod)}
                      className={`p-6 border-2 rounded-3xl flex items-center justify-between cursor-pointer transition-all ${method === payMethod ? "border-indigo-600 bg-indigo-50" : "border-slate-100 hover:border-indigo-200"}`}
                    >
                      <span className="font-black text-slate-800 uppercase text-xs tracking-widest">{payMethod}</span>
                      <div className={`w-6 h-6 rounded-full border-4 flex items-center justify-center ${method === payMethod ? "border-indigo-600 bg-indigo-600" : "border-slate-200"}`}>
                        {method === payMethod && <CheckCircle size={14} className="text-white"/>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ORDER SUMMARY (Always visible during checkout) */}
          <div className="bg-slate-900 text-white p-10 rounded-[3rem] shadow-2xl h-fit sticky top-24">
            <h3 className="text-xl font-black mb-8 italic uppercase tracking-widest text-indigo-400">Order Summary</h3>
            <div className="space-y-3 mb-8 opacity-70 text-sm">
              {cart.map((item, idx) => (<div key={idx} className="flex justify-between font-bold"><span>{item.name}</span><span>${item.price}</span></div>))}
            </div>
            <div className="flex justify-between font-black text-4xl border-t border-slate-700 pt-6 mb-8">
              <span className="text-xs uppercase text-indigo-400 self-center tracking-widest">Total</span>
              <span>${total}</span>
            </div>
            
            <button 
              onClick={() => checkoutStep === 'shipping' ? setCheckoutStep('payment') : handlePayment()} 
              disabled={isProcessing}
              className="w-full bg-indigo-600 py-6 rounded-3xl font-black uppercase text-xs tracking-widest hover:scale-105 transition-all shadow-xl flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <> <div className="w-4 h-4 border-2 border-white border-t-transparent animate-spin rounded-full" /> Processing... </>
              ) : (
                checkoutStep === 'shipping' ? "Continue to Payment" : `Pay $${total}`
              )}
            </button>
          </div>
        </div>
      ) : (
        /* SUCCESS VIEW */
        <div className="max-w-xl mx-auto text-center py-20 animate-in zoom-in-95 duration-500 bg-white rounded-[4rem] border shadow-2xl p-12">
          <div className="w-32 h-32 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl">
             <CheckCircle2 size={64} className="text-indigo-600" />
          </div>
          <h2 className="text-5xl font-black italic tracking-tighter text-slate-900 mb-4 uppercase">Success!</h2>
          <p className="text-slate-500 font-bold text-lg mb-8 uppercase tracking-widest text-[10px]">Your Vibe is on the way.</p>
          <div className="bg-slate-50 p-6 rounded-3xl text-left border mb-10">
             <div className="flex justify-between mb-2"><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Order ID:</span><span className="text-[10px] font-black text-slate-900">#VIBE-{Math.floor(1000 + Math.random() * 9000)}</span></div>
             <div className="flex justify-between"><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Paid:</span><span className="text-[10px] font-black text-indigo-600">${total}</span></div>
          </div>
          <button 
            onClick={() => setView('shop')} 
            className="w-full bg-slate-900 text-white py-6 rounded-3xl font-black uppercase text-xs tracking-widest hover:bg-indigo-600 transition-all shadow-xl"
          >
            Back to Shop
          </button>
        </div>
      )}
    </div>
  );
}

// --- ADMIN & REVENUE CHART (KEEPING YOUR EXISTING CODE) ---
function AdminView({ orders, products, refresh, setView }) {
    const [newProd, setNewProd] = useState({ name: '', price: '', category: '', image: '' });
    const addProduct = async (e) => {
        e.preventDefault();
        const res = await fetch('http://localhost:5000/api/products', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newProd)
        });
        if(res.ok) { toast.success("Inventory Updated!"); refresh(); setNewProd({ name: '', price: '', category: '', image: '' }); }
    };
    const deleteProduct = async (id) => {
        await fetch(`http://localhost:5000/api/products/${id}`, { method: 'DELETE' });
        toast.error("Removed!"); refresh();
    };

    return (
        <div className="p-12 bg-slate-50 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-12">
                <div className="flex justify-between items-center"><h2 className="text-4xl font-black italic flex items-center gap-4 uppercase text-slate-800"><ShieldCheck size={36} className="text-rose-600"/> Seller Central</h2><button onClick={() => setView('shop')} className="flex items-center gap-2 font-black text-xs uppercase text-slate-400 hover:text-indigo-600"><ArrowLeft size={16}/> Back</button></div>
                <div className="bg-white p-12 rounded-[4rem] border shadow-sm"><div className="flex justify-between items-center mb-4 font-black italic text-2xl uppercase text-slate-800">Revenue Analytics</div><RevenueChart orders={orders} /></div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    <div className="bg-indigo-600 text-white p-12 rounded-[4rem] shadow-2xl"><p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-60">Revenue</p><h2 className="text-6xl font-black mt-6">${orders.reduce((s,o)=>s+o.totalAmount,0)}</h2></div>
                    <div className="bg-white p-12 rounded-[4rem] border shadow-sm"><p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Orders</p><h2 className="text-6xl font-black mt-6 text-slate-800">{orders.length}</h2></div>
                    <div className="bg-white p-12 rounded-[4rem] border shadow-sm"><p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Stock</p><h2 className="text-6xl font-black mt-6 text-slate-800">{products.length}</h2></div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 text-slate-800">
                    <div className="bg-white p-12 rounded-[4rem] border shadow-sm">
                        <h3 className="text-2xl font-black mb-10 border-b pb-6 italic uppercase tracking-tighter">Add Listing</h3>
                        <form onSubmit={addProduct} className="space-y-5">
                            <input value={newProd.name} placeholder="Product Name" className="w-full p-5 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-indigo-600 outline-none font-bold" onChange={e => setNewProd({...newProd, name: e.target.value})} required />
                            <div className="flex gap-4"><input value={newProd.price} placeholder="Price" type="number" className="w-1/2 p-5 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-indigo-600 outline-none font-bold" onChange={e => setNewProd({...newProd, price: e.target.value})} required /><input value={newProd.category} placeholder="Category" className="w-1/2 p-5 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-indigo-600 outline-none font-bold" onChange={e => setNewProd({...newProd, category: e.target.value})} required /></div>
                            <input value={newProd.image} placeholder="Image URL" className="w-full p-5 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-indigo-600 outline-none font-bold" onChange={e => setNewProd({...newProd, image: e.target.value})} required />
                            <button className="w-full bg-slate-900 text-white py-6 rounded-[2.5rem] font-black uppercase tracking-widest hover:bg-indigo-600">Publish</button>
                        </form>
                    </div>
                    <div className="bg-white p-12 rounded-[4rem] border shadow-sm"><h3 className="text-2xl font-black mb-10 border-b pb-6 italic uppercase tracking-tighter">Stock Management</h3><div className="space-y-4 max-h-[450px] overflow-y-auto pr-4">{products.map(p => (<div key={p._id} className="flex justify-between items-center p-5 bg-slate-50 rounded-[2.5rem] border hover:border-indigo-200"><div className="flex items-center gap-5"><img src={p.image} className="w-14 h-16 rounded-2xl object-cover" /><div><p className="font-black text-slate-800">{p.name}</p><p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">${p.price}</p></div></div><button onClick={() => deleteProduct(p._id)} className="p-4 bg-white rounded-full text-rose-300 hover:text-rose-600 transition-all"><Trash2 size={20}/></button></div>))}</div></div>
                </div>
            </div>
        </div>
    );
}

function RevenueChart({ orders }) {
  const chartData = useMemo(() => {
    const dailyData = {};
    orders.forEach(o => {
      const date = new Date(o.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dailyData[date] = (dailyData[date] || 0) + o.totalAmount;
    });
    return Object.keys(dailyData).map(date => ({ date, amount: dailyData[date] })).slice(-7);
  }, [orders]);
  return (
    <div className="h-[300px] w-full mt-8"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><defs><linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/><stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" /><XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}} /><YAxis hide /><Tooltip contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '12px', fontWeight: '900'}} /><Area type="monotone" dataKey="amount" stroke="#4f46e5" strokeWidth={4} fillOpacity={1} fill="url(#colorAmt)" /></AreaChart></ResponsiveContainer></div>
  );
}

// --- CUSTOMER VIEW (KEEPING YOUR EXISTING CODE) ---
function CustomerView({ user, orders, setView, wishlist, setWishlist }) {
    return (
        <div className="max-w-7xl mx-auto py-20 px-10">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2 space-y-12">
                    <div className="flex justify-between items-center bg-white p-12 rounded-[4rem] border shadow-sm">
                        <div className="flex items-center gap-12"><div className="w-24 h-24 bg-indigo-600 rounded-[2.5rem] flex items-center justify-center text-white text-5xl font-black shadow-2xl uppercase">{user?.name[0]}</div><div><h2 className="text-6xl font-black tracking-tighter text-slate-800">{user?.name}</h2><p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.5em] mt-4 ml-1">Member Profile</p></div></div>
                        <button onClick={() => setView('shop')} className="bg-slate-900 text-white p-6 rounded-full hover:bg-indigo-600 transition-all"><ArrowRight/></button>
                    </div>
                    <h3 className="text-3xl font-black italic border-l-[10px] border-indigo-600 pl-8 uppercase tracking-tighter text-slate-800">Order History</h3>
                    <div className="space-y-6">
                        {orders.map(o => (
                            <div key={o._id} className="bg-white p-12 rounded-[4rem] border hover:border-indigo-600 shadow-sm flex justify-between items-center"><div className="flex items-center gap-10"><div className="p-6 bg-slate-50 text-indigo-600 rounded-3xl"><Package size={32}/></div><div><p className="font-black text-2xl italic uppercase tracking-tighter text-slate-800">Order Sent</p><p className="text-[10px] text-slate-300 font-bold uppercase mt-2 tracking-widest">#{o._id.slice(-8)}</p></div></div><p className="font-black text-4xl text-slate-900">${o.totalAmount}</p></div>
                        ))}
                    </div>
                </div>
                <div className="bg-slate-50 p-12 rounded-[4rem] border border-slate-100 h-fit">
                    <h3 className="text-2xl font-black italic uppercase mb-10 flex items-center gap-3 tracking-tighter text-slate-800"><Heart className="text-rose-500" fill="currentColor"/> Wishlist</h3>
                    <div className="space-y-4">
                        {wishlist.length > 0 ? wishlist.map(p => (
                            <div key={p._id} className="bg-white p-4 rounded-3xl shadow-sm flex items-center gap-4 group">
                                <img src={p.image} className="w-16 h-20 rounded-2xl object-cover" />
                                <div className="flex-1">
                                    <p className="font-black text-sm text-slate-800">{p.name}</p>
                                    <p className="text-indigo-600 font-black text-xs">${p.price}</p>
                                </div>
                                <button onClick={() => setWishlist(wishlist.filter(i => i._id !== p._id))} className="text-slate-200 hover:text-rose-500 transition-colors"><Trash2 size={16}/></button>
                            </div>
                        )) : <p className="text-slate-400 text-center py-10 text-xs font-black uppercase tracking-widest">Nothing saved yet</p>}
                    </div>
                </div>
            </div>
        </div>
    );
}

// --- PRODUCT DETAIL MODAL ---
function ProductDetailModal({ product, onClose, onAddToCart }) {
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xl" onClick={onClose} />
      <div className="relative bg-white w-full max-w-5xl rounded-[4rem] overflow-hidden shadow-2xl flex flex-col md:flex-row animate-in zoom-in-95 duration-300">
        <button onClick={onClose} className="absolute top-8 right-8 z-10 p-3 bg-white/80 rounded-full hover:bg-rose-50 hover:text-rose-500 transition-all"><X size={24} /></button>
        <div className="md:w-1/2 bg-slate-50 h-[400px] md:h-auto"><img src={product.image} className="w-full h-full object-cover" alt={product.name} /></div>
        <div className="md:w-1/2 p-12 md:p-16 flex flex-col justify-center">
          <p className="text-indigo-600 font-black uppercase tracking-[0.4em] text-[10px] mb-4">{product.category}</p>
          <h2 className="text-5xl font-black tracking-tighter italic mb-6 text-slate-800">{product.name}</h2>
          <p className="text-slate-500 font-medium mb-8">Crafted for excellence, this piece defines the minimalist vibe of the 2026 collection.</p>
          <button onClick={() => { onAddToCart(product); onClose(); }} className="w-full bg-slate-900 text-white py-6 rounded-[2.5rem] font-black shadow-2xl hover:bg-indigo-600 transition-all flex items-center justify-center gap-4 uppercase text-xs tracking-widest">Add to Bag <ShoppingBag size={20}/></button>
        </div>
      </div>
    </div>
  );
}

// --- CART DRAWER ---
function CartDrawer({ cart, setCart, onCheckout, onClose }) {
    return (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl p-10 flex flex-col animate-in slide-in-from-right duration-300">
            <div className="flex justify-between items-center mb-10 border-b pb-8"><h2 className="text-3xl font-black italic uppercase text-slate-800">Your Bag</h2><button onClick={onClose} className="p-3 bg-slate-50 rounded-full"><X /></button></div>
            <div className="flex-1 overflow-y-auto space-y-6">
              {cart.map(item => (
                <div key={item.cartId} className="flex gap-4 p-5 bg-slate-50 rounded-[2.5rem] border border-transparent hover:border-indigo-100 transition-all">
                  <img src={item.image} className="w-20 h-24 rounded-2xl object-cover" />
                  <div className="flex-1"><h4 className="font-black text-slate-800">{item.name}</h4><p className="text-indigo-600 font-black text-lg">${item.price}</p><button onClick={() => setCart(cart.filter(i => i.cartId !== item.cartId))} className="mt-2 text-rose-300 hover:text-rose-600"><Trash2 size={16}/></button></div>
                </div>
              ))}
            </div>
            {cart.length > 0 && (
              <div className="border-t pt-10 mt-6 space-y-6">
                <div className="flex justify-between items-end"><p className="text-slate-400 font-black uppercase text-[10px] tracking-widest">Subtotal</p><h3 className="text-5xl font-black tracking-tighter text-slate-800">${cart.reduce((s, i) => s + i.price, 0)}</h3></div>
                <button onClick={onCheckout} className="w-full bg-slate-900 text-white py-6 rounded-[2.5rem] font-black shadow-2xl hover:bg-indigo-600 transition-all flex items-center justify-center gap-4 text-sm tracking-widest uppercase">CONFIRM & PAY <CreditCard size={20}/></button>
              </div>
            )}
          </div>
        </div>
    );
}

// --- AUTH MODAL ---
function AuthModal({ isLogin, setIsLogin, handleAuth, setFormData, formData, onClose }) {
    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-md rounded-[4rem] p-12 relative shadow-2xl border-b-8 border-indigo-600">
            <button onClick={onClose} className="absolute top-10 right-10 text-slate-300 hover:text-slate-900"><X /></button>
            <h2 className="text-5xl font-black mb-2 tracking-tighter italic text-slate-800">{isLogin ? "Welcome" : "Join."}</h2>
            <form onSubmit={handleAuth} className="space-y-4 mt-8">
              {!isLogin && <input type="text" placeholder="Full Name" className="w-full p-5 bg-slate-50 rounded-2xl outline-none font-bold text-slate-800" onChange={e => setFormData({...formData, name: e.target.value})} required />}
              <input type="email" placeholder="Email" className="w-full p-5 bg-slate-50 rounded-2xl outline-none font-bold text-slate-800" onChange={e => setFormData({...formData, email: e.target.value})} required />
              <input type="password" placeholder="Password" className="w-full p-5 bg-slate-50 rounded-2xl outline-none font-bold text-slate-800" onChange={e => setFormData({...formData, password: e.target.value})} required />
              <button className="w-full bg-slate-900 text-white py-6 rounded-[2rem] font-black shadow-xl hover:-translate-y-1 transition-all mt-4 tracking-widest text-xs uppercase">Get Access</button>
            </form>
            <p onClick={() => setIsLogin(!isLogin)} className="text-center mt-8 text-xs font-black text-indigo-600 cursor-pointer hover:underline uppercase tracking-widest">{isLogin ? "Sign Up" : "Login"}</p>
          </div>
        </div>
    );
}