export function SiteFooter() {
  return (
    <footer className="mt-8 border-t border-border">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-1 px-6 py-8">
        <span className="text-lg leading-tight font-bold text-text-primary">Sesgo</span>
        <p className="text-sm text-text-secondary">
          Cobertura equilibrada de noticias, impulsada por IA.
        </p>
        <p className="mt-4 text-xs text-text-secondary">
          © 2026 Sesgo. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
