
import React, { useState, useMemo, useEffect } from 'react';
import { Order } from '../types';

interface LoginPageProps {
  role: 'customer' | 'admin';
  onLogin: (data: { role: 'customer' | 'admin', name?: string, phone?: string, password?: string }) => void;
  onBack: () => void;
  error?: boolean;
  orders?: Order[];
}

const LoginPage: React.FC<LoginPageProps> = ({ role, onLogin, onBack, error, orders = [] }) => {
  const [password, setPassword] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [touched, setTouched] = useState(false);
  const [customerStep, setCustomerStep] = useState<'phone' | 'name'>('phone');
  const [existingUser, setExistingUser] = useState<{ name: string } | null>(null);

  const isPhoneValid = useMemo(() => {
    return /^\d{10}$/.test(customerPhone);
  }, [customerPhone]);

  // Handle phone lookup when phone reaches 10 digits
  useEffect(() => {
    if (role === 'customer' && isPhoneValid) {
      const match = orders.find(o => o.customerPhone === customerPhone);
      if (match && match.customerName) {
        setExistingUser({ name: match.customerName });
      } else {
        setExistingUser(null);
      }
    } else {
      setExistingUser(null);
    }
  }, [customerPhone, isPhoneValid, role, orders]);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, ''); // Remove non-digits
    if (val.length <= 10) {
      setCustomerPhone(val);
      // Reset step if they go back from name step
      if (customerStep === 'name' && val.length < 10) {
        setCustomerStep('phone');
      }
    }
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);

    if (role === 'admin') {
      onLogin({ role: 'admin', password });
    } else {
      if (!isPhoneValid) return;

      if (existingUser) {
        // Redirect directly if existing
        onLogin({ role: 'customer', phone: customerPhone, name: existingUser.name });
      } else {
        // Show name field if new
        if (customerStep === 'phone') {
          setCustomerStep('name');
        } else if (customerName.trim()) {
          onLogin({ role: 'customer', name: customerName, phone: customerPhone });
        }
      }
    }
  };

  const isFormValid = role === 'admin' 
    ? password.length > 0 
    : (customerStep === 'phone' ? isPhoneValid : (customerName.trim().length > 0));

  return (
    <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <button onClick={onBack} className="mb-8 text-white/40 hover:text-white flex items-center text-sm font-bold uppercase tracking-widest transition-colors">
          <i className="fas fa-arrow-left mr-2"></i> Back
        </button>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[3rem] p-10 shadow-2xl">
          <h2 className="text-3xl font-black text-white mb-2 uppercase tracking-tight">
            {role === 'admin' ? 'ADMIN ACCESS' : (customerStep === 'phone' ? 'WHO ARE YOU?' : 'NEW PROFILE')}
          </h2>
          <p className="text-white/40 mb-8 font-medium">
            {role === 'admin' 
              ? 'Enter credentials to manage your store.' 
              : (customerStep === 'phone' 
                  ? 'Enter your 10-digit number to begin.' 
                  : 'Please enter your name to complete registration.')}
          </p>

          <form onSubmit={handleContinue} className="space-y-6">
            {role === 'admin' ? (
              <div className="space-y-2">
                <label className="text-[10px] font-black text-white/30 uppercase tracking-widest ml-1">Secret Password</label>
                <input 
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full bg-black/40 border ${error ? 'border-red-500' : 'border-white/10'} rounded-2xl px-6 py-4 text-white outline-none focus:border-orange-500 transition-all`}
                  autoFocus
                />
                {error && <p className="text-red-500 text-[10px] font-bold mt-1 uppercase">Incorrect Admin Password</p>}
              </div>
            ) : (
              <>
                {customerStep === 'phone' ? (
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-white/30 uppercase tracking-widest ml-1">Phone Number</label>
                    <div className="relative">
                      <input 
                        type="tel"
                        placeholder="9876543210"
                        value={customerPhone}
                        onChange={handlePhoneChange}
                        onBlur={() => setTouched(true)}
                        className={`w-full bg-black/40 border ${touched && !isPhoneValid ? 'border-red-500' : 'border-white/10'} rounded-2xl px-6 py-4 text-white outline-none focus:border-orange-500 transition-all text-lg tracking-widest`}
                        required
                        autoFocus
                      />
                      {isPhoneValid && (
                        <i className={`fas ${existingUser ? 'fa-user-check text-orange-500' : 'fa-check-circle text-green-500'} absolute right-6 top-1/2 -translate-y-1/2 animate-in zoom-in`}></i>
                      )}
                    </div>
                    <div className="flex justify-between items-center px-1">
                      <p className="text-[9px] text-white/20 font-medium uppercase tracking-widest">
                        {existingUser ? `Welcome back, ${existingUser.name}!` : (touched && !isPhoneValid ? 'Enter exactly 10 digits' : 'Merchant lookup ID')}
                      </p>
                      <p className={`text-[9px] font-black ${customerPhone.length === 10 ? 'text-green-500' : 'text-white/20'}`}>
                        {customerPhone.length}/10
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 animate-in slide-in-from-top-4 duration-300">
                    <label className="text-[10px] font-black text-white/30 uppercase tracking-widest ml-1">Full Name</label>
                    <input 
                      type="text"
                      placeholder="John Doe"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-2xl px-6 py-4 text-white outline-none focus:border-orange-500 transition-all"
                      required
                      autoFocus
                    />
                    <p className="text-[9px] text-white/20 font-medium uppercase tracking-widest px-1">We'll remember you for next time!</p>
                  </div>
                )}
              </>
            )}

            <button 
              type="submit"
              disabled={!isFormValid}
              className={`w-full py-5 rounded-2xl font-black uppercase tracking-widest text-sm transition-all active:scale-95 shadow-xl ${
                isFormValid 
                ? 'bg-orange-500 text-white shadow-orange-500/20 hover:bg-orange-600' 
                : 'bg-white/5 text-white/20 cursor-not-allowed border border-white/5'
              }`}
            >
              {role === 'admin' ? 'SIGN IN' : (existingUser ? 'CONTINUE AS ' + existingUser.name.toUpperCase() : (customerStep === 'phone' ? 'CHECK PROFILE' : 'CREATE PROFILE'))}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
