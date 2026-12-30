"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/ui/button";

// Opens the create account popup. Signed-in users get a link to their dashboard instead.
export function CreateAccountButton({ variant }: { variant?: "default" | "outline" }) {
  const { username, openAuth } = useAuth();

  if (username) {
    return (
      <Button asChild size="lg" variant={variant} className="mt-8">
        <Link href="/dashboard">Go to dashboard</Link>
      </Button>
    );
  }

  return (
    <Button size="lg" variant={variant} className="mt-8" onClick={() => openAuth("signup")}>
      Create account
    </Button>
  );
}
