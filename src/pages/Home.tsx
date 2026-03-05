import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { TrendingUp, Users, Download, FileCheck, ArrowRight, Star, Clock, FileText } from 'lucide-react';
import { Material } from '../types';
import { motion } from 'motion/react';
import { cn } from '../constants';

export default function Home({ onBrowse }: { onBrowse: () => void }) {
  const { user } = useAuth();
  const [recent, setRecent] = useState<Material[]>([]);

  useEffect(() => {
    fetch('/api/materials?limit=4')
      .then(res => res.json())
      .then(data => setRecent(data.slice(0, 4)));
  }, []);

  const stats = [
    { label: 'Active Students', value: '12k+', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Study Materials', value: '45k+', icon: FileCheck, color: 'text-brand-600', bg: 'bg-brand-50' },
    { label: 'Total Downloads', value: '150k+', icon: Download, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Student Earnings', value: 'Ksh 2.4M', icon: TrendingUp, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-[2.5rem] bg-slate-900 text-white p-8 md:p-16">
        <div className="relative z-10 max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="inline-block px-4 py-1.5 bg-brand-500/20 text-brand-400 rounded-full text-sm font-semibold mb-6 border border-brand-500/30">
              Welcome back, {user?.username}! 👋
            </span>
            <h1 className="text-4xl md:text-6xl font-bold leading-[1.1] mb-6">
              Empower Your <span className="text-brand-500">Education</span>, Earn While You Learn.
            </h1>
            <p className="text-slate-400 text-lg mb-10 leading-relaxed">
              The most trusted platform for university students to share high-quality past papers, notes, and study guides.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={onBrowse}
                className="px-8 py-4 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl font-bold shadow-xl shadow-brand-600/20 transition-all flex items-center justify-center gap-2"
              >
                Browse Materials
                <ArrowRight className="w-5 h-5" />
              </button>
              <button className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-bold backdrop-blur-md transition-all border border-white/10">
                How it Works
              </button>
            </div>
          </motion.div>
        </div>
        
        {/* Abstract shapes for background */}
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-20 pointer-events-none overflow-hidden hidden lg:block">
          <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-brand-600 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-20%] right-[10%] w-[300px] h-[300px] bg-blue-600 rounded-full blur-[100px]" />
        </div>
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm"
          >
            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-4", stat.bg)}>
              <stat.icon className={cn("w-6 h-6", stat.color)} />
            </div>
            <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
          </motion.div>
        ))}
      </section>

      {/* Recent Uploads */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Recently Uploaded</h2>
            <p className="text-slate-500">Fresh materials from your fellow students</p>
          </div>
          <button 
            onClick={onBrowse}
            className="text-brand-600 font-semibold flex items-center gap-1 hover:gap-2 transition-all"
          >
            View All <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {recent.map((item) => (
            <motion.div
              key={item.id}
              whileHover={{ y: -5 }}
              className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden group cursor-pointer"
              onClick={onBrowse}
            >
              <div className="aspect-[4/3] bg-slate-100 relative">
                <div className="absolute inset-0 flex items-center justify-center">
                  <FileText className="w-12 h-12 text-slate-300" />
                </div>
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-slate-900 text-xs font-bold rounded-full shadow-sm">
                    {item.doc_type}
                  </span>
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-bold text-slate-900 mb-1 line-clamp-1">{item.title}</h3>
                <p className="text-xs text-slate-500 mb-4">{item.university}</p>
                <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center">
                      <Users className="w-3 h-3 text-slate-400" />
                    </div>
                    <span className="text-xs font-medium text-slate-600">{item.uploader_name}</span>
                  </div>
                  <span className="text-sm font-bold text-brand-600">Ksh {item.price}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="grid md:grid-cols-2 gap-8">
        <div className="bg-brand-50 rounded-[2.5rem] p-8 md:p-12 flex flex-col justify-center">
          <div className="w-14 h-14 bg-brand-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-brand-600/20">
            <Star className="text-white w-7 h-7" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Earn from your expertise</h2>
          <p className="text-slate-600 text-lg mb-8">
            Upload your well-organized notes and past papers. Every time someone downloads your material, you earn Ksh 6. It's that simple.
          </p>
          <ul className="space-y-3 mb-10">
            {['High payout rates', 'Instant wallet updates', 'Easy M-Pesa withdrawals', 'Build your reputation'].map(f => (
              <li key={f} className="flex items-center gap-3 text-slate-700 font-medium">
                <div className="w-5 h-5 bg-brand-200 rounded-full flex items-center justify-center">
                  <FileCheck className="w-3 h-3 text-brand-700" />
                </div>
                {f}
              </li>
            ))}
          </ul>
          <button className="w-fit px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all">
            Start Uploading
          </button>
        </div>

        <div className="bg-slate-100 rounded-[2.5rem] p-8 md:p-12 flex flex-col justify-center">
          <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center mb-6">
            <Clock className="text-white w-7 h-7" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Request missing papers</h2>
          <p className="text-slate-600 text-lg mb-8">
            Can't find what you're looking for? Post a request with a reward. Other students will find it for you.
          </p>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 mb-8">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Active Request</span>
              <span className="text-xs font-bold text-slate-400">2h ago</span>
            </div>
            <p className="font-bold text-slate-900 mb-2">"I need 2023 Data Structures exam – UoN"</p>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Reward: <span className="text-slate-900 font-bold">Ksh 50</span></span>
              <button className="text-sm font-bold text-brand-600 hover:underline">Fulfill Request</button>
            </div>
          </div>
          <button className="w-fit px-8 py-4 bg-white text-slate-900 border border-slate-200 rounded-2xl font-bold hover:bg-slate-50 transition-all">
            View All Requests
          </button>
        </div>
      </section>
    </div>
  );
}
