"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Code2, LogOut, User, LayoutDashboard } from "lucide-react";

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="h-12 bg-[#1e1e1e] border-b border-[#3e3e3e] flex items-center justify-between px-4 shrink-0">
      <Link href="/" className="flex items-center gap-2 text-white font-semibold">
        <Code2 className="w-5 h-5 text-blue-400" />
        <span className="text-blue-400">Code</span>IDE
      </Link>

      <div className="flex items-center gap-3">
        {session ? (
          <>
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 text-sm text-gray-300 hover:text-white transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Link>
            <div className="flex items-center gap-2 pl-3 border-l border-[#3e3e3e]">
              <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center">
                {session.user?.image ? (
                  <img
                    src={session.user.image}
                    alt={session.user.name ?? "User"}
                    className="w-7 h-7 rounded-full"
                  />
                ) : (
                  <User className="w-4 h-4 text-white" />
                )}
              </div>
              <span className="text-sm text-gray-300">{session.user?.name ?? session.user?.email}</span>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="p-1.5 text-gray-400 hover:text-white transition-colors"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="text-sm text-gray-300 hover:text-white transition-colors px-3 py-1.5"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="text-sm bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-md transition-colors"
            >
              Get started
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
