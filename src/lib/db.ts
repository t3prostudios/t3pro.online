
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
  detailedDescription: string;
  features: string[];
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
  { 
    id: 'd1', 
    category: 'Digital', 
    title: 'Web Design & Development', 
    price: 2500, 
    description: 'High-performance websites built for scale.',
    detailedDescription: 'Our web design service focuses on creating blazingly fast, SEO-optimized, and conversion-focused digital experiences. We leverage modern frameworks like Next.js and robust platforms like Shopify to ensure your online presence is both powerful and maintainable.',
    features: ['Custom UI/UX Design', 'Next.js & React Development', 'Responsive Performance', 'SEO Strategy', 'Ongoing Support']
  },
  { 
    id: 'd2', 
    category: 'Digital', 
    title: 'Graphic Design', 
    price: 500, 
    description: 'Bespoke visual assets and brand identities.',
    detailedDescription: 'Elevate your brand with our custom graphic design services. We craft unique visual languages that resonate with your target audience, from logo development to full brand identity systems and social media kits.',
    features: ['Logo & Branding', 'Social Media Assets', 'Custom Illustrations', 'Print & Digital Layouts']
  },
  { 
    id: 'd6', 
    category: 'Digital', 
    title: 'Brand Design', 
    price: 3500, 
    description: 'Comprehensive brand strategy, identity, and visual design.',
    detailedDescription: 'Our Brand Design service is a three-pillar approach to building a professional market presence.\n\n1. Brand Strategy (The Foundation): Before designing, we define the "soul" of the brand through Market Research, Target Audience personas, and a clear Brand Purpose & Mission.\n\n2. Brand Identity (The Personality): We craft the verbal side of the brand, including Brand Naming, punchy Taglines, and a consistent Tone of Voice.\n\n3. Visual Identity (The Face): The sensory experience of the brand, featuring a complete Logo Suite (primary, mark, and wordmark), psychology-backed Color Palettes, and Typography guidelines.',
    features: ['Market Research & Strategy', 'Brand Naming & Messaging', 'Complete Logo Suite', 'Typography & Color Systems', 'Imagery & Pattern Guidelines']
  },
  { 
    id: 'd3', 
    category: 'Digital', 
    title: 'Business Cards', 
    price: 150, 
    description: 'Print-ready designs that leave an impression.',
    detailedDescription: 'Make a lasting first impression with professional, high-end business card designs. We focus on premium typography, layout, and finish specifications to ensure your card stands out in any setting.',
    features: ['Premium Typography', 'Matte/Glossy Finish Options', 'Foil Pressing Specs', 'Print-Ready Exports']
  },
  { 
    id: 'd4', 
    category: 'Digital', 
    title: 'Flyers & Posters', 
    price: 200, 
    description: 'Promotional materials for any scale.',
    detailedDescription: 'High-impact promotional materials for events, business launches, or marketing campaigns. Our designs are optimized for both large-scale physical printing and digital distribution across social platforms.',
    features: ['High-Res CMYK Files', 'Social Media Versions', 'Custom Photo Manipulation', 'Rapid Turnaround']
  },
  { 
    id: 'd5', 
    category: 'Digital', 
    title: 'Commercials', 
    price: 1500, 
    description: 'Video production for professional ads.',
    detailedDescription: 'Engage your audience with professional-grade video commercials. We handle the entire creative pipeline, including scriptwriting assistance, high-end editing, and professional voiceover integration.',
    features: ['Cinematic Color Grading', 'Professional Voiceovers', 'Motion Graphics', 'Optimized for Social/TV']
  },
  
  // 2. 3D Design & Visualization
  { 
    id: 'v1', 
    category: '3D', 
    title: '3D Drafting', 
    price: 800, 
    description: 'Technical drawings and structural modeling.',
    detailedDescription: 'Precision engineering and architectural drafting. We provide high-accuracy 3D models and technical drawings using industry-standard tools like AutoCAD and SolidWorks, suitable for manufacturing and construction.',
    features: ['BOM Generation', 'Technical Schematics', 'Structural Integrity Modeling', 'Export for CNC/3D Print']
  },
  { 
    id: 'v2', 
    category: '3D', 
    title: 'Photo-Realistic Renders', 
    price: 1200, 
    description: 'Hyper-realistic architectural visualizations.',
    detailedDescription: 'Transform your architectural or product designs into stunning, hyper-realistic imagery. We specialize in advanced lighting, complex texture mapping, and high-fidelity environment design to create renders that look like professional photography.',
    features: ['4K Resolution Output', 'PBR Material Texturing', 'Global Illumination Lighting', 'Interior & Exterior Scenes']
  },

  // 3. Home & Property Maintenance
  { 
    id: 'p1', 
    category: 'Property', 
    title: 'Full Service Yard Grooming', 
    price: 150, 
    description: 'Complete lawn care and estate grooming.',
    detailedDescription: 'Maintain a pristine exterior with our comprehensive yard grooming service. We go beyond simple mowing, providing professional edging, debris removal, and landscaping maintenance tailored to your property\'s specific layout.',
    features: ['Precision Edging', 'Mulching & Pruning', 'Organic Debris Removal', 'Seasonal Planting Options']
  },
  { 
    id: 'p2', 
    category: 'Property', 
    title: 'Pressure Washing', 
    price: 250, 
    description: 'Deep cleaning for exterior surfaces.',
    detailedDescription: 'Restore the beauty of your property with professional pressure washing. We use specialized equipment and eco-friendly cleaning agents to remove years of dirt, mold, and grime from exterior walls, driveways, and decks without damaging surfaces.',
    features: ['Eco-Friendly Agents', 'Multi-Surface Cleaning', 'Stain Removal Specialist', 'Driveway Sealing Options']
  },
  { 
    id: 'p3', 
    category: 'Property', 
    title: 'Drywall & Painting', 
    price: 1000, 
    description: 'Interior repair and professional finishes.',
    detailedDescription: 'Expert interior transformation through precision drywall repair and premium painting. We focus on seamless finishes, perfect lines, and high-quality paint application that enhances the aesthetic and value of your home.',
    features: ['Seamless Drywall Patching', 'Premium Low-VOC Paints', 'Dust-Free Preparation', 'Detailed Trim Painting']
  },

  // 4. Auto & Tech Services
  { 
    id: 't1', 
    category: 'AutoTech', 
    title: 'Car Detailing & Washing', 
    price: 200, 
    description: 'On-site deep cleaning for vehicles.',
    detailedDescription: 'Professional on-site vehicle rejuvenation. Our detailing service includes deep interior vacuuming, steam cleaning, exterior foam bath, and optional ceramic protection, ensuring your vehicle looks and feels factory-new.',
    features: ['Clay Bar Treatment', 'Interior Steam Cleaning', 'Engine Bay Detailing', 'Paint Protection (Ceramic)']
  },
  { 
    id: 't2', 
    category: 'AutoTech', 
    title: 'iPad Screen Repair', 
    price: 150, 
    description: 'Specialized glass and LCD replacement.',
    detailedDescription: 'Fast, reliable screen and LCD replacement for all iPad models. We use high-grade replacement components and specialized tools to restore touch functionality and display clarity, often with same-day turnaround for common models.',
    features: ['OEM Grade Components', '90-Day Warranty', 'Touch ID/Face ID Calibration', 'Same-Day Repair Available']
  }
];

export async function getClientBySlug(slug: string) {
  return clients.find(c => c.slug === slug);
}
