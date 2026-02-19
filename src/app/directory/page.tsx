
"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, ChevronRight, ArrowLeft } from "lucide-react";
import { clients, Client } from "@/lib/db";
import { PasscodeModal } from "@/components/passcode-modal";

export default function DirectoryPage() {
  const [search, setSearch] = useState("");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const filteredClients = useMemo(() => {
    return clients
      .filter(client => client.name.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [search]);

  // Group by first letter
  const groupedClients = useMemo(() => {
    const groups: Record<string, Client[]> = {};
    filteredClients.forEach(client => {
      const firstLetter = client.name[0].toUpperCase();
      if (!groups[firstLetter]) groups[firstLetter] = [];
      groups[firstLetter].push(client);
    });
    return groups;
  }, [filteredClients]);

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  return (
    <div className="min-h-screen bg-background p-6 md:p-12 max-w-4xl mx-auto">
      <header className="mb-12">
        <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft size={20} /> Back to Home
        </Link>
        <h1 className="text-5xl font-bold font-headline mb-4 tracking-tight">Client Directory</h1>
        <p className="text-muted-foreground text-lg mb-8 font-body">Select your organization to access your private project environment.</p>
        
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
          <Input 
            className="pl-12 h-14 text-lg bg-card border-border rounded-xl" 
            placeholder="Search by client name..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </header>

      <div className="space-y-12">
        {Object.entries(groupedClients).length > 0 ? (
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
                    className="flex items-center justify-between p-4 bg-card rounded-xl border border-transparent hover:border-primary/30 hover:bg-primary/5 transition-all group text-left"
                  >
                    <span className="text-lg font-medium">{client.name}</span>
                    <ChevronRight size={20} className="text-muted-foreground group-hover:text-primary transition-colors" />
                  </button>
                ))}
              </div>
            </section>
          ))
        ) : (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg italic">No clients found matching your search.</p>
          </div>
        )}
      </div>

      {selectedClient && (
        <PasscodeModal
          isOpen={!!selectedClient}
          onClose={() => setSelectedClient(null)}
          clientName={selectedClient.name}
          correctPasscode={selectedClient.passcode}
          clientSlug={selectedClient.slug}
        />
      )}
    </div>
  );
}
