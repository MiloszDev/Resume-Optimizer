"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, User, Sparkles, History, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/chat", label: "Profile Builder", icon: MessageSquare },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/generate", label: "Generate CV", icon: Sparkles },
  { href: "/history", label: "History", icon: History },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-60 flex-col border-r border-border bg-sidebar">
      <div className="flex h-16 items-center gap-2.5 border-b border-border px-6">
        <FileText className="h-5 w-5 text-primary" strokeWidth={2} />
        <span className="font-semibold text-foreground tracking-tight">
          Resume Optimizer
        </span>
      </div>

      <nav className="flex flex-col gap-1 p-3 flex-1">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 cursor-pointer",
                active
                  ? "bg-sidebar-accent text-sidebar-primary"
                  : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={2} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        <p className="text-xs text-muted-foreground">Resume Optimizer v0.1</p>
      </div>
    </aside>
  );
}
