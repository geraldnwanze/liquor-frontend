import { getCurrentUser } from "@/lib/api/account";

/** Avatar (initials), name and email at the top of the account sidebar. Renders nothing when signed out; the pages redirect then. */
export async function AccountProfile() {
  const user = await getCurrentUser();
  if (!user) return null;
  const initials = user.name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p.charAt(0).toUpperCase()).join("");
  return (
    <div className="flex items-center gap-3 lg:flex-col lg:gap-2 lg:text-center">
      <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-full bg-gold font-display text-xl font-semibold text-midnight ring-4 ring-gold/20 lg:size-20 lg:text-3xl">{initials || "?"}</span>
      <div className="min-w-0">
        <p className="truncate font-semibold">{user.name}</p>
        <p className="truncate text-xs text-muted">{user.email}</p>
      </div>
    </div>
  );
}
