
import React from 'react';

interface WelcomePageProps {
  onSelectRole: (role: 'customer' | 'admin') => void;
  kitchenName: string;
}

const WelcomePage: React.FC<WelcomePageProps> = ({ onSelectRole, kitchenName }) => {
  return (
    <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center relative overflow-hidden">
      {/* Dynamic Background */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-orange-600/20 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-red-600/10 blur-[120px] rounded-full"></div>
        <img 
          src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=2000" 
          className="w-full h-full object-cover mix-blend-overlay grayscale"
          alt=""
        />
      </div>

      <div className="relative z-10 text-center px-6 max-w-2xl">
        <div className="mb-12 space-y-4">
          <div className="w-20 h-20 bg-orange-500 rounded-[2rem] flex items-center justify-center mx-auto shadow-2xl shadow-orange-500/40 transform -rotate-12">
            <i className="fas fa-utensils text-white text-3xl"></i>
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter uppercase italic">
            {kitchenName.split(' ')[0]}<span className="text-orange-500">.</span>
          </h1>
          <p className="text-white/40 text-lg md:text-xl font-medium tracking-wide">
            PREMIUM CLOUD KITCHEN EXPERIENCE
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button 
            onClick={() => onSelectRole('customer')}
            className="group bg-white text-black p-8 rounded-[2.5rem] text-left hover:bg-orange-500 hover:text-white transition-all duration-500 shadow-2xl"
          >
            <i className="fas fa-burger text-3xl mb-4 group-hover:scale-110 transition-transform"></i>
            <h3 className="text-2xl font-black mb-1">I'm Hungry</h3>
            <p className="text-sm opacity-60">Browse menu & order now</p>
          </button>

          <button 
            onClick={() => onSelectRole('admin')}
            className="group bg-white/5 border border-white/10 text-white p-8 rounded-[2.5rem] text-left hover:bg-white/10 transition-all duration-500"
          >
            <i className="fas fa-store text-3xl mb-4 group-hover:scale-110 transition-transform text-orange-500"></i>
            <h3 className="text-2xl font-black mb-1">Merchant</h3>
            <p className="text-white/40 text-sm">Manage kitchen & orders</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default WelcomePage;
