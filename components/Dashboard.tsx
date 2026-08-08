import React, { useEffect, useState } from 'react';
import { X, Clock, Bookmark, ChevronRight, Trash2 } from 'lucide-react';
import { UniverseData } from '../types';
import { fetchUserHistory, fetchUserSaved, deleteUniverse } from '../services/firebaseService';

interface DashboardProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectUniverse: (data: UniverseData) => void;
  activeTab: 'history' | 'saved';
}

export const Dashboard: React.FC<DashboardProps> = ({ isOpen, onClose, onSelectUniverse, activeTab: initialTab }) => {
  const [tab, setTab] = useState<'history' | 'saved'>(initialTab);
  const [items, setItems] = useState<UniverseData[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
        setTab(initialTab);
        loadItems(initialTab);
    }
  }, [isOpen, initialTab]);

  const loadItems = async (currentTab: 'history' | 'saved') => {
    setIsLoading(true);
    const data = currentTab === 'history' ? await fetchUserHistory() : await fetchUserSaved();
    setItems(data);
    setIsLoading(false);
  };

  const handleTabChange = (newTab: 'history' | 'saved') => {
    setTab(newTab);
    loadItems(newTab);
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm("Delete this universe from your archives?")) {
        await deleteUniverse(id);
        setItems(prev => prev.filter(item => item.id !== id));
    }
  };

  const formatDate = (ts?: number) => {
    if (!ts) return '';
    return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-[140] transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div className={`fixed top-0 right-0 bottom-0 w-full md:w-[480px] bg-slate-950/95 border-l border-white/10 z-[150] shadow-2xl transform transition-transform duration-300 ease-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>

        {/* Header */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
           <h2 className="text-xl font-cinzel font-bold text-white tracking-widest">Archives</h2>
           <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-slate-400">
             <X size={20} />
           </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/5">
          <button
            onClick={() => handleTabChange('history')}
            className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 ${tab === 'history' ? 'bg-white/5 text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-500 hover:text-white'}`}
          >
            <Clock size={14} /> History
          </button>
          <button
            onClick={() => handleTabChange('saved')}
            className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 ${tab === 'saved' ? 'bg-white/5 text-purple-400 border-b-2 border-purple-400' : 'text-slate-500 hover:text-white'}`}
          >
            <Bookmark size={14} /> Saved
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {isLoading ? (
             <div className="flex justify-center py-20 text-slate-600 text-xs uppercase tracking-widest animate-pulse">Loading Archives...</div>
          ) : items.length === 0 ? (
             <div className="flex flex-col items-center justify-center py-20 text-slate-600 gap-4">
                {tab === 'history' ? <Clock size={48} className="opacity-20" /> : <Bookmark size={48} className="opacity-20" />}
                <p className="text-xs uppercase tracking-widest">No archives found</p>
             </div>
          ) : (
             items.map((item) => (
               <div
                 key={item.id}
                 onClick={() => { onSelectUniverse(item); onClose(); }}
                 className="group relative flex gap-4 p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/20 cursor-pointer transition-all hover:scale-[1.01]"
               >
                  {/* Color Strip */}
                  <div className="w-1.5 rounded-full" style={{ backgroundColor: item.colors?.[0]?.hex || '#fff' }} />

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="text-white font-bold text-sm truncate pr-4">{item.themeName}</h3>
                      <span className="text-[10px] text-slate-500 whitespace-nowrap">{formatDate(item.createdAt)}</span>
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{item.moodDescription}</p>

                    <div className="mt-2 flex items-center gap-2">
                       {item.colors?.slice(0, 3).map((c, i) => (
                         <div key={i} className="w-2 h-2 rounded-full" style={{ backgroundColor: c.hex }} />
                       ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col items-end justify-between">
                     <button
                       onClick={(e) => handleDelete(e, item.id!)}
                       className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-900/20 rounded transition-colors opacity-0 group-hover:opacity-100"
                       title="Delete"
                     >
                       <Trash2 size={14} />
                     </button>
                     <ChevronRight size={16} className="text-slate-600 group-hover:text-white transition-colors" />
                  </div>
               </div>
             ))
          )}
        </div>

      </div>
    </>
  );
};