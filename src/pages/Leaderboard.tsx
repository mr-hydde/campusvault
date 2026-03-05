import React, { useState, useEffect } from 'react';
import { Trophy, Medal, Star, TrendingUp, Users, Award } from 'lucide-react';
import { motion } from 'motion/react';

interface LeaderboardUser {
  username: string;
  total_earned: number;
  reputation: number;
}

export default function Leaderboard() {
  const [leaders, setLeaders] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/leaderboard')
      .then(res => res.json())
      .then(data => {
        setLeaders(data);
        setLoading(false);
      });
  }, []);

  const topThree = leaders.slice(0, 3);
  const rest = leaders.slice(3);

  return (
    <div className="space-y-12 pb-12">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">Community Leaderboard</h1>
        <p className="text-slate-500 text-lg">Celebrating our top contributors and highest earners. Join the elite and earn your spot!</p>
      </div>

      {/* Podium */}
      <div className="flex flex-col md:flex-row items-end justify-center gap-4 md:gap-0 mt-20">
        {/* 2nd Place */}
        {topThree[1] && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="w-full md:w-64 bg-white rounded-t-[2.5rem] p-8 border border-slate-100 shadow-sm flex flex-col items-center order-2 md:order-1 h-72"
          >
            <div className="relative mb-4">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center border-4 border-white shadow-sm">
                <Users className="w-10 h-10 text-slate-400" />
              </div>
              <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center border-2 border-white">
                <span className="text-xs font-bold text-slate-600">2</span>
              </div>
            </div>
            <h3 className="font-bold text-slate-900 text-lg mb-1">{topThree[1].username}</h3>
            <p className="text-brand-600 font-bold mb-4">Ksh {topThree[1].total_earned.toFixed(0)}</p>
            <div className="flex items-center gap-1 text-xs font-bold text-slate-400 uppercase tracking-widest">
              <Star className="w-3 h-3 text-amber-400" />
              {topThree[1].reputation} Rep
            </div>
          </motion.div>
        )}

        {/* 1st Place */}
        {topThree[0] && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full md:w-72 bg-slate-900 rounded-t-[3rem] p-10 flex flex-col items-center order-1 md:order-2 h-80 z-10 shadow-2xl shadow-slate-900/20"
          >
            <div className="relative mb-6">
              <div className="w-24 h-24 bg-brand-600 rounded-full flex items-center justify-center border-4 border-slate-800 shadow-xl">
                <Trophy className="w-12 h-12 text-white" />
              </div>
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-amber-400 rounded-full flex items-center justify-center border-4 border-slate-900">
                <span className="text-sm font-bold text-slate-900">1</span>
              </div>
            </div>
            <h3 className="font-bold text-white text-xl mb-1">{topThree[0].username}</h3>
            <p className="text-brand-400 font-bold text-lg mb-4">Ksh {topThree[0].total_earned.toFixed(0)}</p>
            <div className="flex items-center gap-1 text-xs font-bold text-slate-500 uppercase tracking-widest">
              <Award className="w-3 h-3 text-brand-500" />
              {topThree[0].reputation} Rep
            </div>
          </motion.div>
        )}

        {/* 3rd Place */}
        {topThree[2] && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="w-full md:w-64 bg-white rounded-t-[2.5rem] p-8 border border-slate-100 shadow-sm flex flex-col items-center order-3 h-64"
          >
            <div className="relative mb-4">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center border-4 border-white shadow-sm">
                <Users className="w-10 h-10 text-slate-400" />
              </div>
              <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-amber-700/20 rounded-full flex items-center justify-center border-2 border-white">
                <span className="text-xs font-bold text-amber-800">3</span>
              </div>
            </div>
            <h3 className="font-bold text-slate-900 text-lg mb-1">{topThree[2].username}</h3>
            <p className="text-brand-600 font-bold mb-4">Ksh {topThree[2].total_earned.toFixed(0)}</p>
            <div className="flex items-center gap-1 text-xs font-bold text-slate-400 uppercase tracking-widest">
              <Star className="w-3 h-3 text-amber-400" />
              {topThree[2].reputation} Rep
            </div>
          </motion.div>
        )}
      </div>

      {/* List */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Rank & Student</span>
          <div className="flex gap-12">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Reputation</span>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest w-24 text-right">Total Earned</span>
          </div>
        </div>
        <div className="divide-y divide-slate-50">
          {rest.map((user, i) => (
            <div key={user.username} className="p-6 flex items-center justify-between hover:bg-slate-50/50 transition-all">
              <div className="flex items-center gap-4">
                <span className="w-6 text-sm font-bold text-slate-400">{i + 4}</span>
                <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
                  <Users className="w-5 h-5 text-slate-400" />
                </div>
                <span className="font-bold text-slate-900">{user.username}</span>
              </div>
              <div className="flex gap-12 items-center">
                <div className="flex items-center gap-1 text-xs font-bold text-slate-500">
                  <Star className="w-3 h-3 text-amber-400" />
                  {user.reputation}
                </div>
                <span className="font-bold text-slate-900 w-24 text-right">Ksh {user.total_earned.toFixed(0)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
