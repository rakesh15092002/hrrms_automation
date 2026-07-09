"use client";
import { UserButton } from "@clerk/nextjs";   
import {
  LayoutDashboard,
  Briefcase,
  Users,
  CalendarCheck,
  UserCog,
  Settings,
} from "lucide-react";
import SidebarNavItem from "./sidebar-nav-item";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/jobs", label: "Jobs", icon: Briefcase },

];

export default function Sidebar() {
  return (
    <aside className="w-[180px] shrink-0 h-screen border-r border-gray-200 bg-white flex flex-col px-3 py-4">
      <div className="px-2 mb-6">
        <span className="text-sm font-semibold text-gray-900">
          HR portal
        </span>
      </div>
      <span className="text-xs font-semibold text-gray-900">
        Recruitment
      </span>
      <nav className="flex flex-col gap-1">
        {navItems.map((item) => (
          <SidebarNavItem key={item.href} {...item} />
        ))}
      </nav>
      <div className="mt-auto pt-4 border-t border-gray-100 flex items-center gap-3 px-1">
        <UserButton afterSignOutUrl="/" />
        <span className="text-sm font-medium text-gray-700">Account</span>
      </div>
    </aside>
  );
}