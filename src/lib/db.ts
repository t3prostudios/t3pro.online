
export interface Project {
  title: string;
  status: 'In Progress' | 'Completed' | 'Planning';
  type: 'Digital' | '3D' | 'Property' | 'AutoTech';
  lastUpdated: string;
}

export interface Asset {
  id?: string;
  fileName: string;
  watermarkedUrl: string;
  officialUrl: string;
  category: 'Digital' | '3D' | 'Property' | 'AutoTech';
  isDownloadable?: boolean;
}

export interface Invoice {
  id: string;
  amount: number;
  dueDate: string;
  status: 'Paid' | 'Pending' | 'Overdue';
  stripeLink: string;
}

export interface Appointment {
  id: string;
  serviceType: 'Yard Grooming' | 'Pressure Washing' | 'Drywall Painting' | 'Auto Detail Washing' | 'iPad Screen Repair' | '3D Drafting' | 'Photo-Realistic Renders';
  date: string;
  time: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  notes?: string;
}

export interface Client {
  id: string;
  name?: string;
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  slug: string;
  passcode: string;
  projects: Project[];
  assets: Asset[];
  invoices: Invoice[];
  appointments: Appointment[];
  isNew?: boolean;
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
    fullName: 'Jane Doe',
    email: 'jane@aetheris.com',
    phoneNumber: '555-0101',
    slug: 'aetheris-dynamics',
    passcode: '1234',
    projects: [
      { title: 'Brand Identity Overhaul', status: 'In Progress', type: 'Digital', lastUpdated: '2023-10-24' },
      { title: 'Server Maintenance', status: 'Completed', type: 'AutoTech', lastUpdated: '2023-10-15' }
    ],
    assets: [
      { id: 'ast1', fileName: 'Logo_Final_Preview.png', watermarkedUrl: 'https://picsum.photos/seed/watermark/400/300', officialUrl: 'https://picsum.photos/seed/hq/400/300', category: 'Digital', isDownloadable: false }
    ],
    invoices: [
      { id: 'inv1', amount: 1500, dueDate: '2023-11-01', status: 'Pending', stripeLink: '#' }
    ],
    appointments: [
      { id: 'ap1', serviceType: 'iPad Screen Repair', date: '2023-11-15', time: '10:00 AM', status: 'Scheduled', notes: 'Office iPad Pro 12.9" with cracked screen.' }
    ]
  }
];

export const services: Service[] = [
  // 1. Digital & Creative Studio
  { id: 'd1', category: 'Digital', title: 'Web Design & Development', price: 2500, description: 'Creating and launching professional, high-performance websites built for scale.' },
  { id: 'd2', category: 'Digital', title: 'Graphic Design', price: 500, description: 'Bespoke visual assets and custom designs for modern brand identities.' },
  { id: 'd3', category: 'Digital', title: 'Business Cards', price: 150, description: 'Professional, print-ready business card designs that leave a lasting impression.' },
  { id: 'd4', category: 'Digital', title: 'Flyers & Posters', price: 200, description: 'Eye-catching promotional materials for events, launches, or business marketing.' },
  { id: 'd5', category: 'Digital', title: 'Commercials', price: 1500, description: 'High-end video production and editing for professional advertisements.' },
  
  // 2. 3D Design & Visualization
  { id: 'v1', category: '3D', title: '3D Drafting', price: 800, description: 'Precise technical drawings and structural modeling for engineering and architecture.' },
  { id: 'v2', category: '3D', title: 'Photo-Realistic Renders', price: 1200, description: 'High-end architectural or product visualizations with hyper-realistic textures and lighting.' },

  // 3. Home & Property Maintenance
  { id: 'p1', category: 'Property', title: 'Full Service Yard Grooming', price: 150, description: 'Complete lawn care, landscaping maintenance, and estate grooming.' },
  { id: 'p2', category: 'Property', title: 'Pressure Washing', price: 250, description: 'Professional deep cleaning for exterior walls, siding, and driveways.' },
  { id: 'p3', category: 'Property', title: 'Drywall & Painting', price: 1000, description: 'Precision interior repair, drywall installation, and premium painting finishes.' },

  // 4. Auto & Tech Services
  { id: 't1', category: 'AutoTech', title: 'Car Detailing & Washing', price: 200, description: 'On-site deep cleaning and professional exterior washing for all vehicle types.' },
  { id: 't2', category: 'AutoTech', title: 'iPad Screen Repair', price: 150, description: 'Specialized high-precision glass and LCD replacement for all iPad models.' }
];

export async function getClientBySlug(slug: string) {
  return clients.find(c => c.slug === slug);
}
