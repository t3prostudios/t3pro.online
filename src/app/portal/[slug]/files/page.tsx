
"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import { Client } from "@/lib/db";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Download, Box, Lock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';

export default function DigitalVault() {
  const params = useParams();
  const slug = params.slug as string;
  const db = useFirestore();
  const { toast } = useToast();

  // Fetch client from Firestore by slug
  const clientQuery = useMemoFirebase(() => 
    query(collection(db, 'clients'), where('slug', '==', slug)), 
  [db, slug]);
  
  const { data: firestoreClients, isLoading } = useCollection<Client>(clientQuery);

  const client = useMemo(() => {
    return firestoreClients?.[0] || null;
  }, [firestoreClients]);

  const handleDownload = (fileName: string, url: string) => {
    toast({
      title: "Download Starting",
      description: `Preparing ${fileName} for download.`,
    });
    window.open(url, '_blank');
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
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold font-headline mb-2">Digital Vault</h1>
          <p className="text-muted-foreground">Review your project previews. Official files delivered via email after payment.</p>
        </div>
      </div>

      {client.assets && client.assets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {client.assets.map((asset, i) => (
            <Card key={i} className="bg-card border-border overflow-hidden group">
              <div className="h-48 relative bg-secondary/50">
                <Image 
                  src={asset.watermarkedUrl} 
                  alt={asset.fileName}
                  fill
                  className="object-cover opacity-60 group-hover:opacity-100 transition-opacity"
                />
                <div className="absolute top-4 right-4">
                  <Badge className="bg-background/80 backdrop-blur-md text-[10px] text-muted-foreground border-none">
                    WATERMARKED PREVIEW
                  </Badge>
                </div>
              </div>
              <CardContent className="p-4">
                <h4 className="font-semibold truncate">{asset.fileName}</h4>
                <div className="flex items-center gap-2 mt-2">
                  {asset.isDownloadable ? (
                    <>
                      <Download size={12} className="text-green-500" />
                      <span className="text-[10px] text-green-500 font-bold uppercase tracking-widest">Download Authorized</span>
                    </>
                  ) : (
                    <>
                      <Lock size={12} className="text-accent" />
                      <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Official File Delivered Post-Payment</span>
                    </>
                  )}
                </div>
              </CardContent>
              <CardFooter className="p-4 pt-0">
                {asset.isDownloadable ? (
                  <Button 
                    onClick={() => handleDownload(asset.fileName, asset.watermarkedUrl)}
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground gap-2 transition-all"
                  >
                    <Download size={16} /> Download File
                  </Button>
                ) : (
                  <Button className="w-full bg-secondary hover:bg-secondary/80 text-muted-foreground gap-2 cursor-not-allowed opacity-50">
                    <Lock size={16} /> Download Locked
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-secondary/10 border-2 border-dashed border-border rounded-3xl">
          <Box className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold font-headline">Vault Empty</h3>
        </div>
      )}
    </div>
  );
}
