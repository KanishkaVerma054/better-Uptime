import { AuthForm } from "@/components/AuthForm";
import { Logo } from "@/components/Logo";

// The /signin and /signup pages, e.g. for when someone opens the dashboard while signed out
export function AuthPage({ isSignin }: { isSignin: boolean }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto w-full max-w-6xl px-5 py-5 sm:px-8">
        <Logo />
      </header>

      <main className="flex flex-1 items-start justify-center px-5 pt-10 pb-16 sm:items-center sm:pt-0">
        <div className="w-full max-w-sm">
          <h1 className="font-wide mb-8 text-3xl font-semibold">{isSignin ? "Sign in" : "Create account"}</h1>
          <AuthForm isSignin={isSignin} />
        </div>
      </main>
    </div>
  );
}
