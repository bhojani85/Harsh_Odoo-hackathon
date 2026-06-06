/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  HelpCircle, 
  Send, 
  ShieldCheck, 
  FileText, 
  UserCheck, 
  Receipt, 
  Info,
  DollarSign,
  Contact,
  ClipboardCheck
} from 'lucide-react';
import { Vendor, RFQ, PurchaseOrder, ActivityLog } from '../types';

/* ==========================================
   1. CREATE RFQ MODAL
   ========================================== */
interface CreateRFQModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (rfq: RFQ) => void;
}

export function CreateRFQModal({ isOpen, onClose, onSubmit }: CreateRFQModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Industrial');
  const [budget, setBudget] = useState('');
  const [dueDate, setDueDate] = useState('2026-06-25');
  const [desc, setDesc] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !budget) return;

    const formattedBudget = budget.startsWith('$') ? budget : `$${parseFloat(budget).toLocaleString()}`;
    const generatedId = `RFQ #9${Math.floor(10 + Math.random() * 90)}`;
    
    const newRfq: RFQ = {
      id: generatedId,
      title,
      category,
      status: 'Active',
      bidsCount: 0,
      estBudget: formattedBudget,
      dueDate,
      description: desc || 'General technical specifications and delivery schedules apply.',
      bids: []
    };

    onSubmit(newRfq);
    setTitle('');
    setBudget('');
    setDesc('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
      <div className="glass rounded-2xl border border-white/[0.08] w-full max-w-md overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.9)] text-[#E0D8D0]">
        <div className="px-5 py-4 bg-white/[0.02] border-b border-white/[0.05] flex justify-between items-center">
          <h3 className="font-serif text-xs uppercase tracking-[0.18em] flex items-center gap-2.5 text-[#E0D8D0]">
            <FileText className="w-4 h-4 text-[#FF4E00]" />
            SPECIFY SECURE RFQ DEMAND
          </h3>
          <button onClick={onClose} className="rounded hover:bg-white/10 p-1 text-stone-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs bg-black/40">
          <div>
            <label className="block text-[10px] font-bold text-stone-450 uppercase tracking-wider mb-1.5">Demand Reference Title</label>
            <input 
              type="text" 
              required 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Precision Galvanised Fittings" 
              className="w-full px-3 py-2.5 bg-white/[0.02] border border-white/[0.08] rounded-xl text-xs text-[#E0D8D0] placeholder-stone-600 focus:outline-none focus:ring-1 focus:ring-[#FF4E00]/40 focus:border-[#FF4E00] transition-all font-light"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-stone-450 uppercase tracking-wider mb-1.5">Procurement Division</label>
              <select 
                value={category} 
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 bg-black border border-white/[0.08] rounded-xl text-xs text-[#E0D8D0] focus:outline-none focus:ring-1 focus:ring-[#FF4E00]/40 focus:border-[#FF4E00] transition-all font-light"
              >
                <option value="Industrial">Industrial</option>
                <option value="IT & Services">IT & Services</option>
                <option value="Eco-Stationery">Eco-Stationery</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-stone-450 uppercase tracking-wider mb-1.5">Est. Budget (USD)</label>
              <input 
                type="number" 
                required 
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="e.g. 50000" 
                className="w-full px-3 py-2.5 bg-white/[0.02] border border-white/[0.08] rounded-xl text-xs text-[#E0D8D0] placeholder-stone-600 focus:outline-none focus:ring-1 focus:ring-[#FF4E00]/40 focus:border-[#FF4E00] transition-all font-light"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-stone-450 uppercase tracking-wider mb-1.5">Closing Audited Due Date</label>
            <input 
              type="date" 
              required 
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2.5 bg-white/[0.02] border border-white/[0.08] rounded-xl text-xs text-stone-300 focus:outline-none focus:ring-1 focus:ring-[#FF4E00]/40 focus:border-[#FF4E00] transition-all font-light font-mono"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-stone-450 uppercase tracking-wider mb-1.5">Detailed Mechanical / Service Specs</label>
            <textarea 
              rows={3}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Detail precision tolerances, compliance guidelines, customs constraints..."
              className="w-full px-3 py-2.5 bg-white/[0.02] border border-white/[0.08] rounded-xl text-xs text-[#E0D8D0] placeholder-stone-600 focus:outline-none focus:ring-1 focus:ring-[#FF4E00]/40 focus:border-[#FF4E00] transition-all font-light"
            />
          </div>

          <button 
            type="submit"
            className="w-full py-3 bg-[#FF4E00] text-black hover:bg-[#ff5d12] hover:text-white font-bold rounded-full uppercase tracking-[0.18em] text-[10px] transition-all shadow-[0_4px_15px_rgba(255,78,0,0.15)] cursor-pointer mt-2"
          >
            LODGE AND BROADCAST CONTRACT DEMAND
          </button>
        </form>
      </div>
    </div>
  );
}


/* ==========================================
   2. REGISTER VENDOR MODAL
   ========================================== */
interface RegisterVendorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (vendor: Vendor) => void;
}

export function RegisterVendorModal({ isOpen, onClose, onSubmit }: RegisterVendorModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Industrial');
  const [gstin, setGstin] = useState('');
  const [person, setPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !gstin || !person || !email) return;

    const generatedId = `VND0${Math.floor(10 + Math.random() * 90)}`;
    const newVendor: Vendor = {
      id: generatedId,
      name,
      category,
      gstin,
      status: 'Pending Review',
      contact: {
        person,
        email,
        phone: phone || '+91 99000 11122'
      },
      score: 85
    };

    onSubmit(newVendor);
    
    setName('');
    setGstin('');
    setPerson('');
    setEmail('');
    setPhone('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
      <div className="glass rounded-2xl border border-white/[0.08] w-full max-w-md overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.9)] text-[#E0D8D0]">
        <div className="px-5 py-4 bg-white/[0.02] border-b border-white/[0.05] flex justify-between items-center">
          <h3 className="font-serif text-xs uppercase tracking-[0.18em] flex items-center gap-2.5 text-[#E0D8D0]">
            <UserCheck className="w-4 h-4 text-[#FF4E00]" />
            REGISTER SUPPLIER IDENTITY
          </h3>
          <button onClick={onClose} className="rounded hover:bg-white/10 p-1 text-stone-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs bg-black/40">
          <div>
            <label className="block text-[10px] font-bold text-stone-450 uppercase tracking-wider mb-1.5">Supplier Corporate Entity Name</label>
            <input 
              type="text" required value={name} onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Paramount Heavy Forge S.A." 
              className="w-full px-3 py-2.5 bg-white/[0.02] border border-white/[0.08] rounded-xl text-xs text-[#E0D8D0] placeholder-stone-600 focus:outline-none focus:ring-1 focus:ring-[#FF4E00]/40 focus:border-[#FF4E00] transition-all font-light"
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[10px] font-bold text-stone-450 uppercase tracking-wider mb-1.5">GSTIN Clearance Register</label>
              <input 
                type="text" required value={gstin} onChange={(e) => setGstin(e.target.value.toUpperCase())}
                placeholder="27AAAPG4951P1Z4" 
                className="w-full px-3 py-2.5 bg-white/[0.02] border border-white/[0.08] rounded-xl text-xs text-stone-300 focus:outline-none focus:ring-1 focus:ring-[#FF4E00]/40 focus:border-[#FF4E00] transition-all font-light font-mono uppercase"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-stone-450 uppercase tracking-wider mb-1.5">Core Industry Vertical</label>
              <select 
                value={category} onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 bg-black border border-white/[0.08] rounded-xl text-xs text-stone-300 focus:outline-none focus:ring-1 focus:ring-[#FF4E00]/40 focus:border-[#FF4E00] transition-all font-light"
              >
                <option value="Industrial">Industrial</option>
                <option value="IT & Services">IT & Services</option>
                <option value="Eco-Stationery">Eco-Stationery</option>
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-white/[0.05]">
            <h4 className="text-[10px] font-bold text-[#FF4E00] uppercase tracking-widest font-mono mb-2.5">Authorised Representative Details</h4>
            
            <div className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-bold text-stone-450 uppercase tracking-wider mb-1.5 font-mono">Signatory officer Full Name</label>
                <input 
                  type="text" required value={person} onChange={(e) => setPerson(e.target.value)}
                  placeholder="e.g. Rajesh Kumar" 
                  className="w-full px-3 py-2.5 bg-white/[0.02] border border-white/[0.08] rounded-xl text-xs text-[#E0D8D0] placeholder-stone-600 focus:outline-none focus:ring-1 focus:ring-[#FF4E00]/40 focus:border-[#FF4E00] transition-all font-light"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-stone-450 uppercase tracking-wider mb-1.5">Corporate Email Address</label>
                  <input 
                    type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="r.kumar@paramount.com" 
                    className="w-full px-3 py-2.5 bg-white/[0.02] border border-white/[0.08] rounded-xl text-xs text-[#E0D8D0] placeholder-stone-600 focus:outline-none focus:ring-1 focus:ring-[#FF4E00]/40 focus:border-[#FF4E00] transition-all font-light"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-stone-450 uppercase tracking-wider mb-1.5">Direct Voice/Com Connection</label>
                  <input 
                    type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 99011 22334" 
                    className="w-full px-3 py-2.5 bg-white/[0.02] border border-white/[0.08] rounded-xl text-xs text-stone-300 focus:outline-none focus:ring-1 focus:ring-[#FF4E00]/40 focus:border-[#FF4E00] transition-all font-light font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button 
              type="submit"
              className="w-full py-3 bg-[#FF4E00] text-black hover:bg-[#ff5d12] hover:text-white font-bold rounded-full uppercase tracking-[0.18em] text-[10px] transition-all shadow-[0_4px_15px_rgba(255,78,0,0.15)] cursor-pointer mt-2"
            >
              Verify and Register Partner profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


/* ==========================================
   3. NEW INVOICE MODAL
   ========================================== */
interface NewInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  vendors: Vendor[];
  onSubmit: (order: PurchaseOrder) => void;
}

export function NewInvoiceModal({ isOpen, onClose, vendors, onSubmit }: NewInvoiceModalProps) {
  const [partner, setPartner] = useState(vendors[0]?.name || 'Vertex Manufacturing');
  const [title, setTitle] = useState('');
  const [item, setItem] = useState('');
  const [qty, setQty] = useState('');
  const [price, setPrice] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !item || !qty || !price) return;

    const unitPriceParsed = price.startsWith('$') ? price : `$${parseFloat(price).toLocaleString()}`;
    const calculatedValue = Number(qty) * parseFloat(price);
    const valueString = `$${calculatedValue.toLocaleString()}`;
    const generatedId = `PO #45${Math.floor(55 + Math.random() * 40)}`;

    const newOrder: PurchaseOrder = {
      id: generatedId,
      title,
      vendorName: partner,
      value: valueString,
      status: 'Processing',
      date: new Date().toISOString().substring(0, 10),
      items: [
        { name: item, qty: Number(qty), unitPrice: unitPriceParsed }
      ]
    };

    onSubmit(newOrder);
    
    setTitle('');
    setItem('');
    setQty('');
    setPrice('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
      <div className="glass rounded-2xl border border-white/[0.08] w-full max-w-md overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.9)] text-[#E0D8D0]">
        <div className="px-5 py-4 bg-white/[0.02] border-b border-white/[0.05] flex justify-between items-center">
          <h3 className="font-serif text-xs uppercase tracking-[0.18em] flex items-center gap-2.5 text-[#E0D8D0]">
            <Receipt className="w-4 h-4 text-[#FF4E00]" />
            LODGE PURCHASE TRANSIT SHEET
          </h3>
          <button onClick={onClose} className="rounded hover:bg-white/10 p-1 text-stone-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs bg-black/40">
          <div>
            <label className="block text-[10px] font-bold text-stone-450 uppercase tracking-wider mb-1.5">Transit Invoice Description Name</label>
            <input 
              type="text" required value={title} onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Copper wire high conductivity coils batch B" 
              className="w-full px-3 py-2.5 bg-white/[0.02] border border-white/[0.08] rounded-xl text-xs text-[#E0D8D0] placeholder-stone-600 focus:outline-none focus:ring-1 focus:ring-[#FF4E00]/40 focus:border-[#FF4E00] transition-all font-light"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-stone-450 uppercase tracking-wider mb-1.5">Active Carrier Vendor Origin</label>
            <select 
              value={partner} onChange={(e) => setPartner(e.target.value)}
              className="w-full px-3 py-2.5 bg-black border border-white/[0.08] rounded-xl text-xs text-stone-300 focus:outline-none focus:ring-1 focus:ring-[#FF4E00]/40 focus:border-[#FF4E00] transition-all font-light"
            >
              {vendors.map((v) => (
                <option key={v.id} value={v.name}>{v.name}</option>
              ))}
            </select>
          </div>

          <div className="pt-3 border-t border-white/[0.05] space-y-3.5">
            <h4 className="text-[10px] font-bold text-[#FF4E00] uppercase tracking-widest font-mono">Invoice Ledger Items Details</h4>
            
            <div>
              <label className="block text-[10px] font-bold text-stone-450 uppercase tracking-wider mb-1.5">Cargo Item Title Specifications</label>
              <input 
                type="text" required value={item} onChange={(e) => setItem(e.target.value)}
                placeholder="e.g. Shielded Copper cables 100m" 
                className="w-full px-3 py-2.5 bg-white/[0.02] border border-white/[0.08] rounded-xl text-xs text-[#E0D8D0] placeholder-stone-600 focus:outline-none focus:ring-1 focus:ring-[#FF4E00]/40 focus:border-[#FF4E00] transition-all font-light"
              />
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[10px] font-bold text-stone-450 uppercase tracking-wider mb-1.5">Item Quantity</label>
                <input 
                  type="number" required value={qty} onChange={(e) => setQty(e.target.value)}
                  placeholder="50" 
                  className="w-full px-3 py-2.5 bg-white/[0.02] border border-white/[0.08] rounded-xl text-xs text-stone-300 focus:outline-none focus:ring-1 focus:ring-[#FF4E00]/40 focus:border-[#FF4E00] transition-all font-light font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-stone-450 uppercase tracking-wider mb-1.5">Unit Cargo Price Value (USD)</label>
                <input 
                  type="number" required value={price} onChange={(e) => setPrice(e.target.value)}
                  placeholder="250" 
                  className="w-full px-3 py-2.5 bg-white/[0.02] border border-white/[0.08] rounded-xl text-xs text-stone-300 focus:outline-none focus:ring-1 focus:ring-[#FF4E00]/40 focus:border-[#FF4E00] transition-all font-light font-mono"
                />
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button 
              type="submit"
              className="w-full py-3 bg-[#FF4E00] text-black hover:bg-[#ff5d12] hover:text-white font-bold rounded-full uppercase tracking-[0.18em] text-[10px] transition-all shadow-[0_4px_15px_rgba(255,78,0,0.15)] cursor-pointer mt-2"
            >
              LODGE AND APPEND CONTRACT TRANSACTION
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


/* ==========================================
   4. HELP & SUPPORT CENTER OVERLAY
   ========================================== */
interface HelpSupportOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HelpSupportOverlay({ isOpen, onClose }: HelpSupportOverlayProps) {
  const [msg, setMsg] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msg) return;

    setFeedback('Thank you for contacting contract support. A procurement desk officer will respond to your GSTIN node within 12 minutes.');
    setMsg('');
    setTimeout(() => {
      setFeedback('');
    }, 4500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex justify-end z-50">
      <motion.div 
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        className="w-full max-w-sm bg-[#050505] h-screen shadow-2xl border-l border-white/[0.06] flex flex-col justify-between text-[#E0D8D0]"
      >
        <div>
          {/* Header */}
          <div className="px-5 py-4 bg-white/[0.02] border-b border-white/[0.05] flex justify-between items-center animate-fade-up">
            <h3 className="font-serif text-xs uppercase tracking-widest flex items-center gap-2.5 text-[#E0D8D0]">
              <HelpCircle className="w-4 h-4 text-[#FF4E00]" />
              CONTRACT SUPPORT HELP DESK
            </h3>
            <button onClick={onClose} className="p-1 rounded hover:bg-white/10 text-stone-400 hover:text-white cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 space-y-5 text-xs tracking-wider uppercase text-stone-400 font-mono overflow-y-auto max-h-[70vh] custom-scrollbar">
            <div>
              <span className="text-[10px] text-[#FF4E00] font-bold tracking-widest block mb-4">Frequently Asked Inquiries</span>
              
              <div className="space-y-4">
                <div className="bg-white/[0.01] p-4 rounded-xl border border-white/[0.04]">
                  <h4 className="font-serif text-xs text-stone-200 uppercase tracking-widest mb-1 font-light [text-transform:none] normal-case">How is the 18% IGST calculated?</h4>
                  <p className="font-light text-stone-450 lowercase [text-transform:none] normal-case leading-relaxed mt-1">It is computed automatically for registered Indian inter-state vendor transactions and appended directly to the final system invoice receipts totals page.</p>
                </div>

                <div className="bg-white/[0.01] p-4 rounded-xl border border-white/[0.04]">
                  <h4 className="font-serif text-xs text-stone-200 uppercase tracking-widest mb-1 font-light [text-transform:none] normal-case">How can a supplier submit quotation bids?</h4>
                  <p className="font-light text-stone-450 lowercase [text-transform:none] normal-case leading-relaxed mt-1">Suppliers must authenticate using their contract email node (or instantly click "Quick Login as Vendor"). Then go to the RFQs tab, choose any "Active" spec sheet, and input their total budget proposal.</p>
                </div>

                <div className="bg-white/[0.01] p-4 rounded-xl border border-white/[0.04]">
                  <h4 className="font-serif text-xs text-stone-200 uppercase tracking-widest mb-1 font-light [text-transform:none] normal-case">Is data persistent inside this preview?</h4>
                  <p className="font-light text-stone-450 lowercase [text-transform:none] normal-case leading-relaxed mt-1">Yes. VendorBridge incorporates stateful localStorage sync which persists all registered suppliers, bids, and purchase orders across page hot-reloads.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Support Direct Messenger Box */}
        <div className="p-6 bg-white/[0.01] border-t border-white/[0.05] space-y-4">
          <span className="text-[10px] text-[#FF4E00] font-bold tracking-widest block uppercase font-mono">Secure Direct Terminal Desk Messenger</span>
          
          <form onSubmit={handleSend} className="space-y-3">
            <textarea 
              rows={2}
              required
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              placeholder="Type your contract issue, GSTIN error, or bid lock query..."
              className="w-full px-3 py-2.5 bg-white/[0.02] border border-white/[0.08] rounded-xl text-xs text-[#E0D8D0] placeholder-stone-600 focus:ring-1 focus:ring-[#FF4E00]/40 focus:border-[#FF4E00] outline-none transition-all font-light"
            />
            <button 
              type="submit"
              className="w-full py-2.5 bg-[#FF4E00] text-black hover:bg-[#ff5d12] hover:text-white font-bold rounded-full text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_4px_15px_rgba(255,78,0,0.15)]"
            >
              <Send className="w-3 h-3 stroke-[2.5]" />
              <span>Send Secure Query</span>
            </button>
          </form>

          {feedback && (
            <p className="p-3 bg-[#FF4E00]/10 text-[#FF4E00] font-semibold text-[9px] rounded-xl border border-[#FF4E00]/25 font-mono tracking-wide uppercase leading-relaxed text-center animate-pulse">
              {feedback}
            </p>
          )}
        </div>

      </motion.div>
    </div>
  );
}
