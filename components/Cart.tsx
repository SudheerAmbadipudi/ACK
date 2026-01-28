
import React from 'react';
import { CartItem } from '../types';

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onCheckout: () => void;
}

const Cart: React.FC<CartProps> = ({ isOpen, onClose, items, onUpdateQuantity, onCheckout }) => {
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
      ></div>

      {/* Cart Panel */}
      <div className="relative w-full max-w-md bg-[#121212] h-full shadow-2xl flex flex-col border-l border-white/5 animate-in slide-in-from-right duration-300">
        <div className="p-8 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center">
              <i className="fas fa-shopping-bag text-white text-lg"></i>
            </div>
            <div>
              <h2 className="text-xl font-black uppercase italic tracking-tighter text-white">Your Order</h2>
              <p className="text-[10px] font-black text-white/30 uppercase tracking-widest">{items.length} items selected</p>
            </div>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/5 text-white/40 hover:text-white transition-all">
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-8 space-y-8 no-scrollbar">
          {items.map(item => (
            <div key={item.id} className="flex items-center space-x-4 group">
              <div className="relative">
                <img src={item.images[0]} alt={item.name} className="w-20 h-20 rounded-2xl object-cover border border-white/5 shadow-lg" />
                <div className="absolute -top-2 -right-2 bg-orange-600 text-[10px] font-black w-6 h-6 flex items-center justify-center rounded-full border-2 border-[#121212]">
                  {item.quantity}
                </div>
              </div>
              
              <div className="flex-1 space-y-1">
                <h4 className="font-bold text-white group-hover:text-orange-500 transition-colors">{item.name}</h4>
                <p className="text-xs text-white/40 font-medium">₹{item.price.toFixed(0)}</p>
                
                <div className="flex items-center mt-3 space-x-4">
                  <div className="flex items-center bg-white/5 border border-white/10 rounded-xl p-1">
                    <button 
                      onClick={() => onUpdateQuantity(item.id, -1)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 text-orange-500 transition-all active:scale-90"
                      title="Decrease quantity"
                    >
                      <i className="fas fa-minus text-[10px]"></i>
                    </button>
                    
                    <span className="w-8 text-center font-black text-xs text-white">{item.quantity}</span>
                    
                    <button 
                      onClick={() => onUpdateQuantity(item.id, 1)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 text-orange-500 transition-all active:scale-90"
                      title="Increase quantity"
                    >
                      <i className="fas fa-plus text-[10px]"></i>
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="text-right">
                <p className="font-black text-white">₹{(item.price * item.quantity).toFixed(0)}</p>
              </div>
            </div>
          ))}

          {items.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center py-20 opacity-20">
              <i className="fas fa-shopping-cart text-6xl mb-4"></i>
              <p className="font-black uppercase tracking-widest text-sm">Your cart is empty</p>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="p-8 bg-white/[0.02] border-t border-white/5 space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between text-xs font-bold text-white/40 uppercase tracking-widest">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(0)}</span>
              </div>
              <div className="flex justify-between text-xs font-bold text-white/40 uppercase tracking-widest">
                <span>GST (5%)</span>
                <span>₹{(subtotal * 0.05).toFixed(0)}</span>
              </div>
              <div className="flex justify-between text-2xl font-black text-white pt-4 border-t border-white/5 uppercase italic tracking-tighter">
                <span>Total</span>
                <span className="text-orange-500">₹{(subtotal * 1.05).toFixed(0)}</span>
              </div>
            </div>
            
            <button 
              onClick={onCheckout}
              className="w-full bg-orange-500 text-white py-5 rounded-[1.5rem] font-black uppercase tracking-widest text-sm hover:bg-orange-600 transition-all shadow-2xl shadow-orange-500/20 active:scale-95 flex items-center justify-center space-x-3"
            >
              <span>Place Order Now</span>
              <i className="fas fa-arrow-right text-[10px]"></i>
            </button>
            <p className="text-[9px] text-center text-white/20 font-bold uppercase tracking-[0.2em]">Secure Checkout with QR Payment</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
