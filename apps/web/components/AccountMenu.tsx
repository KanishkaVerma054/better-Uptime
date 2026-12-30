"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, LayoutDashboard, LogOut } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Shows the user's name with a menu when signed in, or a "Sign in" button when not.
export function AccountMenu() {
  const router = useRouter();
  const { loading, username, signOut, openAuth } = useAuth();

  const handleSignOut = () => {
    signOut();
    router.push("/");
  };

  // keeps the header the same height until we know who is signed in
  if (loading) return <div className="h-9" />;

  if (!username) {
    return (
      <Button variant="outline" onClick={() => openAuth("signin")}>
        Sign in
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="min-w-0 shrink">
          <span className="max-w-56 truncate">{username}</span>
          <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link href="/dashboard">
            <LayoutDashboard /> Dashboard
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={handleSignOut} className="cursor-pointer">
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
