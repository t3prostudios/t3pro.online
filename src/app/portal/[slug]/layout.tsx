
import { PortalSidebar } from "@/components/portal-sidebar";
import { getClientBySlug } from "@/lib/db";
import { notFound } from "next/navigation";

export default async function PortalLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const client = await getClientBySlug(slug);

  if (!client) {
    notFound();
  }

  return (
    <div className="flex min-h-screen bg-background">
      <PortalSidebar clientSlug={slug} />
      <main className="flex-1 overflow-auto p-8">
        <header className="mb-12 flex justify-between items-center">
          <div>
            <h1 className="text-sm font-semibold text-accent uppercase tracking-widest mb-1 font-headline">Portal Access</h1>
            <h2 className="text-3xl font-bold font-headline">{client.name}</h2>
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
