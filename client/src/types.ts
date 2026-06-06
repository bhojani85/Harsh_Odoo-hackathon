/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'Administrator' | 'Vendor';

export interface UserSession {
  isLoggedIn: boolean;
  role: UserRole;
  email: string;
}

export interface VendorContact {
  person: string;
  email: string;
  phone: string;
}

export interface Vendor {
  id: string;
  name: string;
  category: string;
  gstin: string;
  status: 'Verified' | 'Pending Review' | 'Flagged';
  contact: VendorContact;
  score?: number; // performance review score out of 100
}

export interface RFQBid {
  vendorName: string;
  amount: string;
  date: string;
  status: 'Pending' | 'Accepted' | 'Declined';
}

export interface RFQ {
  id: string;
  title: string;
  category: string;
  status: 'Draft' | 'Active' | 'Awarded' | 'Closed';
  bidsCount: number;
  estBudget: string;
  dueDate: string;
  description: string;
  bids: RFQBid[];
}

export interface OrderItem {
  name: string;
  qty: number;
  unitPrice: string;
}

export interface PurchaseOrder {
  id: string;
  title: string;
  vendorName: string;
  value: string;
  status: 'Processing' | 'Transit Delayed' | 'In Transit' | 'Delivered';
  date: string;
  items: OrderItem[];
}

export interface ActivityLog {
  id: string;
  category: 'success' | 'alert' | 'update' | 'mail';
  text: string;
  boldText?: string;
  recipient?: string;
  time: string;
}
