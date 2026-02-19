"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { 
  ArrowLeft, 
  Sparkles, 
  Box, 
  Home, 
  Smartphone, 
  UserPlus, 
  Mail, 
  Phone, 
  Lock, 
  Building2,
  CheckCircle2,
  ArrowRight,
  Info
} from "lucide-react";
import { services, Service } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter 
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { doc, setDoc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';

export default function ShopPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [formData, setFormData] = useState({ name: '', fullName: '', email: '', phoneNumber: '' });
  const { toast } = useToast();
  const router = useRouter();
  const db = useFirestore();

  const filteredServices = useMemo(() => {
    if (activeCategory === "All") return services;
    return services.filter(s => s.category === activeCategory);
  }, [activeCategory]);

  const categories = [
    { id: "All", label: "All" },
    { id: "Digital", label: "Digital & Creative Studio" },
    { id: "3D", label: "3D Design & Visualization" },
    { id: "Property", label: "Home & Property Maintenance" },
    { id: "AutoTech", label: "Auto & Tech Services" }
  ];

  const handleBookClick = (service: Service) => {
    setSelectedService(service);
    setIsDetailsOpen(true);
  };

  const handleContinueToRegistration = () => {
    setIsDetailsOpen(false);
    setIsRegisterOpen(true);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email || !formData.phoneNumber) {
      toast({
        variant: "destructive",
        title: "Profile Incomplete",
        description: "Full Name, Email, and Phone Number are required to establish your service environment."
      });
      return;
    }

    const clientId = Math.random().toString(36).substr(2, 9);
    const slugBase = formData.name || formData.fullName;
    const slug = slugBase.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const passcode = Math.floor(1000 + Math.random() * 9000).toString();
    
    const clientRef = doc(db, 'clients', clientId);
    const clientData = {
      id: clientId,
      name: formData.name || "",
      fullName: formData.fullName,
      email: formData.email,
      phoneNumber: formData.phoneNumber,
      slug: slug,
      passcode: passcode,
      isNew: true,
      projects: selectedService ? [{
        title: selectedService.title,
        status: 'Planning',
        type: selectedService.category,
        lastUpdated: new Date().toISOString()
      }] : [],
      assets: [],
      invoices: selectedService ? [{
        id: 'inv-' + Math.random().toString(36).substr(2, 5),
        amount: selectedService.price,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'Pending',
        stripeLink: '#'
      }] : [],
      appointments: []
    };

    // Use non-blocking setDoc
    setDoc(clientRef, clientData)
      .then(() => {
        toast({
          title: "Profile Created",
          description: `Welcome, ${formData.fullName}. Your project portal is ready. Your initial access passcode is: ${passcode}`
        });

        setIsRegisterOpen(false);
        router.push(`/portal/${slug}`);
      })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: clientRef.path,
          operation: 'create',
          requestResourceData: clientData,
        } satisfies SecurityRuleContext);

        errorEmitter.emit('permission-error', permissionError);
      });
  };

  const getCategoryImage = (category: string, index: number) => {
    switch (category) {
      case 'Digital': return `https://picsum.photos/seed/digital-${index}/600/400`;
      case '3D': return `https://picsum.photos/seed/3d-${index}/600/400`;
      case 'Property': return `https://picsum.photos/seed/property-${index}/600/400`;
      case 'AutoTech': return `https://picsum.photos/seed/tech-${index}/600/400`;
      default: return `https://picsum.photos/seed/praxis-${index}/600/400`;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Digital': return <Sparkles size={16} />;
      case '3D': return <Box size={16} />;
      case 'Property': return <Home size={16} />;
      case 'AutoTech': return <Smartphone size={16} />;
      default: return null;
    }
  };

  const getCategoryLabel = (category: string) => {
    const found = categories.find(c => c.id === category);
    return found ? found.label : category;
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border py-4 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="p-2 rounded-full hover:bg-secondary transition-colors">
              <ArrowLeft size={20} />
            </Link>
            <h1 className="text-xl font-bold font-headline tracking-tight text-foreground">Service Catalog</h1>
          </div>
          
          <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-auto">
            <TabsList className="bg-secondary/50 rounded-full h-12 px-2 overflow-x-auto">
              {categories.map(cat => (
                <TabsTrigger key={cat.id} value={cat.id} className="rounded-full px-4 data-[state=active]:bg-accent data-[state=active]:text-accent-foreground whitespace-nowrap">
                  {cat.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-12">
          <h2 className="text-5xl font-bold font-headline mb-4 tracking-tighter text-foreground">
            Multidisciplinary <span className="text-accent italic">Excellence.</span>
          </h2>
          <p className="text-muted-foreground text-xl font-body max-w-2xl leading-relaxed">
            From digital architecture to physical infrastructure, we provide high-end solutions for the modern world.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredServices.map((service, index) => (
            <Card key={service.id} className="bg-card border-border overflow-hidden group hover:shadow-2xl hover:shadow-accent/5 transition-all duration-500 rounded-3xl">
              <div className="h-64 relative overflow-hidden">
                <Image 
                  src={getCategoryImage(service.category, index)}
                  alt={service.title}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-700 opacity-80"
                />
                <div className="absolute top-4 left-4">
                  <Badge className="bg-background/90 text-foreground backdrop-blur-md px-3 py-1 flex items-center gap-2 border-none">
                    {getCategoryIcon(service.category)} {getCategoryLabel(service.category)}
                  </Badge>
                </div>
              </div>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <h3 className="text-2xl font-bold font-headline leading-tight text-foreground">{service.title}</h3>
                </div>
              </CardHeader>
              <CardContent className="pb-6">
                <p className="text-muted-foreground text-sm leading-relaxed mb-4 min-h-[40px]">
                  {service.description}
                </p>
                <div className="text-3xl font-bold font-headline text-accent">
                  ${service.price.toLocaleString()}
                </div>
              </CardContent>
              <CardFooter className="pt-0">
                <Button 
                  onClick={() => handleBookClick(service)}
                  className="w-full h-14 bg-accent hover:bg-accent/80 text-accent-foreground font-bold text-lg rounded-2xl group transition-all"
                >
                  Book & Pay
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {filteredServices.length === 0 && (
          <div className="text-center py-40">
            <h3 className="text-2xl font-bold font-headline mb-2 text-foreground">No services found</h3>
            <p className="text-muted-foreground">Try selecting a different category from the toggle above.</p>
          </div>
        )}
      </main>

      {/* Step 1: Service Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="sm:max-w-[600px] rounded-3xl border-border bg-card">
          <DialogHeader className="items-center text-center">
            <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mb-4">
              <Info className="text-accent w-8 h-8" />
            </div>
            <DialogTitle className="text-3xl font-headline text-foreground">{selectedService?.title}</DialogTitle>
            <DialogDescription className="text-lg text-accent font-bold">
              Investment: ${selectedService?.price.toLocaleString()}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-6">
            <div className="space-y-2">
              <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Scope of Engagement</h4>
              <p className="text-muted-foreground leading-relaxed">
                {selectedService?.detailedDescription}
              </p>
            </div>
            
            <div className="space-y-4">
              <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Key Deliverables</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedService?.features.map((feature, i) => (
                  <div key={i} className="flex items-center gap-2 p-3 bg-secondary/20 rounded-xl border border-border/50">
                    <CheckCircle2 className="text-accent shrink-0" size={18} />
                    <span className="text-sm font-medium text-foreground">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className="sm:justify-center flex-col gap-3">
            <Button 
              onClick={handleContinueToRegistration}
              className="w-full h-14 bg-accent text-accent-foreground font-bold text-lg rounded-2xl group"
            >
              Continue to Booking <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
            <p className="text-[10px] text-center text-muted-foreground uppercase tracking-widest font-bold">
              Secure project initiation powered by Praxis Connect
            </p>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Step 2: Registration Modal */}
      <Dialog open={isRegisterOpen} onOpenChange={setIsRegisterOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-3xl border-border bg-card">
          <DialogHeader className="items-center text-center">
            <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mb-4">
              <UserPlus className="text-accent w-6 h-6" />
            </div>
            <DialogTitle className="text-2xl font-headline text-foreground">Establish Profile</DialogTitle>
            <DialogDescription>
              To book <span className="text-foreground font-bold">{selectedService?.title}</span>, please provide your contact information.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRegisterSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Organization Name (Optional)</label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                <Input 
                  className="pl-10 h-12 rounded-xl bg-secondary/10 border-border"
                  placeholder="e.g. Acme Corporation" 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Individual Full Name</label>
              <Input 
                className="h-12 rounded-xl bg-secondary/10 border-border"
                placeholder="e.g. Jane Doe" 
                value={formData.fullName}
                onChange={(e) => setFormData({...formData, fullName: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                <Input 
                  type="email"
                  className="pl-10 h-12 rounded-xl bg-secondary/10 border-border"
                  placeholder="jane@example.com" 
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                <Input 
                  className="pl-10 h-12 rounded-xl bg-secondary/10 border-border"
                  placeholder="555-0123" 
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                />
              </div>
            </div>
            <div className="pt-4 flex flex-col gap-3">
              <Button type="submit" className="w-full h-12 bg-accent text-accent-foreground font-bold rounded-xl">
                Create Profile & Book Project
              </Button>
              <div className="flex items-center justify-center gap-2 text-[10px] text-muted-foreground uppercase font-bold tracking-widest">
                <Lock size={10} /> Secure Partner Registration
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <footer className="border-t border-border py-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl font-bold font-headline mb-4 text-foreground">Need something custom?</h2>
          <p className="text-muted-foreground mb-8">Our teams specialize in bespoke projects across all disciplines.</p>
          <Button variant="outline" className="rounded-full px-12 h-14 border-primary text-primary hover:bg-primary/10 font-bold">
            Contact Project Desk
          </Button>
        </div>
      </footer>
    </div>
  );
}