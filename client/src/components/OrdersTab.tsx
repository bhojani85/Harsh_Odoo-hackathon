/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, 
  Truck, 
  MapPin, 
  FileCheck, 
  ChevronRight, 
  ChevronDown, 
  DollarSign, 
  Printer, 
  ShieldCheck, 
  CornerDownRight, 
  RefreshCw,
  Plus,
  Compass
} from 'lucide-react';
import { PurchaseOrder, UserRole } from '../types';

interface OrdersTabProps {
  orders: PurchaseOrder[];
  userRole: UserRole;
  onUpdateOrderStatus: (id: string, status: 'Processing' | 'Transit Delayed' | 'In Transit' | 'Delivered') => void;
  onOpenNewInvoiceModal: () => void;
}

export default function OrdersTab({
  orders,
  userRole,
  onUpdateOrderStatus,
  onOpenNewInvoiceModal
}: OrdersTabProps) {
  const [selectedOrderID, setSelectedOrderID] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const toggleSelect = (id: string) => {
    setSelectedOrderID(selectedOrderID === id ? null : id);
    setStatusMessage(null);
  };

  const calculateSubtotal = (items: Array<{ name: string; qty: number; unitPrice: string }>) => {
    return items.reduce((acc, item) => {
      const price = parseFloat(item.unitPrice.replace(/[^0-9.]/g, ''));
      return acc + (item.qty * (isNaN(price) ? 0 : price));
    }, 0);
  };

  const triggerCertify = (orderId: string) => {
    setStatusMessage(`Document VB-${orderId.replace('#', '')} successfully certified via automated email protocol!`);
    setTimeout(() => {
      setStatusMessage(null);
    }, 4000);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header view */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 glass border border-white/[0.04] p-6 rounded-2xl">
        <div>
          <h2 className="font-serif text-2xl font-light tracking-[0.2em] text-[#E0D8D0] uppercase text-glow">Purchase Orders & Invoices</h2>
          <p className="text-xs text-stone-400 mt-1 uppercase tracking-wider">Track commercial flow, shipment logs, and customs ledgers</p>
        </div>
        {userRole === 'Administrator' && (
          <button
            onClick={onOpenNewInvoiceModal}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#FF4E00] hover:bg-[#ff5d12] hover:text-white text-black text-xs font-bold uppercase tracking-wider rounded-full transition-all shadow-[0_4px_15px_rgba(255,78,0,0.15)] cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>New Invoice Log</span>
          </button>
        )}
      </div>

      {/* Orders summary banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Pending Processing', count: orders.filter(o => o.status === 'Processing').length, color: 'text-amber-500', glow: 'shadow-[0_0_10px_rgba(245,158,11,0.15)]', bg: 'bg-[#FF4E00]/5 border-amber-500/10' },
          { label: 'Transit Delayed', count: orders.filter(o => o.status === 'Transit Delayed').length, color: 'text-red-400', glow: '', bg: 'bg-red-950/20 border-red-500/10' },
          { label: 'In Transit', count: orders.filter(o => o.status === 'In Transit').length, color: 'text-stone-300', glow: '', bg: 'bg-white/[0.02] border-white/[0.04]' },
          { label: 'Fully Delivered', count: orders.filter(o => o.status === 'Delivered').length, color: 'text-emerald-400', glow: 'shadow-[0_0_10px_rgba(16,185,129,0.15)]', bg: 'bg-emerald-950/20 border-emerald-500/10' },
        ].map((statusSum, i) => (
          <div key={i} className={`glass p-4 rounded-xl border flex flex-col justify-between ${statusSum.bg} ${statusSum.glow}`}>
            <span className="text-[8px] text-stone-550 uppercase tracking-widest font-bold font-mono">{statusSum.label}</span>
            <span className={`text-2xl font-light ${statusSum.color} font-mono mt-2 tracking-tight text-glow`}>
              {statusSum.count < 10 ? `0${statusSum.count}` : statusSum.count}
            </span>
          </div>
        ))}
      </div>

      {/* Primary orders list view */}
      <div className="space-y-4">
        {orders.map((order) => {
          const isSelected = selectedOrderID === order.id;

          let statusStyle = "bg-[#FF4E00]/10 text-stone-300 border-[#FF4E00]/25";
          if (order.status === 'Transit Delayed') {
            statusStyle = "bg-red-950/20 text-red-400 border-red-500/20 animate-pulse";
          } else if (order.status === 'In Transit') {
            statusStyle = "bg-white/[0.02] text-stone-300 border-white/[0.05]";
          } else if (order.status === 'Delivered') {
            statusStyle = "bg-emerald-950/20 text-emerald-400 border-emerald-500/20";
          }

          const subtotalValue = calculateSubtotal(order.items);
          const gstTax = subtotalValue * 0.18; 
          const totalPaid = subtotalValue + gstTax;

          return (
            <div 
              key={order.id}
              className="glass shimmer-trigger border border-white/[0.04] hover:border-[#FF4E00]/25 hover:shadow-[0_12px_40px_-15px_rgba(255,78,0,0.12)] hover:-translate-y-0.5 rounded-2xl overflow-hidden transition-all duration-200"
            >
              {/* Header card drawer */}
              <div 
                onClick={() => toggleSelect(order.id)}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer select-none relative z-10"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-white/[0.02] border border-white/[0.06] rounded-xl text-stone-300 flex-shrink-0">
                    <ShoppingBag className="w-5 h-5 text-[#FF4E00]" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xs font-bold text-[#FF4E00] font-mono tracking-wider">{order.id}</span>
                      <h3 className="font-serif text-sm font-light tracking-wide text-[#E0D8D0] text-glow">{order.title}</h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-stone-450 font-mono text-[10px]">
                      <span>VENDOR // <strong className="text-stone-300 font-sans font-light">{order.vendorName}</strong></span>
                      <span>DATE // {order.date}</span>
                      <span>TOTAL // <strong className="text-stone-300 font-sans font-bold text-glow-orange">{order.value}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 justify-between sm:justify-end border-t border-white/[0.05] sm:border-none pt-3 sm:pt-0">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider border ${statusStyle}`}>
                    <Truck className="w-3.5 h-3.5 mr-2" />
                    {order.status}
                  </span>
                  {isSelected ? (
                    <ChevronDown className="w-4 h-4 text-stone-550" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-stone-555 hover:translate-x-0.5 transition-transform" />
                  )}
                </div>
              </div>

              {/* Collapsed Detailed Invoice Sheet */}
              {isSelected && (
                <div className="bg-black/35 px-6 py-6 border-t border-white/[0.05] space-y-6">
                  {/* Administrator Shipment controls */}
                  {userRole === 'Administrator' && (
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4.5 bg-white/[0.01] border border-white/[0.05] rounded-xl">
                      <div className="flex items-center gap-2 text-stone-350">
                        <Compass className="w-4 h-4 text-[#FF4E00]" />
                        <span className="text-xs font-bold uppercase tracking-wider font-mono">Logistics Navigation:</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(['Processing', 'Transit Delayed', 'In Transit', 'Delivered'] as const).map((st) => (
                          <button
                            key={st}
                            onClick={() => onUpdateOrderStatus(order.id, st)}
                            className={`px-3.5 py-1.5 rounded text-[9px] font-bold uppercase border cursor-pointer transition-all ${
                              order.status === st 
                                ? 'bg-[#FF4E00] text-black border-[#FF4E00] shadow-[0_0_10px_rgba(255,78,0,0.3)]' 
                                : 'bg-white/[0.01] hover:bg-white/[0.04] text-stone-400 border-white/[0.05]'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Commercial Invoice Template Layout */}
                  <div className="bg-black/40 border border-white/[0.04] rounded-2xl overflow-hidden relative shadow-2xl">
                    {/* Invoice watermark brand decoration */}
                    <div className="p-6 border-b border-white/[0.05] flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                      <div>
                        <span className="text-[8px] font-bold text-stone-500 uppercase tracking-widest font-mono block">CARRIER ORIGIN (BILLED FROM)</span>
                        <h4 className="font-serif text-base font-light text-[#E0D8D0] mt-1.5 text-glow">{order.vendorName}</h4>
                        <p className="text-[10px] text-stone-400 mt-1">Enterprise Registered Transit Partner</p>
                      </div>
                      <div className="md:text-right border-t border-white/[0.05] md:border-none pt-4 md:pt-0">
                        <h4 className="text-xs font-bold text-stone-300 tracking-widest font-mono uppercase">COMMERCIAL SPECS SHEET</h4>
                        <p className="text-[10px] text-stone-500 font-mono font-bold mt-1.5">LEDGER ID // VB-{order.id.replace('#', '')}</p>
                      </div>
                    </div>

                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4 border-b border-white/[0.05]">
                      <div>
                        <span className="text-[8px] font-bold text-stone-500 uppercase tracking-widest font-mono block">DELIVERY HUB DESTINATION</span>
                        <h4 className="text-xs text-stone-300 font-bold mt-1.5">VendorBridge Logistics Compound</h4>
                        <p className="text-[10px] text-stone-500 mt-1">Dock Yard Slipway 12A, International Transit Harbor</p>
                      </div>
                      <div>
                        <span className="text-[8px] font-bold text-stone-500 uppercase tracking-widest font-mono block">CLEARANCE METHOD</span>
                        <h4 className="text-xs text-[#FF4E00] font-bold mt-1.5">Inter-State GST Registered Transfer</h4>
                        <p className="text-[10px] text-stone-500 mt-1">ISO Certificate Secured / 18% Outflow Ledger</p>
                      </div>
                    </div>

                    {/* Statement Line items */}
                    <div className="p-6">
                      <span className="text-[9px] font-bold text-stone-400 uppercase tracking-widest font-mono block mb-3">Line Expense Items</span>
                      <div className="border border-white/[0.04] rounded-xl overflow-hidden">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-white/[0.01] text-stone-450 font-bold border-b border-white/[0.05]">
                              <th className="p-3 uppercase tracking-wider text-[9px] text-stone-400">Requirement Specification Item</th>
                              <th className="p-3 text-center uppercase tracking-wider text-[9px] text-stone-400">Unit Price</th>
                              <th className="p-3 text-center w-16 uppercase tracking-wider text-[9px] text-stone-400">Qty</th>
                              <th className="p-3 text-right uppercase tracking-wider text-[9px] text-stone-400">Subtotal</th>
                            </tr>
                          </thead>
                          <tbody>
                            {order.items.map((lineItem, idx) => {
                              const singleVal = parseFloat(lineItem.unitPrice.replace(/[^0-9.]/g, ''));
                              const subAmt = lineItem.qty * (isNaN(singleVal) ? 0 : singleVal);
                              return (
                                <tr key={idx} className="border-b last:border-b-0 border-white/[0.03] hover:bg-white/[0.01] transition-colors">
                                  <td className="p-3 text-stone-300 font-light">{lineItem.name}</td>
                                  <td className="p-3 text-center font-mono text-stone-400">{lineItem.unitPrice}</td>
                                  <td className="p-3 text-center font-mono font-medium text-stone-400">{lineItem.qty}</td>
                                  <td className="p-3 text-right font-mono font-bold text-stone-300">${subAmt.toLocaleString()}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Tax aggregate totals footer summary */}
                    <div className="bg-white/[0.01] p-6 border-t border-white/[0.05] grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center gap-2.5 text-stone-400 max-w-sm">
                        <ShieldCheck className="w-4 h-4 text-[#FF4E00] flex-shrink-0" />
                        <span className="text-[10px] text-stone-500 font-light leading-relaxed uppercase tracking-wider">
                          This receipt has been securely audited and certified by internal tax compilers.
                        </span>
                      </div>
                      <div className="space-y-2 text-xs text-right font-mono md:pl-24">
                        <div className="flex justify-between">
                          <span className="text-stone-500">RAW TRANSACTION:</span>
                          <span className="font-semibold text-stone-300">${subtotalValue.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-stone-500">IGST TRANSIT DUTY (18%):</span>
                          <span className="font-semibold text-stone-300">${gstTax.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-white/[0.05] font-bold text-sm">
                          <span className="text-stone-300 font-serif font-light">TOTAL LEDGER:</span>
                          <span className="text-[#FF4E00] tracking-wider text-glow-orange">${totalPaid.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Certify Status Alert messages */}
                  {statusMessage && (
                    <motion.div 
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3 bg-[#FF4E00]/10 border border-[#FF4E00]/25 text-[#FF4E00] text-xs font-mono font-bold rounded-xl tracking-wide uppercase text-center animate-pulse"
                    >
                      [SYSTEM MESSAGE] {statusMessage}
                    </motion.div>
                  )}

                  {/* Print / Lodgement buttons */}
                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      onClick={() => window.print()}
                      className="flex items-center gap-2 px-4.5 py-2 border border-white/[0.08] hover:bg-white/[0.03] text-stone-300 rounded-full text-[10px] uppercase tracking-wider font-semibold hover:border-white/[0.15] transition-all cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5 text-stone-400" />
                      <span>Print Document</span>
                    </button>
                    <button
                      onClick={() => triggerCertify(order.id)}
                      className="flex items-center gap-2 px-5 py-2 bg-[#FF4E00] text-black hover:bg-[#ff5d12] hover:text-white rounded-full text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer shadow-[0_4px_15px_rgba(255,78,0,0.15)]"
                    >
                      <FileCheck className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>Certify Receipt Ledger</span>
                    </button>
                  </div>

                </div>
              )}

            </div>
          );
        })}
      </div>
    </div>
  );
}
