import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Wallet as WalletIcon, TrendingUp, ArrowUpRight, ArrowDownLeft, Clock, CreditCard, ShieldCheck, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function Wallet() {
  const { user, refreshUser } = useAuth();
  const [withdrawing, setWithdrawing] = useState(false);
  const [amount, setAmount] = useState(500);

  const handleWithdraw = () => {
    if (amount < 500) return alert('Minimum withdrawal is Ksh 500');
    if (amount > (user?.wallet?.balance || 0)) return alert('Insufficient balance');
    
    setWithdrawing(true);
    // Simulate withdrawal request
    setTimeout(() => {
      alert('Withdrawal request submitted! Our team will process it via M-Pesa within 24 hours.');
      setWithdrawing(false);
      setAmount(500);
    }, 1500);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">My Wallet</h1>
        <p className="text-slate-500">Manage your earnings and withdrawals</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Balance Card */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-slate-900 rounded-[2.5rem] p-8 md:p-12 text-white relative overflow-hidden shadow-2xl shadow-slate-900/20">
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-12">
                <div className="w-14 h-14 bg-brand-600 rounded-2xl flex items-center justify-center shadow-lg shadow-brand-600/20">
                  <WalletIcon className="w-8 h-8 text-white" />
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full border border-white/10 backdrop-blur-md">
                  <ShieldCheck className="w-4 h-4 text-brand-400" />
                  <span className="text-xs font-bold uppercase tracking-widest">Verified Account</span>
                </div>
              </div>
              
              <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-2">Available Balance</p>
              <h2 className="text-5xl md:text-6xl font-bold mb-12">Ksh {user?.wallet?.balance.toFixed(2)}</h2>
              
              <div className="grid grid-cols-2 gap-8 pt-8 border-t border-white/10">
                <div>
                  <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Total Earned</p>
                  <p className="text-xl font-bold">Ksh {user?.wallet?.total_earned.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Pending Clearance</p>
                  <p className="text-xl font-bold">Ksh 0.00</p>
                </div>
              </div>
            </div>
            
            <div className="absolute top-0 right-0 w-64 h-64 bg-brand-600 rounded-full blur-[100px] opacity-20 -mr-32 -mt-32" />
          </div>

          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8">
            <h3 className="text-xl font-bold text-slate-900 mb-6">Recent Transactions</h3>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-2xl transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center">
                      <ArrowDownLeft className="w-5 h-5 text-brand-600" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Material Download Earned</p>
                      <p className="text-xs text-slate-500">2 hours ago</p>
                    </div>
                  </div>
                  <span className="font-bold text-brand-600">+ Ksh 6.00</span>
                </div>
              ))}
              <button className="w-full py-3 text-sm font-bold text-slate-400 hover:text-slate-600 transition-all">
                View Full History
              </button>
            </div>
          </div>
        </div>

        {/* Withdrawal Panel */}
        <div className="space-y-8">
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8">
            <h3 className="text-xl font-bold text-slate-900 mb-2">Withdraw Funds</h3>
            <p className="text-sm text-slate-500 mb-8">Transfer your earnings to M-Pesa</p>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Amount (Ksh)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-400">Ksh</span>
                  <input
                    type="number"
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-brand-500 outline-none font-bold text-lg"
                    value={amount}
                    onChange={(e) => setAmount(parseInt(e.target.value))}
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Withdrawal Fee</span>
                  <span className="font-bold text-slate-900">Ksh 0.00</span>
                </div>
                <div className="flex items-center justify-between text-sm pt-3 border-t border-slate-200">
                  <span className="text-slate-900 font-bold">You'll Receive</span>
                  <span className="font-bold text-brand-600">Ksh {amount.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-2xl border border-blue-100">
                <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                <p className="text-[10px] text-blue-800 leading-relaxed">
                  Withdrawals are processed manually by our team. Please ensure your registered phone number is active on M-Pesa. Minimum withdrawal is Ksh 500.
                </p>
              </div>

              <button
                disabled={withdrawing || amount < 500 || amount > (user?.wallet?.balance || 0)}
                onClick={handleWithdraw}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-2xl shadow-xl shadow-slate-900/20 transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
              >
                {withdrawing ? 'Processing...' : 'Request Withdrawal'}
                {!withdrawing && <ArrowUpRight className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />}
              </button>
            </div>
          </div>

          <div className="bg-brand-600 rounded-[2.5rem] p-8 text-white">
            <TrendingUp className="w-10 h-10 mb-4 opacity-50" />
            <h4 className="text-lg font-bold mb-2">Boost your earnings</h4>
            <p className="text-brand-100 text-sm leading-relaxed mb-6">
              Students who upload at least 5 high-quality papers per week earn 20% more on average.
            </p>
            <button className="w-full py-3 bg-white/20 hover:bg-white/30 rounded-xl text-sm font-bold transition-all border border-white/20">
              Upload More
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
