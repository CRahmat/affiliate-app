import { logoutAction } from "@/app/admin/actions";

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button
        type="submit"
        className="rounded-lg border border-ink-900/10 px-3 py-1.5 text-sm font-medium text-ink-700 transition hover:border-ink-900/20 hover:bg-ink-900/5"
      >
        Keluar
      </button>
    </form>
  );
}
