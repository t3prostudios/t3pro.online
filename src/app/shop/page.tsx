
"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles, Box, Home, Smartphone } from "lucide-react";
import { services } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Image from "next/image";

export default function ShopPage() {
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredServices = useMemo(() => {
    if (activeCategory === "All") return services;
    return services.filter(s => s.category === activeCategory);
  }, [activeCategory]);

  const categories = [
    { id: "All", label: "All" },
    { id: "Digital", label: "Digital & Creative" },
    { id: "3D", label: "3D & Visualization" },
    { id: "Property", label: "Property Care" },
    { id: "AutoTech", label: "Auto & Tech" }
  ];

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
            <h1 className="text-xl font-bold font-headline tracking-tight">Service Catalog</h1>
          </div>
          
          <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-auto">
            <TabsList className="bg-secondary/50 rounded-full h-12 px-2">
              {categories.map(cat => (
                <TabsTrigger key={cat.id} value={cat.id} className="rounded-full px-6 data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                  {cat.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-12">
          <h2 className="text-5xl font-bold font-headline mb-4 tracking-tighter">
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
                  <h3 className="text-2xl font-bold font-headline leading-tight">{service.title}</h3>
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
                <Button className="w-full h-14 bg-accent hover:bg-accent/80 text-accent-foreground font-bold text-lg rounded-2xl group transition-all">
                  Book & Pay
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {filteredServices.length === 0 && (
          <div className="text-center py-40">
            <h3 className="text-2xl font-bold font-headline mb-2">No services found</h3>
            <p className="text-muted-foreground">Try selecting a different category from the toggle above.</p>
          </div>
        )}
      </main>

      <footer className="border-t border-border py-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl font-bold font-headline mb-4">Need something custom?</h2>
          <p className="text-muted-foreground mb-8">Our teams specialize in bespoke projects across all disciplines.</p>
          <Button variant="outline" className="rounded-full px-12 h-14 border-primary text-primary hover:bg-primary/10 font-bold">
            Contact Project Desk
          </Button>
        </div>
      </footer>
    </div>
  );
}
