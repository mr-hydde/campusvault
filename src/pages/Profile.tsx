import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User as UserIcon, GraduationCap, BookOpen, Calendar, Award, Star, Settings, Shield } from 'lucide-react';
import { motion } from 'motion/react';

export default function Profile() {
  const { user } = useAuth();

  const stats = [
    { label: 'Uploads', value: '12', icon: FileText },
    { label: 'Downloads', value: '156', icon: Download },
    { label: 'Reputation', value: user?.reputation || 0, icon: Star },
    { label: 'Badges', value: '4', icon: Award },
  ];

  const handleMakeAdmin = async () => {
    try {
      const res = await fetch(`/api/auth/promote-self`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}` 
        },
      });
      if (res.ok) {
        alert('Success! You are now a permanent Admin. The Admin Panel is now available in your sidebar.');
        window.location.reload();
      }
    } catch (err) {
      alert('Failed to update role');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-900">My Profile</h1>
        <div className="flex gap-2">
          {user?.role !== 'admin' && user?.email === 'fbaraka68@gmail.com' && (
            <button 
              onClick={handleMakeAdmin}
              className="px-4 py-2 bg-amber-100 text-amber-700 text-sm font-bold rounded-xl hover:bg-amber-200 transition-all flex items-center gap-2"
            >
              <Shield className="w-4 h-4" />
              Become Admin (Demo)
            </button>
          )}
          <button className="p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all">
            <Settings className="w-5 h-5 text-slate-500" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8 text-center">
            <div className="relative inline-block mb-6">
              <div className="w-32 h-32 bg-brand-50 rounded-[2.5rem] flex items-center justify-center border-4 border-white shadow-lg">
                <UserIcon className="w-16 h-16 text-brand-600" />
              </div>
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-brand-600 rounded-2xl flex items-center justify-center border-4 border-white">
                <Shield className="w-5 h-5 text-white" />
              </div>
            </div>
            
            <h2 className="text-2xl font-bold text-slate-900 mb-1">{user?.username}</h2>
            <p className="text-slate-500 font-medium mb-8">{user?.email}</p>

            <div className="grid grid-cols-2 gap-4">
              {stats.map(stat => (
                <div key={stat.label} className="bg-slate-50 p-4 rounded-2xl">
                  <p className="text-lg font-bold text-slate-900">{stat.value}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <Award className="w-5 h-5 text-brand-400" />
              My Badges
            </h3>
            <div className="grid grid-cols-4 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="aspect-square bg-white/10 rounded-xl flex items-center justify-center border border-white/10" title="Top Contributor">
                  <Star className="w-6 h-6 text-brand-400" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Details & Activity */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8 md:p-10">
            <h3 className="text-xl font-bold text-slate-900 mb-8">Academic Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center shrink-0">
                  <GraduationCap className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">University</p>
                  <p className="font-bold text-slate-900">{user?.university}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-brand-50 rounded-2xl flex items-center justify-center shrink-0">
                  <BookOpen className="w-6 h-6 text-brand-600" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Course</p>
                  <p className="font-bold text-slate-900">{user?.course}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center shrink-0">
                  <Calendar className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Current Year</p>
                  <p className="font-bold text-slate-900">Year {user?.year}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center shrink-0">
                  <Calendar className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Semester</p>
                  <p className="font-bold text-slate-900">Semester {user?.semester}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8 md:p-10">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-bold text-slate-900">My Recent Activity</h3>
              <button className="text-sm font-bold text-brand-600 hover:underline">View All</button>
            </div>
            
            <div className="space-y-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-2 h-2 bg-brand-500 rounded-full" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">
                      You uploaded <span className="font-bold">"Data Structures 2023 Exam"</span>
                    </p>
                    <p className="text-xs text-slate-400">Yesterday at 4:30 PM</p>
                  </div>
                  <span className="px-3 py-1 bg-slate-100 text-slate-500 text-[10px] font-bold rounded-full">UPLOAD</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FileText(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <line x1="10" y1="9" x2="8" y2="9" />
    </svg>
  );
}

function Download(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}
