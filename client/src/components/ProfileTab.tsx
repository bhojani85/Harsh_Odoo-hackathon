/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  User, 
  ShieldCheck, 
  Building2, 
  Layers, 
  LogOut, 
  CircleDot, 
  Flame, 
  Trash2, 
  RefreshCw,
  Award,
  KeyRound,
  Fingerprint
} from 'lucide-react';
import { UserRole } from '../types';

interface ProfileTabProps {
  userRole: UserRole;
  userEmail: string;
  onLogout: () => void;
  onRoleToggle: () => void;
  onResetData: () => void;
}

export default function ProfileTab({
  userRole,
  userEmail,
  onLogout,
  onRoleToggle,
  onResetData
}: ProfileTabProps) {

  // Map enterprise company identity
  const companyName = userRole === 'Vendor' 
    ? 'Vertex Manufacturing (Tier 1 Certified Supplier)' 
    : 'VendorBridge Board Administration HQ';

  return (
    <div className="space-y-6 animate-fade-up max-w-3xl mx-auto">
      {/* Visual Header Profile badge */}
      <div className="glass p-8 text-white rounded-2xl border border-white/[0.08] relative overflow-hidden bg-black/40">
        {/* Atmosphere radial support */}
        <div className="absolute right-[-20px] bottom-[-20px] w-48 h-48 bg-[#FF4E00]/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-xl bg-white/[0.02] flex items-center justify-center border border-white/[0.08]">
              <User className="w-8 h-8 text-[#FF4E00]" />
            </div>
            <div>
              <span className="bg-[#FF4E00]/10 border border-[#FF4E00]/25 text-[#FF4E00] text-[9px] uppercase font-bold tracking-[0.2em] px-3 py-1 rounded-full inline-block">
                Secure Session Active
              </span>
              <h2 className="text-xl font-serif font-light tracking-wide text-[#E0D8D0] mt-2 text-glow">{userEmail}</h2>
              <div className="flex items-center gap-2 text-xs text-stone-400 mt-1.5">
                <Building2 className="w-3.5 h-3.5 text-stone-550" />
                <span className="font-light">{companyName}</span>
              </div>
            </div>
          </div>

          <div>
            <button
              onClick={onLogout}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-red-950/40 text-red-400 hover:bg-red-900/50 rounded-full text-xs font-bold uppercase tracking-wider border border-red-500/20 transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Log out Securely</span>
            </button>
          </div>
        </div>
      </div>

      {/* Role Play Tester Mode Trigger */}
      <div className="glass p-6 rounded-2xl border border-white/[0.04] space-y-5">
        <div className="flex items-start gap-4">
          <span className="p-2.5 bg-white/[0.02] border border-white/[0.06] rounded-xl text-[#FF4E00]">
            <RefreshCw className="w-5 h-5" />
          </span>
          <div>
            <h3 className="font-serif text-sm font-light tracking-wider text-stone-200 uppercase">Fast Role Swap (Tester Playground)</h3>
            <p className="text-xs text-stone-400 mt-1.5 font-light leading-relaxed">
              Instantly toggle your environment view workspace role for reviewing both the **Administrator Dashboard** and the **Vendor Bidding Quotas** layout without needing dedicated user profiles.
            </p>
          </div>
        </div>

        <div className="p-5 bg-black/30 border border-white/[0.05] rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <span className="text-[8px] text-stone-500 uppercase font-bold tracking-widest font-mono block">Current Display Identity</span>
            <span className="text-sm font-bold text-[#FF4E00] font-mono mt-1 inline-block tracking-wider">
              {userRole.toUpperCase()}
            </span>
          </div>
          <button
            onClick={onRoleToggle}
            className="px-6 py-2.5 bg-[#FF4E00] text-black hover:bg-[#ff5d12] hover:text-white text-[11px] font-bold uppercase tracking-wider rounded-full transition-all cursor-pointer shadow-[0_4px_15px_rgba(255,78,0,0.15)] active:scale-95 whitespace-nowrap"
          >
            Switch Role Workspace Only
          </button>
        </div>
      </div>

      {/* Audit compliance logs */}
      <div className="glass rounded-2xl p-6 border border-white/[0.04] space-y-5">
        <h3 className="font-serif text-sm font-light tracking-wider text-stone-200 uppercase">Certification Node Status</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3 p-4 bg-black/25 rounded-xl border border-white/[0.04]">
            <Fingerprint className="w-5 h-5 text-emerald-450" />
            <div>
              <p className="text-[8px] text-stone-500 uppercase font-bold tracking-widest font-mono">Digital Ledger Key</p>
              <p className="text-xs font-mono text-stone-300 font-bold mt-1">SHA-256 Verified Node</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 bg-black/25 rounded-xl border border-white/[0.04]">
            <KeyRound className="w-5 h-5 text-stone-400" />
            <div>
              <p className="text-[8px] text-stone-500 uppercase font-bold tracking-widest font-mono">Secure Access Protocol</p>
              <p className="text-xs font-mono text-stone-300 font-bold mt-1">ISO 27001 Cryptography</p>
            </div>
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          {[
            { label: 'Carrier GSTIN Verification System', active: true },
            { label: 'Real-Time Auction Bid Encryption Layer', active: true },
            { label: 'Commercial Invoice Print Module Lock', active: true },
          ].map((node, i) => (
            <div key={i} className="flex justify-between items-center text-xs text-stone-300 bg-white/[0.01] p-3 rounded-lg border border-white/[0.03]">
              <span className="font-light text-stone-400">{node.label}</span>
              <span className="flex items-center gap-2 text-[8px] bg-emerald-950/20 text-emerald-400 font-bold px-2.5 py-1 rounded border border-emerald-500/20 uppercase tracking-wider font-mono">
                <CircleDot className="w-2 h-2 animate-pulse text-emerald-500 fill-emerald-500" />
                Active Node
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Dangerous Operations Zone */}
      <div className="bg-red-950/20 border border-red-500/20 rounded-2xl p-6 space-y-5">
        <div>
          <h3 className="font-serif text-sm font-light tracking-wider text-red-400 uppercase">Dangerous Operations Zone</h3>
          <p className="text-xs text-stone-400 mt-1.5 font-light leading-relaxed">
            Re-seeds and re-initializes all local state back to raw initial defaults. All bids, vendors, and RFQs added inside this session will be pristine.
          </p>
        </div>

        <div>
          <button
            onClick={() => {
              if (confirm('Are you absolutely sure you wish to wipe and re-seed all local storage data parameters? This is irreversible.')) {
                onResetData();
              }
            }}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-red-950/20 border border-red-500/20 hover:bg-red-950/40 text-red-400 rounded-full text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Reset Database Workspace</span>
          </button>
        </div>
      </div>
    </div>
  );
}
