
export interface Project {
  title: string;
  status: 'In Progress' | 'Completed' | 'Planning';
  type: 'Digital' | '3D' | 'Property' | 'AutoTech';
  lastUpdated: string;
}

export interface Asset {
  fileName: string;
  downloadUrl: string;
  category: 'Digital' | '3D' | 'Property' | 'AutoTech';
}

export interface Invoice {
  amount: number;
  dueDate: string;
  status: 'Paid' | 'Pending' | 'Overdue';
  stripeLink: string;
}

export interface Appointment {
  id: string;
  serviceType: 'Yard Grooming' | 'Pressure Washing' | 'Drywall Painting' | 'Auto Detail Washing' | 'Apple Product Repairs';
  date: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
}

export interface Client {
  id: string;
  name: string;
  slug: string;
  passcode: string;
  projects: Project[];
  assets: Asset[];
  invoices: Invoice[];
  appointments: Appointment[];
}

export interface Service {
  id: string;
  category: 'Digital' | '3D' | 'Property' | 'AutoTech';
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
      { title: 'Brand Identity Overhaul', status: 'In Progress', type: 'Digital', lastUpdated: '2023-10-24' },
      { title: 'Server Maintenance', status: 'Completed', type: 'AutoTech', lastUpdated: '2023-10-15' }
    ],
    assets: [
      { fileName: 'Logo_Final_V1.png', downloadUrl: '#', category: 'Digital' },
      { fileName: 'Stationery_Mockup.pdf', downloadUrl: '#', category: 'Digital' }
    ],
    invoices: [
      { amount: 1500, dueDate: '2023-11-01', status: 'Pending', stripeLink: '#' }
    ],
    appointments: [
      { id: 'ap1', serviceType: 'Apple Product Repairs', date: '2023-11-15', status: 'Scheduled' }
    ]
  },
  {
    id: '2',
    name: 'Blackwood Estates',
    slug: 'blackwood-estates',
    passcode: '5678',
    projects: [
      { title: 'Deck Reconstruction', status: 'In Progress', type: 'Property', lastUpdated: '2023-10-20' }
    ],
    assets: [
      { fileName: 'Deck_Blueprint.pdf', downloadUrl: '#', category: 'Property' }
    ],
    invoices: [
      { amount: 4500, dueDate: '2023-10-15', status: 'Paid', stripeLink: '#' }
    ],
    appointments: [
      { id: 'ap2', serviceType: 'Yard Grooming', date: '2023-10-28', status: 'Completed' }
    ]
  },
  {
    id: '3',
    name: 'Carbon Customs',
    slug: 'carbon-customs',
    passcode: '9999',
    projects: [
      { title: 'Fleet Tuning', status: 'Planning', type: 'AutoTech', lastUpdated: '2023-10-22' }
    ],
    assets: [],
    invoices: [],
    appointments: []
  }
];

export const services: Service[] = [
  { id: 'd1', category: 'Digital', title: 'Web Design & Development', price: 1500, description: 'Creating and launching professional, responsive websites tailored to your brand.' },
  { id: 'd2', category: 'Digital', title: 'Graphic Design', price: 500, description: 'Custom visuals and branding assets for modern businesses.' },
  { id: 'd3', category: 'Digital', title: 'Business Cards', price: 150, description: 'Professional, print-ready business card designs.' },
  { id: 'd4', category: 'Digital', title: 'Flyers & Posters', price: 200, description: 'Promotional materials for events or business marketing.' },
  { id: 'd5', category: 'Digital', title: 'Commercials', price: 2000, description: 'Video production and editing for high-impact advertisements.' },
  { id: 'v1', category: '3D', title: '3D Drafting', price: 800, description: 'Technical drawings and structural modeling for engineering and architecture.' },
  { id: 'v2', category: '3D', title: 'Photo-Realistic Renders', price: 1200, description: 'High-end architectural or product visualizations with lifelike quality.' },
  { id: 'p1', category: 'Property', title: 'Full Service Yard Grooming', price: 100, description: 'Complete lawn care and landscaping maintenance for your property.' },
  { id: 'p2', category: 'Property', title: 'Pressure Washing', price: 250, description: 'Deep cleaning for exterior walls, siding, and driveways.' },
  { id: 'p3', category: 'Property', title: 'Drywall & Painting', price: 1500, description: 'Interior repair, installation, and professional painting finishes.' },
  { id: 'a1', category: 'AutoTech', title: 'Car Detailing & Washing', price: 150, description: 'Deep cleaning and meticulous exterior washing for your vehicle.' },
  { id: 'a2', category: 'AutoTech', title: 'iPad Screen Repair', price: 120, description: 'Specialized glass and LCD replacement for iPad tablets.' }
];

export async function getClientBySlug(slug: string) {
  return clients.find(c => c.slug === slug);
}

export async function getServices() {
  return services;
}
