"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import { Client, Service, services } from "@/lib/db";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, Box, Home, Smartphone, ShoppingCart, Loader2 } from "lucide-react";
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, doc } from 'firebase/firestore';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export default function ClientServicesPage() {
  const params = useParams();
  const slug = params.slug as string;
  const db = useFirestore();
  const { toast } = useToast();

  const clientQuery = useMemoFirebase(() => 
    query(collection(db, 'clients'), where('slug', '==', slug)), 
  [db, slug]);
  
  const { data: firestoreClients, isLoading } = useCollection<Client>(clientQuery);

  const client = useMemo(() => {
    return firestoreClients?.[0] || null;
  }, [firestoreClients]);

  const handlePurchase = (serviceTitle: string) => {
    if (!client) return;

    const selectedService = services.find(s => s.title === serviceTitle);
    if (!selectedService) return;

    const clientRef = doc(db, 'clients', client.id);
    
    // Add new project and invoice to Firestore
    const newProject = {
      title: selectedService.title,
      status: 'Planning' as const,
      type: selectedService.category,
      lastUpdated: new Date().toISOString()
    };

    const newInvoice = {
      id: 'inv-' + Math.random().toString(36).substr(2, 5),
      amount: selectedService.price,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'Pending' as const,
      stripeLink: '#'
    };

    updateDocumentNonBlocking(clientRef, {
      projects: [...(client.projects || []), newProject],
      invoices: [...(client.invoices || []), newInvoice]
    });

    toast({
      title: "Service Initiated",
      description: `New project for ${serviceTitle} has been added to your queue. An invoice will be generated shortly.`,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-accent" size={32} />
      </div>
    );
  }

  if (!client) return null;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline mb-2">Service Desk</h1>
        <p className="text-muted-foreground font-body">Expand your engagement with our specialized multidisciplinary teams.</p>
      </div>

      <Tabs defaultValue="digital" className="w-full">
        <TabsList className="grid grid-cols-4 w-full h-14 bg-secondary/30 rounded-2xl p-1 mb-8">
          <TabsTrigger value="digital" className="rounded-xl gap-2 text-sm font-bold uppercase tracking-wider">
            <Sparkles size={16} /> Digital & Creative
          </TabsTrigger>
          <TabsTrigger value="3d" className="rounded-xl gap-2 text-sm font-bold uppercase tracking-wider">
            <Box size={16} /> 3D Visualization
          </TabsTrigger>
          <TabsTrigger value="property" className="rounded-xl gap-2 text-sm font-bold uppercase tracking-wider">
            <Home size={16} /> Home & Property
          </TabsTrigger>
          <TabsTrigger value="autotech" className="rounded-xl gap-2 text-sm font-bold uppercase tracking-wider">
            <Smartphone size={16} /> Auto & Tech
          </TabsTrigger>
        </TabsList>

        <TabsContent value="digital" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.filter(s => s.category === 'Digital').map((service) => (
              <ServiceCard 
                key={service.id}
                title={service.title}
                description={service.description}
                price={service.price}
                onPurchase={() => handlePurchase(service.title)}
                options={[
                  { label: "Options", type: "select", items: ["Standard Suite", "Premium Tier"] },
                  { label: "Rapid Delivery", type: "checkbox" }
                ]}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="3d" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {services.filter(s => s.category === '3D').map((service) => (
              <ServiceCard 
                key={service.id}
                title={service.title}
                description={service.description}
                price={service.price}
                onPurchase={() => handlePurchase(service.title)}
                options={[
                  { label: "Drafting Software", type: "select", items: ["AutoCAD", "SolidWorks"] },
                  { label: "Export Source Files", type: "checkbox" }
                ]}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="property" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.filter(s => s.category === 'Property').map((service) => (
              <ServiceCard 
                key={service.id}
                title={service.title}
                description={service.description}
                price={service.price}
                onPurchase={() => handlePurchase(service.title)}
                options={[
                  { label: "Schedule", type: "select", items: ["Once-off", "Recurring"] },
                  { label: "Priority Lane", type: "checkbox" }
                ]}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="autotech" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {services.filter(s => s.category === 'AutoTech').map((service) => (
              <ServiceCard 
                key={service.id}
                title={service.title}
                description={service.description}
                price={service.price}
                onPurchase={() => handlePurchase(service.title)}
                options={[
                  { label: "Mobile On-Site", type: "checkbox" }
                ]}
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface ServiceOption {
  label: string;
  type: "select" | "checkbox";
  items?: string[];
}

function ServiceCard({ title, description, price, onPurchase, options }: { 
  title: string; 
  description: string; 
  price: number; 
  onPurchase: () => void;
  options: ServiceOption[];
}) {
  return (
    <Card className="bg-card border-border overflow-hidden flex flex-col hover:border-accent/30 transition-all rounded-3xl group">
      <CardHeader>
        <div className="flex justify-between items-start">
          <h3 className="text-xl font-bold font-headline">{title}</h3>
          <span className="text-accent font-bold text-lg font-headline">From ${price}</span>
        </div>
        <CardDescription className="text-sm line-clamp-2">{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-4 py-4">
        {options.map((opt, i) => (
          <div key={i} className="space-y-2">
            <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">{opt.label}</Label>
            {opt.type === "select" ? (
              <Select defaultValue={opt.items?.[0]}>
                <SelectTrigger className="w-full h-10 rounded-xl bg-secondary/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {opt.items?.map((item) => (
                    <SelectItem key={item} value={item}>{item}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <div className="flex items-center space-x-2 p-3 bg-secondary/10 rounded-xl border border-transparent hover:border-accent/10 transition-all">
                <Checkbox id={`${title}-${opt.label}`} />
                <label 
                  htmlFor={`${title}-${opt.label}`} 
                  className="text-xs font-medium leading-none cursor-pointer"
                >
                  Enabled
                </label>
              </div>
            )}
          </div>
        ))}
      </CardContent>
      <CardFooter className="pt-2">
        <Button onClick={onPurchase} className="w-full h-12 bg-accent hover:bg-accent/90 text-accent-foreground font-bold rounded-xl gap-2">
          <ShoppingCart size={18} /> Book Project
        </Button>
      </CardFooter>
    </Card>
  );
}
