/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  ChevronRight, 
  ChevronDown, 
  User, 
  Mail, 
  Phone, 
  Plus, 
  UserPlus, 
  ShieldCheck, 
  Check, 
  FileSpreadsheet,
  AlertTriangle,
  Award,
  Trash2
} from 'lucide-react';
import { Vendor } from '../types';

interface VendorsTabProps {
  vendors: Vendor[];
  onAddVendor: (vendor: Vendor) => void;
  onUpdateVendorStatus: (id: string, status: 'Verified' | 'Pending Review' | 'Flagged') => void;
  onDeleteVendor?: (id: string) => void;
  onOpenRegisterModal: () => void;
}

export default function VendorsTab({
  vendors,
  onAddVendor,
  onUpdateVendorStatus,
  onDeleteVendor,
  onOpenRegisterModal
}: VendorsTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<'All' | 'Verified' | 'Pending Review' | 'Flagged'>('All');
  const [expandedVendorId, setExpandedVendorId] = useState<string | null>(null);

  // Filter vendors based on input and pill selection
  const filteredVendors = vendors.filter(v => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = 
      v.name.toLowerCase().includes(term) ||
      v.category.toLowerCase().includes(term) ||
      v.gstin.toLowerCase().includes(term) ||
      v.contact.person.toLowerCase().includes(term);
    
    if (activeFilter === 'All') return matchesSearch;
    return matchesSearch && v.status === activeFilter;
  });

  const totalCount = vendors.length;
  const verifiedCount = vendors.filter(v => v.status === 'Verified').length;
  const pendingCount = vendors.filter(v => v.status === 'Pending Review').length;
  const flaggedCount = vendors.filter(v => v.status === 'Flagged').length;
  const verifiedPercent = totalCount > 0 ? Math.round((verifiedCount / totalCount) * 100) : 0;

  const toggleExpand = (id: string) => {
    setExpandedVendorId(expandedVendorId === id ? null : id);
  };

  return (
    <div className="space-y-6 animate-fade-up">

      <header className="mb-4">
        <h2 className="font-serif text-2xl font-light tracking-[0.2em] text-[#E0D8D0] uppercase text-glow">Enlisted Partner Network</h2>
        <p className="text-xs text-stone-400 mt-1 uppercase tracking-wider">Verified Carrier Directory and Credential Audits</p>
      </header>

      {/* Search Input Filter Panel */}
      <div className="relative group rounded-xl transition-all duration-200">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500 group-focus-within:text-[#FF4E00] transition-colors">
          <Search className="w-5 h-5" />
        </span>
        <input 
          type="text" 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Query by supplier name, vertical, or GSTIN code..." 
          className="w-full pl-12 pr-4 py-3.5 bg-white/[0.02] border border-white/[0.06] rounded-xl focus:ring-1 focus:ring-[#FF4E00]/40 focus:border-[#FF4E00] outline-none transition-all text-sm font-sans placeholder:text-stone-600 text-[#E0D8D0] font-light"
        />
      </div>

      {/* Filter Status Badge Tab Selectors */}
      <div className="flex flex-wrap gap-2">
        {(['All', 'Verified', 'Pending Review', 'Flagged'] as const).map(filter => {
          const count = filter === 'All' ? totalCount : vendors.filter(v => v.status === filter).length;
          const isActive = activeFilter === filter;
          return (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-1.5 rounded-full text-[10px] tracking-wider uppercase font-semibold transition-all cursor-pointer border ${
                isActive 
                  ? 'bg-[#FF4E00] text-black border-[#FF4E00] shadow-[0_0_12px_rgba(255,78,0,0.3)]' 
                  : 'bg-white/[0.02] border-white/[0.05] hover:bg-white/[0.05] text-[#E0D8D0]/80'
              }`}
            >
              {filter} <span className="opacity-60 ml-1 font-mono">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Metric Bento Grid precisely from mockup styling */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="glass p-4 rounded-xl border border-white/[0.04]">
          <p className="text-[9px] text-[#E0D8D0]/50 uppercase tracking-widest font-bold">Consolidated Registry</p>
          <p className="text-2xl font-light text-[#E0D8D0] mt-1 font-mono tracking-tight text-glow">{totalCount}</p>
        </div>

        {/* Metric 2 */}
        <div className="glass p-4 rounded-xl border border-white/[0.04]">
          <p className="text-[9px] text-[#E0D8D0]/50 uppercase tracking-widest font-bold">Compliant Partners</p>
          <div className="flex items-baseline gap-2 mt-1">
            <p className="text-2xl font-light text-[#E0D8D0] font-mono tracking-tight text-glow">{verifiedCount}</p>
            <span className="text-[9px] font-mono font-bold text-[#FF4E00] bg-[#FF4E00]/10 px-1.5 py-0.2 rounded-sm border border-[#FF4E00]/25">
              {verifiedPercent}%
            </span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="glass p-4 rounded-xl border border-white/[0.04]">
          <p className="text-[9px] text-[#E0D8D0]/50 uppercase tracking-widest font-bold">Pending Review</p>
          <p className="text-2xl font-light text-[#E0D8D0] mt-1 font-mono tracking-tight text-glow">{pendingCount}</p>
        </div>

        {/* Metric 4 */}
        <div className="glass p-4 rounded-xl border border-white/[0.04]">
          <p className="text-[9px] text-[#E0D8D0]/50 uppercase tracking-widest font-bold">Critical Warnings</p>
          <p className="text-2xl font-light text-[#E0D8D0] mt-1 font-mono tracking-tight text-glow">{flaggedCount}</p>
        </div>
      </section>

      {/* Supplier Cards List */}
      <div className="grid grid-cols-1 gap-4">
        <AnimatePresence>
          {filteredVendors.length === 0 ? (
            <div className="p-10 glass text-center text-xs text-stone-500 rounded-xl border border-white/[0.05] font-light uppercase tracking-wider">
              No matching supplier records registered in current sequence.
            </div>
          ) : (
            filteredVendors.map((vendor) => {
              const isExpanded = expandedVendorId === vendor.id;
              
              // Badge layouts mapping
              let badgeColor = "bg-emerald-950/20 text-emerald-400 border-emerald-500/20";
              let dotCol = "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]";
              if (vendor.status === 'Pending Review') {
                badgeColor = "bg-[#FF4E00]/10 text-stone-300 border-[#FF4E00]/20";
                dotCol = "bg-[#FF4E00] shadow-[0_0_8px_rgba(255,78,0,0.5)]";
              } else if (vendor.status === 'Flagged') {
                badgeColor = "bg-red-950/20 text-red-400 border-red-500/20 animate-pulse";
                dotCol = "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]";
              }

              const initials = vendor.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

              return (
                <motion.div 
                  key={vendor.id}
                  layout="position"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="glass shimmer-trigger rounded-xl overflow-hidden border border-white/[0.04] hover:border-[#FF4E00]/25 hover:shadow-[0_12px_40px_-15px_rgba(255,78,0,0.12)] hover:-translate-y-0.5 active:scale-[0.99] cursor-pointer transition-all duration-200"
                >
                  {/* Top Header Layer containing main card specs */}
                  <div 
                    onClick={() => toggleExpand(vendor.id)}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none relative z-10"
                  >
                    <div className="flex items-center gap-4">
                      {/* Avatar with dynamic initials */}
                      <div className="w-12 h-12 rounded bg-white/[0.02] border border-white/[0.06] flex items-center justify-center text-stone-300 font-light text-xs tracking-widest font-mono">
                        {initials}
                      </div>

                      <div>
                        <div className="flex items-center gap-2.5">
                          <h3 className="font-serif text-sm font-light tracking-wide text-[#E0D8D0] text-glow">{vendor.name}</h3>
                          {vendor.score && (
                            <span className="text-[9px] bg-white/[0.04] text-stone-400 border border-white/[0.06] px-1.5 py-0.5 rounded font-mono">
                              SCORE // {vendor.score}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 mt-1.5">
                          <span className="bg-[#FF4E00]/10 border border-[#FF4E00]/25 text-[#FF4E00] text-[8px] font-bold uppercase px-2 py-0.5 rounded tracking-[0.12em]">
                            {vendor.category}
                          </span>
                          <span className="text-[10px] text-stone-500 flex items-center gap-1.5 font-mono">
                            <FileSpreadsheet className="w-3.5 h-3.5 text-stone-600" />
                            {vendor.gstin}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-6 border-t border-white/[0.05] sm:border-none pt-3 sm:pt-0">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider border ${badgeColor}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${dotCol} mr-2`} />
                        {vendor.status}
                      </span>
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-stone-500" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-stone-500 hover:translate-x-0.5 transition-transform" />
                      )}
                    </div>
                  </div>

                  {/* Expanded Section showing contact fields */}
                  {isExpanded && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      className="bg-black/30 px-5 py-4 border-t border-white/[0.04]"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                        {/* Contact Person */}
                        <div className="flex items-center gap-2.5">
                          <span className="p-2 bg-white/[0.02] rounded text-[#FF4E00] border border-white/[0.05]">
                            <User className="w-3.5 h-3.5" />
                          </span>
                          <div>
                            <p className="text-[8px] text-stone-500 font-bold uppercase tracking-widest">Signatory Officer</p>
                            <p className="text-xs text-[#E0D8D0] font-light">{vendor.contact.person}</p>
                          </div>
                        </div>

                        {/* Email Address */}
                        <div className="flex items-center gap-2.5">
                          <span className="p-2 bg-white/[0.02] rounded text-[#FF4E00] border border-white/[0.05]">
                            <Mail className="w-3.5 h-3.5" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[8px] text-stone-500 font-bold uppercase tracking-widest">Atmosphere Mail</p>
                            <p className="text-xs text-stone-300 font-light truncate hover:underline hover:text-[#FF4E00]">{vendor.contact.email}</p>
                          </div>
                        </div>

                        {/* Phone Number */}
                        <div className="flex items-center gap-2.5">
                          <span className="p-2 bg-white/[0.02] rounded text-[#FF4E00] border border-white/[0.05]">
                            <Phone className="w-3.5 h-3.5" />
                          </span>
                          <div>
                            <p className="text-[8px] text-stone-500 font-bold uppercase tracking-widest">Secure Voice</p>
                            <p className="text-xs text-[#E0D8D0] font-light font-mono">{vendor.contact.phone}</p>
                          </div>
                        </div>

                        {/* Status update actions */}
                        <div className="flex gap-2 justify-end pt-2 md:pt-0">
                          {vendor.status !== 'Verified' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onUpdateVendorStatus(vendor.id, 'Verified');
                              }}
                              className="text-[9px] bg-emerald-950/40 text-emerald-400 hover:bg-emerald-900/50 px-3 py-1.5 font-bold uppercase rounded border border-emerald-500/30 transition-colors cursor-pointer"
                            >
                              Verify
                            </button>
                          )}
                          {vendor.status !== 'Flagged' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onUpdateVendorStatus(vendor.id, 'Flagged');
                              }}
                              className="text-[9px] bg-red-950/40 text-red-400 hover:bg-red-900/50 px-3 py-1.5 font-bold uppercase rounded border border-red-500/30 transition-colors cursor-pointer"
                            >
                              Flag
                            </button>
                          )}
                          {onDeleteVendor && (
                            <button
                              title="Delete record"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (confirm(`Purge registry for: ${vendor.name}?`)) {
                                  onDeleteVendor(vendor.id);
                                }
                              }}
                              className="p-1.5 text-stone-500 hover:text-red-400 rounded transition-colors ml-1 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {/* Floating Action Button (FAB) at bottom-right of list container */}
      <button 
        onClick={onOpenRegisterModal}
        className="fixed right-6 bottom-24 w-14 h-14 bg-[#FF4E00] text-black rounded-full shadow-[0_4px_24px_rgba(255,78,0,0.4)] hover:shadow-[0_4px_30px_rgba(255,78,0,0.6)] hover:scale-110 active:scale-95 transition-all flex items-center justify-center group z-40 cursor-pointer"
      >
        <Plus className="w-6 h-6 stroke-[3]" />
        <span className="absolute right-full mr-4 bg-stone-900 border border-white/[0.08] text-[#E0D8D0] text-[10px] uppercase font-bold tracking-widest px-3 py-1.5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-2xl">
          Register Vendor
        </span>
      </button>
    </div>
  );
}
