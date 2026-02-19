
import { getClientBySlug } from "@/lib/db";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Clock, CheckCircle2, Hammer, Layers, Terminal } from "lucide-react";
import { generateServiceLogSummary } from "@/ai/flows/generate-service-log-summary";

export default async function PortalOverview({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const client = await getClientBySlug(slug);

  if (!client) notFound();

  // Simulate recent physical work logs
  const logs = [
    { date: 'Oct 24, 2023', details: 'Full site pressure washing of exterior walls and driveways.', type: 'Physical Labor' },
    { date: 'Oct 22, 2023', details: 'Finalized 3D render textures for the main architectural visualization.', type: 'Creative Output' },
    { date: 'Oct 20, 2023', details: 'Network architecture stress test completed successfully.', type: 'Tech Services' }
  ];

  // Get AI summary for the latest log
  const latestLogSummary = await generateServiceLogSummary({
    projectName: client.projects[0]?.title || "General Engagement",
    clientName: client.name,
    updateDetails: logs[0].details
  });

  return (
    <div className="space-y-8">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Projects</CardTitle>
            <Layers className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{client.projects.filter(p => p.status !== 'Completed').length}</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed Tasks</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{client.projects.filter(p => p.status === 'Completed').length}</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Invoices</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{client.invoices.filter(i => i.status === 'Pending').length}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Projects Table */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="font-headline">Recent Projects</CardTitle>
            <CardDescription>Status and updates for your current engagements.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {client.projects.map((project, i) => (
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
            </div>
          </CardContent>
        </Card>

        {/* AI Service Log */}
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-headline">Service Log</CardTitle>
              <CardDescription>AI-summarized progress updates.</CardDescription>
            </div>
            <div className="p-2 bg-primary/10 rounded-full">
              <Terminal className="w-5 h-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl relative">
                <div className="absolute top-2 right-4 text-[10px] font-bold text-primary uppercase tracking-tighter">AI Summary</div>
                <p className="text-sm font-medium leading-relaxed italic">
                  "{latestLogSummary.summary}"
                </p>
                <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock size={12} /> Last update: Today
                </div>
              </div>

              <div className="space-y-4 border-l-2 border-border ml-2 pl-6">
                {logs.map((log, i) => (
                  <div key={i} className="relative">
                    <div className="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-border border-2 border-card" />
                    <span className="text-xs font-bold text-accent uppercase">{log.date}</span>
                    <p className="text-sm text-muted-foreground mt-1">{log.details}</p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
