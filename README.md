# Sběr dokladů

Appka pro sběr přijatých faktur, účtenek a jejich export do Pohody pro Jana Palle s.r.o.
Next.js (App Router) + TypeScript + Tailwind, nasazeno na Vercelu, data v Supabase
(stejný projekt jako `firemni-app`, nové tabulky).

## Stav k 18. 12. 2026

**Hotovo — vizuální/interaktivní prototyp se vzorovými daty**, podle finálního
návrhu (postranní panel, duhová pastelová paleta). Žádné reálné napojení na
databázi, Google Disk ani Document AI ještě není.

### Rozložení

- **Postranní panel** — tlačítko „Nahrát doklad" (otevře modál s focením /
  výběrem souboru / ISDOC importem), 8 záložek, naposledy proběhlý export,
  přihlášená uživatelka dole. Na mobilu schovaný za hamburger.
- **Čeká na vyřízení** (`/`) — seznam ke schválení.
- **Přehled** (`/prehled`) — KPI dlaždice (nezaplacené, nutno zaplatit — riziko
  vrácení DPH po 3 měsících po splatnosti od r. 2027, přijaté dnes, ke
  zpracování), tabulka nezaplacených faktur, meziroční graf s výběrem let.
- **Faktury / Účtenky** (`/faktury`, `/uctenky`) — filtr chipy, přepínač
  měsíců (šipky, ne rozbalovací seznam — lépe škáluje v čase), tabulka
  Splatnost/Dodavatel/Částka/Stav, export (Pohoda XML + PDF u faktur, jen PDF
  u účtenek — jiná agenda v Pohodě).
- **Náklady** (`/naklady`) — KPI (Přijato/Zaplaceno/Čeká na platbu/Po
  splatnosti), rozpad DPH.
- **Banka, Daně a odvody, Nastavení** — zatím jen rámeček, obsah se doladí.
- **Dodavatelé** (`/dodavatele`) — top 5 + kompletní tabulka se středisky.

### Nahrát doklad

Tři cesty: **Vyfotit** / **Vybrat soubor** (obojí přes rozpoznávání/OCR) nebo
**Nahrát ISDOC** (strukturovaný XML formát elektronické faktury — žádné OCR
ani AI potřeba, jen parsování souboru, nižší náročnost na vybudování než
focení). Po potvrzení v kontrolním okně appka přesměruje na „Čeká na
vyřízení" (dvoustupňové schvalování: potvrzení extrakce → finální schválení).

## Zaheslování

Stejný systém jako firemni-app — jedno sdílené heslo, ne jednotlivé účty
(`APP_PASSWORD` + `AUTH_SECRET`, viz `.env.example`). Middleware chrání vše
kromě `/login`.

## Příští kroky

1. **Supabase schéma** — tabulky `doklady`, `mesicni_souhrny` (a případně
   `dodavatele_stredisko` pro přiřazení z Nastavení).
2. **Google Cloud + Drive** — service account, nasdílená složka na Disku pro
   permanentní uložení fotek, Document AI pro rozpoznání údajů z faktur/účtenek.
3. **ISDOC parser** — čistě kódová záležitost, žádná závislost na Google.
4. **Pohoda XML export** — dataPack, `receivedInvoice`, pro faktury; účtenky
   zatím jen PDF/tisk (jiná agenda v Pohodě, formát se teprve řeší).

## Nasazení

```bash
cd "Desktop/CLAUDE/Aplikace CLAUDE/účetní-app"
git add -A
git commit -m "popis změny"
git push
```

Proměnné prostředí se nastavují ve Vercelu: Project → Settings → Environment
Variables (`APP_PASSWORD`, `AUTH_SECRET`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`).
