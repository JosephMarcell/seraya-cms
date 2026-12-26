import { ChangePasswordForm } from "@/components/admin/users/ChangePasswordForm";
import { logout } from "@/lib/auth/actions";
import { ROLE_LABELS } from "@/lib/auth/permissions";
import { verifySession } from "@/lib/auth/session";

export const metadata = { title: "Akun saya" };

export default async function AccountPage() {
  const user = await verifySession();
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <h1 className="text-xl font-semibold">Akun saya</h1>
      <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-xs">
        <dl className="grid grid-cols-[120px_1fr] gap-y-2 text-sm">
          <dt className="text-neutral-500">Nama</dt>
          <dd className="font-medium">{user.name}</dd>
          <dt className="text-neutral-500">Email</dt>
          <dd>{user.email}</dd>
          <dt className="text-neutral-500">Role</dt>
          <dd>
            {ROLE_LABELS[user.role]}
            <span className="ml-2 text-xs text-neutral-500">
              {user.role === "admin" ? "bisa publish, mengelola produk live, kategori dan user" : "bisa mengedit draft dan produk yang belum aktif"}
            </span>
          </dd>
        </dl>
      </section>
      <ChangePasswordForm />
      <form action={logout}>
        <button type="submit" className="text-sm text-neutral-600 underline underline-offset-4 hover:text-neutral-900">
          Keluar dari admin
        </button>
      </form>
    </div>
  );
}
