
import React, { useState, useEffect, useMemo } from 'react';
import { MenuItem, CartItem, Order, AppState, ViewMode, Category, SpiceLevel } from './types';
import { INITIAL_MENU, DEFAULT_SETTINGS } from './constants';
import WelcomePage from './components/WelcomePage';
import LoginPage from './components/LoginPage';
import Cart from './components/Cart';
import AdminDashboard from './components/AdminDashboard';
import { syncService } from './services/syncService';

const STORAGE_KEY = 'aarna_kitchen_state_v4';
const ADMIN_PASS = 'Chetan@123';

const App: React.FC = () => {
  const [step, setStep] = useState<'welcome' | 'login' | 'main'>('welcome');
  const [selectedRole, setSelectedRole] = useState<'customer' | 'admin'>('customer');
  const [currentUser, setCurrentUser] = useState<{ role: 'customer' | 'admin', name?: string, phone?: string } | null>(null);
  const [loginError, setLoginError] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  
  const [appState, setAppState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : { menu: INITIAL_MENU, orders: [], settings: DEFAULT_SETTINGS };
  });

  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.CUSTOMER);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<Category>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [dietFilter, setDietFilter] = useState<'All' | 'Veg' | 'Non-Veg'>('All');
  const [spiceFilter, setSpiceFilter] = useState<SpiceLevel | 'All'>('All');
  const [priceSort, setPriceSort] = useState<'none' | 'low-high' | 'high-low'>('none');
  const [activeImageIndices, setActiveImageIndices] = useState<Record<string, number>>({});
  const [checkoutOrder, setCheckoutOrder] = useState<Order | null>(null);

  // CLOUD SYNC: Initial fetch of Menu and Settings
  useEffect(() => {
    const initCloudSync = async () => {
      setIsSyncing(true);
      const cloudData = await syncService.fetchGlobalState();
      if (cloudData) {
        setAppState(prev => ({
          ...prev,
          menu: cloudData.menu || prev.menu,
          settings: cloudData.settings || prev.settings
        }));
      }
      setIsSyncing(false);
    };
    initCloudSync();
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  }, [appState]);

  // Derived: Current category's configuration
  const currentCategoryInfo = useMemo(() => {
    if (activeCategory === 'All') return null;
    return appState.settings.categories.find(c => c.name === activeCategory);
  }, [appState.settings.categories, activeCategory]);

  const isDietaryFilterAllowed = useMemo(() => {
    if (activeCategory === 'All') return appState.settings.categories.some(c => c.dietaryEnabled);
    return currentCategoryInfo?.dietaryEnabled || false;
  }, [currentCategoryInfo, activeCategory, appState.settings.categories]);

  const isSpiceFilterAllowed = useMemo(() => {
    if (activeCategory === 'All') return appState.settings.categories.some(c => c.spiceEnabled);
    return currentCategoryInfo?.spiceEnabled || false;
  }, [currentCategoryInfo, activeCategory, appState.settings.categories]);

  const availableSpiceLevelsForCategory = useMemo(() => {
    if (!isSpiceFilterAllowed) return [];
    const levels = new Set<SpiceLevel>();
    appState.menu.forEach(item => {
      if ((activeCategory === 'All' || item.category === activeCategory) && item.spiceLevel) {
        levels.add(item.spiceLevel);
      }
    });
    return Array.from(levels);
  }, [appState.menu, activeCategory, isSpiceFilterAllowed]);

  const filteredMenu = useMemo(() => {
    let result = appState.menu.filter(item => {
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDiet = !isDietaryFilterAllowed || dietFilter === 'All' || (dietFilter === 'Veg' ? item.isVeg : item.isVeg === false);
      const matchesSpice = !isSpiceFilterAllowed || spiceFilter === 'All' || item.spiceLevel === spiceFilter;
      return matchesCategory && matchesSearch && matchesDiet && matchesSpice;
    });

    if (priceSort === 'low-high') result.sort((a, b) => a.price - b.price);
    else if (priceSort === 'high-low') result.sort((a, b) => b.price - a.price);
    return result;
  }, [appState.menu, activeCategory, searchQuery, dietFilter, spiceFilter, priceSort, isDietaryFilterAllowed, isSpiceFilterAllowed]);

  const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleLogin = async (data: { role: 'customer' | 'admin', name?: string, phone?: string, password?: string }) => {
    if (data.role === 'admin') {
      if (data.password === ADMIN_PASS) {
        setCurrentUser({ role: 'admin' });
        setViewMode(ViewMode.ADMIN);
        setStep('main');
        setLoginError(false);
      } else {
        setLoginError(true);
      }
    } else {
      setIsSyncing(true);
      // Fetch this specific customer's cloud order history
      const history = await syncService.fetchCustomerOrders(data.phone!);
      setAppState(prev => ({
        ...prev,
        orders: [...prev.orders.filter(o => o.customerPhone !== data.phone), ...history]
      }));
      setCurrentUser({ role: 'customer', name: data.name, phone: data.phone });
      setViewMode(ViewMode.CUSTOMER);
      setStep('main');
      setIsSyncing(false);
    }
  };

  const handleLogout = () => {
    setStep('welcome');
    setCurrentUser(null);
    setCart([]);
  };

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const updateCartQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.id === id) return { ...i, quantity: Math.max(0, i.quantity + delta) };
      return i;
    }).filter(i => i.quantity > 0));
  };

  const handlePlaceOrder = () => {
    const newOrder: Order = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      items: [...cart],
      total: Math.round(cartTotal * 1.05),
      status: 'Pending',
      createdAt: Date.now(),
      customerName: currentUser?.name,
      customerPhone: currentUser?.phone
    };
    setCheckoutOrder(newOrder);
    setCart([]);
    setIsCartOpen(false);
  };

  const confirmOrder = async () => {
    if (!checkoutOrder) return;
    setIsSyncing(true);
    // Push order to AWS Cloud
    await syncService.saveOrder(checkoutOrder);
    setAppState(prev => ({ ...prev, orders: [...prev.orders, checkoutOrder] }));
    setCheckoutOrder(null);
    setIsSyncing(false);
  };

  const handlePublishMenu = async (newState: AppState) => {
    setIsSyncing(true);
    const success = await syncService.publishGlobalState(newState);
    if (success) {
      setAppState(newState);
    } else {
      alert("Cloud Sync Failed. Please check your AWS settings.");
    }
    setIsSyncing(false);
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    setIsSyncing(true);
    const success = await syncService.updateOrderStatus(orderId, status);
    if (success) {
      setAppState(prev => ({
        ...prev,
        orders: prev.orders.map(o => o.id === orderId ? { ...o, status: status as any } : o)
      }));
    }
    setIsSyncing(false);
  };

  const scrollImage = (itemId: string, direction: 'left' | 'right', totalImages: number) => {
    const container = document.getElementById(`scroll-${itemId}`);
    if (!container) return;
    const currentIdx = activeImageIndices[itemId] || 0;
    let newIdx = direction === 'left' ? currentIdx - 1 : currentIdx + 1;
    if (newIdx < 0) newIdx = 0;
    if (newIdx >= totalImages) newIdx = totalImages - 1;
    container.scrollTo({ left: newIdx * container.offsetWidth, behavior: 'smooth' });
    setActiveImageIndices(prev => ({ ...prev, [itemId]: newIdx }));
  };

  if (step === 'welcome') return <WelcomePage onSelectRole={(r) => { setSelectedRole(r); setStep('login'); }} kitchenName={appState.settings.kitchenName} />;
  if (step === 'login') return <LoginPage role={selectedRole} onLogin={handleLogin} onBack={() => setStep('welcome')} error={loginError} orders={appState.orders} />;

  return (
    <div className="min-h-screen bg-[#0F0F0F] text-white selection:bg-orange-500 selection:text-white font-sans pb-32">
      <header className="sticky top-0 z-50 bg-[#0F0F0F]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {appState.settings.logoUrl ? (
              <img src={appState.settings.logoUrl} className="w-10 h-10 rounded-xl object-cover" alt="Logo" />
            ) : (
              <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20">
                <i className="fas fa-utensils text-white text-xl"></i>
              </div>
            )}
            <div className="flex flex-col">
              <h1 className="text-xl font-black tracking-tighter uppercase italic">{appState.settings.kitchenName}</h1>
              {isSyncing && <span className="text-[8px] font-bold text-orange-500 animate-pulse tracking-widest">CLOUD SYNCING...</span>}
            </div>
          </div>
          <div className="flex items-center space-x-2 md:space-x-4">
            {currentUser?.role === 'admin' && (
              <button onClick={() => setViewMode(v => v === ViewMode.CUSTOMER ? ViewMode.ADMIN : ViewMode.CUSTOMER)} className="bg-white/5 border border-white/10 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-orange-500 transition-all">
                {viewMode === ViewMode.CUSTOMER ? 'Dashboard' : 'Preview Store'}
              </button>
            )}
            <button onClick={handleLogout} className="p-3 text-white/20 hover:text-red-500 transition-colors">
              <i className="fas fa-sign-out-alt"></i>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {viewMode === ViewMode.CUSTOMER ? (
          <div className="space-y-12">
            <section className="relative rounded-[2.5rem] overflow-hidden group shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-10"></div>
              <img src={appState.settings.heroImageUrl} className="w-full h-[350px] object-cover transition-transform duration-1000 group-hover:scale-105" alt="Hero" />
              <div className="absolute inset-0 z-20 flex flex-col justify-end p-10 space-y-4">
                <h2 className="text-5xl md:text-8xl font-black tracking-tighter max-w-2xl leading-none">HELLO{currentUser?.name ? `, ${currentUser.name.toUpperCase()}` : ''}</h2>
                <p className="text-white/60 font-medium uppercase tracking-widest text-sm">Discover your favorite dishes</p>
              </div>
            </section>

            <section className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] space-y-8 sticky top-24 z-30 backdrop-blur-md">
              <div className="flex flex-wrap gap-6 items-end">
                {isDietaryFilterAllowed && (
                  <div className="space-y-2 animate-in slide-in-from-left-2 duration-300">
                    <label className="text-[10px] font-black text-white/20 uppercase tracking-widest ml-1">Dietary</label>
                    <div className="flex bg-black/40 border border-white/5 rounded-xl p-1">
                      {['All', 'Veg', 'Non-Veg'].map(d => (
                        <button key={d} onClick={() => setDietFilter(d as any)} className={`px-4 py-2 text-[10px] font-black rounded-lg transition-all ${dietFilter === d ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'text-white/20 hover:text-white'}`}>{d.toUpperCase()}</button>
                      ))}
                    </div>
                  </div>
                )}

                {isSpiceFilterAllowed && availableSpiceLevelsForCategory.length > 0 && (
                  <div className="space-y-2 animate-in slide-in-from-left-2 duration-300">
                    <label className="text-[10px] font-black text-white/20 uppercase tracking-widest ml-1">Spice Level</label>
                    <div className="flex bg-black/40 border border-white/5 rounded-xl p-1 overflow-x-auto no-scrollbar max-w-[300px]">
                      <button onClick={() => setSpiceFilter('All')} className={`px-4 py-2 text-[10px] font-black rounded-lg transition-all whitespace-nowrap ${spiceFilter === 'All' ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'text-white/20 hover:text-white'}`}>ALL</button>
                      {availableSpiceLevelsForCategory.map(s => (
                        <button key={s} onClick={() => setSpiceFilter(s)} className={`px-4 py-2 text-[10px] font-black rounded-lg transition-all whitespace-nowrap ${spiceFilter === s ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'text-white/20 hover:text-white'}`}>{s.toUpperCase()}</button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-white/20 uppercase tracking-widest ml-1">Sort by Price</label>
                  <div className="flex bg-black/40 border border-white/5 rounded-xl p-1">
                    <button onClick={() => setPriceSort('none')} className={`px-4 py-2 text-[10px] font-black rounded-lg transition-all ${priceSort === 'none' ? 'bg-orange-500 text-white' : 'text-white/20 hover:text-white'}`}>DEFAULT</button>
                    <button onClick={() => setPriceSort('low-high')} className={`px-4 py-2 text-[10px] font-black rounded-lg transition-all ${priceSort === 'low-high' ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'text-white/20 hover:text-white'}`}>LOW TO HIGH</button>
                    <button onClick={() => setPriceSort('high-low')} className={`px-4 py-2 text-[10px] font-black rounded-lg transition-all ${priceSort === 'high-low' ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'text-white/20 hover:text-white'}`}>HIGH TO LOW</button>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex space-x-3 overflow-x-auto no-scrollbar pt-4 border-t border-white/5">
                  <button onClick={() => setActiveCategory('All')} className={`px-8 py-3 rounded-full text-xs font-black uppercase tracking-widest transition-all border whitespace-nowrap ${activeCategory === 'All' ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-500/20' : 'bg-white/5 border-white/5 text-white/40 hover:text-white'}`}>All</button>
                  {appState.settings.categories.map(cat => (
                    <button key={cat.name} onClick={() => setActiveCategory(cat.name)} className={`px-8 py-3 rounded-full text-xs font-black uppercase tracking-widest transition-all border whitespace-nowrap ${activeCategory === cat.name ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-500/20' : 'bg-white/5 border-white/5 text-white/40 hover:text-white'}`}>{cat.name}</button>
                  ))}
                </div>

                <div className="relative max-w-xl">
                  <i className="fas fa-search absolute left-5 top-1/2 -translate-y-1/2 text-orange-500/60 text-lg"></i>
                  <input type="text" placeholder={`Search within ${activeCategory === 'All' ? 'everything' : activeCategory}...`} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-2xl pl-14 pr-6 py-4 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 transition-all text-sm placeholder:text-white/20" />
                  {searchQuery && <button onClick={() => setSearchQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white"><i className="fas fa-times-circle"></i></button>}
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredMenu.map(item => (
                <div key={item.id} className="bg-white/5 rounded-[2rem] overflow-hidden border border-white/5 group hover:border-orange-500/30 transition-all flex flex-col">
                  <div className="relative aspect-video overflow-hidden">
                    <div id={`scroll-${item.id}`} className="flex h-full overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-smooth">
                      {item.images.map((img, idx) => (
                        <img key={idx} src={img} className="w-full h-full object-cover flex-shrink-0 snap-center transition-transform duration-700" alt={item.name} />
                      ))}
                    </div>
                    {item.images.length > 1 && (
                      <div className="absolute inset-0 z-20 flex items-center justify-between px-4 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        <button onClick={() => scrollImage(item.id, 'left', item.images.length)} className="w-8 h-8 bg-black/40 backdrop-blur-md rounded-full text-white pointer-events-auto hover:bg-orange-500"><i className="fas fa-chevron-left text-[10px]"></i></button>
                        <button onClick={() => scrollImage(item.id, 'right', item.images.length)} className="w-8 h-8 bg-black/40 backdrop-blur-md rounded-full text-white pointer-events-auto hover:bg-orange-500"><i className="fas fa-chevron-right text-[10px]"></i></button>
                      </div>
                    )}
                    <div className="absolute top-4 left-4 flex space-x-2 z-20">
                      {item.isVeg !== undefined && (
                        <div className={`bg-white/90 backdrop-blur px-2 py-1 rounded text-[10px] font-black uppercase flex items-center gap-1 ${item.isVeg ? 'text-green-600' : 'text-red-600'}`}>
                          <i className={item.isVeg ? 'fas fa-leaf' : 'fas fa-drumstick-bite'}></i> {item.isVeg ? 'Veg' : 'Non-Veg'}
                        </div>
                      )}
                      {item.spiceLevel && (
                        <div className="bg-white/90 backdrop-blur px-2 py-1 rounded text-[10px] font-black text-red-600 uppercase flex items-center gap-1">
                          <i className="fas fa-pepper-hot"></i> {item.spiceLevel}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="p-8 space-y-4 flex-1 flex flex-col">
                    <div className="flex justify-between items-start">
                      <h3 className="text-xl font-bold">{item.name}</h3>
                      <span className="text-orange-500 font-black">₹{item.price}</span>
                    </div>
                    <p className="text-white/40 text-sm line-clamp-2 flex-1">{item.description}</p>
                    <button onClick={() => addToCart(item)} className="w-full bg-white text-black py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-orange-500 hover:text-white transition-all">Add to Cart</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <AdminDashboard menu={appState.menu} orders={appState.orders} settings={appState.settings} onUpdateMenu={(m) => handlePublishMenu({...appState, menu: m})} onUpdateOrders={(o) => setAppState(p => ({...p, orders: o}))} onUpdateSettings={(s) => handlePublishMenu({...appState, settings: s})} isSyncing={isSyncing} onPublish={() => handlePublishMenu(appState)} onUpdateQR={() => {}} qrCodeUrl={null} />
        )}
      </main>

      {viewMode === ViewMode.CUSTOMER && cartCount > 0 && !isCartOpen && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-2xl z-[100] animate-in slide-in-from-bottom-10 duration-500">
          <div className="bg-orange-500 text-white rounded-[2rem] p-4 pl-8 flex items-center justify-between shadow-2xl shadow-orange-500/40 border border-white/10">
            <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-80">{cartCount} {cartCount === 1 ? 'Item' : 'Items'}</span>
              <span className="text-xl font-black">₹{cartTotal} <span className="text-xs opacity-60 font-medium">+ GST</span></span>
            </div>
            <button onClick={() => setIsCartOpen(true)} className="bg-white text-orange-500 h-14 px-8 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center space-x-3 active:scale-95 transition-all shadow-xl">
              <span>View Cart & Checkout</span>
              <i className="fas fa-chevron-right text-[10px]"></i>
            </button>
          </div>
        </div>
      )}

      <Cart isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} items={cart} onUpdateQuantity={updateCartQuantity} onCheckout={() => { setIsCartOpen(false); handlePlaceOrder(); }} />

      {checkoutOrder && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" onClick={() => setCheckoutOrder(null)}></div>
          <div className="relative bg-[#1A1A1A] max-w-sm w-full p-10 rounded-[3rem] border border-white/10 text-center animate-in zoom-in-95 duration-300">
            <h3 className="text-2xl font-black mb-2 uppercase italic tracking-tighter">ORDER CONFIRMED</h3>
            <p className="text-white/40 text-sm mb-8">Scan QR and pay <span className="text-orange-500 font-bold">₹{checkoutOrder.total}</span></p>
            <div className="bg-white p-6 rounded-3xl mb-8 mx-auto w-fit">
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=${appState.settings.upiId}%26am=${checkoutOrder.total}`} className="w-48 h-48" alt="Payment QR" />
            </div>
            <button onClick={confirmOrder} className="w-full bg-orange-500 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl">Payment Completed</button>
          </div>
        </div>
      )}

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default App;
