"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { can, type Permission, type Role } from "@/lib/auth/permissions";

type NavLink = { href: string; label: string; permission?: Permission };

const GROUPS: { title: string; links: NavLink[] }[] = [
  {
    title: "Halaman",
    links: [
      { href: "/admin/settings/home", label: "Home" },
      { href: "/admin/settings/product", label: "Halaman produk" },
      { href: "/admin/settings/shop", label: "Halaman shop" },
    ],
  },
  {
    title: "Global",
    links: [
      { href: "/admin/settings/theme", label: "Tema & warna" },
      { href: "/admin/settings/header", label: "Header & navigasi" },
      { href: "/admin/settings/footer", label: "Footer" },
      { href: "/admin/settings/policies", label: "Kebijakan" },
      { href: "/admin/settings/brand", label: "Brand & SEO" },
      { href: "/admin/history", label: "Riwayat versi" },
    ],
  },
  {
    title: "Katalog",
    links: [
      { href: "/admin/products", label: "Produk" },
    ],
  },
  {
    title: "Tim",
    links: [
      { href: "/admin/users", label: "User", permission: "users.manage" },
      { href: "/admin/activity", label: "Aktivitas", permission: "audit.view" },
      { href: "/admin/account", label: "Akun saya" },
    ],
  },
];

/**
 * Sidebar navigation, filtered by role (null while the session streams in:
 * only links every role can use are shown). The pathname is URL data, unknown
 * while prerendering dynamic routes, so the active highlight fills in later.
 */
export function AdminNav({ role }: { role: Role | null }) {
  return (
    <Suspense fallback={<NavLinks role={role} pathname={null} />}>
      <ActiveNav role={role} />
    </Suspense>
  );
}

function ActiveNav({ role }: { role: Role | null }) {
  return <NavLinks role={role} pathname={usePathname()} />;
}

function NavLinks({ role, pathname }: { role: Role | null; pathname: string | null }) {
  const active = (href: string) =>
    pathname !== null && (pathname === href || (href === "/admin/products" && pathname.startsWith("/admin/products/")));
  return (
    <nav aria-label="Admin" className="no-scrollbar flex gap-6 overflow-x-auto px-4 pb-3 lg:flex-col lg:gap-5 lg:pb-0">
      {GROUPS.map((group) => {
        const links = group.links.filter((l) => !l.permission || (role !== null && can(role, l.permission)));
        if (links.length === 0) return null;
        return (
          <div key={group.title} className="flex shrink-0 gap-1 lg:flex-col">
            <span className="hidden px-2 pb-1 text-[11px] font-semibold tracking-wider text-neutral-400 uppercase lg:block">{group.title}</span>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active(link.href) ? "page" : undefined}
                className={`rounded-md px-2 py-1.5 text-sm whitespace-nowrap ${
                  active(link.href) ? "bg-neutral-900 text-white" : "text-neutral-700 hover:bg-neutral-100"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        );
      })}
    </nav>
  );
}
