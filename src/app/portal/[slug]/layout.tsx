
"use client";

import { use, useMemo, useState, useEffect } from "react";
import { PortalSidebar } from "@/components/portal-sidebar";
import { clients as staticClients, Client } from "@/lib/db";
import { notFound } from "next/navigation";
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';

export default function PortalLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const db = useFirestore();
  const [isReady, setIsReady] = useState(false);

  // Query Firestore for a client with the matching slug
  const clientQuery = useMemoFirebase(() => 
    query(collection(db, 'clients'), where('slug', '==', slug)), 
  [db, slug]);
  
  const { data: firestoreClients, isLoading } = useCollection<Client>(clientQuery);

  const client = useMemo(() => {
    if (firestoreClients && firestoreClients.length > 0) {
      return firestoreClients[0];
    }
    return staticClients.find(c => c.slug === slug) || null;
  }, [firestoreClients, slug]);

  // Handle a short grace period to allow Firestore data to settle after a fast redirect
  useEffect(() => {
    if (!isLoading) {
      const timer = setTimeout(() => setIsReady(true), 500);
      return () => clearTimeout(timer);
    } else {
      setIsReady(false);
    }
  }, [isLoading]);

  if (isLoading || (!client && !isReady)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground font-headline animate-pulse">Establishing Secure Session...</p>
        </div>
      </div>
    );
  }

  if (!client && isReady) {
    notFound();
  }

  return (
    <div className="flex min-h-screen bg-background">
      <PortalSidebar clientSlug={slug} />
      <main className="flex-1 overflow-auto p-8">
        <header className="mb-12 flex justify-between items-center">
          <div>
            <h1 className="text-sm font-semibold text-accent uppercase tracking-widest mb-1 font-headline">Portal Access</h1>
            <h2 className="text-3xl font-bold font-headline">{client?.name || client?.fullName}</h2>
          </div>
          <div className="flex items-center gap-3 bg-card px-4 py-2 rounded-full border border-border">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-sm font-medium">Session Active</span>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
