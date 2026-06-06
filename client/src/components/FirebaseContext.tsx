/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserRole, UserSession, Vendor, RFQ, PurchaseOrder, ActivityLog, RFQBid } from '../types';

interface FirebaseContextType {
  user: any | null;
  session: UserSession;
  loading: boolean;
  vendors: Vendor[];
  rfqs: RFQ[];
  orders: PurchaseOrder[];
  logs: ActivityLog[];
  signUp: (email: string, pass: string, role: UserRole) => Promise<void>;
  signIn: (email: string, pass: string) => Promise<void>;
  signOut: () => Promise<void>;
  
  // Database Operations
  addVendor: (vendor: Vendor) => Promise<void>;
  updateVendorStatus: (id: string, status: 'Verified' | 'Pending Review' | 'Flagged') => Promise<void>;
  deleteVendor: (id: string) => Promise<void>;
  addRFQ: (rfq: RFQ) => Promise<void>;
  addRFQBid: (rfqId: string, bid: RFQBid) => Promise<void>;
  awardRFQ: (rfqId: string, vendorName: string) => Promise<void>;
  updateOrderStatus: (id: string, status: 'Processing' | 'Transit Delayed' | 'In Transit' | 'Delivered') => Promise<void>;
  addInvoiceOrder: (order: PurchaseOrder) => Promise<void>;
  seedDatabase: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

const API_URL = 'http://localhost:5000/api';

// Map database status to frontend Vendor status
const mapVendor = (v: any): Vendor => ({
  id: String(v.id),
  name: v.companyName,
  category: v.category,
  gstin: v.gstNumber,
  status: v.status === 'APPROVED' ? 'Verified' : (v.status === 'REJECTED' ? 'Flagged' : 'Pending Review'),
  contact: {
    person: v.user ? `${v.user.firstName || ''} ${v.user.lastName || ''}`.trim() || 'Contact Person' : 'Contact Person',
    email: v.contactEmail || '',
    phone: v.phone || ''
  },
  score: v.rating ? Math.round(v.rating * 20) : 85
});

// Map database RFQ to frontend RFQ
const mapRFQ = (r: any): RFQ => ({
  id: `RFQ #${r.id}`,
  title: r.title,
  category: r.category,
  status: r.status === 'PUBLISHED' || r.status === 'UNDER_REVIEW' ? 'Active' : (r.status === 'APPROVED' || r.status === 'PO_GENERATED' ? 'Awarded' : (r.status === 'DRAFT' ? 'Draft' : 'Closed')),
  bidsCount: r.quotations ? r.quotations.length : 0,
  estBudget: r.items ? `$${r.items.reduce((sum: number, item: any) => sum + (item.quantity * (item.targetPrice || 0)), 0).toLocaleString()}` : '$0',
  dueDate: r.submissionDeadline ? new Date(r.submissionDeadline).toISOString().split('T')[0] : '2026-06-25',
  description: r.description || '',
  bids: r.quotations ? r.quotations.map((q: any) => ({
    vendorName: q.vendor ? q.vendor.companyName : 'Unknown Vendor',
    amount: `$${q.grandTotal.toLocaleString()}`,
    date: new Date(q.createdAt).toLocaleDateString(),
    status: q.status === 'ACCEPTED' ? 'Accepted' : (q.status === 'REJECTED' ? 'Declined' : 'Pending')
  })) : []
});

// Map database PO to frontend PurchaseOrder
const mapPO = (p: any): PurchaseOrder => ({
  id: p.poNumber || String(p.id),
  title: p.rfq ? `Contract Fulfillment for ${p.rfq.title}` : p.title || 'Purchase Order',
  vendorName: p.vendor ? p.vendor.companyName : 'Unknown Vendor',
  value: `$${p.grandTotal.toLocaleString()}`,
  status: p.status === 'DELIVERED' ? 'Delivered' : (p.status === 'CANCELLED' ? 'Transit Delayed' : 'Processing'),
  date: new Date(p.createdAt).toISOString().split('T')[0],
  items: p.rfq && p.rfq.items ? p.rfq.items.map((i: any) => ({
    name: i.itemName,
    qty: i.quantity,
    unitPrice: `$${(i.targetPrice || 100).toLocaleString()}`
  })) : []
});

// Map database ActivityLog to frontend ActivityLog
const mapLog = (l: any): ActivityLog => {
  let cat: 'success' | 'alert' | 'update' | 'mail' = 'update';
  if (l.actionType.includes('SUCCESS') || l.actionType.includes('CREATION') || l.actionType.includes('APPROVAL')) {
    cat = 'success';
  } else if (l.actionType.includes('FAIL') || l.actionType.includes('REJECT') || l.actionType.includes('ALERT')) {
    cat = 'alert';
  } else if (l.actionType.includes('EMAIL') || l.actionType.includes('INVITATION') || l.actionType.includes('SEND')) {
    cat = 'mail';
  }
  return {
    id: String(l.id),
    category: cat,
    text: l.details || '',
    boldText: l.actionType,
    recipient: l.user ? `${l.user.firstName} ${l.user.lastName}` : undefined,
    time: new Date(l.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };
};

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [session, setSession] = useState<UserSession>({ isLoggedIn: false, role: 'Administrator', email: '' });
  const [loading, setLoading] = useState(true);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  // States
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [rfqs, setRfqs] = useState<RFQ[]>([]);
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  const triggerReload = () => setReloadTrigger(prev => prev + 1);

  // 1. Session Restoration on mount
  useEffect(() => {
    const checkSession = async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`${API_URL}/auth/me`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setUser({
            uid: String(data.id),
            email: data.email,
            firstName: data.firstName,
            lastName: data.lastName,
            role: data.role,
            vendorProfileId: data.vendorProfileId
          });
          setSession({
            isLoggedIn: true,
            role: data.role === 'VENDOR' ? 'Vendor' : 'Administrator',
            email: data.email
          });
        } else {
          localStorage.removeItem('auth_token');
        }
      } catch (err) {
        console.error("Session check failure:", err);
      } finally {
        setLoading(false);
      }
    };
    checkSession();
  }, []);

  // 2. Data Fetching when logged in
  useEffect(() => {
    if (!session.isLoggedIn) return;

    const loadData = async () => {
      const token = localStorage.getItem('auth_token');
      const headers = { 'Authorization': `Bearer ${token}` };
      try {
        // 1. Vendors
        const resVendors = await fetch(`${API_URL}/vendors`, { headers });
        if (resVendors.ok) {
          const raw = await resVendors.json();
          setVendors(raw.map(mapVendor));
        }

        // 2. RFQs
        const resRfqs = await fetch(`${API_URL}/rfqs`, { headers });
        if (resRfqs.ok) {
          const raw = await resRfqs.json();
          setRfqs(raw.map(mapRFQ));
        }

        // 3. Purchase Orders
        const resOrders = await fetch(`${API_URL}/documents/purchase-orders`, { headers });
        if (resOrders.ok) {
          const raw = await resOrders.json();
          setOrders(raw.map(mapPO));
        }

        // 4. Logs
        const resLogs = await fetch(`${API_URL}/logs/logs`, { headers });
        if (resLogs.ok) {
          const raw = await resLogs.json();
          setLogs(raw.map(mapLog));
        }
      } catch (err) {
        console.error("Failed to load backend lists:", err);
      }
    };

    loadData();

    // Polling setup for active synchronisation
    const interval = setInterval(loadData, 4000);
    return () => clearInterval(interval);
  }, [session.isLoggedIn, reloadTrigger]);

  // Authentication operations
  const signUp = async (email: string, pass: string, role: UserRole) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password: pass,
          role: role === 'Vendor' ? 'VENDOR' : 'PROCUREMENT_OFFICER',
          firstName: role === 'Vendor' ? 'Vendor' : 'Admin',
          lastName: 'Partner',
          companyName: role === 'Vendor' ? `${email.split('@')[0]} Supplies Ltd` : undefined
        })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to register');
      }
      const data = await res.json();
      localStorage.setItem('auth_token', data.token);

      setUser({
        uid: String(data.user.id),
        email: data.user.email,
        firstName: data.user.firstName,
        lastName: data.user.lastName,
        role: data.user.role,
        vendorProfileId: data.user.vendorProfileId
      });

      setSession({
        isLoggedIn: true,
        role: data.user.role === 'VENDOR' ? 'Vendor' : 'Administrator',
        email: data.user.email
      });
    } catch (err) {
      console.error("Sign up failure:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, pass: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to authenticate');
      }
      const data = await res.json();
      localStorage.setItem('auth_token', data.token);

      setUser({
        uid: String(data.user.id),
        email: data.user.email,
        firstName: data.user.firstName,
        lastName: data.user.lastName,
        role: data.user.role,
        vendorProfileId: data.user.vendorProfileId
      });

      setSession({
        isLoggedIn: true,
        role: data.user.role === 'VENDOR' ? 'Vendor' : 'Administrator',
        email: data.user.email
      });
    } catch (err) {
      console.error("Sign in failure:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    localStorage.removeItem('auth_token');
    setUser(null);
    setSession({ isLoggedIn: false, role: 'Administrator', email: '' });
    setVendors([]);
    setRfqs([]);
    setOrders([]);
    setLogs([]);
  };

  // Database seed logic (since database is already populated, we load backend data)
  const seedDatabase = async () => {
    triggerReload();
  };

  // Write operations to backend endpoints
  const addVendor = async (vendor: Vendor) => {
    const token = localStorage.getItem('auth_token');
    try {
      const res = await fetch(`${API_URL}/vendors`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          companyName: vendor.name,
          category: vendor.category,
          gstNumber: vendor.gstin,
          contactEmail: vendor.contact.email,
          phone: vendor.contact.phone,
          addressLine: '123 Business Park',
          country: 'India',
          status: 'PENDING'
        })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to create vendor');
      }
      triggerReload();
    } catch (err) {
      console.error("Error adding vendor:", err);
      throw err;
    }
  };

  const updateVendorStatus = async (id: string, status: 'Verified' | 'Pending Review' | 'Flagged') => {
    const token = localStorage.getItem('auth_token');
    const mappedStatus = status === 'Verified' ? 'APPROVED' : (status === 'Flagged' ? 'REJECTED' : 'PENDING');
    try {
      const res = await fetch(`${API_URL}/vendors/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: mappedStatus })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to update vendor status');
      }
      triggerReload();
    } catch (err) {
      console.error("Error updating vendor:", err);
      throw err;
    }
  };

  const deleteVendor = async (id: string) => {
    const token = localStorage.getItem('auth_token');
    try {
      const res = await fetch(`${API_URL}/vendors/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to delete vendor');
      }
      triggerReload();
    } catch (err) {
      console.error("Error deleting vendor:", err);
      throw err;
    }
  };

  const addRFQ = async (rfq: RFQ) => {
    const token = localStorage.getItem('auth_token');
    try {
      const res = await fetch(`${API_URL}/rfqs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: rfq.title,
          description: rfq.description || 'General technical specifications and delivery schedules apply.',
          category: rfq.category,
          submissionDeadline: rfq.dueDate,
          expectedDelivery: rfq.dueDate,
          createdById: user ? parseInt(user.uid, 10) : 2, // fallback to officer id 2
          items: [
            {
              itemName: rfq.title + ' Materials',
              quantity: 1,
              unit: 'Pcs',
              targetPrice: parseFloat(rfq.estBudget.replace(/[^0-9.]/g, '')) || 1000
            }
          ],
          targetVendors: vendors.map(v => parseInt(v.id, 10)).filter(id => !isNaN(id)) // Invite all vendors by default
        })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to create RFQ');
      }
      triggerReload();
    } catch (err) {
      console.error("Error adding RFQ:", err);
      throw err;
    }
  };

  const addRFQBid = async (rfqId: string, bid: RFQBid) => {
    const token = localStorage.getItem('auth_token');
    const headers = { 'Authorization': `Bearer ${token}` };
    const rfqNumId = parseInt(rfqId.replace(/[^0-9]/g, ''), 10);
    const matchingVendor = vendors.find(v => v.name === bid.vendorName);
    const vId = matchingVendor ? parseInt(matchingVendor.id, 10) : 3;
    const amt = parseFloat(bid.amount.replace(/[^0-9.]/g, '')) || 500;

    try {
      // 1. Fetch target RFQ items to map to a valid rfqItemId
      const resRfq = await fetch(`${API_URL}/rfqs/${rfqNumId}`, { headers });
      let itemId = 1;
      if (resRfq.ok) {
        const rfqData = await resRfq.json();
        if (rfqData.items && rfqData.items.length > 0) {
          itemId = rfqData.items[0].id;
        }
      }

      // 2. Submit quotation
      const res = await fetch(`${API_URL}/quotations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          rfqId: rfqNumId,
          vendorId: vId,
          deliveryTimeline: 'Within 14 days',
          notes: 'Submitted via VendorBridge Client Console',
          items: [
            {
              rfqItemId: itemId,
              quantity: 1,
              unitPrice: amt,
              totalPrice: amt
            }
          ],
          subtotal: amt,
          taxPercentage: 18.0,
          taxAmount: amt * 0.18,
          grandTotal: amt * 1.18
        })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to submit quotation');
      }
      triggerReload();
    } catch (err) {
      console.error("Error submitting quotation:", err);
      throw err;
    }
  };

  const awardRFQ = async (rfqId: string, vendorName: string) => {
    const token = localStorage.getItem('auth_token');
    const headers = { 'Authorization': `Bearer ${token}` };
    const rfqNumId = parseInt(rfqId.replace(/[^0-9]/g, ''), 10);

    try {
      // 1. Fetch target RFQ details
      const resRfq = await fetch(`${API_URL}/rfqs/${rfqNumId}`, { headers });
      if (!resRfq.ok) {
        throw new Error('Failed to fetch RFQ details for contract award');
      }
      const rfqData = await resRfq.json();

      // 2. Locate quotation belonging to the winning vendor
      const quotation = rfqData.quotations?.find((q: any) => q.vendor && q.vendor.companyName === vendorName);
      if (!quotation) {
        throw new Error(`No quotation from vendor "${vendorName}" found for this RFQ.`);
      }

      // 3. Post approval decision to backend
      const resApproval = await fetch(`${API_URL}/approvals`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          rfqId: rfqNumId,
          selectedQuotationId: quotation.id,
          managerId: user ? parseInt(user.uid, 10) : 3, // fallback to manager id 3
          remarks: `Contract awarded to ${vendorName}`,
          status: 'APPROVED'
        })
      });
      if (!resApproval.ok) {
        const err = await resApproval.json();
        throw new Error(err.error || 'Failed to approve contract');
      }
      triggerReload();
    } catch (err) {
      console.error("Error awarding RFQ:", err);
      throw err;
    }
  };

  // Mock implementation for UI feedback (unsupported direct database operations)
  const updateOrderStatus = async (id: string, status: 'Processing' | 'Transit Delayed' | 'In Transit' | 'Delivered') => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
  };

  const addInvoiceOrder = async (order: PurchaseOrder) => {
    setOrders(prev => [order, ...prev]);
  };

  return (
    <FirebaseContext.Provider value={{
      user,
      session,
      loading,
      vendors,
      rfqs,
      orders,
      logs,
      signUp,
      signIn,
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
    }}>
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase() {
  const context = useContext(FirebaseContext);
  if (!context) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
}
