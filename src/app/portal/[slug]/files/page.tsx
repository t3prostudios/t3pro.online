
import { getClientBySlug } from "@/lib/db";
import { notFound } from "next/navigation";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Download, ImageIcon, Box, Hammer, Laptop } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";

export default async function DigitalVault({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const client = await getClientBySlug(slug);

  if (!client) notFound();

  const getIcon = (category: string) => {
    switch (category) {
      case 'Digital': return <ImageIcon className="w-6 h-6" />;
      case '3D': return <Box className="w-6 h-6" />;
      case 'Property': return <Hammer className="w-6 h-6" />;
      case 'AutoTech': return <Laptop className="w-6 h-6" />;
      default: return <Box className="w-6 h-6" />;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold font-headline mb-2">Digital Vault</h1>
          <p className="text-muted-foreground">Secure access to your project assets, renders, and documentation.</p>
        </div>
        <Button variant="outline" className="rounded-full">
          Download All (.zip)
        </Button>
      </div>

      {client.assets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {client.assets.map((asset, i) => (
            <Card key={i} className="bg-card border-border overflow-hidden group">
              <div className="h-48 relative bg-secondary/50">
                <Image 
                  src={`https://picsum.photos/seed/${i + 10}/400/300`} 
                  alt={asset.fileName}
                  fill
                  className="object-cover opacity-60 group-hover:opacity-100 transition-opacity"
                />
                <div className="absolute top-4 left-4 p-2 bg-background/80 backdrop-blur-md rounded-lg">
                  {getIcon(asset.category)}
                </div>
              </div>
              <CardContent className="p-4">
                <h4 className="font-semibold truncate">{asset.fileName}</h4>
                <p className="text-xs text-muted-foreground uppercase tracking-widest mt-1">{asset.category}</p>
              </CardContent>
              <CardFooter className="p-4 pt-0">
                <Button className="w-full bg-secondary hover:bg-primary hover:text-primary-foreground transition-all gap-2">
                  <Download size={16} /> Download
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-secondary/10 border-2 border-dashed border-border rounded-3xl">
          <Box className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold font-headline">Vault Empty</h3>
          <p className="text-muted-foreground">Digital assets will appear here once your project hits the delivery phase.</p>
        </div>
      )}
    </div>
  );
}
