"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Home,
  Map,
  Bell,
  User,
  Settings,
  HeartPulse,
  HeartHandshake,
  FileText,
  RadioTower,
  type LucideIcon,
} from "lucide-react";
import { AppLogo } from "../icons";
import { cn } from "@/lib/utils";
import { Separator } from "../ui/separator";

const navItems = [
  { href: "/dashboard", icon: Home, label: "Dashboard" },
  { href: "/live-map", icon: Map, label: "Live Map" },
  { href: "/hospital-search", icon: RadioTower, label: "Live Requests" },
  { href: "/requests", icon: Bell, label: "Browse Requests" },
  { href: "/request-blood", icon: HeartHandshake, label: "Request Blood" },
  { href: "/my-requests", icon: FileText, label: "My Requests" },
  { href: "/donations", icon: HeartPulse, label: "My Donations" },
  { href: "/profile", icon: User, label: "Profile" },
];

const bottomNavItems = [
  { href: "/settings", icon: Settings, label: "Settings" },
];

interface NavLinkProps {
  href: string;
  icon: LucideIcon;
  label: string;
  isMobile?: boolean;
}

function NavLink({ href, icon: Icon, label, isMobile = false }: NavLinkProps) {
  const pathname = usePathname();
  const isActive = href === '/dashboard' ? pathname === href : pathname.startsWith(href);

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Link
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-lg py-2 text-primary-foreground/80 transition-all hover:text-primary-foreground hover:bg-primary/90 px-3",
              isActive && "font-semibold text-primary bg-white hover:bg-white hover:text-primary",
              isMobile ? "text-lg" : "text-sm"
            )}
          >
            <Icon className={cn("h-5 w-5", isActive ? "text-primary" : "text-primary-foreground")} />
            <span className="truncate">{label}</span>
          </Link>
        </TooltipTrigger>
        {!isMobile && (
           <TooltipContent side="right">{label}</TooltipContent>
        )}
      </Tooltip>
    </TooltipProvider>
  );
}


export function AppSidebarNav({ isMobile = false }) {
  return (
    <nav className="grid items-start gap-1">
      {navItems.map((item) => (
        <NavLink key={item.href} {...item} isMobile={isMobile} />
      ))}
    </nav>
  );
}

export function AppSidebar() {
  return (
    <aside className="hidden w-64 flex-col bg-primary text-primary-foreground md:flex">
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-14 items-center border-b border-primary-foreground/20 px-4 lg:h-[60px] lg:px-6">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-primary-foreground">
            <AppLogo className="h-6 w-6 text-primary-foreground" />
            <span className="">ARPAN-Bloodconnect</span>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto">
          <div className="py-4 px-4">
            <AppSidebarNav />
          </div>
        </div>
        <div className="mt-auto p-4">
          <Separator className="my-2 bg-primary-foreground/20"/>
          <nav className="grid items-start gap-1">
            {bottomNavItems.map((item) => (
              <NavLink key={item.href} {...item} />
            ))}
          </nav>
        </div>
      </div>
    </aside>
  );
}
