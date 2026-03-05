import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldCheck, Clock, CheckCircle2, XCircle, TrendingUp, Users, Download, 
  FileText, DollarSign, Settings as SettingsIcon, AlertTriangle, UserPlus, 
  Trash2, UserCog, Save, Loader2, BarChart3, ChevronRight, Star 
} from 'lucide-react';
import { Material, User } from '../types';
import { motion, AnimatePresence } from 'motion/react';

type AdminTab = 'overview' | 'approvals' | 'users' | 'reports' | 'settings' | 'contributors';

export default function Admin() {
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [pending, setPending] = useState<Material[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const [contributors, setContributors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      const fetchJson = async (url: string) => {
        const res = await fetch(url, { headers });
        if (!res.ok) {
          let errorData;
          try {
            errorData = await res.json();
          } catch (e) {
            const text = await res.text();
            throw new Error(`Request to ${url} failed with status ${res.status}. Response was not JSON: ${text.slice(0, 100)}`);
          }
          throw new Error(errorData.error || errorData.message || `Request to ${url} failed with status ${res.status}`);
        }
        return res.json();
      };

      const [pendingData, statsData, usersData, reportsData, settingsData, contributorsData] = await Promise.all([
        fetchJson('/api/admin/pending'),
        fetchJson('/api/admin/stats'),
        fetchJson('/api/admin/users'),
        fetchJson('/api/admin/reports'),
        fetchJson('/api/admin/settings'),
        fetchJson('/api/admin/top-contributors'),
      ]);
      
      setPending(pendingData);
      setStats(statsData);
      setUsers(usersData);
      setReports(reportsData);
      setSettings(settingsData);
      setContributors(contributorsData);
    } catch (err: any) {
      console.error('Failed to fetch admin data:', err);
      // You might want to show a toast or alert here
      alert(`Admin Data Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApprove = async (id: number, status: 'approved' | 'rejected') => {
    const res = await fetch(`/api/admin/approve/${id}`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}` 
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) fetchData();
  };

  const handleUpdateRole = async (userId: number, role: string) => {
    const res = await fetch(`/api/admin/users/${userId}/role`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}` 
      },
      body: JSON.stringify({ role }),
    });
    if (res.ok) fetchData();
  };

  const handleDeleteUser = async (userId: number) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) fetchData();
  };

  const handleResolveReport = async (reportId: number) => {
    const res = await fetch(`/api/admin/reports/${reportId}/resolve`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) fetchData();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    const res = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}` 
      },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      alert('Settings saved successfully');
    }
    setSavingSettings(false);
  };

  if (loading && !stats) return (
    <div className="flex flex-col items-center justify-center py-20 text-slate-400">
      <Loader2 className="w-10 h-10 animate-spin mb-4" />
      <p>Loading Admin Dashboard...</p>
    </div>
  );

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'approvals', label: 'Approvals', icon: Clock, count: pending.length },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'reports', label: 'Reports', icon: AlertTriangle, count: reports.filter(r => r.status === 'pending').length },
    { id: 'contributors', label: 'Contributors', icon: TrendingUp },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Admin Control Center</h1>
          <p className="text-slate-500">Manage platform operations, users, and settings</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-2xl shadow-lg shadow-slate-900/20">
          <ShieldCheck className="w-5 h-5 text-brand-400" />
          <span className="text-xs font-bold uppercase tracking-widest">System Administrator</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto pb-2 gap-2 scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as AdminTab)}
            className={cn(
              "flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm whitespace-nowrap transition-all",
              activeTab === tab.id 
                ? "bg-brand-600 text-white shadow-lg shadow-brand-600/20" 
                : "bg-white text-slate-500 hover:bg-slate-50 border border-slate-100"
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
            {tab.count !== undefined && tab.count > 0 && (
              <span className={cn(
                "ml-1 px-2 py-0.5 rounded-full text-[10px]",
                activeTab === tab.id ? "bg-white text-brand-600" : "bg-brand-100 text-brand-600"
              )}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Total Users', value: stats?.totalUsers, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
                { label: 'Total Uploads', value: stats?.totalUploads, icon: FileText, color: 'text-brand-600', bg: 'bg-brand-50' },
                { label: 'Total Downloads', value: stats?.totalDownloads, icon: Download, color: 'text-purple-600', bg: 'bg-purple-50' },
                { label: 'Total Revenue', value: `Ksh ${stats?.totalRevenue}`, icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
              ].map((stat) => (
                <div key={stat.label} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
                  <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-4", stat.bg)}>
                    <stat.icon className={cn("w-6 h-6", stat.color)} />
                  </div>
                  <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                  <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900 mb-6">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-4">
                  <button onClick={() => setActiveTab('approvals')} className="p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-all text-left group">
                    <Clock className="w-6 h-6 text-amber-500 mb-2" />
                    <p className="font-bold text-slate-900">Review Uploads</p>
                    <p className="text-xs text-slate-500">{pending.length} pending items</p>
                  </button>
                  <button onClick={() => setActiveTab('reports')} className="p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-all text-left group">
                    <AlertTriangle className="w-6 h-6 text-red-500 mb-2" />
                    <p className="font-bold text-slate-900">Manage Reports</p>
                    <p className="text-xs text-slate-500">{reports.filter(r => r.status === 'pending').length} unresolved</p>
                  </button>
                  <button onClick={() => setActiveTab('users')} className="p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-all text-left group">
                    <UserCog className="w-6 h-6 text-blue-500 mb-2" />
                    <p className="font-bold text-slate-900">User Control</p>
                    <p className="text-xs text-slate-500">{users.length} total users</p>
                  </button>
                  <button onClick={() => setActiveTab('settings')} className="p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-all text-left group">
                    <SettingsIcon className="w-6 h-6 text-slate-500 mb-2" />
                    <p className="font-bold text-slate-900">Platform Settings</p>
                    <p className="text-xs text-slate-500">Configure prices & fees</p>
                  </button>
                </div>
              </div>

              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900 mb-6">System Health</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                      <span className="text-sm font-bold text-emerald-800">Database Connection</span>
                    </div>
                    <span className="text-xs font-bold text-emerald-600">ACTIVE</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                      <span className="text-sm font-bold text-emerald-800">File Storage System</span>
                    </div>
                    <span className="text-xs font-bold text-emerald-600">ACTIVE</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-slate-400 rounded-full" />
                      <span className="text-sm font-bold text-slate-600">M-Pesa API Gateway</span>
                    </div>
                    <span className="text-xs font-bold text-slate-400">MANUAL MODE</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'approvals' && (
          <motion.div
            key="approvals"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-slate-900">Pending Approvals</h2>
              <span className="px-4 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded-full">
                {pending.length} Items to Review
              </span>
            </div>

            {pending.length > 0 ? (
              <div className="grid gap-4">
                {pending.map((item) => (
                  <div key={item.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center">
                        <FileText className="w-7 h-7 text-slate-400" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-lg">{item.title}</h3>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
                          <p className="text-sm text-slate-500 font-medium">{item.university}</p>
                          <p className="text-sm text-slate-400">By <span className="text-slate-600 font-bold">{item.uploader_name}</span></p>
                          <p className="text-sm text-slate-400">{item.doc_type}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button onClick={() => window.open(`/${item.file_path}`, '_blank')} className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 rounded-xl transition-all">Preview</button>
                      <button onClick={() => handleApprove(item.id, 'rejected')} className="w-10 h-10 bg-red-50 text-red-600 rounded-xl flex items-center justify-center hover:bg-red-100 transition-all"><XCircle className="w-5 h-5" /></button>
                      <button onClick={() => handleApprove(item.id, 'approved')} className="px-6 py-2 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700 transition-all flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> Approve</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-[2.5rem] border border-dashed border-slate-200">
                <CheckCircle2 className="w-16 h-16 text-brand-200 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-slate-900">All caught up!</h3>
                <p className="text-slate-500">No pending materials to review.</p>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'users' && (
          <motion.div
            key="users"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/50">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">User & Student Management</h2>
                  <p className="text-sm text-slate-500">Manage all registered users and their permissions</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input type="text" placeholder="Search users..." className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand-500" />
                  </div>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50/30">
                      <th className="px-6 py-4">Student / User</th>
                      <th className="px-6 py-4">System Role</th>
                      <th className="px-6 py-4">University & Course</th>
                      <th className="px-6 py-4">Reputation</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50/50 transition-all">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-400">
                              {u.username[0].toUpperCase()}
                            </div>
                            <div>
                              <p className="font-bold text-slate-900">{u.username}</p>
                              <p className="text-xs text-slate-500">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <select 
                            value={u.role} 
                            onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                            className={cn(
                              "text-xs font-bold px-3 py-1 rounded-full border-none outline-none cursor-pointer transition-all",
                              u.role === 'admin' ? "bg-slate-900 text-white" : "bg-brand-50 text-brand-700"
                            )}
                          >
                            <option value="student">Student Only</option>
                            <option value="admin">Administrator</option>
                          </select>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-slate-600 font-medium">{u.university || 'N/A'}</p>
                          <p className="text-xs text-slate-400">{u.course || 'No course set'}</p>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1 text-xs font-bold text-slate-600">
                            <Star className="w-3 h-3 text-amber-400" />
                            {u.reputation}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button 
                            onClick={() => handleDeleteUser(u.id)} 
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            title="Delete User"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'reports' && (
          <motion.div
            key="reports"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <h2 className="text-2xl font-bold text-slate-900">Reported Content</h2>
            {reports.length > 0 ? (
              <div className="grid gap-4">
                {reports.map((report) => (
                  <div key={report.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center">
                        <AlertTriangle className="w-6 h-6 text-red-500" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900">Report on: {report.material_title}</h3>
                        <p className="text-sm text-slate-500">Reason: <span className="text-slate-900 font-medium">{report.reason}</span></p>
                        <p className="text-xs text-slate-400 mt-1">Reported by: {report.reporter_name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={cn(
                        "px-3 py-1 text-[10px] font-bold rounded-full uppercase tracking-widest",
                        report.status === 'pending' ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
                      )}>
                        {report.status}
                      </span>
                      {report.status === 'pending' && (
                        <button onClick={() => handleResolveReport(report.id)} className="px-6 py-2 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all">Resolve</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-[2.5rem] border border-dashed border-slate-200">
                <CheckCircle2 className="w-16 h-16 text-brand-200 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-slate-900">No active reports</h3>
                <p className="text-slate-500">The platform is clean!</p>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'contributors' && (
          <motion.div
            key="contributors"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Top Contributors</h2>
                  <p className="text-sm text-slate-500">Students with the most impact on the platform</p>
                </div>
              </div>
              <div className="p-8 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {contributors.map((c, i) => (
                  <div key={c.username} className="p-6 bg-slate-50 rounded-3xl border border-slate-100 flex flex-col items-center text-center">
                    <div className="relative mb-4">
                      <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center font-bold text-slate-400 shadow-sm">
                        {c.username[0].toUpperCase()}
                      </div>
                      <div className="absolute -top-2 -right-2 w-6 h-6 bg-brand-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                        #{i + 1}
                      </div>
                    </div>
                    <h4 className="font-bold text-slate-900 mb-1">{c.username}</h4>
                    <p className="text-xs text-slate-500 mb-4">{c.university}</p>
                    <div className="grid grid-cols-2 gap-4 w-full pt-4 border-t border-slate-200">
                      <div>
                        <p className="text-lg font-bold text-slate-900">{c.upload_count}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Uploads</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-slate-900">{c.total_downloads || 0}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Downloads</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'settings' && (
          <motion.div
            key="settings"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl"
          >
            <form onSubmit={handleSaveSettings} className="bg-white p-8 md:p-10 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-slate-900">Platform Settings</h2>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-6 py-2 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {savingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Changes
                </button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1">Download Price (Ksh)</label>
                    <input
                      type="number"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                      value={settings?.download_price || ''}
                      onChange={(e) => setSettings({ ...settings, download_price: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1">Uploader Share (Ksh)</label>
                    <input
                      type="number"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                      value={settings?.uploader_share || ''}
                      onChange={(e) => setSettings({ ...settings, uploader_share: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1">Platform Fee (Ksh)</label>
                    <input
                      type="number"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                      value={settings?.platform_fee || ''}
                      onChange={(e) => setSettings({ ...settings, platform_fee: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1">Min Withdrawal (Ksh)</label>
                    <input
                      type="number"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                      value={settings?.min_withdrawal || ''}
                      onChange={(e) => setSettings({ ...settings, min_withdrawal: e.target.value })}
                    />
                  </div>
                </div>

                <div className="p-6 bg-brand-50 rounded-3xl border border-brand-100">
                  <h4 className="font-bold text-brand-900 mb-2 flex items-center gap-2">
                    <DollarSign className="w-4 h-4" />
                    Revenue Model Summary
                  </h4>
                  <p className="text-sm text-brand-800 leading-relaxed">
                    For every download of <b>Ksh {settings?.download_price}</b>, the student uploader will earn <b>Ksh {settings?.uploader_share}</b> and the platform will retain <b>Ksh {settings?.platform_fee}</b>.
                  </p>
                </div>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

function Search(props: any) {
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
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}
