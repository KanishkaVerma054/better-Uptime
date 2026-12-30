import { AccountMenu } from "@/components/AccountMenu";
import { CreateAccountButton } from "@/components/CreateAccountButton";
import { ExampleChecks } from "@/components/ExampleChecks";
import { Logo } from "@/components/Logo";

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <Logo />
        <AccountMenu />
      </header>

      <main className="flex-1">
        <section className="pt-14 sm:pt-20">
          <div className="mx-auto max-w-6xl px-5 pb-14 sm:px-8 sm:pb-16">
            <h1 className="font-wide max-w-4xl text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-6xl">
              See every time your website went down
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Better Uptime opens your website every three minutes and records whether it answered, and how long it
              took.
            </p>
            <CreateAccountButton />
          </div>
          <ExampleChecks />
        </section>

        <section className="bg-card">
          <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-12 px-5 py-16 sm:px-8 sm:py-24 md:grid-cols-2">
            <div>
              <h2 className="font-wide text-2xl font-semibold text-up">Counted as up</h2>
              <p className="mt-3 max-w-md leading-relaxed">
                The page loads successfully within 10 seconds. Redirects are followed, so http addresses that forward to
                https are fine.
              </p>
            </div>
            <div>
              <h2 className="font-wide text-2xl font-semibold text-down">Counted as down</h2>
              <p className="mt-3 max-w-md leading-relaxed">
                The page returns an error such as 404 or 500, takes longer than 10 seconds, or can&apos;t be reached at
                all.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <h2 className="font-wide max-w-2xl text-3xl leading-tight font-semibold text-balance sm:text-4xl">
            Keep all your websites on one dashboard
          </h2>
          <p className="mt-4 max-w-xl leading-relaxed text-muted-foreground">
            Add a website by its address. You&apos;ll see how many checks found it up or down, along with its latest 30
            checks. Change or remove websites whenever you like.
          </p>
          <CreateAccountButton variant="outline" />
        </section>
      </main>

      <footer className="border-t">
        <p className="mx-auto max-w-6xl px-5 py-6 text-sm text-muted-foreground sm:px-8">Better Uptime</p>
      </footer>
    </div>
  );
}
