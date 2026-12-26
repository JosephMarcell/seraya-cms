import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin/AdminNav";
import { PublishBar } from "@/components/admin/PublishBar";
import { ToastProvider } from "@/components/admin/useEditor";
import { logout } from "@/lib/auth/actions";
import { ROLE_LABELS } from "@/lib/auth/permissions";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: { default: "Master Setting", template: "%s · Master Setting" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <ToastProvider>
      <div className="flex min-h-screen flex-col bg-neutral-50 text-neutral-900 lg:flex-row">
        <aside className="border-b border-neutral-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:border-r lg:border-b-0">
          <div className="flex h-14 items-center px-4 lg:h-16">
            <span className="text-sm font-semibold tracking-wide">SERAYA · Admin</span>
          </div>
          {/* The session streams in; until then the nav shows links every role can use. */}
          <Suspense fallback={<AdminNav role={null} />}>
            <SessionNav />
          </Suspense>
          <div className="mt-auto hidden border-t border-neutral-200 px-4 py-4 lg:block">
            <Suspense>
              <UserBadge />
            </Suspense>
            <form action={logout} className="mt-2">
              <button type="submit" className="text-sm text-neutral-500 hover:text-neutral-900">
                Sign out
              </button>
            </form>
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <Suspense fallback={<div className="h-14 border-b border-neutral-200 bg-white lg:h-16" />}>
            <PublishBar />
          </Suspense>
          {/* Each page segment has its own loading.tsx, so navigations between admin pages show a skeleton instantly. */}
          <main className="flex-1 px-4 py-6 lg:px-8">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}

async function SessionNav() {
  const user = await getCurrentUser();
  return <AdminNav role={user?.role ?? null} />;
}

async function UserBadge() {
  const user = await getCurrentUser();
  if (!user) return null;
  return (
    <div className="flex flex-col text-sm">
      <span className="truncate font-medium">{user.name}</span>
      <span className="truncate text-xs text-neutral-500">
        {ROLE_LABELS[user.role]} · {user.email}
      </span>
    </div>
  );
}
