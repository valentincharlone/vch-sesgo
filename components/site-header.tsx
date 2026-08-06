import Link from "next/link";
import { Show, UserButton } from "@clerk/nextjs";

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-[1280px] items-start justify-between gap-4 px-6 py-8">
      <div className="flex flex-col gap-1">
        <Link href="/" className="text-3xl leading-tight font-bold text-text-primary">
          Sesgo
        </Link>
        <p className="text-sm text-text-secondary">
          Cobertura equilibrada de noticias, impulsada por IA.
        </p>
      </div>

      <div className="flex items-center pt-1">
        <Show when="signed-out">
          <Link
            href="/sign-in"
            className="text-sm font-medium text-text-primary hover:underline"
          >
            Iniciar sesión
          </Link>
        </Show>
        <Show when="signed-in">
          <UserButton />
        </Show>
      </div>
    </header>
  );
}
