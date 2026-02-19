
"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { getClientBySlug, Client } from "@/lib/db";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, Box, Home, Smartphone, ChevronRight, ShoppingCart } from "lucide-react";

export default function ClientServicesPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [client, setClient] = useState<Client | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    async function fetchClient() {
      const c = await getClientBySlug(slug);
      if (c) setClient(c);
    }
    fetchClient();
  }, [slug]);

  const handlePurchase = (serviceName: string) => {
    toast({
      title: "Service Initiated",
      description: `New project for ${serviceName} has been added to your queue. An invoice will be generated shortly.`,
    });
  };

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
            <Sparkles size={16} /> Digital
          </TabsTrigger>
          <TabsTrigger value="3d" className="rounded-xl gap-2 text-sm font-bold uppercase tracking-wider">
            <Box size={16} /> 3D Design
          </TabsTrigger>
          <TabsTrigger value="property" className="rounded-xl gap-2 text-sm font-bold uppercase tracking-wider">
            <Home size={16} /> Property
          </TabsTrigger>
          <TabsTrigger value="autotech" className="rounded-xl gap-2 text-sm font-bold uppercase tracking-wider">
            <Smartphone size={16} /> Auto & Tech
          </TabsTrigger>
        </TabsList>

        {/* Digital Section */}
        <TabsContent value="digital" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ServiceCard 
              title="Web & Mobile Development"
              description="High-end digital infrastructure built for scale and performance."
              price={2500}
              onPurchase={() => handlePurchase("Web Development")}
              options={[
                { label: "Tier", type: "select", items: ["Basic Portfolio", "E-Commerce", "Enterprise Custom"] },
                { label: "SEO Optimization", type: "checkbox" },
                { label: "Cloud Hosting Set-up", type: "checkbox" }
              ]}
            />
            <ServiceCard 
              title="Brand Identity Design"
              description="Complete visual language and strategic market positioning."
              price={1200}
              onPurchase={() => handlePurchase("Brand Identity")}
              options={[
                { label: "Complexity", type: "select", items: ["Logo Only", "Full Stationery", "Brand Bible"] },
                { label: "Social Media Kit", type: "checkbox" }
              ]}
            />
          </div>
        </TabsContent>

        {/* 3D Section */}
        <TabsContent value="3d" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ServiceCard 
              title="Architectural Visualization"
              description="Hyper-realistic 3D renders for property development and marketing."
              price={1800}
              onPurchase={() => handlePurchase("3D Visualization")}
              options={[
                { label: "Output", type: "select", items: ["Single Room", "Full Floorplan", "Exterior Scene"] },
                { label: "4K High-Res Upgrade", type: "checkbox" },
                { label: "VR Walkthrough", type: "checkbox" }
              ]}
            />
            <ServiceCard 
              title="Product Prototyping"
              description="Digital modeling and 3D printing preparation for hardware."
              price={950}
              onPurchase={() => handlePurchase("Product Prototyping")}
              options={[
                { label: "Detail Level", type: "select", items: ["Concept Model", "Technical CAD", "Render-Ready"] }
              ]}
            />
          </div>
        </TabsContent>

        {/* Property Section */}
        <TabsContent value="property" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ServiceCard 
              title="Estate Maintenance"
              description="Professional lawn grooming and exterior property care."
              price={350}
              onPurchase={() => handlePurchase("Estate Maintenance")}
              options={[
                { label: "Frequency", type: "select", items: ["Weekly", "Bi-Weekly", "One-Time Deep Clean"] },
                { label: "Include Edging", type: "checkbox" },
                { label: "Debris Removal", type: "checkbox" }
              ]}
            />
            <ServiceCard 
              title="Interior Refinement"
              description="Precision drywall repair, painting, and architectural finishing."
              price={1500}
              onPurchase={() => handlePurchase("Interior Refinement")}
              options={[
                { label: "Scope", type: "select", items: ["Room Only", "Full Floor", "Touch-ups"] },
                { label: "Premium Zero-VOC Paint", type: "checkbox" }
              ]}
            />
          </div>
        </TabsContent>

        {/* Auto & Tech Section */}
        <TabsContent value="autotech" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ServiceCard 
              title="Mobile Auto Detail"
              description="On-site high-end automotive cleaning and protection."
              price={250}
              onPurchase={() => handlePurchase("Auto Detail")}
              options={[
                { label: "Package", type: "select", items: ["Interior Only", "Exterior Ceramic", "Full Platinum"] },
                { label: "Engine Bay Clean", type: "checkbox" }
              ]}
            />
            <ServiceCard 
              title="IT Infrastructure Repair"
              description="Specialized repair services for Apple products and network hardware."
              price={400}
              onPurchase={() => handlePurchase("IT Repair")}
              options={[
                { label: "Device Type", type: "select", items: ["MacBook/iMac", "Network Server", "Smart Home Hub"] },
                { label: "Express 24h Service", type: "checkbox" }
              ]}
            />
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
        <CardDescription className="text-sm">{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-6 py-4">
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
          <ShoppingCart size={18} /> Book New Project
        </Button>
      </CardFooter>
    </Card>
  );
}
