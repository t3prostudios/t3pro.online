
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
  serviceType: 'Yard Grooming' | 'Pressure Washing' | 'Drywall Painting' | 'Auto Detail Washing' | 'Apple Product Repairs';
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
      { id: 'ap1', serviceType: 'Apple Product Repairs', date: '2023-11-15', time: '10:00 AM', status: 'Scheduled', notes: 'Main office iMac screen flickering.' }
    ]
  }
];

export const services: Service[] = [
  // Digital
  { id: 'd1', category: 'Digital', title: 'Web & Mobile Development', price: 2500, description: 'High-end digital infrastructure built for scale and performance.' },
  { id: 'd2', category: 'Digital', title: 'Brand Identity Design', price: 1200, description: 'Complete visual language and strategic market positioning.' },
  { id: 'd3', category: 'Digital', title: 'SEO & Digital Marketing', price: 800, description: 'Strategic growth and search engine visibility optimization.' },
  
  // 3D Design
  { id: 'v1', category: '3D', title: 'Architectural Visualization', price: 1800, description: 'Hyper-realistic 3D renders for property development and marketing.' },
  { id: 'v2', category: '3D', title: 'Product Prototyping', price: 950, description: 'Digital modeling and 3D printing preparation for hardware.' },
  { id: 'v3', category: '3D', title: 'Character Design', price: 1100, description: 'Bespoke character modeling and rigging for digital media.' },

  // Property
  { id: 'p1', category: 'Property', title: 'Estate Maintenance', price: 350, description: 'Professional lawn grooming and exterior property care.' },
  { id: 'p2', category: 'Property', title: 'Interior Refinement', price: 1500, description: 'Precision drywall repair, painting, and architectural finishing.' },
  { id: 'p3', category: 'Property', title: 'Landscape Architecture', price: 2200, description: 'Complete outdoor environment design and execution.' },

  // Auto & Tech
  { id: 't1', category: 'AutoTech', title: 'Mobile Auto Detail', price: 250, description: 'On-site high-end automotive cleaning and protection.' },
  { id: 't2', category: 'AutoTech', title: 'IT Infrastructure Repair', price: 400, description: 'Specialized repair services for Apple products and network hardware.' },
  { id: 't3', category: 'AutoTech', title: 'Smart Home Integration', price: 600, description: 'Seamless automation of property security, lighting, and HVAC.' }
];

export async function getClientBySlug(slug: string) {
  return clients.find(c => c.slug === slug);
}
