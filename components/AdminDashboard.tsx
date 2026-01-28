
import React, { useState, useEffect, useMemo } from 'react';
import { MenuItem, AppSettings, Order, OrderStatus, SpiceLevel, CategoryInfo } from '../types';

interface AdminDashboardProps {
  menu: MenuItem[];
  orders: Order[];
  settings: AppSettings;
  onUpdateMenu: (menu: MenuItem[]) => void;
  onUpdateOrders: (orders: Order[]) => void;
  onUpdateSettings: (settings: AppSettings) => void;
  cloudStoreId?: string | null;
  isSyncing: boolean;
  onPublish: () => void;
  onUpdateQR: (url: string) => void;
  qrCodeUrl: string | null;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  menu, orders, settings, onUpdateMenu, onUpdateOrders, onUpdateSettings 
}) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'menu' | 'settings'>('orders');
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  
  const [isSpiceEnabled, setIsSpiceEnabled] = useState(false);
  const [newItem, setNewItem] = useState<Partial<MenuItem>>({ 
    name: '', 
    price: 0, 
    category: settings.categories[0]?.name || '', 
    description: '', 
    images: [],
    isVeg: true,
    spiceLevel: undefined
  });

  // Derived: Current category's settings
  const currentCategoryConfig = useMemo(() => {
    return settings.categories.find(c => c.name === newItem.category);
  }, [settings.categories, newItem.category]);

  const isCategorySpiceAllowed = currentCategoryConfig?.spiceEnabled || false;
  const isCategoryDietaryAllowed = currentCategoryConfig?.dietaryEnabled || false;

  // Sync isSpiceEnabled when editing an item OR changing category
  useEffect(() => {
    if (editingItem) {
      setIsSpiceEnabled(!!editingItem.spiceLevel);
    } else {
      setIsSpiceEnabled(false);
    }
  }, [editingItem]);

  // Disable spice if the category doesn't allow it
  useEffect(() => {
    if (!isCategorySpiceAllowed) {
      setIsSpiceEnabled(false);
    }
  }, [isCategorySpiceAllowed]);

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    onUpdateOrders(orders.map(o => o.id === orderId ? { ...o, status } : o));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => onUpdateSettings({ ...settings, logoUrl: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  const handleItemImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewItem(prev => ({ ...prev, images: [...(prev.images || []), reader.result as string] }));
      };
      reader.readAsDataURL(file);
    });
  };

  const addCategory = () => {
    if (!newCategoryName.trim()) return;
    if (settings.categories.some(c => c.name === newCategoryName)) return;
    onUpdateSettings({ 
      ...settings, 
      categories: [...settings.categories, { name: newCategoryName, spiceEnabled: true, dietaryEnabled: true }] 
    });
    setNewCategoryName('');
  };

  const toggleCategorySpice = (catName: string) => {
    onUpdateSettings({
      ...settings,
      categories: settings.categories.map(c => 
        c.name === catName ? { ...c, spiceEnabled: !c.spiceEnabled } : c
      )
    });
  };

  const toggleCategoryDietary = (catName: string) => {
    onUpdateSettings({
      ...settings,
      categories: settings.categories.map(c => 
        c.name === catName ? { ...c, dietaryEnabled: !c.dietaryEnabled } : c
      )
    });
  };

  const removeCategory = (catName: string) => {
    onUpdateSettings({ ...settings, categories: settings.categories.filter(c => c.name !== catName) });
  };

  const saveItem = () => {
    if (!newItem.name || newItem.price === undefined) return;
    
    const finalItem: MenuItem = {
      ...(newItem as MenuItem),
      id: editingItem ? editingItem.id : Date.now().toString(),
      isVeg: isCategoryDietaryAllowed ? newItem.isVeg : undefined,
      spiceLevel: isSpiceEnabled ? (newItem.spiceLevel || 'Mild') : undefined
    };

    if (editingItem) {
      onUpdateMenu(menu.map(it => it.id === editingItem.id ? finalItem : it));
      setEditingItem(null);
    } else {
      onUpdateMenu([...menu, finalItem]);
    }
    
    setNewItem({ 
      name: '', 
      price: 0, 
      category: settings.categories[0]?.name || '', 
      description: '', 
      images: [], 
      isVeg: true, 
      spiceLevel: undefined 
    });
    setIsSpiceEnabled(false);
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-10 duration-500 pb-20">
      <div className="flex space-x-4 border-b border-white/5 pb-4 overflow-x-auto no-scrollbar">
        {['orders', 'menu', 'settings'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab as any)} className={`px-6 py-2 rounded-xl text-sm font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'text-white/20 hover:text-white'}`}>{tab}</button>
        ))}
      </div>

      {activeTab === 'orders' && (
        <div className="grid gap-4">
          {orders.length === 0 && <div className="py-20 text-center opacity-20"><i className="fas fa-receipt text-6xl mb-4"></i><p className="font-bold">No orders yet.</p></div>}
          {[...orders].reverse().map(order => (
            <div key={order.id} className="bg-white/5 p-8 rounded-[2rem] border border-white/5 flex flex-col md:flex-row md:items-start justify-between gap-6 group hover:border-white/20 transition-all">
              <div className="space-y-3 flex-grow">
                <div className="flex items-center space-x-3">
                  <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">{order.id}</span>
                  <span className="text-[10px] bg-white/10 px-2 py-1 rounded text-white/40 uppercase font-black">{new Date(order.createdAt).toLocaleTimeString()}</span>
                </div>
                <h4 className="text-xl font-bold">{order.customerName || 'Guest'}</h4>
                {order.customerPhone && <p className="text-xs text-white/40"><i className="fas fa-phone mr-2"></i>{order.customerPhone}</p>}
                <div className="flex flex-wrap gap-2 pt-1">
                  {order.items.map((it, i) => (
                    <span key={i} className="text-[10px] bg-white/5 border border-white/5 px-3 py-1 rounded-full text-white/60">{it.quantity}x {it.name}</span>
                  ))}
                </div>
                <p className="font-black text-orange-500 pt-1 text-lg">₹{order.total}</p>
              </div>
              <div className="flex flex-col space-y-3">
                <p className="text-[10px] font-black text-white/20 uppercase tracking-widest ml-1">Status</p>
                <div className="flex flex-wrap gap-2">
                  {(['Pending', 'Preparing', 'Out for Delivery', 'Completed'] as OrderStatus[]).map(status => (
                    <button key={status} onClick={() => handleUpdateOrderStatus(order.id, status)} className={`px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${order.status === status ? 'bg-orange-500 border-orange-500 text-white shadow-xl shadow-orange-500/20' : 'bg-white/5 border-white/5 text-white/20 hover:text-white hover:border-white/20'}`}>{status}</button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'menu' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-8">
            <div className="bg-white/5 p-8 rounded-[2.5rem] border border-white/5 space-y-6">
              <h3 className="text-xl font-bold uppercase italic tracking-tighter">{editingItem ? 'Edit Dish' : 'New Dish'}</h3>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-white/20 uppercase tracking-widest">Name</label>
                  <input value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} className="w-full bg-black/40 border border-white/10 p-4 rounded-2xl text-sm outline-none focus:border-orange-500" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-white/20 uppercase tracking-widest">Price (₹)</label>
                  <input type="number" value={newItem.price || ''} onChange={e => setNewItem({...newItem, price: Number(e.target.value)})} className="w-full bg-black/40 border border-white/10 p-4 rounded-2xl text-sm outline-none focus:border-orange-500" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-white/20 uppercase tracking-widest">Category</label>
                  <select value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})} className="w-full bg-black/40 border border-white/10 p-4 rounded-2xl text-sm outline-none focus:border-orange-500">
                    <option value="" disabled>Select Category</option>
                    {settings.categories.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                  </select>
                </div>

                {isCategoryDietaryAllowed && (
                  <div className="space-y-2 animate-in slide-in-from-top-2">
                    <label className="text-[10px] font-black text-white/20 uppercase tracking-widest">Dietary Type</label>
                    <div className="grid grid-cols-2 gap-4">
                      <button 
                        onClick={() => setNewItem({...newItem, isVeg: true})} 
                        className={`p-4 rounded-2xl text-[10px] font-black border transition-all flex items-center justify-center gap-2 ${newItem.isVeg ? 'bg-green-500/20 border-green-500 text-green-500 shadow-lg shadow-green-500/20' : 'bg-white/5 border-white/10 text-white/20'}`}
                      >
                        <i className="fas fa-leaf"></i> VEGETARIAN
                      </button>
                      <button 
                        onClick={() => setNewItem({...newItem, isVeg: false})} 
                        className={`p-4 rounded-2xl text-[10px] font-black border transition-all flex items-center justify-center gap-2 ${newItem.isVeg === false ? 'bg-red-500/20 border-red-500 text-red-500 shadow-lg shadow-red-500/20' : 'bg-white/5 border-white/10 text-white/20'}`}
                      >
                        <i className="fas fa-drumstick-bite"></i> NON-VEG
                      </button>
                    </div>
                  </div>
                )}

                {isCategorySpiceAllowed && (
                  <div className="space-y-4 pt-2 animate-in slide-in-from-top-2">
                    <div className="flex items-center space-x-3 cursor-pointer select-none" onClick={() => setIsSpiceEnabled(!isSpiceEnabled)}>
                      <div className={`w-10 h-6 rounded-full p-1 transition-colors duration-200 ${isSpiceEnabled ? 'bg-orange-500' : 'bg-white/10'}`}>
                        <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-200 ${isSpiceEnabled ? 'translate-x-4' : 'translate-x-0'}`}></div>
                      </div>
                      <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">Enable Spiciness</span>
                    </div>

                    {isSpiceEnabled && (
                      <div className="space-y-1 animate-in slide-in-from-top-1 duration-200">
                        <label className="text-[10px] font-black text-white/20 uppercase tracking-widest">Spiciness Level</label>
                        <select 
                          value={newItem.spiceLevel || 'Mild'} 
                          onChange={e => setNewItem({...newItem, spiceLevel: e.target.value as SpiceLevel})} 
                          className="w-full bg-black/40 border border-white/10 p-4 rounded-2xl text-sm outline-none focus:border-orange-500"
                        >
                          <option value="No Spice">No Spice</option>
                          <option value="Low Spice">Low Spice</option>
                          <option value="Mild">Mild</option>
                          <option value="Spicy">Spicy</option>
                        </select>
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-white/20 uppercase tracking-widest">Description</label>
                  <textarea value={newItem.description} onChange={e => setNewItem({...newItem, description: e.target.value})} className="w-full bg-black/40 border border-white/10 p-4 rounded-2xl text-sm outline-none focus:border-orange-500 h-24 resize-none" />
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] font-black text-white/20 uppercase tracking-widest">Images</p>
                  <div className="grid grid-cols-4 gap-2">
                    {newItem.images?.map((img, i) => (
                      <div key={i} className="relative group/img">
                        <img src={img} className="w-full aspect-square rounded-xl object-cover border border-white/10" alt="" />
                        <button onClick={() => setNewItem({...newItem, images: newItem.images?.filter((_, idx) => idx !== i)})} className="absolute top-1 right-1 bg-red-500 text-white w-5 h-5 rounded-full flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity"><i className="fas fa-times text-[8px]"></i></button>
                      </div>
                    ))}
                    <label className="w-full aspect-square bg-white/5 border border-dashed border-white/10 rounded-xl flex items-center justify-center cursor-pointer hover:bg-white/10 transition-colors">
                      <i className="fas fa-plus text-white/20"></i>
                      <input type="file" multiple className="hidden" onChange={handleItemImageUpload} />
                    </label>
                  </div>
                </div>
                <button onClick={saveItem} className="w-full bg-orange-500 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl active:scale-95 transition-all">Save Dish</button>
                {editingItem && <button onClick={() => { setEditingItem(null); setNewItem({ name: '', price: 0, category: settings.categories[0]?.name, description: '', images: [], isVeg: true, spiceLevel: undefined }); setIsSpiceEnabled(false); }} className="w-full text-white/40 text-[10px] uppercase font-black">Cancel Edit</button>}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            {menu.map(item => (
              <div key={item.id} className="bg-white/5 p-6 rounded-[2rem] border border-white/5 flex items-center justify-between group">
                <div className="flex items-center space-x-4">
                  <img src={item.images[0]} className="w-16 h-16 rounded-2xl object-cover" alt="" />
                  <div>
                    <h4 className="font-bold">{item.name}</h4>
                    <p className="text-orange-500 font-bold text-sm">₹{item.price} • {item.category}</p>
                    <div className="flex items-center gap-3 mt-1">
                      {item.isVeg !== undefined && (
                        <span className={`text-[8px] font-black uppercase tracking-widest flex items-center gap-1 ${item.isVeg ? 'text-green-500' : 'text-red-500'}`}>
                          <i className={item.isVeg ? 'fas fa-leaf' : 'fas fa-drumstick-bite'}></i> {item.isVeg ? 'Veg' : 'Non-Veg'}
                        </span>
                      )}
                      {item.spiceLevel && (
                        <span className="text-[8px] font-black text-orange-500 uppercase tracking-widest flex items-center gap-1">
                          <i className="fas fa-pepper-hot"></i> {item.spiceLevel}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => {setEditingItem(item); setNewItem(item);}} className="p-3 text-white/20 hover:text-white hover:bg-white/5 rounded-xl transition-all"><i className="fas fa-edit"></i></button>
                  <button onClick={() => onUpdateMenu(menu.filter(it => it.id !== item.id))} className="p-3 text-white/20 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"><i className="fas fa-trash"></i></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white/5 p-10 rounded-[3rem] border border-white/5 space-y-8">
             <h3 className="text-xl font-bold uppercase italic tracking-tighter">Kitchen Identity</h3>
             <div className="space-y-6">
                <div className="flex items-center space-x-6">
                  <div className="relative group w-24 h-24 bg-white/5 rounded-[2rem] border border-white/10 flex items-center justify-center overflow-hidden">
                    {settings.logoUrl ? <img src={settings.logoUrl} className="w-full h-full object-cover" alt="Logo" /> : <i className="fas fa-image text-white/20 text-2xl"></i>}
                    <label className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity"><i className="fas fa-camera text-white"></i><input type="file" className="hidden" onChange={handleLogoUpload} /></label>
                  </div>
                  <div className="flex-1 space-y-1">
                    <label className="text-[10px] font-black text-white/20 uppercase tracking-widest ml-1">Merchant Name</label>
                    <input value={settings.kitchenName} onChange={e => onUpdateSettings({...settings, kitchenName: e.target.value})} className="w-full bg-black/40 border border-white/10 p-4 rounded-2xl text-sm outline-none focus:border-orange-500" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-white/20 uppercase tracking-widest ml-1">Payment ID (UPI)</label>
                  <input value={settings.upiId} onChange={e => onUpdateSettings({...settings, upiId: e.target.value})} className="w-full bg-black/40 border border-white/10 p-4 rounded-2xl text-sm outline-none focus:border-orange-500" />
                </div>
             </div>
          </div>

          <div className="bg-white/5 p-10 rounded-[3rem] border border-white/5 space-y-8">
             <h3 className="text-xl font-bold uppercase italic tracking-tighter">Category Management</h3>
             <div className="space-y-6">
                <div className="flex gap-2">
                  <input placeholder="New category name" value={newCategoryName} onChange={e => setNewCategoryName(e.target.value)} className="flex-1 bg-black/40 border border-white/10 p-4 rounded-2xl text-sm outline-none focus:border-orange-500" onKeyPress={(e) => e.key === 'Enter' && addCategory()} />
                  <button onClick={addCategory} className="bg-orange-500 px-6 rounded-2xl text-white shadow-xl shadow-orange-500/20"><i className="fas fa-plus"></i></button>
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] font-black text-white/20 uppercase tracking-widest ml-1">Active Categories</p>
                  <div className="flex flex-col gap-3">
                    {settings.categories.map(c => (
                      <div key={c.name} className="flex items-center justify-between bg-white/5 border border-white/10 px-6 py-4 rounded-2xl text-xs font-bold text-white/60 group">
                        <div className="flex flex-col">
                          <span className="text-white">{c.name}</span>
                          <span className="text-[8px] opacity-40 uppercase tracking-widest mt-1">
                            Spice {c.spiceEnabled ? 'ON' : 'OFF'} • Diet {c.dietaryEnabled ? 'ON' : 'OFF'}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button 
                            onClick={() => toggleCategoryDietary(c.name)} 
                            className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${c.dietaryEnabled ? 'bg-green-500/20 text-green-500 border border-green-500/40' : 'bg-white/5 text-white/20 border border-white/5'}`}
                          >
                            <i className="fas fa-leaf mr-1"></i> DIET
                          </button>
                          <button 
                            onClick={() => toggleCategorySpice(c.name)} 
                            className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${c.spiceEnabled ? 'bg-orange-500/20 text-orange-500 border border-orange-500/40' : 'bg-white/5 text-white/20 border border-white/5'}`}
                          >
                            <i className="fas fa-pepper-hot mr-1"></i> SPICE
                          </button>
                          <button onClick={() => removeCategory(c.name)} className="text-white/20 hover:text-red-500 transition-colors ml-2">
                            <i className="fas fa-times text-sm"></i>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
