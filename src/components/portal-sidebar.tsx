"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Files, 
  CreditCard, 
  MessageSquare, 
  LogOut,
  Building2,
  CalendarDays,
  ShoppingBag,
  Lock,
  Terminal
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PortalSidebarProps {
  clientSlug: string;
}

export function PortalSidebar({ clientSlug }: PortalSidebarProps) {
  const pathname = usePathname();

  const navItems = [
    { label: "Overview", icon: LayoutDashboard, href: `/portal/${clientSlug}` },
    { label: "Service Logs", icon: Terminal, href: `/portal/${clientSlug}/logs` },
    { label: "Digital Vault", icon: Files, href: `/portal/${clientSlug}/files` },
    { label: "Add Service", icon: ShoppingBag, href: `/portal/${clientSlug}/services` },
    { label: "Appointments", icon: CalendarDays, href: `/portal/${clientSlug}/appointments` },
    { label: "Billing", icon: CreditCard, href: `/portal/${clientSlug}/billing` },
    { label: "Messages", icon: MessageSquare, href: `/portal/${clientSlug}/messages` },
    { label: "Security", icon: Lock, href: `/portal/${clientSlug}/security` },
  ];

  return (
    <aside className="w-64 bg-card border-r border-border flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-border">
        <Link href="/" className="flex items-center gap-2 font-headline font-bold text-xl tracking-tighter">
          <Building2 className="text-accent" size={24} />
          PRAXIS
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group",
                isActive 
                  ? "bg-primary text-primary-foreground font-semibold" 
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <item.icon size={20} className={cn(isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-accent")} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <Link
          href="/"
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all"
        >
          <LogOut size={20} />
          Sign Out
        </Link>
      </div>
    </aside>
  );
}
