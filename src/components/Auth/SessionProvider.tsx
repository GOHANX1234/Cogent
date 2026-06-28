"use client";

import { SessionProvider as NextAuthSessionProvider } from "next-auth/react";
import { ConvexProvider, ConvexReactClient } from "convex/react";

const convex = new ConvexReactClient(
  process.env.NEXT_PUBLIC_CONVEX_URL!
);

export default function SessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ConvexProvider client={convex}>
      <NextAuthSessionProvider>{children}</NextAuthSessionProvider>
    </ConvexProvider>
  );
}
