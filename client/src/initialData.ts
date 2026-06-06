/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Vendor, RFQ, PurchaseOrder, ActivityLog } from './types';

export const INITIAL_VENDORS: Vendor[] = [
  {
    id: 'VND001',
    name: 'Vertex Manufacturing',
    category: 'Industrial',
    gstin: '27AAACV4120L1Z5',
    status: 'Verified',
    contact: {
      person: 'Arjun Mehta',
      email: 'a.mehta@vertexmfg.in',
      phone: '+91 98200 12345'
    },
    score: 92
  },
  {
    id: 'VND002',
    name: 'Sapphire IT Services',
    category: 'IT & Services',
    gstin: '29BBBFS1245G2Z6',
    status: 'Pending Review',
    contact: {
      person: 'Priya Desai',
      email: 'p.desai@sapphireit.com',
      phone: '+91 88799 55566'
    },
    score: 84
  },
  {
    id: 'VND003',
    name: 'GreenLeaf Supplies',
    category: 'Eco-Stationery',
    gstin: '07CCCLS8890K3Z7',
    status: 'Flagged',
    contact: {
      person: 'Karan Singh',
      email: 'support@greenleaf.in',
      phone: '+91 76660 11223'
    },
    score: 58
  },
  {
    id: 'VND004',
    name: 'Global Tech Solutions',
    category: 'Industrial',
    gstin: '29GGGTS9911A1ZA',
    status: 'Verified',
    contact: {
      person: 'Tina Alva',
      email: 'tina@globaltech.com',
      phone: '+91 99011 22334'
    },
    score: 95
  },
  {
    id: 'VND005',
    name: 'Apex Industrial',
    category: 'Industrial',
    gstin: '27APXID4895C2Z4',
    status: 'Verified',
    contact: {
      person: 'Rohit Joshi',
      email: 'r.joshi@apexind.co.in',
      phone: '+91 99300 48951'
    },
    score: 89
  },
  {
    id: 'VND006',
    name: 'SkyHigh Parts',
    category: 'Industrial',
    gstin: '07SKHPT2233M1ZS',
    status: 'Flagged',
    contact: {
      person: 'Mark Falcon',
      email: 'm.falcon@skyhigh.com',
      phone: '+1 312 555 0192'
    },
    score: 42
  }
];

export const INITIAL_RFQS: RFQ[] = [
  {
    id: 'RFQ #882',
    title: 'Custom Precision Moldings & Brackets',
    category: 'Industrial',
    status: 'Awarded',
    bidsCount: 3,
    estBudget: '$45,000',
    dueDate: '2026-06-05',
    description: 'High-density plastic injections with secondary anodizing. Batch of 12,000 units.',
    bids: [
      {
        vendorName: 'Acme Components Ltd.',
        amount: '$48,000',
        date: '2026-06-03 11:20',
        status: 'Declined'
      },
      {
        vendorName: 'Global Tech Solutions',
        amount: '$44,500',
        date: '2026-06-04 10:45',
        status: 'Accepted'
      },
      {
        vendorName: 'Vertex Manufacturing',
        amount: '$46,200',
        date: '2026-06-04 15:30',
        status: 'Declined'
      }
    ]
  },
  {
    id: 'RFQ #890',
    title: 'Secure Enterprise Core Networking Switchboards',
    category: 'IT & Services',
    status: 'Active',
    bidsCount: 2,
    estBudget: '$120,000',
    dueDate: '2026-06-15',
    description: 'Procurement of layered network routers, fiber modules, and secure redundant links for campus-wide expansion.',
    bids: [
      {
        vendorName: 'Apex Industrial',
        amount: '$118,000',
        date: '2026-06-05 16:30',
        status: 'Pending'
      },
      {
        vendorName: 'Global Logistics S.A.',
        amount: '$125,000',
        date: '2026-06-05 18:15',
        status: 'Pending'
      }
    ]
  },
  {
    id: 'RFQ #912',
    title: 'Eco-Friendly Administrative Office Supplies',
    category: 'Eco-Stationery',
    status: 'Active',
    bidsCount: 1,
    estBudget: '$15,000',
    dueDate: '2026-06-25',
    description: 'Recycled notebooks, degradable pens, organic packaging envelopes, and eco-certified whiteboards.',
    bids: [
      {
        vendorName: 'GreenLeaf Supplies',
        amount: '$14,200',
        date: '2026-06-05 09:12',
        status: 'Pending'
      }
    ]
  },
  {
    id: 'RFQ #920',
    title: 'Heavy Industry Castings & Hydraulic Pistons',
    category: 'Industrial',
    status: 'Draft',
    bidsCount: 0,
    estBudget: '$85,000',
    dueDate: '2026-07-10',
    description: 'High-alloy manganese steel castings according to provided CAD blueprints in technical annex.',
    bids: []
  }
];

export const INITIAL_ORDERS: PurchaseOrder[] = [
  {
    id: 'PO #4552',
    title: 'Raw Aluminum Ingots Grade-A Delivery',
    vendorName: 'Vertex Manufacturing',
    value: '$84,900',
    status: 'Transit Delayed',
    date: '2026-06-06',
    items: [
      { name: 'Grade-A Aluminum Ingots', qty: 50, unitPrice: '$1,500' },
      { name: 'Freight and Customs Lodgment', qty: 1, unitPrice: '$9,900' }
    ]
  },
  {
    id: 'PO #4553',
    title: 'Enterprise Laptop Deployment Tier 1',
    vendorName: 'Sapphire IT Services',
    value: '$142,500',
    status: 'Processing',
    date: '2026-06-04',
    items: [
      { name: 'SecureCore 15" Developer Laptops', qty: 75, unitPrice: '$1,800' },
      { name: 'System Imaging & Setup Fee', qty: 75, unitPrice: '$100' }
    ]
  },
  {
    id: 'PO #4501',
    title: 'Recycled Bound File Folders Batch A',
    vendorName: 'GreenLeaf Supplies',
    value: '$8,200',
    status: 'Delivered',
    date: '2026-05-30',
    items: [
      { name: 'Recycled Pocket Folders (1000 Pack)', qty: 10, unitPrice: '$750' },
      { name: 'Direct Green Logistics Express', qty: 1, unitPrice: '$700' }
    ]
  },
  {
    id: 'PO #4554',
    title: 'Raw Copper Cable Bundles high-voltage',
    vendorName: 'Global Tech Solutions',
    value: '$44,500',
    status: 'In Transit',
    date: '2026-06-06',
    items: [
      { name: 'Shielded Copper Conduit', qty: 100, unitPrice: '$400' },
      { name: 'Delivery Surcharge', qty: 1, unitPrice: '$4,500' }
    ]
  }
];

export const INITIAL_LOGS: ActivityLog[] = [
  {
    id: 'log-1',
    category: 'success',
    text: 'awarded to',
    boldText: 'RFQ #882',
    recipient: 'Global Tech Solutions',
    time: '10:45 AM Today'
  },
  {
    id: 'log-2',
    category: 'update',
    text: 'status changed to',
    boldText: 'PO #4552',
    recipient: 'Transit Delayed',
    time: '08:15 AM Today'
  },
  {
    id: 'log-3',
    category: 'mail',
    text: 'received for RFQ #890 from',
    boldText: 'Quote Received',
    recipient: 'Apex Industrial',
    time: 'Yesterday, 16:30'
  },
  {
    id: 'log-4',
    category: 'alert',
    text: 'SkyHigh Parts missing VAT certification.',
    boldText: 'Compliance Alert',
    time: 'Aug 24, 11:20 AM'
  }
];
