"use client";

import { Bell, Menu, PanelLeftClose, PanelLeftOpen, Search } from "lucide-react";

import { AppBreadcrumbs } from "@/components/layout/app-breadcrumbs";
import { CompanySelector } from "@/components/layout/company-selector";
import { UserMenu } from "@/components/layout/user-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import type { ShellUser } from "@/types/auth";

interface TopbarProps {
  user: ShellUser;
  collapsed: boolean;
  onToggleSidebar: () => void;
  onOpenMobileSidebar: () => void;
}

export function Topbar({ user, collapsed, onToggleSidebar, onOpenMobileSidebar }: TopbarProps) {
  return (
    <header className="bg-background sticky top-0 z-30 flex h-16 shrink-0 items-center gap-4 border-b px-4 lg:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onOpenMobileSidebar}
        aria-label="Open navigation"
      >
        <Menu className="h-5 w-5" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        className="hidden lg:inline-flex"
        onClick={onToggleSidebar}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
      </Button>

      <Separator orientation="vertical" className="hidden h-6 lg:block" />

      <div className="hidden min-w-0 flex-1 md:block">
        <AppBreadcrumbs />
      </div>

      <div className="relative ml-auto w-full max-w-sm">
        <Search className="text-muted-foreground absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
        <Input
          type="search"
          placeholder="Search candidates, vacancies, reports..."
          className="bg-muted/40 h-9 w-full pl-9"
        />
      </div>

      <CompanySelector />

      <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
        <Bell className="h-5 w-5" />
        <span className="bg-primary absolute right-2 top-2 h-2 w-2 rounded-full" />
      </Button>

      <UserMenu user={user} />
    </header>
  );
}
