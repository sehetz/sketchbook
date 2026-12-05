# Mission Iris – Inhalte pflegen

Alles, was auf [sehetz.ch/mission-iris](https://sehetz.ch/mission-iris) steht, kommt aus diesem Ordner und aus den Bildern in `public/media/iris/`.

| Datei | Was drin steht |
|---|---|
| `iris.js` | Kapitel (Comic-Seiten), World, Characters |
| `synopsis.md` | Text im Bereich „Synopsis“ |
| `project.md` | Text im Bereich „Project“ – Absätze durch eine Leerzeile trennen |

Nach jeder Änderung: committen und auf `main` pushen. Die Seite geht nach ein paar Minuten automatisch live.

---

## Neue Comic-Seite hinzufügen

### 1. Bild vorbereiten

- Format: **`.webp`**
- Größe: **1080 × 1440 px** (Hochformat 3:4) – immer, auch bei World & Characters. Andere Formate werden beschnitten; der Build meldet sie als Warnung („Mission Iris Bild“ im GitHub-Actions-Lauf)
- Name: **`mission-iris-page-NNN.webp`**, `NNN` = Seitennummer **dreistellig**

### 2. Die richtige Nummer finden

Die Seiten sind **über alle Kapitel hinweg fortlaufend** nummeriert.
Die neue Nummer ist: **alle `pages` in `CHAPTERS` zusammengezählt + 1**.

Beispiel – so sieht `iris.js` aus:

```js
export const CHAPTERS = [
  { title: "The Mechanic", date: "Feb 2026", pages: 11 },
];
```

→ Es gibt Seiten 001–011. Die nächste Seite heißt **`mission-iris-page-012.webp`**.

### 3. Bild ablegen

Datei nach **`public/media/iris/`** legen.

### 4. Zahl erhöhen

In `iris.js` beim **letzten** Kapitel `pages` um 1 erhöhen:

```js
  { title: "The Mechanic", date: "Feb 2026", pages: 12 },
```

Fertig. Mehrere Seiten auf einmal: alle Bilder ablegen (012, 013, 014 …) und `pages` entsprechend erhöhen.

---

## Neues Kapitel beginnen

Eine neue Zeile **unten** in `CHAPTERS` anfügen. Die Nummerierung läuft einfach weiter.

```js
export const CHAPTERS = [
  { title: "The Mechanic", date: "Feb 2026", pages: 11 },
  { title: "Second Chapter", date: "Mär 2026", pages: 3 },
];
```

→ „Second Chapter“ besteht aus **`mission-iris-page-012.webp`, `-013`, `-014`**.

Titel und Datum stehen im Viewer neben jeder Seite des Kapitels.

---

## Übersicht: welche Seite in welcher Datei?

| Kapitel | pages | Dateien |
|---|---|---|
| The Mechanic | 11 | 001 – 011 |
| Second Chapter | 3 | 012 – 014 |
| Third Chapter | 5 | 015 – 019 |

---

## World & Characters

In `iris.js` unter `WORLD` bzw. `CHARACTERS` einen Eintrag kopieren und anpassen:

```js
  {
    title: "Name",
    description:
      "Beschreibung …",
    imageSrc: "/media/iris/mission-iris-characters-name.webp",
  },
```

- Bild (3:4) nach `public/media/iris/` legen, Pfad bei `imageSrc` eintragen
- Noch kein Bild? `imageSrc: null` → es erscheint ein Platzhalter
- Die Reihenfolge in der Liste = Reihenfolge auf der Seite
- Anführungszeichen im Text: `"` innerhalb des Textes mit `\"` schreiben (oder typografische „ “ verwenden)

---

## Häufige Fehler

| Problem | Ursache |
|---|---|
| Leere Seite im Viewer | `pages` erhöht, aber Bild fehlt oder Name falsch (z. B. `page-12` statt `page-012`) |
| Seite fehlt | Bild abgelegt, aber `pages` nicht erhöht |
| Falsche Reihenfolge | Nummern im Dateinamen nicht lückenlos fortlaufend |
| Bild beschnitten | Bild ist nicht 3:4 (1080 × 1440) |
