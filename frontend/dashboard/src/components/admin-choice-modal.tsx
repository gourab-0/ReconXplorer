'use client';

import { LayoutDashboard, Shield, ArrowRight } from 'lucide-react';

interface AdminChoiceModalProps {
  isOpen: boolean;
  onSelect: (choice: 'user' | 'admin') => void;
}

export function AdminChoiceModal({ isOpen, onSelect }: AdminChoiceModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"></div>
      
      {/* Modal */}
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl overflow-hidden group">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-blue-600/20 transition-all duration-500"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-600/10 rounded-full blur-3xl -ml-16 -mb-16 group-hover:bg-purple-600/20 transition-all duration-500"></div>

        <div className="relative z-10 text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-900 text-white mb-4 shadow-lg shadow-blue-500/20 neon-glow-blue">
            <span className="material-symbols-outlined text-[32px]">radar</span>
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight uppercase mb-2">Access Control</h2>
          <p className="text-slate-400">Welcome, Administrator. Select your destination.</p>
        </div>

        <div className="grid grid-cols-1 gap-4 relative z-10">
          {/* User Dashboard Choice */}
          <button
            onClick={() => onSelect('user')}
            className="group/btn flex items-center justify-between p-6 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-blue-500/50 rounded-2xl transition-all duration-300 text-left"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-slate-900 flex items-center justify-center text-slate-400 group-hover/btn:text-blue-400 transition-colors border border-slate-800 group-hover/btn:border-blue-500/30">
                <LayoutDashboard size={24} />
              </div>
              <div>
                <h3 className="font-bold text-white uppercase tracking-wider text-sm">User Command Center</h3>
                <p className="text-xs text-slate-500">Standard operational dashboard</p>
              </div>
            </div>
            <ArrowRight className="text-slate-600 group-hover/btn:text-blue-400 group-hover/btn:translate-x-1 transition-all" size={20} />
          </button>

          {/* Admin Dashboard Choice */}
          <button
            onClick={() => onSelect('admin')}
            className="group/btn flex items-center justify-between p-6 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-purple-500/50 rounded-2xl transition-all duration-300 text-left"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-slate-900 flex items-center justify-center text-slate-400 group-hover/btn:text-purple-400 transition-colors border border-slate-800 group-hover/btn:border-purple-500/30">
                <Shield size={24} />
              </div>
              <div>
                <h3 className="font-bold text-white uppercase tracking-wider text-sm">Admin Panel</h3>
                <p className="text-xs text-slate-500">System management and control</p>
              </div>
            </div>
            <ArrowRight className="text-slate-600 group-hover/btn:text-purple-400 group-hover/btn:translate-x-1 transition-all" size={20} />
          </button>
        </div>

        <div className="mt-8 text-center relative z-10">
          <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">Authorized Personnel Only</p>
        </div>
      </div>
    </div>
  );
}
