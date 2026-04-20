"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Plus,
  LayoutTemplate,
  Gift,
  Trash2,
  Settings,
  HelpCircle,
  ChevronsUpDown,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  LogOut,
  User as UserIcon,
} from "lucide-react";
import { useState, useEffect } from "react";
import { signOut, useSession } from "next-auth/react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";

interface DeckLite {
  id: string;
  title: string;
}

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [recents, setRecents] = useState<DeckLite[]>([]);
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();

  useEffect(() => {
    fetch("/api/decks")
      .then((r) => (r.ok ? r.json() : { decks: [] }))
      .then((d) => setRecents((d.decks || []).slice(0, 8)));
  }, [pathname]);

  return (
    <aside
      className={cn(
        "relative flex h-full flex-col border-r bg-background transition-all",
        collapsed ? "w-[60px]" : "w-[240px]"
      )}
    >
      <div className="flex items-center justify-between px-3 pt-4 pb-3">
        <Link href="/home" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          {!collapsed && (
            <span className="text-sm font-semibold tracking-tight">
              SlideWe
            </span>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="rounded-md p-1 text-muted-foreground hover:bg-secondary"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
      </div>

      {!collapsed && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="mx-3 mb-3 flex items-center justify-between rounded-lg border px-2 py-1.5 text-left hover:bg-secondary">
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded bg-gradient-to-br from-emerald-500 to-teal-600 text-xs font-semibold text-white">
                  {(session?.user?.name || session?.user?.email || "U")
                    .slice(0, 1)
                    .toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-xs font-medium">
                    {session?.user?.name || "Workspace"}
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    Free plan · 10 tokens/day
                  </div>
                </div>
              </div>
              <ChevronsUpDown className="h-3 w-3 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-[220px]">
            <DropdownMenuLabel>
              {session?.user?.email || "Signed in"}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => router.push("/settings")}>
              <UserIcon className="h-3.5 w-3.5" /> Account settings
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => router.push("/settings/billing")}>
              <Sparkles className="h-3.5 w-3.5" /> Upgrade
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => signOut({ callbackUrl: "/login" })}
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      <nav className="flex flex-col gap-0.5 px-2 text-sm">
        <NavItem
          href="/home"
          icon={Home}
          label="Home"
          collapsed={collapsed}
          active={pathname === "/home" || pathname === "/"}
        />
        <NavItem
          href="/new"
          icon={Plus}
          label="New deck"
          collapsed={collapsed}
          active={pathname === "/new"}
        />
        <NavItem
          href="/templates"
          icon={LayoutTemplate}
          label="Templates"
          collapsed={collapsed}
          active={pathname === "/templates"}
        />
        <NavItem
          href="/refer"
          icon={Gift}
          label="Refer & earn"
          collapsed={collapsed}
          active={pathname === "/refer"}
        />
      </nav>

      {!collapsed && recents.length > 0 && (
        <>
          <div className="mt-6 px-4 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            Recents
          </div>
          <div className="flex flex-col gap-0.5 px-2 pt-2 text-sm">
            {recents.map((d) => (
              <Link
                key={d.id}
                href={`/decks/${d.id}`}
                className={cn(
                  "truncate rounded-md px-2 py-1 text-foreground hover:bg-secondary",
                  pathname === `/decks/${d.id}` && "bg-secondary"
                )}
                title={d.title}
              >
                {d.title}
              </Link>
            ))}
          </div>
        </>
      )}

      <div className="flex-1 overflow-y-auto px-2 py-2 text-sm" />

      <div className="flex items-center gap-1 border-t px-3 py-2">
        <IconLink
          href="/trash"
          icon={Trash2}
          label="Trash"
          active={pathname === "/trash"}
        />
        <IconLink
          href="/settings"
          icon={Settings}
          label="Settings"
          active={pathname?.startsWith("/settings") ?? false}
        />
        <IconLink
          href="/help"
          icon={HelpCircle}
          label="Help"
          active={pathname === "/help"}
        />
      </div>
    </aside>
  );
}

function NavItem({
  href,
  icon: Icon,
  label,
  collapsed,
  active,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  collapsed: boolean;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      title={collapsed ? label : undefined}
      className={cn(
        "flex items-center gap-2 rounded-md px-2 py-1.5 text-foreground transition-colors hover:bg-secondary",
        active && "bg-secondary",
        collapsed && "justify-center"
      )}
    >
      <Icon className="h-4 w-4" />
      {!collapsed && <span>{label}</span>}
    </Link>
  );
}

function IconLink({
  href,
  icon: Icon,
  label,
  active,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      title={label}
      className={cn(
        "rounded-md p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground",
        active && "bg-secondary text-foreground"
      )}
    >
      <Icon className="h-4 w-4" />
    </Link>
  );
}
