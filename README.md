# Vedomostný duel

Kvíz naživo až pre 5 hráčov, inšpirovaný televíznou súťažou Duel. Beží v prehliadači na telefóne, tablete aj počítači, nič sa neinštaluje. Nie je to produkt STVR.

## Spustenie

Treba Node.js 20 alebo novší.

```bash
npm install
```

```bash
npm start
```

Hra je potom na `http://localhost:3000`. Na iných zariadeniach v tej istej wifi sieti otvorte `http://IP-ADRESA-POČÍTAČA:3000`.

## Ako sa hrá

- **Cez internet:** jeden hráč založí hru a pošle ostatným odkaz, QR kód alebo štvorpísmenový kód. Hrá sa v dvojici až pätici, voľné miesta možno doplniť počítačom.
- **Na jednom zariadení:** sám na osobný rekord alebo viacerí hráči, ktorí si zariadenie podávajú. Funguje aj bez servera.

Počítačový súper je v oboch prípadoch nepovinný.

1. **Minútovka:** 10 otázok, 60 sekúnd, 30 € za správnu odpoveď, za všetkých desať navyše 100 €.
2. **Vlastná téma:** hráč si vyberie tému a vklad 10 až 100 €. Chyba vklad odpočíta.
3. **Tému vyberá súper:** vklad 20 až 200 €. Pri hre bez súpera ju určí žreb.

Vyhráva najvyššie konto, pri zhode rozhoduje počet správnych odpovedí. Priebeh kôl vychádza z televízie; výšky vkladov v 2. a 3. kole a štyri možnosti odpovede sú vlastné riešenie. Pravidlá sú na začiatku súboru `public/engine.js` (`RULES`).

## Nasadenie na internet

Hra potrebuje bežiaci server Node s podporou WebSocket, obyčajný webhosting pre statické stránky nestačí.

- **Render:** nahrajte projekt do repozitára na GitHube, v Renderi zvoľte New → Blueprint a vyberte repozitár. Nastavenie je v `render.yaml`. Bezplatný server po čase bez návštev zaspí a prvé otvorenie potom trvá dlhšie.
- **Iný hosting:** použite `Dockerfile`, port sa nastavuje premennou `PORT`.

Rozohrané hry sú v pamäti jedného servera. Po reštarte sa stratia a server sa nedá spustiť vo viacerých kópiách naraz.

## Otázky

Zdrojové tabuľky sú v `bank/`. Po úprave spustite:

```bash
npm run build
```

Tým vznikne nový `public/questions.json`. Reštartujte server, aby ho načítal.

| Zápis | Význam |
|---|---|
| `@kat Názov` | téma |
| `@t id \| otázka {} \| opačná otázka {}` | dvojice `a=b;a=b`, z každej vznikne otázka oboma smermi; `-` opačný smer vynechá |
| `@y id \| …` | to isté pre roky a čísla, nesprávne možnosti sú blízke hodnoty |
| `@set id \| otázka {}` | riadky `Skupina:položka;položka` |
| `@q id` | riadky `Otázka\|správna\|zlá\|zlá\|zlá` |
| `@s` | nová podskupina, z ktorej sa berú nesprávne možnosti |

Väčšina otázok vzniká zo šablón nad tabuľkami faktov. Fakty neboli jednotlivo overené oproti zdroju, chybu opravíte v príslušnej tabuľke.

## Vzhľad a zvuk

- Dizajn a pôvodné rendery sú v súbore [Vedomostný duel – dizajn hry](https://www.figma.com/design/fBcLmnbSXboQoLryiNiHP4) vo Figme. Zmenšené výrezy pre web sú v `public/img`.
- Farby, svetlá a písmo sa nastavujú na začiatku `public/style.css`. Svetlo v štúdiu má vždy farbu hráča na ťahu.
- Zvuky a hudbu syntetizuje `public/sound.js` priamo v prehliadači, bez nahrávok. Hráč ich môže vypnúť každé zvlášť.

## Testy

```bash
npm test
```

## Zdroje údajov

- `bank/staty.json`: odvodené z [mledoze/countries](https://github.com/mledoze/countries), licencia [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), slovenské názvy z [Unicode CLDR](https://cldr.unicode.org/). Tento súbor zostáva pod ODbL.
- Obrázky v `public/img`: vygenerované umelou inteligenciou vo Figme.
