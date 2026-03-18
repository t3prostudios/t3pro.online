
"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Search, ChevronRight, ArrowLeft, Mail } from "lucide-react";
import { clients as staticClients, Client } from "@/lib/db";
import { PasscodeModal } from "@/components/passcode-modal";
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

export default function DirectoryPage() {
  const [search, setSearch] = useState("");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const db = useFirestore();

  const clientsQuery = useMemoFirebase(() => collection(db, 'clients'), [db]);
  const { data: firestoreClients, isLoading } = useCollection<Client>(clientsQuery);

  const allClients = useMemo(() => {
    // Use a Map to ensure unique clients by ID, prioritizing Firestore data
    const clientMap = new Map<string, Client>();
    
    // Seed with static data
    staticClients.forEach(c => clientMap.set(c.id, c));
    
    // Override or add with Firestore data
    if (firestoreClients) {
      firestoreClients.forEach(fc => {
        clientMap.set(fc.id, fc);
      });
    }
    
    return Array.from(clientMap.values());
  }, [firestoreClients]);

  const filteredClients = useMemo(() => {
    return allClients
      .filter(client => {
        const displayName = (client.name || client.fullName || "").toLowerCase();
        const email = (client.email || "").toLowerCase();
        const searchTerm = search.toLowerCase();
        return displayName.includes(searchTerm) || email.includes(searchTerm);
      })
      .sort((a, b) => {
        const nameA = a.name || a.fullName || "";
        const nameB = b.name || b.fullName || "";
        return nameA.localeCompare(nameB);
      });
  }, [search, allClients]);

  const groupedClients = useMemo(() => {
    const groups: Record<string, Client[]> = {};
    filteredClients.forEach(client => {
      const displayName = client.name || client.fullName || "#";
      const firstLetter = displayName[0].toUpperCase();
      const key = /[A-Z]/.test(firstLetter) ? firstLetter : "#";
      if (!groups[key]) groups[key] = [];
      groups[key].push(client);
    });
    return groups;
  }, [filteredClients]);

  return (
    <div className="min-h-screen bg-background p-6 md:p-12 max-w-4xl mx-auto">
      <header className="mb-12">
        <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft size={20} /> Back to Home
        </Link>
        <h1 className="text-5xl font-bold font-headline mb-4 tracking-tight text-foreground">Partner Directory</h1>
        <p className="text-muted-foreground text-lg mb-8 font-body">Select your organization to access your private encrypted project environment.</p>
        
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
          <Input 
            className="pl-12 h-14 text-lg bg-card border-border rounded-xl focus:ring-accent" 
            placeholder="Search by partner, organization, or email..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </header>

      <div className="space-y-12">
        {isLoading ? (
          <div className="text-center py-20">
            <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground animate-pulse">Authenticating partner list...</p>
          </div>
        ) : Object.entries(groupedClients).length > 0 ? (
          Object.entries(groupedClients).map(([letter, group]) => (
            <section key={letter} className="relative">
              <div className="sticky top-0 bg-background/80 backdrop-blur-sm z-10 py-2 mb-4 border-b border-border">
                <h3 className="text-xl font-bold text-accent font-headline">{letter}</h3>
              </div>
              <div className="grid gap-2">
                {group.map((client) => (
                  <button
                    key={client.id}
                    onClick={() => setSelectedClient(client)}
                    className="flex items-center justify-between p-5 bg-card rounded-2xl border border-transparent hover:border-accent/30 hover:bg-accent/5 transition-all group text-left shadow-sm"
                  >
                    <div className="flex flex-col">
                      <span className="text-lg font-bold text-foreground">
                        {client.name || client.fullName}
                      </span>
                      <div className="flex items-center gap-2 mt-1">
                        {client.name && client.fullName && (
                          <span className="text-xs text-muted-foreground font-body">{client.fullName}</span>
                        )}
                        <span className="text-[10px] text-accent font-mono flex items-center gap-1.5 font-bold uppercase tracking-wider">
                          <Mail size={10} /> {client.email}
                        </span>
                      </div>
                    </div>
                    <ChevronRight size={20} className="text-muted-foreground group-hover:text-accent group-hover:translate-x-1 transition-all" />
                  </button>
                ))}
              </div>
            </section>
          ))
        ) : (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg italic">No partners found matching your search parameters.</p>
          </div>
        )}
      </div>

      {selectedClient && (
        <PasscodeModal
          key={selectedClient.id} // CRITICAL: Reset modal state for each unique client ID
          isOpen={!!selectedClient}
          onClose={() => setSelectedClient(null)}
          client={selectedClient}
        />
      )}
    </div>
  );
}
