/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FilePlus, 
  UserPlus, 
  Receipt, 
  Clock, 
  Users, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  Mail, 
  FileText, 
  Star, 
  ChevronRight,
  Info,
  Sparkles
} from 'lucide-react';
import { RFQ, Vendor, PurchaseOrder, ActivityLog } from '../types';

interface DashboardTabProps {
  vendors: Vendor[];
  rfqs: RFQ[];
  orders: PurchaseOrder[];
  logs: ActivityLog[];
  onCreateRFQClick: () => void;
  onRegisterVendorClick: () => void;
  onCreateInvoiceClick: () => void;
  onViewAllToolsClick: () => void;
  onReviewVendorScore: (vendorName: string, score: number) => void;
}

export default function DashboardTab({
  vendors,
  rfqs,
  orders,
  logs,
  onCreateRFQClick,
  onRegisterVendorClick,
  onCreateInvoiceClick,
  onViewAllToolsClick,
  onReviewVendorScore
}: DashboardTabProps) {
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [rateQuality, setRateQuality] = useState(5);
  const [rateDelivery, setRateDelivery] = useState(4);
  const [ratePrice, setRatePrice] = useState(5);
  const [reviewedSuccess, setReviewedSuccess] = useState(false);

  // Derive simple metrics from dynamic state
  const pendingApprovalsCount = rfqs.filter(r => r.status === 'Active').length + 1; 
  const activeRfqsCount = rfqs.length; 
  const totalSpend = orders.reduce((acc, current) => {
    const val = parseFloat(current.value.replace(/[^0-9.]/g, ''));
    return acc + (isNaN(val) ? 0 : val);
  }, 0);

  const formattedSpend = (totalSpend / 1000).toFixed(1) + 'k';

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const totalScore = Math.floor(((rateQuality + rateDelivery + ratePrice) / 15) * 100);
    onReviewVendorScore('Horizon Logistics', totalScore);
    
    setReviewedSuccess(true);
    setTimeout(() => {
      setShowReviewModal(false);
      setReviewedSuccess(false);
    }, 2000);
  };

  const handleDownloadLog = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["Activity ID,Category,Action,Timestamp"].join("\n") + "\n"
      + logs.map(l => `${l.id},${l.category},"${l.boldText || ''} ${l.text} ${l.recipient || ''}",${l.time}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "vendorbridge_procurement_history.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Hero Analytics Section */}
      <section>
        <div className="mb-6 flex justify-between items-end">
          <div>
            <h2 className="font-serif text-2xl font-light tracking-[0.2em] text-[#E0D8D0] uppercase text-glow flex items-center gap-2">
              <span>Operational Intel</span>
              <Sparkles className="w-4 h-4 text-[#FF4E00] animate-pulse" />
            </h2>
            <p className="text-xs text-stone-400 mt-1 uppercase tracking-wider">Atmospheric Supply Ledger // Cycle Q3 2026</p>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-[10px] font-mono text-stone-500 whitespace-nowrap">
            <span className="flex items-center gap-1.5 uppercase font-bold tracking-wider">
              <span className="w-2 h-2 rounded-full bg-emerald-500 pulse-emerald" />
              GMT Live Audit Node
            </span>
            <span>
              COORDINATES // 64.9631° N
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Pending Approvals */}
          <div className="glass shimmer-trigger p-6 rounded-2xl border border-white/[0.04] hover:border-[#FF4E00]/25 hover:-translate-y-1 hover:shadow-[0_12px_40px_-15px_rgba(255,78,0,0.12)] transition-all duration-300 relative group overflow-hidden">
            <div className="flex justify-between items-start mb-4">
              <span className="p-2 bg-white/[0.02] border border-white/[0.06] rounded-xl text-[#FF4E00] group-hover:text-white transition-colors duration-300">
                <Clock className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" />
              </span>
              <span className="bg-[#FF4E00]/10 border border-[#FF4E00]/20 text-[#FF4E00] px-3 py-0.5 rounded text-[9px] font-bold uppercase tracking-[0.15em] animate-pulse">
                Action Required
              </span>
            </div>
            <p className="text-[10px] font-bold text-stone-400 uppercase tracking-[0.15em]">Pending Demands</p>
            <p className="text-4xl font-light text-[#E0D8D0] mt-2 font-mono tracking-tight text-glow group-hover:text-white transition-colors duration-350">
              {String(pendingApprovalsCount).padStart(2, '0')}
            </p>
            <div className="mt-4 pt-4 border-t border-white/[0.05] flex items-center text-[10px] text-stone-400 font-mono tracking-wider">
              <Clock className="w-3.5 h-3.5 mr-2 text-[#FF4E00]" />
              CLOSE OF PLAY DEADLINE
            </div>
          </div>

          {/* Card 2: Active RFQs */}
          <div className="glass shimmer-trigger p-6 rounded-2xl border border-white/[0.04] hover:border-stone-400/20 hover:-translate-y-1 hover:shadow-[0_12px_40px_-15px_rgba(255,255,255,0.03)] transition-all duration-300 relative group overflow-hidden">
            <div className="flex justify-between items-start mb-4">
              <span className="p-2 bg-white/[0.02] border border-white/[0.06] rounded-xl text-stone-350 group-hover:text-white transition-colors duration-300">
                <FileText className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" />
              </span>
              <span className="bg-white/[0.04] border border-white/[0.08] text-stone-300 px-3 py-0.5 rounded text-[9px] font-bold uppercase tracking-[0.12em]">
                Live Broadcaster
              </span>
            </div>
            <p className="text-[10px] font-bold text-stone-400 uppercase tracking-[0.15em]">Active Demands (RFQs)</p>
            <p className="text-4xl font-light text-[#E0D8D0] mt-2 font-mono tracking-tight text-glow group-hover:text-white transition-colors duration-350">
              {String(activeRfqsCount).padStart(2, '0')}
            </p>
            <div className="mt-4 pt-4 border-t border-white/[0.05] flex items-center text-[10px] text-stone-400 font-mono tracking-wider">
              <Users className="w-3.5 h-3.5 mr-2 text-[#FF4E00]" />
              {vendors.length} REGISTERED SUPPLIERS
            </div>
          </div>

          {/* Card 3: Recent Orders / Spend */}
          <div className="glass shimmer-trigger p-6 rounded-2xl border border-white/[0.04] hover:border-[#FF4E00]/25 hover:-translate-y-1 hover:shadow-[0_12px_40px_-15px_rgba(255,78,0,0.12)] transition-all duration-300 relative group overflow-hidden">
            <div className="flex justify-between items-start mb-4">
              <span className="p-2 bg-white/[0.02] border border-white/[0.06] rounded-xl text-[#FF4E00] group-hover:text-white transition-colors duration-300">
                <Receipt className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" />
              </span>
              <span className="bg-[#FF4E00]/10 border border-[#FF4E00]/20 text-[#FF4E00] px-3 py-0.5 rounded text-[9px] font-bold uppercase tracking-[0.12em]">
                Processing
              </span>
            </div>
            <p className="text-[10px] font-bold text-stone-400 uppercase tracking-[0.15em]">Aggregated Spend</p>
            <p className="text-4xl font-light text-[#E0D8D0] mt-2 font-mono tracking-tight text-glow group-hover:text-white transition-colors duration-350">
              ${formattedSpend}
            </p>
            <div className="mt-4 pt-4 border-t border-white/[0.05] flex items-center text-[10px] text-stone-400 font-mono tracking-wider">
              <TrendingUp className="w-3.5 h-3.5 mr-2 text-[#FF4E00]" />
              OUTFLOW TREND ACTIVE // +12%
            </div>
          </div>
        </div>
      </section>

      {/* Split layout for dashboard widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-6">
        
        {/* Main interactive actions column */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Quick Actions Card */}
          <div className="glass rounded-2xl overflow-hidden border border-white/[0.05]">
            <div className="px-6 py-4 bg-white/[0.02] border-b border-white/[0.05] flex justify-between items-center">
              <h3 className="font-serif text-sm font-light tracking-wider text-stone-200">Terminal Directives</h3>
              <button 
                onClick={onViewAllToolsClick} 
                className="text-xs font-medium text-[#FF4E00] hover:underline uppercase tracking-widest text-[10px]"
              >
                Access Modules
              </button>
            </div>
            
            <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-5">
              {/* Action 1 */}
              <button 
                onClick={onCreateRFQClick}
                className="flex flex-col items-center justify-center p-6 rounded-xl border border-white/[0.04] bg-white/[0.01] hover:border-[#FF4E00]/30 hover:bg-white/[0.03] transition-all group cursor-pointer active:scale-95"
              >
                <div className="p-3 bg-white/[0.02] border border-white/[0.08] rounded-2xl text-[#FF4E00] shadow-[0_0_15px_rgba(255,78,0,0.1)] group-hover:scale-115 transition-transform mb-4">
                  <FilePlus className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-[#E0D8D0] uppercase tracking-wider">Issue Demand</span>
                <p className="text-[9px] text-stone-500 mt-1 uppercase tracking-wide">Publish RFQ Specs</p>
              </button>

              {/* Action 2 */}
              <button 
                onClick={onRegisterVendorClick}
                className="flex flex-col items-center justify-center p-6 rounded-xl border border-white/[0.04] bg-white/[0.01] hover:border-[#FF4E00]/30 hover:bg-white/[0.03] transition-all group cursor-pointer active:scale-95"
              >
                <div className="p-3 bg-white/[0.02] border border-white/[0.08] rounded-2xl text-stone-300 group-hover:scale-115 transition-transform mb-4">
                  <UserPlus className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-[#E0D8D0] uppercase tracking-wider">Enlist Partner</span>
                <p className="text-[9px] text-stone-500 mt-1 uppercase tracking-wide">Register Supplier</p>
              </button>

              {/* Action 3 */}
              <button 
                onClick={onCreateInvoiceClick}
                className="flex flex-col items-center justify-center p-6 rounded-xl border border-white/[0.04] bg-white/[0.01] hover:border-[#FF4E00]/30 hover:bg-white/[0.03] transition-all group cursor-pointer active:scale-95"
              >
                <div className="p-3 bg-white/[0.02] border border-white/[0.08] rounded-2xl text-[#FF4E00] shadow-[0_0_15px_rgba(255,78,0,0.1)] group-hover:scale-115 transition-transform mb-4">
                  <Receipt className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-[#E0D8D0] uppercase tracking-wider">Log Ledger</span>
                <p className="text-[9px] text-stone-500 mt-1 uppercase tracking-wide">Compile Invoice</p>
              </button>
            </div>
          </div>

          {/* Bento Style Feature Card */}
          <div className="relative overflow-hidden rounded-2xl min-h-[224px] bg-black text-white flex items-center shadow-2xl border border-white/[0.05] group">
            <div className="z-20 px-8 py-6 max-w-lg">
              <span className="bg-[#FF4E00]/10 border border-[#FF4E00]/30 text-[#FF4E00] text-[9px] uppercase font-bold tracking-[0.25em] px-3 py-1 rounded-full mb-3 inline-block">
                EVALUATION PROTOCOL
              </span>
              <h3 className="font-serif text-2xl font-light text-glow text-stone-200 mb-2 leading-tight">Supplier Performance Index</h3>
              <p className="text-xs text-stone-400 mb-5 font-light leading-relaxed">
                Appraise compliance parameters and delivery logs for Tier 1 active carriers like <span className="font-bold text-[#E0D8D0]">Horizon Logistics</span>.
              </p>
              <button 
                onClick={() => setShowReviewModal(true)}
                className="bg-[#FF4E00] text-black hover:bg-[#ff5d12] hover:text-white px-6 py-2.5 rounded-full text-[10px] uppercase tracking-[0.2em] font-semibold transition-all shadow-[0_4px_20px_rgba(255,78,0,0.2)] active:scale-95 hover:scale-105 cursor-pointer"
              >
                Launch Audit
              </button>
            </div>
            {/* Dark elegant gradient cover */}
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/85 to-transparent z-10" />
            <img 
              className="absolute inset-0 w-full h-full object-cover opacity-50 grayscale contrast-125 transition-transform duration-700 group-hover:scale-105" 
              alt="Immersive quiet modern corporate interior"
              src="https://images.unsplash.com/photo-1506259091721-347e791bab0f?auto=format&fit=crop&q=80&w=1024&h=768"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Spent Frequency Tracker */}
          <div className="glass border border-white/[0.05] rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h4 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Atmosphere Allocation Outflow</h4>
                <p className="text-[9px] text-stone-500 mt-1 uppercase tracking-wider">Bespoke distribution by industrial categories</p>
              </div>
              <span className="text-[9px] text-[#FF4E00] font-mono tracking-widest font-bold bg-[#FF4E00]/10 border border-[#FF4E00]/25 px-2.5 py-0.5 rounded">VERIFIED SECURED</span>
            </div>
            
            {/* Visual vector bar chart representational graph */}
            <div className="pt-4 pb-2 flex items-end justify-between h-28 gap-4">
              {[
                { label: 'Industrial Materials', pct: '85%', color: 'bg-[#FF4E00]', val: '$242k' },
                { label: 'Custom Consulting', pct: '40%', color: 'bg-stone-350', val: '$110k' },
                { label: 'Green Energy', pct: '25%', color: 'bg-[#FF4E00]/60', val: '$32k' },
                { label: 'Security Support', pct: '15%', color: 'bg-stone-500', val: '$18k' },
                { label: 'Active Transit', pct: '55%', color: 'bg-white/10 border border-white/20', val: '$145k' },
              ].map((bar, i) => (
                <div key={i} className="flex-1 flex flex-col items-center group">
                  <div className="w-full bg-white/[0.02] rounded-t h-20 flex items-end relative overflow-hidden border border-white/[0.03]">
                    <div className={`w-full ${bar.color} rounded-t transition-all duration-1000`} style={{ height: bar.pct }} />
                    <span className="absolute inset-x-0 bottom-1.5 opacity-0 group-hover:opacity-100 text-[8px] text-[#050505] font-mono font-bold text-center transition-opacity">
                      {bar.pct}
                    </span>
                  </div>
                  <span className="text-[9px] text-stone-400 font-light mt-2.5 truncate w-full text-center">
                    {bar.label.split(' ')[0]}
                  </span>
                  <span className="text-[8px] text-stone-500 font-mono tracking-wider">
                    {bar.val}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activities Timeline (Right Column) */}
        <div className="lg:col-span-4">
          <div className="glass border border-white/[0.05] rounded-2xl overflow-hidden shadow-2xl h-full flex flex-col justify-between">
            <div>
              <div className="px-5 py-4 bg-white/[0.02] border-b border-white/[0.05]">
                <h3 className="font-serif text-sm font-light tracking-wider text-stone-200 uppercase">Chronicle Feed</h3>
              </div>

              <div className="p-5 space-y-6">
                {logs.slice(0, 5).map((log, index) => {
                  let icon = <CheckCircle2 className="w-3.5 h-3.5 text-[#FF4E00]" />;
                  let bgCol = "bg-[#FF4E00]/10 border border-[#FF4E00]/25 text-[#FF4E00]";
                  if (log.category === 'alert') {
                    icon = <AlertCircle className="w-3.5 h-3.5 text-stone-400" />;
                    bgCol = "bg-white/[0.03] border border-white/[0.08] text-stone-300";
                  } else if (log.category === 'update') {
                    icon = <Clock className="w-3.5 h-3.5 text-stone-400" />;
                    bgCol = "bg-white/[0.03] border border-white/[0.08] text-stone-300";
                  } else if (log.category === 'mail') {
                    icon = <Mail className="w-3.5 h-3.5 text-[#FF4E00]" />;
                    bgCol = "bg-[#FF4E00]/10 border border-[#FF4E00]/25 text-[#FF4E00]";
                  }

                  return (
                    <motion.div 
                      key={log.id} 
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex gap-4 relative"
                    >
                      {/* Line connector */}
                      {index < Math.min(logs.length, 5) - 1 && (
                        <div className="absolute left-[15px] top-8 bottom-[-24px] w-[1px] bg-white/[0.05]" />
                      )}
                      
                      <div className={`w-8 h-8 rounded-full ${bgCol} flex items-center justify-center flex-shrink-0 z-10 shadow-lg text-xs`}>
                        {icon}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] text-stone-300 leading-relaxed font-light">
                          {log.boldText && (
                            <span className="font-semibold text-[#E0D8D0] mr-1">{log.boldText}</span>
                          )}
                          {log.text}{' '}
                          {log.recipient && (
                            <span className="text-[#FF4E00] hover:underline cursor-pointer">
                              {log.recipient}
                            </span>
                          )}
                        </p>
                        <p className="text-[9px] text-stone-500 mt-1 font-mono tracking-tighter uppercase">{log.time}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <div className="p-4 bg-white/[0.01] border-t border-white/[0.05] text-center">
              <button 
                onClick={handleDownloadLog}
                className="text-xs font-semibold text-[#FF4E00]/90 hover:text-[#FF4E00] hover:underline font-mono tracking-wider uppercase text-[9px] cursor-pointer"
              >
                DOWNLOAD DIRECTORY RECORDS (.CSV)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Embedded Rating Modal for "Horizon Logistics" per spec */}
      <AnimatePresence>
        {showReviewModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass rounded-2xl border border-white/[0.08] w-full max-w-md overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.9)] text-[#E0D8D0]"
            >
              <div className="p-5 bg-white/[0.02] border-b border-white/[0.05] flex justify-between items-center">
                <h3 className="font-serif text-sm tracking-widest text-[#E0D8D0] uppercase flex items-center gap-2">
                  <Star className="w-4 h-4 text-[#FF4E00] fill-[#FF4E00] animate-pulse" />
                  PARTNER AUDIT PROTOCOL
                </h3>
                <button 
                  onClick={() => setShowReviewModal(false)}
                  className="text-stone-400 hover:text-[#E0D8D0] text-xs font-semibold px-2 cursor-pointer"
                >
                  CLOSE
                </button>
              </div>

              <form onSubmit={handleReviewSubmit} className="p-6 space-y-6 bg-black/40">
                <p className="text-xs text-stone-400 leading-relaxed font-light">
                  Input performance coefficients for <span className="font-bold text-[#E0D8D0]">Horizon Logistics</span>. Submitted metrics recalibrate Tier 1 indices permanently.
                </p>

                {/* Metric 1 */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Transit Timeliness</label>
                    <span className="text-xs font-mono font-bold text-[#FF4E00]">{rateDelivery} // 05</span>
                  </div>
                  <input 
                    type="range" min="1" max="5" 
                    value={rateDelivery} 
                    onChange={(e) => setRateDelivery(Number(e.target.value))}
                    className="w-full accent-[#FF4E00]" 
                  />
                </div>

                {/* Metric 2 */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-stone-400">QC Compliancy Index</label>
                    <span className="text-xs font-mono font-bold text-[#FF4E00]">{rateQuality} // 05</span>
                  </div>
                  <input 
                    type="range" min="1" max="5" 
                    value={rateQuality} 
                    onChange={(e) => setRateQuality(Number(e.target.value))}
                    className="w-full accent-[#FF4E00]" 
                  />
                </div>

                {/* Metric 3 */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Commercial Negotiation Coeff.</label>
                    <span className="text-xs font-mono font-bold text-[#FF4E00]">{ratePrice} // 05</span>
                  </div>
                  <input 
                    type="range" min="1" max="5" 
                    value={ratePrice} 
                    onChange={(e) => setRatePrice(Number(e.target.value))}
                    className="w-full accent-[#FF4E00]" 
                  />
                </div>

                {reviewedSuccess ? (
                  <div className="p-3.5 bg-[#FF4E00]/10 border border-[#FF4E00]/30 text-[#FF4E00] text-xs rounded-xl text-center font-bold tracking-wider uppercase font-mono animate-pulse">
                    [COMPILING SUBMISSION...]
                  </div>
                ) : (
                  <button
                    type="submit"
                    className="w-full py-3 bg-[#FF4E00] text-black hover:bg-[#ff5d12] hover:text-white text-xs font-bold uppercase tracking-[0.2em] rounded-full transition-all shadow-[0_4px_15px_rgba(255,78,0,0.2)] cursor-pointer"
                  >
                    Commit Evaluation
                  </button>
                )}
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
