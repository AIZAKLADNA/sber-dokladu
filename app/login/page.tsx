export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; error?: string; wait?: string }>;
}) {
  const params = await searchParams;
  const from = params.from ?? "/";
  const hasError = params.error === "1";
  const isThrottled = params.error === "throttled";
  const wait = Number(params.wait ?? "0");

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form
        action={`/api/login?from=${encodeURIComponent(from)}`}
        method="POST"
        className="glass-card w-full max-w-sm rounded-lg p-8"
      >
        <div className="mb-6 text-center">
          <span className="text-lg font-extrabold text-[var(--p-brown)]">Sběr dokladů</span>
        </div>

        <label htmlFor="password" className="mb-2 block text-sm text-[var(--p-brown)]/70">
          Heslo
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoFocus
          className="mb-4 w-full rounded-md border border-[var(--p-brown)]/20 bg-white/70 px-3 py-2 text-sm outline-none focus:border-brand"
        />

        {hasError && (
          <p className="mb-4 text-sm text-red-600">Nesprávné heslo. Zkuste to znovu.</p>
        )}
        {isThrottled && (
          <p className="mb-4 text-sm text-red-600">
            Příliš mnoho pokusů. Zkuste to znovu za {wait} {wait === 1 ? "sekundu" : "sekund"}.
          </p>
        )}

        <button
          type="submit"
          className="w-full rounded-md bg-brand px-3 py-2 text-sm font-medium text-white transition hover:bg-brand-dark"
        >
          Přihlásit se
        </button>
      </form>
    </main>
  );
}
