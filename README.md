# Sběr dokladů

Appka pro sběr přijatých faktur, účtenek a jejich export do Pohody pro Jana Palle s.r.o.
Next.js (App Router) + TypeScript + Tailwind, nasazeno na Vercelu, data v Supabase
(stejný projekt jako `firemni-app`, nové tabulky).

## Stav k 9. 12. 2026

**Reálné napojení na rozpoznávání, Disk a databázi je hotové** (zatím
nevyzkoušené naostro — potřebuje nastavené proměnné prostředí, viz níž).
Vizuál: postranní panel, duhová pastelová paleta, podle finálního návrhu.

### Jak appka teď skutečně funguje

1. **Nahrát doklad** → vyber Faktura/Účtenka → **Vyfotit** / **Vybrat soubor**
   / **Nahrát ISDOC**.
2. Fotka/soubor jde na `/api/doklady/extract`: zmenší se (`lib/image.ts`),
   pošle se na **Gemini API** (`lib/gemini.ts`, model `gemini-2.0-flash-lite`,
   zdarma bez karty) na rozpoznání polí, nahraje se na **Google Disk**
   (`lib/googleDrive.ts`, service account) a uloží se jako řádek do Supabase
   tabulky `doklady` se stavem `ke_kontrole`.
3. ISDOC jde na `/api/doklady/isdoc` — žádné AI, jen parsování XML
   (`lib/isdoc.ts`) — **potřebuje ověřit na reálném souboru od dodavatele**,
   přesné názvy polí v ISDOC schématu se mezi verzemi/dodavateli mohou lišit.
4. V kontrolním okně se dá vše opravit → **Potvrdit doklad** uloží opravy
   (`PATCH /api/doklady/[id]`) a appka tě pošle na **Čeká na vyřízení**.
5. Tam je doklad vidět skutečně (čte se živě ze Supabase) → **Schválit**
   (`POST /api/doklady/[id]/schvalit`) nastaví stav na `zpracovano`.

### Rozpoznávání — proč Gemini, ne Document AI/Mindee

Google Document AI i Mindee (po 14denním trialu) vyžadují placení/kartu.
Gemini API přes Google AI Studio je zdarma bez karty, a protože appka běží
pro uživatelku v EU, platí na ni (podle oficiálních podmínek Google) stejná
pravidla ochrany dat jako na placené verzi — žádné trénování, žádné čtení
lidmi. Limit zdarma: 500 požadavků/den na `gemini-2.0-flash-lite`, při
běžném objemu appky daleko stačí.

### Zbytek rozložení (zatím vizuální prototyp)

- **Přehled, Faktury, Účtenky, Náklady** — KPI, tabulky a přepínač měsíců
  fungují se vzorovými/napojenými daty podle finálního návrhu.
- **Banka, Daně a odvody, Nastavení** — zatím jen rámeček.
- **Dodavatelé** — top 5 + tabulka se středisky, zatím vzorová data (přiřazení
  střediska z `Nastavení` do tabulky `dodavatele_stredisko` ještě není
  propojené).

## Nastavení (co musí proběhnout, než appka reálně zpracuje doklad)

1. **Supabase** — v SQL editoru spustit `Moje vložené soubory/supabase-schema.sql`
   (lokálně u appky, mimo git).
2. **Google Cloud** — projekt, zapnuté Drive API, service account s klíčem,
   na Disku nasdílená složka tomu service accountu (Editor).
3. **Google AI Studio** (aistudio.google.com) — API klíč pro Gemini.
4. Ve **Vercelu** nastavit proměnné (Project → Settings → Environment Variables):
   - `APP_PASSWORD`, `AUTH_SECRET` (stejné jako dřív)
   - `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (stejné jako u firemni-app)
   - `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`
     (pole `private_key` ze staženého JSON klíče, i se začátkem
     `-----BEGIN PRIVATE KEY-----`), `GOOGLE_DRIVE_FOLDER_ID`
   - `GEMINI_API_KEY`
5. **Redeploy** (Deployments → „⋯" u posledního nasazení → Redeploy).

## Zaheslování appky

Jedno sdílené heslo, ne jednotlivé účty (`APP_PASSWORD` + `AUTH_SECRET`).
Middleware chrání vše kromě `/login`.

## Příští kroky

1. Vyzkoušet celý tok naostro (fotka → Gemini → Disk → Supabase → schválení).
2. Ověřit `lib/isdoc.ts` na reálném ISDOC souboru a doladit cesty k polím.
3. **Pohoda XML export** — dataPack, `receivedInvoice`, pro faktury; účtenky
   zatím jen PDF/tisk (jiná agenda v Pohodě, formát se teprve řeší).
4. Propojit přiřazení středisek (Nastavení → `dodavatele_stredisko`) se
   skutečnými doklady a stránkou Dodavatelé.
5. `mesicni_souhrny` — naplňovat při schválení/exportu, aby fungovalo
   meziroční porovnání na Přehledu i po smazání starších dokladů.

## Nasazení

```bash
cd "Desktop/CLAUDE/Aplikace CLAUDE/účetní-app"
git add -A
git commit -m "popis změny"
git push
```
