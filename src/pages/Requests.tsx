import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { HelpCircle, Plus, Search, Clock, CheckCircle2, ArrowRight, Wallet } from 'lucide-react';
import { Request } from '../types';
import { UNIVERSITIES } from '../constants';
import { motion, AnimatePresence } from 'motion/react';

export default function Requests() {
  const { token, user } = useAuth();
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    university: UNIVERSITIES[0],
    course: '',
    reward: 50,
  });

  const fetchRequests = async () => {
    const res = await fetch('/api/requests');
    const data = await res.json();
    setRequests(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/requests', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}` 
      },
      body: JSON.stringify(formData),
    });
    if (res.ok) {
      setShowModal(false);
      fetchRequests();
      setFormData({ title: '', university: UNIVERSITIES[0], course: '', reward: 50 });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Material Requests</h1>
          <p className="text-slate-500">Can't find something? Ask the community</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="px-6 py-3 bg-brand-600 text-white rounded-2xl font-bold shadow-lg shadow-brand-600/20 hover:bg-brand-700 transition-all flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Post a Request
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {requests.map((req) => (
          <motion.div
            key={req.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center">
                  <HelpCircle className="w-4 h-4 text-slate-400" />
                </div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Request</span>
              </div>
              <span className={cn(
                "px-3 py-1 text-[10px] font-bold rounded-full uppercase tracking-widest",
                req.status === 'open' ? "bg-brand-50 text-brand-600" : "bg-slate-100 text-slate-400"
              )}>
                {req.status}
              </span>
            </div>

            <h3 className="text-lg font-bold text-slate-900 mb-2 line-clamp-2">"{req.title}"</h3>
            <p className="text-sm text-slate-500 mb-6">{req.university}</p>

            <div className="mt-auto space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Reward</span>
                  <span className="font-bold text-slate-900">Ksh {req.reward}</span>
                </div>
                <button className="text-sm font-bold text-brand-600 hover:underline flex items-center gap-1">
                  Fulfill <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase px-1">
                <span>By {req.username}</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(req.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl p-8 md:p-10"
            >
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Post a Request</h2>
              <p className="text-slate-500 mb-8">What study material are you looking for?</p>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 ml-1">Request Title</label>
                  <input
                    type="text"
                    placeholder="e.g. 2022 Data Structures Exam Paper"
                    required
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 ml-1">University</label>
                  <select
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none appearance-none"
                    value={formData.university}
                    onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                  >
                    {UNIVERSITIES.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 ml-1">Reward (Ksh)</label>
                  <div className="relative">
                    <Wallet className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="number"
                      min="10"
                      required
                      className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                      value={formData.reward}
                      onChange={(e) => setFormData({ ...formData, reward: parseInt(e.target.value) })}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 ml-1">Minimum reward is Ksh 10</p>
                </div>

                <button
                  type="submit"
                  className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-brand-600/20 transition-all"
                >
                  Post Request
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
