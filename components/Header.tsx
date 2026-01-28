
import React from 'react';
import { ViewMode, AppSettings } from '../types';

interface HeaderProps {
  currentView: ViewMode;
  setView: (view: ViewMode) => void;
  cartCount: number;
  onOpenCart: () => void;
  onLogout: () => void;
  settings: AppSettings;
  isSyncing?: boolean;
}

const Header: React.FC<HeaderProps> = ({ currentView, setView, cartCount, onOpenCart, onLogout, settings, isSyncing }) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {settings.logoUrl ? (
            <img src={settings.logoUrl} alt="Logo" className="w-10 h-10 rounded-lg object-cover" />
          ) : (
            <div className="bg-orange-500 p-2 rounded-lg">
              <i className="fas fa-utensils text-white text-xl"></i>
            </div>
          )}
          <div className="flex flex-col">
            <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-500 bg-clip-text text-transparent truncate max-w-[150px] md:max-w-none">
              {settings.kitchenName}
            </h1>
            {isSyncing && (
              <span className="text-[10px] text-orange-500 font-bold animate-pulse flex items-center">
                <i className="fas fa-sync-alt fa-spin mr-1"></i> Syncing Cloud...
              </span>
            )}
          </div>
        </div>

        <nav className="flex items-center space-x-2 md:space-x-4">
          <div className="hidden md:flex bg-gray-100 p-1 rounded-full">
            <button
              onClick={() => setView(ViewMode.CUSTOMER)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                currentView === ViewMode.CUSTOMER
                  ? 'bg-white text-orange-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Customer
            </button>
            <button
              onClick={() => setView(ViewMode.ADMIN)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                currentView === ViewMode.ADMIN
                  ? 'bg-white text-orange-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Admin
            </button>
          </div>

          <div className="flex items-center space-x-1 md:space-x-2 border-l pl-2 md:pl-4 border-gray-100">
            {currentView === ViewMode.CUSTOMER && (
              <button 
                onClick={onOpenCart}
                className="relative p-2 text-gray-600 hover:text-orange-500 transition-colors"
                aria-label="View Cart"
              >
                <i className="fas fa-shopping-cart text-xl"></i>
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold h-5 w-5 flex items-center justify-center rounded-full border-2 border-white">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            <button
              onClick={onLogout}
              className="p-2 text-gray-400 hover:text-red-500 transition-colors flex items-center space-x-2"
              title="Logout"
            >
              <i className="fas fa-sign-out-alt text-xl"></i>
              <span className="hidden lg:block text-sm font-medium">Logout</span>
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Header;
