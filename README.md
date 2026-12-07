# Sběr dokladů

Appka pro sběr přijatých faktur, účtenek a odpracovaných hodin pro Jana Palle s.r.o.
Next.js (App Router) + TypeScript + Tailwind, nasazeno na Vercelu, data v Supabase
(stejný projekt jako `firemni-app`, nové tabulky).

## Stav k 7. 12. 2026

**Hotovo — vizuální/interaktivní prototyp se vzorovými daty** (stejně jako Finance a
E-shop ve firemni-app na začátku): přihlášení, Dashboard, Faktury, Účtenky, Hodiny,
Report. Žádná reálná data, žádné napojení na databázi ani na Google Disk ještě není.

### Záložky

- **Dashboard** — uvítání, tři akce pod sebou (Vyfotit doklad / Vyfotit časovku /
  Export), zkratka „Ke zpracování" na filtrované Faktury.
- **Faktury / Účtenky** — filtr chipy nahoře, doklady rozbalovací po měsících,
  u Faktur navíc filtr Nezaplaceno a stav nezaplaceno na řádku. Klik na doklad
  otevře „Kontrolu dokladu" (náhled fotky + pole) — teď jen se vzorovými daty.
- **Hodiny** — bublinky se jmény (přepínání osoby), měsíce rozbalovací s celkovým
  počtem hodin v záhlaví.
- **Report** — náklady s DPH/bez DPH/DPH, úhrady zaplaceno/nezaplaceno, poslední
  export podle typu.

## Zaheslování

Stejný systém jako firemni-app — jedno sdílené heslo, ne jednotlivé účty
(`APP_PASSWORD` + `AUTH_SECRET`, viz `.env.example`). Middleware chrání vše
kromě `/login`.

## Příští kroky

1. **Supabase schéma** — tabulky `doklady`, `zamestnanci_hodiny`, `mesicni_souhrny`
   (SQL přidám, až potvrdíš přesná pole/středisek).
2. **Google Cloud + Drive** — service account, nasdílená složka na Disku pro
   permanentní uložení fotek, Document AI pro rozpoznání údajů z faktur/účtenek.
3. **Ruční/hromadné zadávání** — formulář pro zadání dokladu bez fotky, případně
   import víc řádků najednou (podobně jako „Vložit z Excelu" u marketingu).
4. **Export** — Pohoda XML (dataPack, `receivedInvoice`) pro faktury, Excel/HTML
   přehled navíc.

## Nasazení

```bash
cd "Desktop/CLAUDE/Aplikace CLAUDE/účetní-app"
git add -A
git commit -m "popis změny"
git push
```

Proměnné prostředí se nastavují ve Vercelu: Project → Settings → Environment
Variables (`APP_PASSWORD`, `AUTH_SECRET`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY` —
poslední dvě zatím zkopírovat ze stejného Supabase projektu jako u firemni-app).
