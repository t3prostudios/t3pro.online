
export interface Project {
  title: string;
  status: 'In Progress' | 'Completed' | 'Planning';
  type: 'Creative' | 'Home' | 'Auto' | 'Tech';
  lastUpdated: string;
}

export interface Asset {
  fileName: string;
  downloadUrl: string;
  category: string;
}

export interface Invoice {
  amount: number;
  dueDate: string;
  status: 'Paid' | 'Pending' | 'Overdue';
  stripeLink: string;
}

export interface Client {
  id: string;
  name: string;
  slug: string;
  passcode: string;
  projects: Project[];
  assets: Asset[];
  invoices: Invoice[];
}

export interface Service {
  id: string;
  category: 'Creative' | 'Home' | 'Auto' | 'Tech';
  title: string;
  price: number;
  description: string;
}

export const clients: Client[] = [
  {
    id: '1',
    name: 'Aetheris Dynamics',
    slug: 'aetheris-dynamics',
    passcode: '1234',
    projects: [
      { title: 'Brand Identity Overhaul', status: 'In Progress', type: 'Creative', lastUpdated: '2023-10-24' },
      { title: 'Server Maintenance', status: 'Completed', type: 'Tech', lastUpdated: '2023-10-15' }
    ],
    assets: [
      { fileName: 'Logo_Final_V1.png', downloadUrl: '#', category: 'Creative' },
      { fileName: 'Stationery_Mockup.pdf', downloadUrl: '#', category: 'Creative' }
    ],
    invoices: [
      { amount: 1500, dueDate: '2023-11-01', status: 'Pending', stripeLink: '#' }
    ]
  },
  {
    id: '2',
    name: 'Blackwood Estates',
    slug: 'blackwood-estates',
    passcode: '5678',
    projects: [
      { title: 'Deck Reconstruction', status: 'In Progress', type: 'Home', lastUpdated: '2023-10-20' }
    ],
    assets: [
      { fileName: 'Deck_Blueprint.pdf', downloadUrl: '#', category: 'Home' }
    ],
    invoices: [
      { amount: 4500, dueDate: '2023-10-15', status: 'Paid', stripeLink: '#' }
    ]
  },
  {
    id: '3',
    name: 'Carbon Customs',
    slug: 'carbon-customs',
    passcode: '9999',
    projects: [
      { title: 'Fleet Tuning', status: 'Planning', type: 'Auto', lastUpdated: '2023-10-22' }
    ],
    assets: [],
    invoices: []
  }
];

export const services: Service[] = [
  { id: 's1', category: 'Creative', title: '3D Architectural Visualization', price: 1200, description: 'High-end 3D renders for modern residential and commercial properties.' },
  { id: 's2', category: 'Home', title: 'Professional Pressure Washing', price: 250, description: 'Industrial grade cleaning for driveways, siding, and decks.' },
  { id: 's3', category: 'Auto', title: 'Ceramic Coating & Detailing', price: 800, description: 'Premium surface protection with long-lasting gloss and hydrophobic properties.' },
  { id: 's4', category: 'Tech', title: 'Micro-Soldering Repair', price: 150, description: 'Precision repair for mobile logic boards and circuit components.' },
  { id: 's5', category: 'Creative', title: 'Premium Branding Package', price: 2500, description: 'Complete identity system including logo, typography, and strategy.' },
  { id: 's6', category: 'Home', title: 'Smart Home Integration', price: 450, description: 'Seamless control for lighting, climate, and security systems.' }
];

export async function getClientBySlug(slug: string) {
  return clients.find(c => c.slug === slug);
}

export async function getServices() {
  return services;
}
