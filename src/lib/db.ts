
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
  { id: 'd1', category: 'Digital', title: 'Web Design & Development', price: 1500, description: 'Creating and launching professional websites.' }
];

export async function getClientBySlug(slug: string) {
  return clients.find(c => c.slug === slug);
}
