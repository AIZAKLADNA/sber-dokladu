# Sběr dokladů

Appka pro sběr přijatých faktur a účtenek a jejich export do Pohody, pro Jana Palle s.r.o.
Next.js (App Router) + TypeScript, nasazeno na Vercelu, data v Supabase
(stejný projekt jako `firemni-app`, vlastní tabulky).

## Jak appka funguje

1. **Nahrát doklad** → vyber Faktura/Účtenka → **Vyfotit** / **Vybrat soubor**
   / **Nahrát ISDOC**.
2. Fotka/soubor jde na `/api/doklady/extract`: zmenší se (`lib/image.ts`),
   pošle se na **Gemini API** (`lib/gemini.ts`, model `gemini-3.5-flash-lite`,
   zdarma bez karty, s automatickým opakováním při přetížení) na rozpoznání
   polí, nahraje se na **Google Disk** (`lib/googleDrive.ts`, OAuth2
   uživatelské oprávnění — ne service account, ten nemá na osobním Disku
   žádný prostor) pod jménem podle čísla dokladu a dodavatele
   (`lib/filename.ts`), a uloží se jako řádek do Supabase tabulky `doklady`
   se stavem `ke_kontrole`.
3. ISDOC jde na `/api/doklady/isdoc` — žádné AI, jen parsování XML
   (`lib/isdoc.ts`).
4. Appka hlídá duplicity (stejný dodavatel + číslo dokladu, `lib/duplicity.ts`)
   a u víceslistových dokladů jde přidat další stranu — částky z poslední
   přidané strany se propíšou do dokladu (`lib/mergeDalsiStrana.ts`).
5. V kontrolním okně (focení i pozdější detail dokladu) se dá vše opravit,
   doplnit středisko/předkontaci/formu úhrady, ověřit IČO/DIČ/adresu v ARESu
   (`/api/ares/[ico]`) → **Potvrdit** / **Uložit** / **Schválit** / **Smazat**.
6. **Čeká na vyřízení** čte živě ze Supabase, doklad jde otevřít, opravit,
   schválit (`POST /api/doklady/[id]/schvalit` → stav `zpracovano`) nebo
   smazat.
7. **Export do Pohody** (`/api/export/pohoda`) — podle typu dokladu a volby:
   - faktury → `invoiceType=receivedInvoice`
   - účtenky „Ostatní závazky" → `invoiceType=commitment`
   - účtenky „Pokladna" (placeno hotově hned) → `voucher.xsd`, výdajový
     pokladní doklad (vyžaduje `POHODA_POKLADNA_KOD`)

   Všechny tři cesty sdílí `lib/pohoda.ts` (faktury/závazky) nebo
   `lib/pohodaVoucher.ts` (pokladna) a posílají dodavatele včetně IČO/DIČ/
   adresy/čísla účtu, formu úhrady a vlastní text k dokladu. Po úspěšném
   exportu se doklady označí jako `vyexportovano`.

### Nastavení (v appce, ne jen v databázi)

- **Střediska** — vlastní kategorie pro interní přehled (Administrativa,
  Výroba, Prodejna, Marketing...), nezávislé na Pohodě. Jde přidat/upravit/
  smazat, s volitelnou poznámkou.
- **Dodavatelé** — přiřazení střediska (zapamatuje se napořád, nové doklady
  od stejného dodavatele se přiřadí automaticky), plus volitelné číslo účtu
  a adresa (master data, mají přednost před tím, co přečte AI/ISDOC).
- **Předkontace** — zatím jen přes SQL do tabulky `predkontace` (agenda
  `faktura`/`uctenka`, sloupce `zkratka`/`popis`/`md`/`dal`), appka nemá
  vlastní UI pro správu.

### Rozpoznávání — proč Gemini, ne Document AI/Mindee

Google Document AI i Mindee (po 14denním trialu) vyžadují placení/kartu.
Gemini API přes Google AI Studio je zdarma bez karty, a protože appka běží
pro uživatelku v EU, platí na ni (podle oficiálních podmínek Google) stejná
pravidla ochrany dat jako na placené verzi — žádné trénování, žádné čtení
lidmi.

### Co zatím zůstává stub

- **Banka, Daně a odvody** — zatím jen rámeček, obsah se ještě domlouvá.
- **Bankovní účet dodavatele z Registru plátců DPH** — záměrně neřešeno
  (běží přes starší SOAP rozhraní); řeší se ručním doplněním v Nastavení.

## Proměnné prostředí (Vercel → Project → Settings → Environment Variables)

- `APP_PASSWORD`, `AUTH_SECRET` — sdílené heslo appky (žádné jednotlivé účty)
- `SUPABASE_URL`, `SUPABASE_SECRET_KEY`
- `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`,
  `GOOGLE_OAUTH_REFRESH_TOKEN` — jednorázově získané přes `/api/auth/google/start`
- `GOOGLE_DRIVE_FOLDER_ID` — jen ID složky, ne celá URL
- `GEMINI_API_KEY`
- `POHODA_ICO` — IČO firmy, pro párování importu se správnou účetní jednotkou
- `POHODA_POKLADNA_KOD` — zkratka pokladny v Pohodě (export účtenek placených hotově)

Po přidání/změně proměnné je potřeba **Redeploy** (Deployments → „⋯" u
posledního nasazení).

## Zaheslování appky

Jedno sdílené heslo, ne jednotlivé účty (`APP_PASSWORD` + `AUTH_SECRET`).
Middleware chrání vše kromě `/login` a `/api/login`.

## Nasazení

```bash
cd "Desktop/CLAUDE/Aplikace CLAUDE/účetní-app"
git add -A
git commit -m "popis změny"
git push
```

Změny v databázi (nové sloupce/tabulky) se pouští ručně v Supabase SQL
Editoru — appka sama žádné migrace nespouští.
