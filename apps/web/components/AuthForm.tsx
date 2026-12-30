"use client";

import { useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BACKEND_URL } from "@/lib/utils";

type AuthFormProps = {
  isSignin: boolean;
  // in the popup this swaps the form in place; without it we link to the other page
  onSwitch?: () => void;
};

// The sign in / create account form, used by the popup and by the /signin and /signup pages
export function AuthForm({ isSignin, onSwitch }: AuthFormProps) {
  const router = useRouter();
  const { signIn } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim()) {
      setError("Enter your username");
      return;
    }
    if (!password) {
      setError("Enter your password");
      return;
    }
    if (!isSignin && password.length < 8) {
      setError("Use at least 8 characters for your password");
      return;
    }

    setBusy(true);
    setError("");
    const userData = { username: username.trim(), password };

    try {
      if (!isSignin) {
        await axios.post(`${BACKEND_URL}/user/signup`, userData);
      }
      // after creating an account, sign in straight away
      const res = await axios.post(`${BACKEND_URL}/user/signin`, userData);
      signIn(res.data.jwt, userData.username);
      router.push("/dashboard");
    } catch (e) {
      if (axios.isAxiosError(e) && e.response?.status === 403) {
        setError(isSignin ? "Incorrect username or password" : "That username is already taken. Try another one.");
      } else {
        setError("Can't reach the server. Check your connection and try again.");
      }
      setBusy(false);
    }
  };

  const handleSwitch = () => {
    setError("");
    onSwitch?.();
  };

  const switchText = isSignin ? "Create account" : "Sign in";
  const switchClass = "font-medium text-foreground underline underline-offset-4";

  return (
    <div>
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input
            id="username"
            autoComplete="username"
            autoCapitalize="none"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="h-11"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isSignin ? "current-password" : "new-password"}
              aria-describedby={isSignin ? undefined : "password-help"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 pr-11"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1 right-1 text-muted-foreground"
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </Button>
          </div>
          {!isSignin && (
            <p id="password-help" className="text-sm text-muted-foreground">
              At least 8 characters
            </p>
          )}
        </div>

        {error && (
          <p role="alert" className="text-sm text-down">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" disabled={busy} className="h-11 w-full">
          {isSignin ? (busy ? "Signing in..." : "Sign in") : busy ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        {isSignin ? "Don't have an account? " : "Already have an account? "}
        {onSwitch ? (
          <button type="button" onClick={handleSwitch} className={switchClass}>
            {switchText}
          </button>
        ) : (
          <Link href={isSignin ? "/signup" : "/signin"} className={switchClass}>
            {switchText}
          </Link>
        )}
      </p>
    </div>
  );
}
