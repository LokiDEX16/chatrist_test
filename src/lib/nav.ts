import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Workflow,
  Users,
  MessageSquare,
  Settings as SettingsIcon,
  User as UserIcon,
  SwitchCamera,
  CreditCard,
  BarChartBig,
} from "lucide-react";

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export const sidebarNav: NavItem[] = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Automations", href: "/automations", icon: Workflow },
  { label: "Contacts", href: "/contacts", icon: Users },
  { label: "Conversations", href: "/conversations", icon: MessageSquare },
  { label: "Analytics", href: "/analytics", icon: BarChartBig },
  { label: "Settings", href: "/settings/profile", icon: SettingsIcon },
];

export const settingsNav: NavItem[] = [
  { label: "Profile", href: "/settings/profile", icon: UserIcon },
  { label: "Integrations", href: "/settings/integrations", icon: SwitchCamera },
  { label: "Billing", href: "/settings/billing", icon: CreditCard },
];
