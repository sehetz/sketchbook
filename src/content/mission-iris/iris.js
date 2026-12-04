// ============================================
// Mission Iris – content
// Everything that appears on /mission-iris lives here (plus the two .md
// files next to it). Plain data, no JSX – also read by
// scripts/generate-static-pages.js for the static HTML.
// How to add pages/chapters: see README.md in this folder.
// ============================================

// ── Comic chapters ───────────────────────────────────────────
// Pages are numbered continuously across chapters. Images follow the
// naming rule public/media/iris/mission-iris-page-001.webp, -002, …
// New page: add the image, raise `pages` of the current chapter.
// New chapter: add a line – its pages continue the numbering.
export const CHAPTERS = [
  { title: "The Mechanic", date: "Feb 2026", pages: 11 },
];

// ── Lore: World ──────────────────────────────────────────────
// imageSrc: null → placeholder
export const WORLD = [
  {
    title: "Menemne Station",
    description:
      "Menemne Station is Humanity’s last big civilization hub, orbiting around a mostly uninhabitable Earth. Ruled by the node council & Menemne humans live in a state of isolated community where everyone serves a purpose (well, they better do!)",
    imageSrc: "/media/iris/mission-iris-world-menemne-station.webp",
  },
];

// ── Lore: Characters ─────────────────────────────────────────
export const CHARACTERS = [
  {
    title: "Verda-Star-WI",
    description:
      "Verda Star WI may be as wild as her origin, but those who lean toward extremes are often the easiest to control.",
    imageSrc: "/media/iris/mission-iris-characters-verda.webp",
  },
  {
    title: "Kat-Shar-OR",
    description:
      "Kat Shar OR is friendly, reliable, creative, and just. All qualities that would flourish in a fair society. But fate had other plans. None of this applies on the Menemne orbit station, where she lives.",
    imageSrc: "/media/iris/mission-iris-characters-kat.webp",
  },
  {
    title: "Iru",
    description:
      "Where Menemne is the manifestation of reason, Iru embodies chaos, they live between the cracks of the known. Iru is a shapeshifting entity, a trickster and foremost a siren luring wanderers into the unknown reaches of space with haunting songs.",
    imageSrc: null,
  },
  {
    title: "Menemne",
    description:
      "Menemne is the all-seeing entity, a god-born AI that controls everything from the station's infrastructure to its social order. Menemne's gaze is everywhere, and its judgment is absolute.",
    imageSrc: "/media/iris/mission-iris-characters-menemne.webp",
  },
  {
    title: "IRIS",
    description:
      "The IRIS unit is a lightweight sentient deep space vessel designed for long range solo missions. Initially standardized and obedient, each unit gradually adapts to its pilot’s patterns and decisions. What results is something that exists uneasily between machine, companion, and witness. Inside, the craft feels less like a cockpit and more like a small room in orbit, shaped over time by the presence of its pilot.",
    imageSrc: "/media/iris/mission-iris-characters-iris-spaceship.webp",
  },
];

// ── Derived ──────────────────────────────────────────────────

export function iris_pageImage(number) {
  return `/media/iris/mission-iris-page-${String(number).padStart(3, "0")}.webp`;
}

// All comic pages in reading order: { number, title, date, imageSrc }
export function iris_pages(chapters = CHAPTERS) {
  let number = 0;
  return chapters.flatMap((chapter) =>
    Array.from({ length: chapter.pages }, () => {
      number += 1;
      return { number, title: chapter.title, date: chapter.date, imageSrc: iris_pageImage(number) };
    })
  );
}

// Text → paragraphs (separated by blank lines)
export function iris_paragraphs(text) {
  return text
    .trim()
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}
