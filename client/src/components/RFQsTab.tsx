/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Calendar, 
  DollarSign, 
  ChevronRight, 
  ChevronDown, 
  Layers, 
  CheckCircle, 
  Gavel, 
  Plus, 
  Building2,
  Clock,
  ArrowRight,
  Handshake,
  TrendingDown
} from 'lucide-react';
import { RFQ, RFQBid, UserRole } from '../types';

interface RFQsTabProps {
  rfqs: RFQ[];
  userRole: UserRole;
  userEmail: string;
  onAddRFQBid: (rfqId: string, bid: RFQBid) => void;
  onAwardRFQ: (rfqId: string, vendorName: string) => void;
  onOpenCreateRFQModal: () => void;
}

export default function RFQsTab({
  rfqs,
  userRole,
  userEmail,
  onAddRFQBid,
  onAwardRFQ,
  onOpenCreateRFQModal
}: RFQsTabProps) {
  const [expandedRfqId, setExpandedRfqId] = useState<string | null>(null);
  const [bidAmount, setBidAmount] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const toggleExpand = (id: string) => {
    setExpandedRfqId(expandedRfqId === id ? null : id);
    setSuccessMsg('');
  };

  const handleBidSubmit = (e: React.FormEvent, rfqId: string, vendorName: string) => {
    e.preventDefault();
    if (!bidAmount) return;

    const formattedAmount = bidAmount.startsWith('$') ? bidAmount : `$${parseFloat(bidAmount).toLocaleString()}`;
    const newBid: RFQBid = {
      vendorName: vendorName,
      amount: formattedAmount,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'Pending'
    };

    onAddRFQBid(rfqId, newBid);
    setBidAmount('');
    setSuccessMsg('Your quotation bid has been successfully transmitted!');
    setTimeout(() => {
      setSuccessMsg('');
    }, 3000);
  };

  const vendorCompanyName = userEmail.includes('vertex') 
    ? 'Vertex Manufacturing' 
    : userEmail.includes('sapphire') 
      ? 'Sapphire IT Services' 
      : 'External Supplier Partner';

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header and Call to action */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 glass border border-white/[0.04] p-6 rounded-2xl">
        <div>
          <h2 className="font-serif text-2xl font-light tracking-[0.2em] text-[#E0D8D0] uppercase text-glow">Requests for Quotation (RFQs)</h2>
          <p className="text-xs text-stone-400 mt-1 uppercase tracking-wider">Invite secure binding quotes from certified supply channels</p>
        </div>
        {userRole === 'Administrator' && (
          <button
            onClick={onOpenCreateRFQModal}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#FF4E00] hover:bg-[#ff5d12] hover:text-white text-black text-xs font-bold uppercase tracking-wider rounded-full transition-all shadow-[0_4px_15px_rgba(255,78,0,0.15)] cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Create RFQ</span>
          </button>
        )}
      </div>

      {/* RFQ Cards list */}
      <div className="space-y-4">
        {rfqs.map((rfq) => {
          const isExpanded = expandedRfqId === rfq.id;
          
          // Badge layouts
          let statusBadge = "bg-[#FF4E00]/10 text-stone-300 border-[#FF4E00]/25";
          if (rfq.status === 'Awarded') {
            statusBadge = "bg-emerald-950/20 text-emerald-400 border-emerald-500/20";
          } else if (rfq.status === 'Draft') {
            statusBadge = "bg-white/[0.02] text-stone-500 border-white/[0.05]";
          }

          const alreadyBid = rfq.bids.some(b => b.vendorName === vendorCompanyName);

          return (
            <div 
              key={rfq.id}
              className="glass shimmer-trigger border border-white/[0.04] hover:border-[#FF4E00]/25 hover:shadow-[0_12px_40px_-15px_rgba(255,78,0,0.12)] hover:-translate-y-0.5 rounded-2xl overflow-hidden transition-all duration-200"
            >
              {/* Primary Header Row */}
              <div 
                onClick={() => toggleExpand(rfq.id)}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer select-none relative z-10"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-white/[0.02] border border-white/[0.06] rounded-xl text-stone-300 flex-shrink-0">
                    <FileText className="w-5 h-5 text-[#FF4E00]" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xs font-bold text-[#FF4E00] font-mono tracking-wider">{rfq.id}</span>
                      <h3 className="font-serif text-sm font-light tracking-wide text-[#E0D8D0] text-glow">{rfq.title}</h3>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-stone-400">
                      <span className="bg-[#FF4E00]/10 border border-[#FF4E00]/25 text-[#FF4E00] px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-[0.12em]">
                        {rfq.category}
                      </span>
                      <span className="flex items-center gap-1.5 font-mono text-[10px]">
                        <Calendar className="w-3.5 h-3.5 text-stone-500" />
                        DUE // {rfq.dueDate}
                      </span>
                      <span className="flex items-center gap-1.5 font-mono text-[10px]">
                        <DollarSign className="w-3.5 h-3.5 text-stone-500" />
                        BUDGET // {rfq.estBudget}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-6 pt-3 md:pt-0 border-t border-white/[0.05] md:border-none">
                  <div className="text-right text-xs">
                    <span className="text-stone-500 block text-[8px] uppercase font-semibold tracking-widest font-mono">BIDS TRANSMITTED</span>
                    <span className="font-light text-[#E0D8D0] font-mono text-lg text-glow">{rfq.bids.length}</span>
                  </div>
                  <span className={`inline-flex px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider border ${statusBadge}`}>
                    {rfq.status}
                  </span>
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 text-stone-550" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-stone-555 hover:translate-x-0.5 transition-transform" />
                  )}
                </div>
              </div>

              {/* Expansions containing Details, Bids Table OR Bidding Box */}
              {isExpanded && (
                <div className="bg-black/30 px-6 py-6 border-t border-white/[0.05] space-y-6">
                  {/* Detailed Description */}
                  <div>
                    <span className="text-[9px] text-stone-500 uppercase tracking-widest font-bold block mb-2 font-mono">Functional Description</span>
                    <p className="text-xs text-stone-300 leading-relaxed font-light bg-black/40 p-4 rounded-xl border border-white/[0.05]">
                      {rfq.description}
                    </p>
                  </div>

                  {/* Bids/Quotations Lists */}
                  <div>
                    <span className="text-[9px] text-stone-500 uppercase tracking-widest font-bold block mb-3 font-mono">
                      Received Bids & Quotation Proposals
                    </span>

                    {rfq.bids.length === 0 ? (
                      <p className="text-xs text-stone-500 italic py-3 bg-black/20 rounded-xl border border-white/[0.03] text-center font-light">
                        No quotations have been registered in this sequence.
                      </p>
                    ) : (
                      <div className="bg-black/25 border border-white/[0.04] rounded-xl overflow-hidden shadow-2xl">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-white/[0.01] text-stone-400 font-semibold border-b border-white/[0.05]">
                              <th className="p-3.5 uppercase tracking-wider text-[9px]">Vendor Name</th>
                              <th className="p-3.5 uppercase tracking-wider text-[9px]">Bid Quote</th>
                              <th className="p-3.5 uppercase tracking-wider text-[9px]">Received Time</th>
                              <th className="p-3.5 text-right uppercase tracking-wider text-[9px]">Status / Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {rfq.bids.map((bid, i) => {
                              let actionStateLabel = (
                                <span className="px-2.5 py-0.5 bg-white/[0.03] border border-white/[0.06] text-stone-400 rounded text-[9px] uppercase tracking-wider">
                                  {bid.status}
                                </span>
                              );
                              
                              if (bid.status === 'Accepted') {
                                actionStateLabel = (
                                  <span className="px-2.5 py-1 bg-emerald-950/20 text-emerald-400 border border-emerald-500/20 rounded text-[9px] uppercase tracking-wider font-semibold">
                                    Approved & Selected
                                  </span>
                                );
                              } else if (bid.status === 'Declined') {
                                actionStateLabel = (
                                  <span className="px-2.5 py-1 bg-red-950/20 text-red-400 border border-red-500/20 rounded text-[9px] uppercase tracking-wider">
                                    Declined
                                  </span>
                                );
                              }

                              const isLeadBid = bid.status === 'Pending' && rfq.status === 'Active' && userRole === 'Administrator';

                              return (
                                <tr key={i} className="border-b border-white/[0.03] hover:bg-white/[0.01] transition-colors">
                                  <td className="p-3.5 font-sans text-[#E0D8D0] flex items-center gap-2">
                                    <Building2 className="w-3.5 h-3.5 text-stone-500" />
                                    {bid.vendorName}
                                  </td>
                                  <td className="p-3.5 font-bold font-mono text-[#FF4E00] tracking-wider text-glow-orange">{bid.amount}</td>
                                  <td className="p-3.5 text-stone-400 font-mono tracking-tight">{bid.date}</td>
                                  <td className="p-3.5 text-right">
                                    {isLeadBid ? (
                                      <button
                                        onClick={() => onAwardRFQ(rfq.id, bid.vendorName)}
                                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-full text-[9px] uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_12px_rgba(16,185,129,0.3)] active:scale-95"
                                      >
                                        Award Contract
                                      </button>
                                    ) : (
                                      actionStateLabel
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Vendor quotation bidding box input forms */}
                  {userRole === 'Vendor' && rfq.status === 'Active' && (
                    <div className="bg-white/[0.01] border border-dashed border-[#FF4E00]/20 p-5 rounded-xl">
                      <h4 className="text-xs font-semibold text-[#E0D8D0] flex items-center gap-2.5 mb-3 uppercase tracking-wider">
                        <Gavel className="w-4 h-4 text-[#FF4E00]" />
                        Submit Quotation proposal as <span className="text-[#FF4E00] underline tracking-wide font-mono font-bold">{vendorCompanyName}</span>
                      </h4>
                      {alreadyBid ? (
                        <p className="text-xs text-[#FF4E00] bg-[#FF4E00]/5 p-3 rounded-xl border border-[#FF4E00]/15 tracking-wide">
                          Your enterprise has already registered a proposal quota on this contract sequence. Check review parameters.
                        </p>
                      ) : (
                        <form onSubmit={(e) => handleBidSubmit(e, rfq.id, vendorCompanyName)} className="space-y-4">
                          <div className="flex flex-col sm:flex-row gap-4">
                            <div className="flex-1">
                              <label className="block text-[9px] font-bold text-stone-400 uppercase tracking-wider mb-1.5">Direct Bid Quotation (USD)</label>
                              <div className="relative">
                                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500 w-4 h-4" />
                                <input 
                                  type="number" 
                                  value={bidAmount}
                                  onChange={(e) => setBidAmount(e.target.value)}
                                  placeholder="e.g. 42500" 
                                  required
                                  className="w-full pl-8 pr-3 py-2 bg-white/[0.02] border border-white/[0.08] rounded-xl text-xs text-[#E0D8D0] focus:ring-1 focus:ring-[#FF4E00]/40 focus:border-[#FF4E00] transition-all outline-none font-light"
                                />
                              </div>
                            </div>
                            <div className="flex items-end">
                              <button 
                                type="submit"
                                className="w-full sm:w-auto bg-[#FF4E00] hover:bg-[#ff5d12] text-black hover:text-white px-6 py-2.5 font-bold text-[10px] uppercase tracking-[0.15em] rounded-full transition-all cursor-pointer shadow-[0_4px_15px_rgba(255,78,0,0.15)] h-9 active:scale-95 whitespace-nowrap"
                              >
                                Submit Bid Queue
                              </button>
                            </div>
                          </div>
                          {successMsg && (
                            <p className="text-xs text-emerald-450 font-semibold uppercase tracking-wider font-mono animate-pulse">{successMsg}</p>
                          )}
                        </form>
                      )}
                    </div>
                  )}

                </div>
              )}

            </div>
          );
        })}
      </div>
    </div>
  );
}
