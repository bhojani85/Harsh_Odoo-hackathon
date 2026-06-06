/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Bell, 
  LayoutDashboard, 
  Handshake, 
  FileText, 
  ShoppingBag, 
  User, 
  HelpCircle,
  Globe,
  Trash2,
  RefreshCw,
  LogOut,
  Sparkles,
  ClipboardList
} from 'lucide-react';

import { UserRole, UserSession, Vendor, RFQ, PurchaseOrder, ActivityLog, RFQBid } from './types';
import { INITIAL_VENDORS, INITIAL_RFQS, INITIAL_ORDERS, INITIAL_LOGS } from './initialData';

// Modular Tab Screens
import LoginScreen from './components/LoginScreen';
import DashboardTab from './components/DashboardTab';
import VendorsTab from './components/VendorsTab';
import RFQsTab from './components/RFQsTab';
import OrdersTab from './components/OrdersTab';
import ProfileTab from './components/ProfileTab';

// Modal helpers
import { 
  CreateRFQModal, 
  RegisterVendorModal, 
  NewInvoiceModal, 
  HelpSupportOverlay 
} from './components/Modals';

import { useFirebase } from './components/FirebaseContext';

export default function App() {
  const {
    user,
    session,
    loading,
    vendors,
    rfqs,
    orders,
    logs,
    signOut,
    addVendor,
    updateVendorStatus,
    deleteVendor,
    addRFQ,
    addRFQBid,
    awardRFQ,
    updateOrderStatus,
    addInvoiceOrder,
    seedDatabase
  } = useFirebase();

  const [activeTab, setActiveTab] = useState<'Dashboard' | 'Vendors' | 'RFQs' | 'Orders' | 'Profile'>('Dashboard');
  const [lang, setLang] = useState('EN');
  
  // Modal toggle hooks
  const [createRFQModalOpen, setCreateRFQModalOpen] = useState(false);
  const [registerVendorModalOpen, setRegisterVendorModalOpen] = useState(false);
  const [newInvoiceModalOpen, setNewInvoiceModalOpen] = useState(false);
  const [supportOverlayOpen, setSupportOverlayOpen] = useState(false);
  
  // Custom Toast/Notification Feedback
  const [toast, setToast] = useState<string | null>(null);

  // Auto-seed database if user logs in to a fresh, empty Firebase instance
  useEffect(() => {
    if (user && vendors.length === 0 && rfqs.length === 0 && orders.length === 0 && logs.length === 0 && !loading) {
      seedDatabase();
    }
  }, [user, vendors, rfqs, orders, logs, loading]);

  /* ==========================================
     2. ACTION HELPER HANDLERS
     ========================================== */
  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  const handleLogin = (role: UserRole, email: string) => {
    // Handled natively by Firebase Auth inside LoginScreen
  };

  const handleLogout = async () => {
    try {
      await signOut();
      showToast('Secure session terminated successfully.');
    } catch (err: any) {
      showToast(`Sign out failure: ${err?.message || err}`);
    }
  };

  const handleAddVendor = async (vendor: Vendor) => {
    try {
      await addVendor(vendor);
      showToast(`Vendor ${vendor.name} successfully registered. Pending review.`);
    } catch (err: any) {
      showToast(`Failed to add vendor: ${err?.message || err}`);
    }
  };

  const handleUpdateVendorStatus = async (id: string, status: 'Verified' | 'Pending Review' | 'Flagged') => {
    try {
      await updateVendorStatus(id, status);
      showToast(`Compliance status updated.`);
    } catch (err: any) {
      showToast(`Failed to update status: ${err?.message || err}`);
    }
  };

  const handleDeleteVendor = async (id: string) => {
    try {
      await deleteVendor(id);
      showToast(`Supplier records purged.`);
    } catch (err: any) {
      showToast(`Failed to purge records: ${err?.message || err}`);
    }
  };

  const handleAddRFQ = async (rfq: RFQ) => {
    try {
      await addRFQ(rfq);
      showToast(`RFQ ${rfq.id} broadcasted to secure supply channels.`);
    } catch (err: any) {
      showToast(`Failed to draft RFQ: ${err?.message || err}`);
    }
  };

  const handleAddRFQBid = async (rfqId: string, bid: RFQBid) => {
    try {
      await addRFQBid(rfqId, bid);
      showToast(`Bid quote registered from ${bid.vendorName}.`);
    } catch (err: any) {
      showToast(`Failed to submit bid: ${err?.message || err}`);
    }
  };

  const handleAwardRFQ = async (rfqId: string, vendorName: string) => {
    try {
      await awardRFQ(rfqId, vendorName);
      showToast(`Contract ${rfqId} awarded to ${vendorName}. Purchase Order generated.`);
    } catch (err: any) {
      showToast(`Award failure: ${err?.message || err}`);
    }
  };

  const handleUpdateOrderStatus = async (id: string, status: 'Processing' | 'Transit Delayed' | 'In Transit' | 'Delivered') => {
    try {
      await updateOrderStatus(id, status);
      showToast(`Purchase Order ${id} changed to: ${status}`);
    } catch (err: any) {
      showToast(`Failed to update status: ${err?.message || err}`);
    }
  };

  const handleAddInvoiceOrder = async (order: PurchaseOrder) => {
    try {
      await addInvoiceOrder(order);
      showToast(`Direct invoice ledger ${order.id} registered.`);
    } catch (err: any) {
      showToast(`Failed to register invoice: ${err?.message || err}`);
    }
  };

  const handleReviewVendorScore = async (vendorName: string, calculatedScore: number) => {
    const targetVendor = vendors.find(v => v.name === vendorName);
    if (!targetVendor) return;

    try {
      const { doc, updateDoc, setDoc } = await import('firebase/firestore');
      const { db } = await import('./firebase');
      await updateDoc(doc(db, 'vendors', targetVendor.id), { score: calculatedScore });
      
      const newLog = {
        id: `log-${Date.now()}`,
        category: 'success' as const,
        text: `performance score re-assessed to ${calculatedScore}/100:`,
        boldText: `Review Complete`,
        recipient: vendorName,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      await setDoc(doc(db, 'activityLogs', newLog.id), newLog);

      showToast(`Supplier ${vendorName} re-rated: ${calculatedScore}/100.`);
    } catch (err: any) {
      showToast(`Failed to submit rating: ${err?.message || err}`);
    }
  };

  const handleResetData = async () => {
    try {
      await seedDatabase();
      showToast('All database records re-seeded to default corporate values.');
    } catch (err: any) {
      showToast(`Verification reset failed: ${err?.message || err}`);
    }
  };

  const handleToggleLang = () => {
    const nextLang = lang === 'EN' ? 'HI' : lang === 'HI' ? 'ES' : 'EN';
    setLang(nextLang);
    showToast(`Display translation switched to: ${nextLang}`);
  };

  /* Loading State Overlay Screen */
  if (loading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center p-8 bg-[#050505] text-[#E0D8D0] relative overflow-hidden">
        <div className="atmosphere" />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center z-10 space-y-6"
        >
          <div className="relative inline-flex items-center justify-center">
            <span className="w-16 h-16 rounded bg-[#FF4E00]/10 border border-[#FF4E00]/40 flex items-center justify-center text-[#FF4E00] font-bold text-3xl font-mono shadow-[0_0_30px_rgba(255,78,0,0.2)] animate-pulse">V</span>
            <div className="absolute inset-0 rounded-full border border-dashed border-[#FF4E00]/30 animate-spin" style={{ animationDuration: '8s' }} />
          </div>
          <div className="space-y-2">
            <h1 className="font-serif text-lg tracking-[0.3em] font-light text-glow text-[#E0D8D0]">VENDORBRIDGE</h1>
            <p className="text-[10px] font-mono text-stone-500 uppercase tracking-[0.2em] animate-pulse">Establishing Secure Atmosphere Connectors...</p>
          </div>
        </motion.div>
      </div>
    );
  }

  /* ==========================================
     3. RENDER LAYOUT
     ========================================== */
  if (!session.isLoggedIn) {
    return (
      <LoginScreen 
        onLogin={handleLogin}
        onRequestAccess={() => alert('Access Request Lodged! The procurement board will review your legal entity details and respond by email within 24 hours.')}
        onOpenHelp={() => setSupportOverlayOpen(true)}
        onToggleLang={handleToggleLang}
        currentLang={lang}
      />
    );
  }

  // Active view router matching selected bottom tab
  const renderTabContent = () => {
    switch (activeTab) {
      case 'Dashboard':
        return (
          <DashboardTab 
            vendors={vendors}
            rfqs={rfqs}
            orders={orders}
            logs={logs}
            onCreateRFQClick={() => setCreateRFQModalOpen(true)}
            onRegisterVendorClick={() => setRegisterVendorModalOpen(true)}
            onCreateInvoiceClick={() => setNewInvoiceModalOpen(true)}
            onViewAllToolsClick={() => {
              setActiveTab('RFQs');
              showToast('Active procurement modules loaded.');
            }}
            onReviewVendorScore={handleReviewVendorScore}
          />
        );
      case 'Vendors':
        return (
          <VendorsTab 
            vendors={vendors}
            onAddVendor={handleAddVendor}
            onUpdateVendorStatus={handleUpdateVendorStatus}
            onDeleteVendor={handleDeleteVendor}
            onOpenRegisterModal={() => setRegisterVendorModalOpen(true)}
          />
        );
      case 'RFQs':
        return (
          <RFQsTab 
            rfqs={rfqs}
            userRole={session.role}
            userEmail={session.email}
            onAddRFQBid={handleAddRFQBid}
            onAwardRFQ={handleAwardRFQ}
            onOpenCreateRFQModal={() => setCreateRFQModalOpen(true)}
          />
        );
      case 'Orders':
        return (
          <OrdersTab 
            orders={orders}
            userRole={session.role}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onOpenNewInvoiceModal={() => setNewInvoiceModalOpen(true)}
          />
        );
      case 'Profile':
        return (
          <ProfileTab 
            userRole={session.role}
            userEmail={session.email}
            onLogout={handleLogout}
            onRoleToggle={async () => {
              const nextRole: UserRole = session.role === 'Administrator' ? 'Vendor' : 'Administrator';
              if (user) {
                try {
                  const { doc, updateDoc } = await import('firebase/firestore');
                  const { db } = await import('./firebase');
                  await updateDoc(doc(db, 'users', user.uid), { role: nextRole });
                  showToast(`Swapped view profile to ${nextRole} in Firestore successfully.`);
                } catch (e: any) {
                  showToast(`Flipped role failed: ${e?.message || e}`);
                }
              } else {
                showToast(`Role swap bypassed.`);
              }
            }}
            onResetData={handleResetData}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between pb-24 text-[#E0D8D0] bg-[#050505] selection:bg-[#FF4E00]/30 selection:text-white relative overflow-hidden">
      
      {/* Immersive Atmosphere Underlay */}
      <div className="atmosphere">
        <div className="atmosphere-orb-1" />
        <div className="atmosphere-orb-2" />
        <div className="atmosphere-orb-3" />
        {/* Subtle decorative glowing particles */}
        <div className="sparkle-particle" style={{ top: '15%', left: '25%', animationDelay: '0s' }} />
        <div className="sparkle-particle" style={{ top: '45%', left: '80%', animationDelay: '2.4s' }} />
        <div className="sparkle-particle" style={{ top: '75%', left: '15%', animationDelay: '4.8s' }} />
        <div className="sparkle-particle" style={{ top: '30%', left: '60%', animationDelay: '1.2s' }} />
        <div className="sparkle-particle" style={{ top: '85%', left: '72%', animationDelay: '5.6s' }} />
      </div>
      
      {/* 1. TOP APP BAR (SHELL) */}
      <header className="fixed top-0 left-0 w-full z-45 bg-[#050505]/40 backdrop-blur-xl border-b border-white/[0.05] shadow-[0_4px_30px_rgba(0,0,0,0.6)] transition-all duration-200">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-14 flex justify-between items-center relative z-10">
          
          <div className="flex items-center gap-3">
            {/* Log out Back trigger to return to mock login for seamless exploration */}
            <button 
              onClick={handleLogout}
              title="Return to login screen"
              className="p-1.5 rounded-full hover:bg-white/5 text-[#E0D8D0]/80 hover:text-white transition-colors flex items-center justify-center cursor-pointer active:scale-95"
            >
              <ArrowLeft className="w-5 h-5 text-[#FF4E00]" />
            </button>
            <div className="flex items-center gap-2 select-none">
              <span className="w-6 h-6 rounded-md bg-[#FF4E00] text-white flex items-center justify-center font-bold text-xs font-mono select-none shadow-[0_0_10px_rgba(255,78,0,0.4)]">V</span>
              <h1 className="font-serif text-base tracking-[0.2em] font-light text-[#E0D8D0] text-glow">VENDORBRIDGE</h1>
            </div>
            
            {/* Active Workspace Identity Label */}
            <span className="hidden sm:inline-block ml-4 text-[10px] bg-white/[0.03] text-stone-300 px-3.5 py-1 rounded-full border border-white/[0.05] font-mono tracking-wider">
              SCOPE // <strong className="text-[#FF4E00] font-sans tracking-tight">{session.role.toUpperCase()}</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Direct testing warning indicator */}
            <span className="text-[9px] bg-[#FF4E00]/10 border border-[#FF4E00]/25 text-[#FF4E00] px-3 py-0.5 rounded font-bold font-mono tracking-[0.15em] flex items-center gap-1.5 shadow-[0_0_12px_rgba(255,78,0,0.1)]">
              <Sparkles className="w-3 h-3 text-[#FF4E00] animate-pulse" />
              SYSTEM OPERATIONAL
            </span>

            {/* Notifications Bell */}
            <button 
              onClick={() => showToast('Secure audit event logs are active. Real-time changes append to timeline.')}
              className="relative p-2 rounded-full hover:bg-white/5 text-[#E0D8D0]/80 hover:text-white transition-all cursor-pointer active:scale-95"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-600 rounded-full border border-[#050505] animate-pulse" />
            </button>
          </div>

        </div>
      </header>

      {/* 2. MAIN WORKSPACE SCROLL CONTENT CONTAINER */}
      <main className="pt-20 px-4 md:px-8 max-w-7xl mx-auto w-full flex-grow relative z-10 transition-all">
        {renderTabContent()}
      </main>

      {/* 3. FLOATING FIXED BOTTOM ACTION BAR NAVIGATION */}
      <nav className="fixed bottom-0 left-0 w-full z-45 bg-[#050505]/60 backdrop-blur-2xl border-t border-white/[0.05] shadow-[0_-8px_32px_rgba(0,0,0,0.8)] h-16 flex items-center">
        <div className="max-w-md mx-auto w-full flex justify-around items-center px-4 relative z-10">
          
          {/* Nav Tab 1: Dashboard */}
          <button 
            onClick={() => setActiveTab('Dashboard')}
            className={`flex flex-col items-center justify-center transition-all cursor-pointer py-1 ${
              activeTab === 'Dashboard' 
                ? 'text-[#FF4E00] scale-105 font-medium text-glow-orange' 
                : 'text-stone-400 hover:text-[#E0D8D0]'
            }`}
          >
            <LayoutDashboard className="w-5 h-5 transition-transform duration-200" />
            <span className="text-[9px] mt-1 tracking-[0.15em] font-light uppercase">Intel</span>
          </button>

          {/* Nav Tab 2: Vendors */}
          <button 
            onClick={() => setActiveTab('Vendors')}
            className={`flex flex-col items-center justify-center transition-all cursor-pointer py-1 ${
              activeTab === 'Vendors' 
                ? 'text-[#FF4E00] scale-105 font-medium text-glow-orange' 
                : 'text-stone-400 hover:text-[#E0D8D0]'
            }`}
          >
            <Handshake className="w-5 h-5 transition-transform duration-200" />
            <span className="text-[9px] mt-1 tracking-[0.15em] font-light uppercase">Partners</span>
          </button>

          {/* Nav Tab 3: RFQs */}
          <button 
            onClick={() => setActiveTab('RFQs')}
            className={`flex flex-col items-center justify-center transition-all cursor-pointer py-1 ${
              activeTab === 'RFQs' 
                ? 'text-[#FF4E00] scale-105 font-medium text-glow-orange' 
                : 'text-stone-400 hover:text-[#E0D8D0]'
            }`}
          >
            <FileText className="w-5 h-5 transition-transform duration-200" />
            <span className="text-[9px] mt-1 tracking-[0.15em] font-light uppercase">Demands</span>
          </button>

          {/* Nav Tab 4: Orders */}
          <button 
            onClick={() => setActiveTab('Orders')}
            className={`flex flex-col items-center justify-center transition-all cursor-pointer py-1 ${
              activeTab === 'Orders' 
                ? 'text-[#FF4E00] scale-105 font-medium text-glow-orange' 
                : 'text-stone-400 hover:text-[#E0D8D0]'
            }`}
          >
            <ShoppingBag className="w-5 h-5 transition-transform duration-200" />
            <span className="text-[9px] mt-1 tracking-[0.15em] font-light uppercase">Ledgers</span>
          </button>

          {/* Nav Tab 5: Profile */}
          <button 
            onClick={() => setActiveTab('Profile')}
            className={`flex flex-col items-center justify-center transition-all cursor-pointer py-1 ${
              activeTab === 'Profile' 
                ? 'text-[#FF4E00] scale-105 font-medium text-glow-orange' 
                : 'text-stone-400 hover:text-[#E0D8D0]'
            }`}
          >
            <User className="w-5 h-5 transition-transform duration-200" />
            <span className="text-[9px] mt-1 tracking-[0.15em] font-light uppercase">Access</span>
          </button>

        </div>
      </nav>

      {/* 4. DUAL FIXED OVERLAID HEADLESS UTILS (HELP & LANG) IN THE FOOTER MARGINS */}
      <div className="fixed bottom-20 right-4 flex gap-4 md:gap-6 z-30 pointer-events-auto">
        <button 
          onClick={() => setSupportOverlayOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/[0.08] shadow-lg text-xs text-[#E0D8D0]/80 hover:text-white hover:border-[#FF4E00]/30 transition-all active:scale-95 cursor-pointer"
        >
          <HelpCircle className="w-3.5 h-3.5 text-[#FF4E00]" />
          <span className="font-medium text-[9px] uppercase tracking-wider">Support</span>
        </button>
        <button 
          onClick={handleToggleLang}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/[0.08] shadow-lg text-xs text-[#E0D8D0]/80 hover:text-white hover:border-[#FF4E00]/30 transition-all active:scale-95 cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5 text-stone-400" />
          <span className="font-medium text-[9px] uppercase tracking-wider">{lang}</span>
        </button>
      </div>

      {/* 5. LIVE ANIMATED EVENT TOAST */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 inset-x-4 md:left-8 md:right-auto max-w-sm glass text-[#E0D8D0] text-xs px-4 py-3.5 rounded-xl shadow-2xl z-50 flex items-center justify-between border border-white/[0.08]"
          >
            <span>{toast}</span>
            <button 
              onClick={() => setToast(null)}
              className="text-[#FF4E00] font-bold hover:underline ml-4 uppercase tracking-wider text-[10px] cursor-pointer"
            >
              OK
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 6. POPUP MODALS AND FORM OVERLAYS CONTAINER */}
      <CreateRFQModal 
        isOpen={createRFQModalOpen}
        onClose={() => setCreateRFQModalOpen(false)}
        onSubmit={handleAddRFQ}
      />

      <RegisterVendorModal 
        isOpen={registerVendorModalOpen}
        onClose={() => setRegisterVendorModalOpen(false)}
        onSubmit={handleAddVendor}
      />

      <NewInvoiceModal 
        isOpen={newInvoiceModalOpen}
        onClose={() => setNewInvoiceModalOpen(false)}
        vendors={vendors}
        onSubmit={handleAddInvoiceOrder}
      />

      <HelpSupportOverlay 
        isOpen={supportOverlayOpen}
        onClose={() => setSupportOverlayOpen(false)}
      />

    </div>
  );
}
