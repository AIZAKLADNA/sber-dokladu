"use client";

export type DokladDetail = {
  dodavatel: string;
  cislo: string;
  datum: string;
  splatnost: string;
  sazba: string;
  bezDph: string;
  dph: string;
  celkem: string;
  stredisko: string;
};

export function DetailSheet({
  open,
  onClose,
  doklad,
}: {
  open: boolean;
  onClose: () => void;
  doklad: DokladDetail | null;
}) {
  if (!open || !doklad) return null;

  return (
    <div
      className="fixed inset-0 z-30 flex items-end justify-center bg-[var(--p-brown)]/35 md:items-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[88vh] w-full max-w-[440px] overflow-y-auto rounded-t-lg bg-[#fffaf4] p-4 pb-5 shadow-2xl md:max-w-[620px] md:rounded-lg md:p-5">
        <div className="mx-auto mb-3 h-1 w-9 rounded-full bg-[var(--p-cream)] md:hidden" />
        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-[14.5px] font-bold text-[var(--p-brown)]">Kontrola dokladu</span>
          <button
            type="button"
            onClick={onClose}
            className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--p-brown)]/[0.07] text-[13px] text-[var(--p-brown)]/60"
          >
            ✕
          </button>
        </div>

        <div className="mb-3 flex items-center gap-1.5 rounded-md bg-[var(--brand)]/10 px-2.5 py-1.5 text-[11.3px] text-[var(--p-brown)]/70">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--p-rust)" strokeWidth="1.8">
            <path d="M12 3l1.8 4.6L18 9.4l-4.2 1.8L12 16l-1.8-4.8L6 9.4l4.2-1.8z" />
          </svg>
          Vyplněno automaticky z fotky — zkontroluj a uprav, co nesedí.
        </div>

        <div className="grid gap-4 md:grid-cols-[180px_1fr] md:items-start">
          <div className="overflow-hidden rounded-md border border-white/60">
            <svg width="100%" height="140" viewBox="0 0 200 220" preserveAspectRatio="xMidYMid slice">
              <rect width="200" height="220" fill="#efe3d6" />
              <rect x="34" y="18" width="132" height="184" rx="4" fill="#fffaf4" stroke="#d6cabb" />
              <rect x="52" y="40" width="96" height="8" rx="2" fill="#c29e7e" />
              <rect x="52" y="60" width="70" height="5" rx="2" fill="#e3d7c8" />
              <rect x="52" y="74" width="80" height="5" rx="2" fill="#e3d7c8" />
              <rect x="52" y="88" width="60" height="5" rx="2" fill="#e3d7c8" />
              <rect x="52" y="110" width="96" height="5" rx="2" fill="#e3d7c8" />
              <rect x="52" y="140" width="96" height="8" rx="2" fill="#903917" />
              <rect x="52" y="160" width="50" height="5" rx="2" fill="#e3d7c8" />
            </svg>
          </div>

          <div>
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Dodavatel" value={doklad.dodavatel} full />
              <Field label="Číslo dokladu" value={doklad.cislo} />
              <Field label="Datum vystavení" value={doklad.datum} />
              <Field label="Splatnost" value={doklad.splatnost} />
              <Field label="Sazba DPH" value={doklad.sazba} />
              <Field label="Bez DPH" value={doklad.bezDph} />
              <Field label="DPH" value={doklad.dph} />
              <Field label="Celkem" value={doklad.celkem} full />
              <Field label="Středisko" value={doklad.stredisko} full />
            </div>

            <div className="mt-3.5 flex gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-md bg-[var(--p-brown)]/[0.06] py-2.5 text-[13px] font-bold text-[var(--p-brown)]/60"
              >
                Zpět
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-md bg-[var(--p-rust)] py-2.5 text-[13px] font-bold text-white hover:bg-[var(--p-rust-dark)]"
              >
                Potvrdit doklad
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, full }: { label: string; value: string; full?: boolean }) {
  return (
    <div className={full ? "col-span-2 flex flex-col gap-1" : "flex flex-col gap-1"}>
      <label className="text-[10px] font-bold uppercase tracking-wide text-[var(--p-brown)]/40">{label}</label>
      <input
        defaultValue={value}
        className="rounded-md border border-[var(--p-cream)] bg-white px-2.5 py-2 text-[13px] font-semibold text-[var(--p-brown)] outline-none focus:border-[var(--brand)]"
        style={{ fontVariantNumeric: "tabular-nums" }}
      />
    </div>
  );
}
