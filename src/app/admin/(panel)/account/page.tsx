import { ChangePasswordForm } from "@/components/admin/users/ChangePasswordForm";
import { logout } from "@/lib/auth/actions";
import { ROLE_LABELS } from "@/lib/auth/permissions";
import { verifySession } from "@/lib/auth/session";

export const metadata = { title: "My Account" };

export default async function AccountPage() {
  const user = await verifySession();
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <h1 className="text-xl font-semibold">My Account</h1>
      <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-xs">
        <dl className="grid grid-cols-[120px_1fr] gap-y-2 text-sm">
          <dt className="text-neutral-500">Name</dt>
          <dd className="font-medium">{user.name}</dd>
          <dt className="text-neutral-500">Email</dt>
          <dd>{user.email}</dd>
          <dt className="text-neutral-500">Role</dt>
          <dd>
            {ROLE_LABELS[user.role]}
            <span className="ml-2 text-xs text-neutral-500">
              {user.role === "admin" ? "can publish, manage live products, categories, and users" : "can edit drafts and non-active products"}
            </span>
          </dd>
        </dl>
      </section>
      <ChangePasswordForm />
      <form action={logout}>
        <button type="submit" className="text-sm text-neutral-600 underline underline-offset-4 hover:text-neutral-900">
          Sign out of admin
        </button>
      </form>
    </div>
  );
}
