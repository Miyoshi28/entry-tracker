"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import UrgentBanner from "./UrgentBanner";
import type { Entry } from "./entries";

// タブの一覧（表示名と移動先）
const TABS = [
  { href: "/", label: "締切追加" },
  { href: "/deadlines", label: "締切一覧" },
  { href: "/selections", label: "選考状況" },
];

export default function PageHeader({ entries }: { entries: Entry[] }) {
  // 今開いているページのURL（例："/deadlines"）
  const pathname = usePathname();

  return (
    <header className="mb-6">
      <h1 className="text-center text-xl sm:text-2xl font-bold mb-4">
        就活エントリー管理
      </h1>

      <nav className="grid grid-cols-3 divide-x-2 divide-gray-800 border-2 border-gray-800 rounded overflow-hidden mb-4">
        {TABS.map((tab) => {
          const isActive = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`py-2 text-center text-base text-black ${
                isActive
                  ? "bg-sky-200 font-semibold"
                  : "bg-white hover:bg-gray-100"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      <UrgentBanner entries={entries} />
    </header>
  );
}