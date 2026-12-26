import { CreateUserForm, UserRow } from "@/components/admin/users/UserForms";
import { verifySession } from "@/lib/auth/session";
import { listUsers } from "@/lib/users/admin";

export const metadata = { title: "User" };

export default async function UsersPage() {
  const [me, users] = await Promise.all([verifySession("users.manage"), listUsers()]);
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold">User</h1>
        <p className="text-sm text-neutral-500">
          <strong>Admin</strong>: publish, produk live, kategori, user. <strong>Editor</strong>: edit draft dan produk yang belum aktif.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        {users.map((u) => (
          <UserRow key={`${u.id}-${u.role}-${u.active}-${u.name}`} user={u} isSelf={u.id === me.id} />
        ))}
      </div>
      <CreateUserForm />
    </div>
  );
}
