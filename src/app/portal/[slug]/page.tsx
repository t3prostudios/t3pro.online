"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Clock, CheckCircle2, Layers, Terminal, ChevronRight } from "lucide-react";
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { clients as staticClients, Client } from "@/lib/db";
import Link from 'next/link';

export default function PortalOverview() {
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

  if (!client) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold font-headline mb-2">Profile Not Found</h2>
        <p className="text-muted-foreground">We couldn't locate this project environment.</p>
      </div>
    );
  }

  const pendingInvoices = client.invoices?.filter(i => i.status === 'Pending').length || 0;
  const activeProjects = client.projects?.filter(p => p.status !== 'Completed').length || 0;
  const completedTasks = client.projects?.filter(p => p.status === 'Completed').length || 0;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Projects</CardTitle>
            <Layers className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeProjects}</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed Tasks</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedTasks}</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Invoices</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingInvoices}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="font-headline">Recent Projects</CardTitle>
            <CardDescription>Status and updates for your current engagements.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {client.projects?.map((project, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg">
                  <div>
                    <h4 className="font-semibold">{project.title}</h4>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">{project.type}</p>
                  </div>
                  <Badge variant={project.status === 'Completed' ? 'default' : 'secondary'} className={project.status === 'Completed' ? 'bg-accent/20 text-accent border-accent/30' : ''}>
                    {project.status}
                  </Badge>
                </div>
              ))}
              {(!client.projects || client.projects.length === 0) && (
                <p className="text-center py-4 text-muted-foreground italic text-sm">No project history available.</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-headline">Live Service Log</CardTitle>
              <CardDescription>Real-time progress updates.</CardDescription>
            </div>
            <Link href={`/portal/${slug}/logs`} className="p-2 bg-primary/10 rounded-full hover:bg-primary/20 transition-colors">
              <Terminal className="w-5 h-5 text-primary" />
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="space-y-4 border-l-2 border-border ml-2 pl-6">
                {client.serviceLogs?.slice(0, 3).map((log, i) => (
                  <div key={i} className="relative">
                    <div className="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-border border-2 border-card" />
                    <span className="text-[10px] font-bold text-accent uppercase tracking-widest">{log.date}</span>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{log.details}</p>
                  </div>
                ))}
                {(!client.serviceLogs || client.serviceLogs.length === 0) && (
                  <p className="text-center py-4 text-muted-foreground italic text-sm">Waiting for first update...</p>
                )}
              </div>
              {client.serviceLogs && client.serviceLogs.length > 3 && (
                <Link href={`/portal/${slug}/logs`} className="flex items-center gap-2 text-xs font-bold text-accent hover:underline mt-4 uppercase tracking-widest">
                  View Full History <ChevronRight size={14} />
                </Link>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
