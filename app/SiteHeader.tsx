"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/lib/useSession";
import ThemeToggle from "./ThemeToggle";

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { loading, session } = useSession();

  async function logOut() {
    await supabase?.auth.signOut();
    router.push("/login");
  }

  return (
    <nav className="site-nav" aria-label="Main">
      <Link href="/" className="brand">
        Bill Splitter
      </Link>
      <div className="nav-links">
        <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>
          Split
        </Link>
        <Link href="/history" aria-current={pathname === "/history" ? "page" : undefined}>
          History
        </Link>
        {!loading &&
          (session ? (
            <>
              <span className="nav-user" title={session.user.email}>
                {session.user.email}
              </span>
              <button type="button" className="nav-button" onClick={logOut}>
                Log out
              </button>
            </>
          ) : (
            <Link href="/login" aria-current={pathname === "/login" ? "page" : undefined}>
              Log in
            </Link>
          ))}
        <ThemeToggle />
      </div>
    </nav>
  );
}
