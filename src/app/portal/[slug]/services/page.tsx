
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

        {/* Digital Section */}
        <TabsContent value="digital" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ServiceCard 
              title="Web Design & Development"
              description="Creating and launching professional websites."
              price={2500}
              onPurchase={() => handlePurchase("Web Design & Development")}
              options={[
                { label: "Platform", type: "select", items: ["Custom React/Next.js", "Shopify", "Static Portfolio"] },
                { label: "Hosting Setup", type: "checkbox" }
              ]}
            />
            <ServiceCard 
              title="Brand Design"
              description="Comprehensive brand strategy, identity, and visual design."
              price={3500}
              onPurchase={() => handlePurchase("Brand Design")}
              options={[
                { label: "Scope", type: "select", items: ["Full Identity Suite", "Strategy & Research", "Visual Face-lift"] },
                { label: "Style Guide Included", type: "checkbox" }
              ]}
            />
            <ServiceCard 
              title="Graphic Design"
              description="Custom visuals for brands."
              price={500}
              onPurchase={() => handlePurchase("Graphic Design")}
              options={[
                { label: "Asset Type", type: "select", items: ["Social Media Kit", "Full Branding", "Custom Illustrations"] }
              ]}
            />
            <ServiceCard 
              title="Business Cards"
              description="Professional print-ready card designs."
              price={150}
              onPurchase={() => handlePurchase("Business Cards")}
              options={[
                { label: "Finish", type: "select", items: ["Matte", "Glossy", "Foil Pressed"] },
                { label: "Double Sided", type: "checkbox" }
              ]}
            />
            <ServiceCard 
              title="Flyers & Posters"
              description="Promotional materials for events or businesses."
              price={200}
              onPurchase={() => handlePurchase("Flyers & Posters")}
              options={[
                { label: "Size", type: "select", items: ["A4 Standard", "A3 Poster", "Digital Only"] }
              ]}
            />
            <ServiceCard 
              title="Commercials"
              description="Video production and editing for advertisements."
              price={1500}
              onPurchase={() => handlePurchase("Commercials")}
              options={[
                { label: "Duration", type: "select", items: ["15 Seconds", "30 Seconds", "60 Seconds"] },
                { label: "Voiceover", type: "checkbox" }
              ]}
            />
          </div>
        </TabsContent>

        {/* 3D Section */}
        <TabsContent value="3d" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ServiceCard 
              title="3D Drafting"
              description="Technical drawings and structural modeling."
              price={800}
              onPurchase={() => handlePurchase("3D Drafting")}
              options={[
                { label: "Software", type: "select", items: ["AutoCAD", "SolidWorks", "Revit"] },
                { label: "BOM Included", type: "checkbox" }
              ]}
            />
            <ServiceCard 
              title="Photo-Realistic Renders"
              description="High-end architectural or product visualizations."
              price={1200}
              onPurchase={() => handlePurchase("Photo-Realistic Renders")}
              options={[
                { label: "Environment", type: "select", items: ["Studio Lighting", "Natural Exterior", "Interior Scene"] },
                { label: "4K High-Res", type: "checkbox" }
              ]}
            />
          </div>
        </TabsContent>

        {/* Property Section */}
        <TabsContent value="property" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ServiceCard 
              title="Full Service Yard Grooming"
              description="Complete lawn care and landscaping maintenance."
              price={150}
              onPurchase={() => handlePurchase("Yard Grooming")}
              options={[
                { label: "Frequency", type: "select", items: ["Weekly", "Bi-Weekly", "Monthly"] },
                { label: "Debris Removal", type: "checkbox" }
              ]}
            />
            <ServiceCard 
              title="Pressure Washing"
              description="Cleaning exterior walls, siding, and driveways."
              price={250}
              onPurchase={() => handlePurchase("Pressure Washing")}
              options={[
                { label: "Surface", type: "select", items: ["Full Exterior", "Driveway Only", "Deck/Patio"] },
                { label: "Chemical Treatment", type: "checkbox" }
              ]}
            />
            <ServiceCard 
              title="Drywall & Painting"
              description="Interior repair, installation, and professional finishes."
              price={1000}
              onPurchase={() => handlePurchase("Drywall & Painting")}
              options={[
                { label: "Scope", type: "select", items: ["Single Room", "Full Floor", "Touch-ups Only"] },
                { label: "Premium Paint", type: "checkbox" }
              ]}
            />
          </div>
        </TabsContent>

        {/* Auto & Tech Section */}
        <TabsContent value="autotech" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ServiceCard 
              title="Car Detailing & Washing"
              description="Deep cleaning and exterior washing for vehicles."
              price={200}
              onPurchase={() => handlePurchase("Car Detailing")}
              options={[
                { label: "Package", type: "select", items: ["Silver (Wash/Vac)", "Gold (Interior Deep Clean)", "Platinum (Full Detail)"] },
                { label: "Ceramic Coating", type: "checkbox" }
              ]}
            />
            <ServiceCard 
              title="iPad Screen Repair"
              description="Specialized glass and LCD replacement for tablets."
              price={150}
              onPurchase={() => handlePurchase("iPad Repair")}
              options={[
                { label: "Model", type: "select", items: ["iPad Air", "iPad Pro", "iPad Mini"] },
                { label: "Same Day Service", type: "checkbox" }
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
