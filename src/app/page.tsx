
import Link from 'next/link';
import { ArrowRight, ShoppingBag, UserCircle } from 'lucide-react';

export default function LandingPage() {
  return (
    <main className="split-screen-container font-headline">
      {/* Side A: New Clients */}
      <div className="flex-1 relative group overflow-hidden bg-background flex flex-col items-center justify-center p-8 border-r border-border">
        <div className="absolute inset-0 bg-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        <div className="z-10 text-center max-w-sm">
          <div className="mb-6 inline-flex p-3 rounded-full bg-accent/10 text-accent">
            <ShoppingBag size={32} />
          </div>
          <h2 className="text-4xl font-bold mb-4 tracking-tight">New Partners</h2>
          <p className="text-muted-foreground mb-8 font-body">
            Explore our multidisciplinary service catalog and initiate your next high-end project with our specialized teams.
          </p>
          <Link 
            href="/shop" 
            className="inline-flex items-center gap-2 px-8 py-4 bg-accent text-accent-foreground font-semibold rounded-full hover:scale-105 transition-transform"
          >
            Explore Services <ArrowRight size={20} />
          </Link>
        </div>
      </div>

      {/* Side B: Existing Clients */}
      <div className="flex-1 relative group overflow-hidden bg-card flex flex-col items-center justify-center p-8">
        <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        <div className="z-10 text-center max-w-sm">
          <div className="mb-6 inline-flex p-3 rounded-full bg-primary/10 text-primary">
            <UserCircle size={32} />
          </div>
          <h2 className="text-4xl font-bold mb-4 tracking-tight">Existing Clients</h2>
          <p className="text-muted-foreground mb-8 font-body">
            Access your secure portal to review project logs, download digital assets, and manage project billing.
          </p>
          <Link 
            href="/directory" 
            className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded-full hover:scale-105 transition-transform"
          >
            Client Directory <ArrowRight size={20} />
          </Link>
        </div>
      </div>

      {/* Floating Logo */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 z-20">
        <h1 className="text-2xl font-bold tracking-tighter text-foreground bg-background/80 backdrop-blur-md px-6 py-2 rounded-full border border-border">
          PRAXIS<span className="text-accent">CONNECT</span>
        </h1>
      </div>
    </main>
  );
}
