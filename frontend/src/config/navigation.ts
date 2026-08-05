import {
  BarChart3,
  Brain,
  Briefcase,
  Building2,
  Calendar,
  ClipboardList,
  GitBranch,
  LayoutDashboard,
  Settings,
  Shield,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
}

export const mainNavigation: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "CRM", href: "/crm", icon: Building2 },
  { title: "ATS", href: "/ats", icon: ClipboardList },
  { title: "Vacancies", href: "/vacancies", icon: Briefcase },
  { title: "Candidates", href: "/candidates", icon: Users },
  { title: "Pipeline", href: "/pipeline", icon: GitBranch },
  { title: "Interviews", href: "/interviews", icon: Calendar },
  { title: "AI", href: "/ai", icon: Brain },
  { title: "Reports", href: "/reports", icon: BarChart3 },
];

export const secondaryNavigation: NavItem[] = [
  { title: "Administration", href: "/administration", icon: Shield },
  { title: "Settings", href: "/settings", icon: Settings },
];

export const allNavigation = [...mainNavigation, ...secondaryNavigation];

export const companies = [
  { id: "sori-global", name: "SORI Global" },
  { id: "sori-latam", name: "SORI LATAM" },
  { id: "sori-emea", name: "SORI EMEA" },
];

export function getNavItemByHref(href: string): NavItem | undefined {
  return allNavigation.find((item) => item.href === href);
}
