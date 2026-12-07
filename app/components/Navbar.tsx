import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export default async function Navbar() {
  const user = await getCurrentUser();
  return (
    <nav className="border-b bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        
        <Link href="/" className="text-xl font-bold">
          CodeArena
        </Link>

        <div className="flex items-center gap-6">
          <Link
            href="/problems"
            className="text-gray-600 hover:text-black"
          >
            Problems
          </Link>

          <Link
            href="/contests"
            className="text-gray-600 hover:text-black"
          >
            Contests
          </Link>

          <Link
            href="/rankings"
            className="text-gray-600 hover:text-black"
          >
            Rankings
          </Link>

          {user ? (
            <div className="flex items-center gap-3">
              <span className="max-w-32 truncate text-sm text-gray-600">{user.name}</span>
              <LogoutButton />
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login" className="text-gray-600 hover:text-black">Sign in</Link>
              <Link href="/signup" className="rounded-md bg-black px-4 py-2 text-white hover:bg-gray-800">Sign up</Link>
            </div>
          )}
        </div>

      </div>
    </nav>
  );
}
