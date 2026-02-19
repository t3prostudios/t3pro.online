"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Terminal, Clock, Calendar } from "lucide-react";
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { clients as staticClients, Client } from "@/lib/db";

export default function ServiceLogsPage() {
  const params = useParams();
  const slug = params.slug as string;
  const db = useFirestore();

  const clientQuery = useMemoFirebase(() => 
    query(collection(db, 'clients'), where('slug', '==', slug)), 
  [db, slug]);
  
  const { data: firestoreClients, isLoading } = useCollection<Client>(clientQuery);

  const client = useMemo(() => {
    if (firestoreClients && firestoreClients.length > 0) return firestoreClients[0];
    return staticClients.find(c => c.slug === slug);
  }, [firestoreClients, slug]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
      </div>
    );
  }

  if (!client) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline mb-2">Service History</h1>
          <p className="text-muted-foreground font-body">Chronological log of project milestones and site actions.</p>
        </div>
        <div className="p-3 bg-primary/10 rounded-2xl text-primary">
          <Terminal size={32} />
        </div>
      </header>

      <div className="space-y-6">
        {client.serviceLogs && client.serviceLogs.length > 0 ? (
          client.serviceLogs.map((log) => (
            <Card key={log.id} className="bg-card border-border overflow-hidden group hover:border-accent/30 transition-all">
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="bg-accent/10 text-accent border-accent/20 px-3 py-1">
                    {log.type}
                  </Badge>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                    <Calendar size={12} /> {log.date}
                  </div>
                </div>
                <Clock size={16} className="text-muted-foreground opacity-30" />
              </CardHeader>
              <CardContent>
                <p className="text-lg leading-relaxed text-foreground font-body">
                  {log.details}
                </p>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-20 border-2 border-dashed border-border rounded-3xl bg-secondary/5">
            <Terminal size={48} className="mx-auto mb-4 opacity-10" />
            <p className="text-muted-foreground italic">No service milestones logged yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
