
import React, { useState } from 'react';
import { MenuItem, Category } from '../types';

interface CustomerMenuProps {
  menu: MenuItem[];
  onAddToCart: (item: MenuItem) => void;
}

const CATEGORIES: Category[] = ['All', 'Starters', 'Main Course', 'Snacks', 'Desserts', 'Drinks'];

const CustomerMenu: React.FC<CustomerMenuProps> = ({ menu, onAddToCart }) => {
  const [activeCategory, setActiveCategory] = useState<Category>('All');
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = menu.filter(i => {
    const catMatch = activeCategory === 'All' || i.category === activeCategory;
    const searchMatch = i.name.toLowerCase().includes(searchTerm.toLowerCase());
    return catMatch && searchMatch;
  });

  return (
    <div className="animate-fadeIn">
      <div className="sticky top-20 z-30 bg-gray-50/90 backdrop-blur-md py-4 -mx-4 px-4 space-y-4">
        <div className="relative max-w-lg">
          <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
          <input 
            type="text" 
            placeholder="Search our kitchen..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white border border-gray-100 rounded-2xl shadow-sm focus:ring-2 focus:ring-orange-500 outline-none font-medium"
          />
        </div>
        <div className="flex space-x-2 overflow-x-auto no-scrollbar">
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setActiveCategory(c)} className={`whitespace-nowrap px-6 py-2 rounded-full text-sm font-bold transition-all ${activeCategory === c ? 'bg-orange-600 text-white shadow-lg' : 'bg-white text-gray-500 border border-gray-100 hover:bg-gray-50'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-8">
        {filtered.map(item => (
          <div key={item.id} className="bg-white rounded-3xl overflow-hidden border border-gray-50 shadow-sm hover:shadow-xl transition-all group">
            <div className="relative aspect-[4/3] overflow-hidden group/card">
              {/* Horizontal Scroll for Images */}
              <div className="flex h-full overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-smooth">
                {item.images.map((img, idx) => (
                  <img 
                    key={idx} 
                    src={img} 
                    className="w-full h-full object-cover flex-shrink-0 snap-center transition-transform duration-500" 
                    alt={`${item.name} - ${idx + 1}`}
                  />
                ))}
              </div>

              {/* Pagination Dots */}
              {item.images.length > 1 && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex space-x-1 z-20 pointer-events-none">
                  {item.images.map((_, idx) => (
                    <div key={idx} className="w-1 h-1 rounded-full bg-black/20 shadow-sm first:bg-orange-600" />
                  ))}
                </div>
              )}

              <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-black text-gray-800 z-20 shadow-sm">
                ₹{item.price}
              </div>
            </div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-bold text-gray-800 line-clamp-1">{item.name}</h3>
                <span className="text-[10px] bg-gray-50 text-gray-400 px-2 py-0.5 rounded font-black uppercase tracking-widest">{item.category}</span>
              </div>
              <p className="text-sm text-gray-500 line-clamp-2 mb-6 h-10">{item.description}</p>
              <button onClick={() => onAddToCart(item)} className="w-full bg-orange-50 text-orange-600 py-3 rounded-2xl font-bold hover:bg-orange-600 hover:text-white transition-all flex items-center justify-center space-x-2">
                <i className="fas fa-plus"></i>
                <span>Add to Cart</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CustomerMenu;
