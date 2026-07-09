import { Search, Bell } from "lucide-react";
import { UserButton } from "@clerk/nextjs";   

export default function Topbar() {
  return (
    <header className="h-16 border-b border-l border-gray-200 bg-white flex items-center justify-between px-6 shrink-0">
      <div className="relative w-full max-w-xs">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          type="text"
          placeholder="Search jobs or candidates"
          className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-200 bg-gray-50 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
        />
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label="Notifications"
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <Bell size={18} strokeWidth={2} />
        </button>

      </div>
    </header>
  );
}