import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Search, Filter, Download, FileText, ChevronRight, X, Loader2 } from 'lucide-react';
import { Material } from '../types';
import { UNIVERSITIES, DOC_TYPES, cn } from '../constants';
import { motion, AnimatePresence } from 'motion/react';

export default function Browse() {
  const { token } = useAuth();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    university: '',
    doc_type: '',
  });
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [downloading, setDownloading] = useState(false);

  const fetchMaterials = async () => {
    setLoading(true);
    const params = new URLSearchParams({
      q: search,
      university: filters.university,
      doc_type: filters.doc_type,
    });
    const res = await fetch(`/api/materials?${params}`);
    const data = await res.json();
    setMaterials(data);
    setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(fetchMaterials, 300);
    return () => clearTimeout(timer);
  }, [search, filters]);

  const handleDownload = async (id: number) => {
    setDownloading(true);
    try {
      const res = await fetch(`/api/materials/${id}/download`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        // In a real app, we'd trigger a file download
        window.open(`/${data.filePath}`, '_blank');
        alert('Download successful!');
        setSelectedMaterial(null);
      } else {
        alert(data.error);
      }
    } catch (err) {
      alert('Failed to download');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Browse Materials</h1>
          <p className="text-slate-500">Find exactly what you need for your exams</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by title or unit..."
              className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-brand-500"
          value={filters.university}
          onChange={(e) => setFilters({ ...filters, university: e.target.value })}
        >
          <option value="">All Universities</option>
          {UNIVERSITIES.map(u => <option key={u} value={u}>{u}</option>)}
        </select>
        <select
          className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-brand-500"
          value={filters.doc_type}
          onChange={(e) => setFilters({ ...filters, doc_type: e.target.value })}
        >
          <option value="">All Types</option>
          {DOC_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        {(filters.university || filters.doc_type || search) && (
          <button 
            onClick={() => { setSearch(''); setFilters({ university: '', doc_type: '' }); }}
            className="px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50 rounded-xl transition-all"
          >
            Clear Filters
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <Loader2 className="w-10 h-10 animate-spin mb-4" />
          <p>Loading materials...</p>
        </div>
      ) : materials.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {materials.map((m) => (
            <motion.div
              layoutId={`material-${m.id}`}
              key={m.id}
              onClick={() => setSelectedMaterial(m)}
              className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-brand-50 rounded-2xl flex items-center justify-center group-hover:bg-brand-600 transition-colors">
                  <FileText className="w-6 h-6 text-brand-600 group-hover:text-white transition-colors" />
                </div>
                <span className="px-3 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold uppercase tracking-wider rounded-full">
                  {m.doc_type}
                </span>
              </div>
              <h3 className="font-bold text-lg text-slate-900 mb-1 line-clamp-1">{m.title}</h3>
              <p className="text-sm text-slate-500 mb-4 line-clamp-1">{m.unit_name}</p>
              
              <div className="space-y-2 mb-6">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span className="truncate">{m.university}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Users className="w-3.5 h-3.5" />
                  <span>By {m.uploader_name}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Price</span>
                  <span className="font-bold text-brand-600">Ksh {m.price}</span>
                </div>
                <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-brand-50 transition-colors">
                  <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-brand-600" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-[2.5rem] border border-dashed border-slate-200">
          <FileText className="w-16 h-16 text-slate-200 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-900">No materials found</h3>
          <p className="text-slate-500">Try adjusting your search or filters</p>
        </div>
      )}

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedMaterial && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedMaterial(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              layoutId={`material-${selectedMaterial.id}`}
              className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <button 
                onClick={() => setSelectedMaterial(null)}
                className="absolute top-6 right-6 w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center hover:bg-slate-200 transition-all"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>

              <div className="p-8 md:p-10">
                <div className="w-16 h-16 bg-brand-50 rounded-2xl flex items-center justify-center mb-6">
                  <FileText className="w-8 h-8 text-brand-600" />
                </div>
                
                <h2 className="text-2xl font-bold text-slate-900 mb-2">{selectedMaterial.title}</h2>
                <p className="text-slate-500 mb-8">{selectedMaterial.unit_name}</p>

                <div className="grid grid-cols-2 gap-6 mb-10">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">University</p>
                    <p className="text-sm font-semibold text-slate-900">{selectedMaterial.university}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Course</p>
                    <p className="text-sm font-semibold text-slate-900">{selectedMaterial.course}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Year / Sem</p>
                    <p className="text-sm font-semibold text-slate-900">Year {selectedMaterial.year}, Sem {selectedMaterial.semester}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Downloads</p>
                    <p className="text-sm font-semibold text-slate-900">{selectedMaterial.downloads_count}</p>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-3xl p-6 flex items-center justify-between mb-8">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Download Price</p>
                    <p className="text-2xl font-bold text-slate-900">Ksh {selectedMaterial.price}</p>
                  </div>
                  <button
                    disabled={downloading}
                    onClick={() => handleDownload(selectedMaterial.id)}
                    className="px-8 py-4 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl font-bold shadow-lg shadow-brand-600/20 transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    {downloading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
                    Download Now
                  </button>
                </div>

                <p className="text-center text-xs text-slate-400">
                  By downloading, you agree to our terms of service.
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Helper icons for the browse page
function GraduationCap(props: any) {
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
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  );
}

function Users(props: any) {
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
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
