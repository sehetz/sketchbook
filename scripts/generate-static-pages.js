// Generate static HTML pages for each project with OG meta tags
// This ensures Facebook/Twitter crawlers see the correct meta tags without executing JS

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { CHAPTERS, WORLD, CHARACTERS, iris_pages, iris_paragraphs } from "../src/content/mission-iris/iris.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Mission Iris images must be 3:4 (see src/content/mission-iris/README.md).
// Lists every image that is missing or has another ratio; in GitHub Actions
// the "::warning::" lines show up in the run summary.
async function irisCheckImages(imageSrcs) {
  const problems = [];
  for (const src of imageSrcs) {
    const file = path.resolve(__dirname, "../public", src.replace(/^\//, ""));
    try {
      const { width, height } = await sharp(file).metadata();
      if (width * 4 !== height * 3) problems.push(`${src} ist ${width} × ${height} statt 3:4 (z. B. 1080 × 1440)`);
    } catch {
      problems.push(`${src} fehlt`);
    }
  }
  for (const problem of problems) console.log(`::warning title=Mission Iris Bild::${problem}`);
  if (problems.length === 0) console.log("✅ Mission Iris: alle Bilder 3:4");
}

// Mission Iris: static body from src/content/mission-iris (same source as the page)
// Fixed 3:4 box like the page itself, so images loading in don't shift the layout
const IRIS_IMG_STYLE = "width:100%;max-width:100%;height:auto;aspect-ratio:3/4;object-fit:cover;display:block;";
async function buildMissionIrisBody() {
  const contentDir = path.resolve(__dirname, "../src/content/mission-iris");
  const synopsis = (await fs.readFile(path.join(contentDir, "synopsis.md"), "utf8")).trim();
  const project = iris_paragraphs(await fs.readFile(path.join(contentDir, "project.md"), "utf8"));
  const pages = iris_pages(CHAPTERS);
  await irisCheckImages([...pages, ...WORLD, ...CHARACTERS].map((item) => item.imageSrc).filter(Boolean));

  const loreItems = (items) =>
    items
      .map((item) => `<article><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description)}</p>${
        item.imageSrc ? `<img src="${item.imageSrc}" alt="${escapeHtml(item.title)}" loading="lazy" style="${IRIS_IMG_STYLE}" />` : ""
      }</article>`)
      .join("");

  const body = `<main class="prerender-content">
  <h1>Mission Iris</h1>
  <p>${escapeHtml(synopsis)}</p>
  <section><h2>Comic</h2>${CHAPTERS.map((c) => `<p>${escapeHtml(c.title)} – ${escapeHtml(c.date)}</p>`).join("")}${pages
    .map((p) => `<img src="${p.imageSrc}" alt="Mission Iris – ${escapeHtml(p.title)}, page ${p.number}" loading="lazy" style="${IRIS_IMG_STYLE}" />`)
    .join("")}</section>
  <section><h2>World</h2>${loreItems(WORLD)}</section>
  <section><h2>Characters</h2>${loreItems(CHARACTERS)}</section>
  <section><h2>Project</h2>${project.map((para) => `<p>${escapeHtml(para)}</p>`).join("")}</section>
</main>`;
  return { body, synopsis };
}

// Write a page as "<route>.html" (not "<route>/index.html"): GitHub Pages
// serves /route from route.html with 200, while a folder triggers a 301 to
// /route/ – which contradicts the canonical URL and blocks indexing.
async function writePage(route, html) {
  const outputPath = path.resolve(__dirname, "../dist", `${route.replace(/^\/|\/$/g, "")}.html`);
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, html, "utf8");
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function stripHtml(html) {
  return (html || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

// Resolve a NocoDB filename to a local /media/ path using the manifest
// Strips NocoDB hash suffixes like "_7bpC2" to match canonical filenames
function resolveLocalMediaPath(filename, manifest) {
  if (!filename || !manifest) return null;
  // Direct match
  if (manifest[filename]) return manifest[filename];
  // Strip NocoDB hash suffix: "name_HASH.ext" -> "name.ext"
  const stripped = filename.replace(/_[A-Za-z0-9]{4,}(\.[^.]+)$/i, "$1");
  if (stripped !== filename && manifest[stripped]) return manifest[stripped];
  // Match the runtime frontend fallback when the manifest is stale or missing an entry.
  return `/media/${encodeURIComponent(filename)}`;
}

function isVideoFile(file) {
  const mime = (file?.mimetype || file?.type || "").toLowerCase();
  const name = (file?.name || file?.title || "").toLowerCase();
  return mime.startsWith("video/") || /\.(mp4|webm|mov|m4v)$/i.test(name);
}

// Read image dimensions using sharp (returns null on error)
async function getImageDimensions(localPath) {
  if (!localPath) return null;
  const absPath = path.resolve(__dirname, "../public", localPath.replace(/^\//, ""));
  try {
    const { width, height } = await sharp(absPath).metadata();
    return { width, height };
  } catch {
    return null;
  }
}

// Build prerendered body HTML for Googlebot (React overwrites on load)
async function buildProjectBody(project, title, description, skills, gears, teams, manifest) {
  const textFields = [
    "content_01_text",
    "content_03_text",
    "content_05_text",
  ];

  const textBlocks = textFields
    .map(f => project[f])
    .filter(Boolean)
    .map(t => `<p>${stripHtml(t)}</p>`)
    .join("\n    ");

  const teaserFile = Array.isArray(project["Teaser-Image"]) ? project["Teaser-Image"][0] : null;
  const teaserFilename = teaserFile?.name || teaserFile?.title || null;
  const teaserLocalPath = teaserFilename ? resolveLocalMediaPath(teaserFilename, manifest) : null;
  const teaserIsVideo = isVideoFile(teaserFile);
  const dims = !teaserIsVideo ? await getImageDimensions(teaserLocalPath) : null;
  const dimsAttr = dims ? ` width="${dims.width}" height="${dims.height}"` : "";
  const teaserMedia = teaserLocalPath
    ? teaserIsVideo
      ? `<video src="${teaserLocalPath}" aria-label="${title} teaser" autoplay loop muted playsinline preload="metadata" style="max-width:100%;height:auto;display:block;" ></video>`
      : `<img src="${teaserLocalPath}" alt="${title}"${dimsAttr} fetchpriority="high" loading="eager" style="max-width:100%;height:auto;display:block;" />`
    : "";

  const tagsHtml = [
    ...skills.map(s => `<span>${s}</span>`),
    ...gears.map(g => `<span>${g}</span>`),
    ...teams.map(t => `<span>${t}</span>`),
  ].join(" ");

  const datum = project.Datum ? `<time datetime="${project.Datum}">${project.Datum}</time>` : "";

  return `<article>
    <h1>${title}</h1>
    ${datum}
    ${teaserMedia}
    <p>${description}</p>
    ${textBlocks}
    <nav aria-label="Tags">${tagsHtml}</nav>
    <a href="https://sehetz.ch">← Sehetz Portfolio</a>
  </article>`;
}

async function generateStaticPages() {
  console.log("📄 Generating static project pages...\n");

  try {
    // Read projects data
    const projectsPath = path.resolve(__dirname, "../public/data/projects.json");
    const projectsData = JSON.parse(await fs.readFile(projectsPath, "utf8"));
    const projects = projectsData.list || [];

    // Load media manifest for local path resolution (avoids expired NocoDB signed URLs)
    let mediaManifest = {};
    try {
      const manifestPath = path.resolve(__dirname, "../public/media-manifest.json");
      mediaManifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
    } catch {
      console.warn("⚠️  media-manifest.json not found, teaser images will be skipped in prerender");
    }

    // Read base HTML template
    const distIndexPath = path.resolve(__dirname, "../dist/index.html");
    let baseHtml = await fs.readFile(distIndexPath, "utf8");

    // Strip homepage-level SEO meta tags from the template so project/policy
    // pages don't end up with duplicate description, canonical, OG, etc.
    baseHtml = baseHtml
      .replace(/<meta name="description"[^>]*>\n?/gi, '')
      .replace(/<meta name="keywords"[^>]*>\n?/gi, '')
      .replace(/<meta name="author"[^>]*>\n?/gi, '')
      .replace(/<link rel="canonical"[^>]*>\n?/gi, '')
      .replace(/<meta property="og:[^>]*>\n?/gi, '')
      .replace(/<meta name="twitter:[^>]*>\n?/gi, '');

    let generated = 0;

    for (const project of projects) {
      if (!project.is_online) continue;
      
      const projectSlug = slugify(project.Title || "");
      if (!projectSlug) continue;

      // Get skills/gears/teams
      const skillsList = (project._nc_m2m_sehetz_skills || []).map(s => s.skill?.Skill).filter(Boolean);
      const gearsList  = (project._nc_m2m_sehetz_gears || []).map(g => g.gear?.Gear).filter(Boolean);
      const teamsList  = (project._nc_m2m_sehetz_teams || []).map(t => t.team?.Team).filter(Boolean);

      if (skillsList.length === 0) continue;
      
      const skillSlug = slugify(skillsList[0]);
      
      // Extract description
      let description = "Explore this project in the Sehetz creative portfolio.";
      const rawDesc = project.description || project.content_01_text || "";
      if (rawDesc) {
        const text = rawDesc.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
        description = text.substring(0, 160) + (text.length > 160 ? "..." : "");
      }

      const title = `${project.Title} – Sehetz Sketchbook`;
      const url = `https://sehetz.ch/skills/${skillSlug}/${projectSlug}`;
      const ogImage = `https://sehetz.ch/og/${projectSlug}.jpg`;

      // Build prerendered body content for Googlebot
      const prerenderBody = await buildProjectBody(project, project.Title, description, skillsList, gearsList, teamsList, mediaManifest);

      // Create HTML with meta tags
      let projectHtml = baseHtml;
      
      // Update title
      projectHtml = projectHtml.replace(/<title>.*?<\/title>/, `<title>${title}</title>`);
      
      // Add OG meta tags before </head>
      const metaTags = `
    <!-- Open Graph Meta Tags -->
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${ogImage}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:type" content="article" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    
    <!-- Twitter Card Meta Tags -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${ogImage}" />
    
    <!-- Standard Meta Tags -->
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${url}" />

    <!-- JSON-LD Structured Data (for Google Image Search) -->
    <script type="application/ld+json">${JSON.stringify({
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      "name": title,
      "description": description,
      "url": url,
      "datePublished": project.Datum || new Date().toISOString().split("T")[0],
      "author": { "@type": "Person", "name": "Sarah Heitz", "url": "https://sehetz.ch/sarah-heitz" },
      "keywords": skillsList.join(", "),
      "image": [
        {
          "@type": "ImageObject",
          "url": ogImage,
          "name": project.Title,
          "description": description,
          "width": 1200,
          "height": 630
        }
      ]
    })}</script>
  </head>`;
      
      projectHtml = projectHtml.replace(/<\/head>/, metaTags);

      // Inject prerendered content into #root for Googlebot
      // React will overwrite this on load, but crawlers see real text immediately
      projectHtml = projectHtml.replace(
        /<div id="root"><\/div>/,
        `<div id="root">${prerenderBody}</div>`
      );

      await writePage(`/skills/${skillSlug}/${projectSlug}`, projectHtml);

      console.log(`✅ /skills/${skillSlug}/${projectSlug}`);
      generated++;
    }

    console.log(`\n✨ Generated ${generated} static project pages!`);
    
    // Generate static pages for Privacy, Impressum und Sarah-Heitz
    console.log("\n📄 Generating static policy pages...\n");
    // baseHtml ist bereits oben deklariert und geladen

    // Sarah-Heitz page
    let sarahHtml = baseHtml;
    const sarahTitle = "Sarah Elena Heitz – Illustrator & Designer | Sehetz";
    const sarahDesc = "Portfolio and biography of Sarah Heitz, illustrator and designer from Basel, Switzerland.";
    sarahHtml = sarahHtml.replace(
      /<title>.*?<\/title>/,
      `<title>${sarahTitle}</title>`
    );
    const personSchema = {
      "@context": "https://schema.org",
      "@type": "Person",
      name: "Sarah Heitz",
      alternateName: ["Sarah Heitz", "Sarah", "sehetz"],
      description: "Graphic Designer with experience in Information Design, UX/UI, Design Systems, and Illustration.",
      jobTitle: ["Information Designer", "Illustrator", "Frontend Developer"],
      url: "https://sehetz.ch",
      email: "hoi@sehetz.ch",
      image: "https://sehetz.ch/media/Sehetz-Team-Hochschule-Trier-3.jpg",

      birthDate: "1995-10-10",
      gender: "female",
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "Hochschule Trier",
        url: "https://www.hochschule-trier.de/"
      },
      nationality: "German",
      hasCredential: [
        {
          "@type": "EducationalOccupationalCredential",
          credentialCategory: "Bachelor of Arts",
          educationalLevel: "University"
        }
      ],
      memberOf: [
        // {
        //   "@type": "Organization",
        //   name: "Swiss Graphic Designers Association"
        // }
      ],
      knowsLanguage: ["de", "en"],
      address: {
        "@type": "PostalAddress",
        addressLocality: "Basel",
        addressCountry: "CH"
      },
      sameAs: [
        "https://www.linkedin.com/in/sarah-heitz-7b722b118/",
        "https://www.instagram.com/sehetz/",
        "https://www.behance.net/sehetz",
        "https://ch.pinterest.com/sehetzch/"
      ],
      knowsAbout: [
        "Product Design",
        "UX Design",
        "UI Design",
        "Design Systems",
        "Illustration",
        "Frontend Development",
        "Comic",
      ],
      worksFor: [
        {
          "@type": "Organization",
          name: "Superdot.studio",
          url: "https://superdot.studio",
          description: "Agency for Information Design"
        },
        {
          "@type": "Organization",
          name: "Carnault.ch",
          url: "https://carnault.ch",
          description: "Luxury Brand for electric Cigarettes"
        }
      ],
      hasOccupation: [
        {
          "@type": "Occupation",
          name: "Designer"
        },
        {
          "@type": "Occupation",
          name: "Illustrator"
        },
        {
          "@type": "Occupation",
          name: "Developer"
        }
      ]
    };
    sarahHtml = sarahHtml.replace(
      /<\/head>/,
      `    <meta name="description" content="${sarahDesc}" />
    <link rel="canonical" href="https://sehetz.ch/sarah-heitz" />
    <meta property="og:title" content="${sarahTitle}" />
    <meta property="og:description" content="${sarahDesc}" />
    <meta property="og:url" content="https://sehetz.ch/sarah-heitz" />
    <meta property="og:type" content="profile" />
    <script type="application/ld+json">${JSON.stringify(personSchema)}</script>
  </head>`
    );
    await writePage(`/sarah-heitz`, sarahHtml);
    console.log(`✅ /sarah-heitz`);

    // Privacy page
    let privacyHtml = baseHtml;
    const privacyDesc = "Privacy Policy for Sehetz – Information about how personal data is collected, used, and protected on this website.";
    privacyHtml = privacyHtml.replace(
      /<title>.*?<\/title>/,
      `<title>Privacy Policy – Sehetz</title>`
    );
    privacyHtml = privacyHtml.replace(
      /<\/head>/,
      `    <meta name="description" content="${privacyDesc}" />
    <link rel="canonical" href="https://sehetz.ch/privacy" />
    <meta property="og:title" content="Privacy Policy – Sehetz" />
    <meta property="og:description" content="${privacyDesc}" />
    <meta property="og:url" content="https://sehetz.ch/privacy" />
    <meta property="og:type" content="website" />
  </head>`
    );
    await writePage(`/privacy`, privacyHtml);
    console.log(`✅ /privacy`);
    
    // Impressum page
    let impressumHtml = baseHtml;
    const impressumDesc = "Impressum for Sehetz – Legal information and imprint for this website by Sarah Heitz.";
    impressumHtml = impressumHtml.replace(
      /<title>.*?<\/title>/,
      `<title>Impressum – Sehetz</title>`
    );
    impressumHtml = impressumHtml.replace(
      /<\/head>/,
      `    <meta name="description" content="${impressumDesc}" />
    <link rel="canonical" href="https://sehetz.ch/impressum" />
    <meta property="og:title" content="Impressum – Sehetz" />
    <meta property="og:description" content="${impressumDesc}" />
    <meta property="og:url" content="https://sehetz.ch/impressum" />
    <meta property="og:type" content="website" />
  </head>`
    );
    await writePage(`/impressum`, impressumHtml);
    console.log(`✅ /impressum`);

    // Mission Iris page
    let missionIrisHtml = baseHtml;
    const missionIrisTitle = "Mission Iris – Sehetz Webcomic";
    const { body: missionIrisBody, synopsis: missionIrisSynopsis } = await buildMissionIrisBody();
    const missionIrisDesc = escapeHtml(
      missionIrisSynopsis.length > 160 ? `${missionIrisSynopsis.slice(0, 157).trimEnd()}...` : missionIrisSynopsis
    );
    // The viewer opens on the newest page – preload it, it is the LCP image
    const missionIrisFirstImage = iris_pages(CHAPTERS).at(-1).imageSrc;
    const missionIrisOgImage = "https://sehetz.ch/og/mission-iris-og-image.webp";
    missionIrisHtml = missionIrisHtml.replace(
      /<title>.*?<\/title>/,
      `<title>${missionIrisTitle}</title>`
    );
    missionIrisHtml = missionIrisHtml.replace(
      /<\/head>/,
      `    <meta name="description" content="${missionIrisDesc}" />
    <link rel="canonical" href="https://sehetz.ch/mission-iris" />
    <link rel="preload" as="image" href="${missionIrisFirstImage}" fetchpriority="high" />
    <meta property="og:title" content="${missionIrisTitle}" />
    <meta property="og:description" content="${missionIrisDesc}" />
    <meta property="og:url" content="https://sehetz.ch/mission-iris" />
    <meta property="og:type" content="website" />
    <meta property="og:image" content="${missionIrisOgImage}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${missionIrisTitle}" />
    <meta name="twitter:description" content="${missionIrisDesc}" />
    <meta name="twitter:image" content="${missionIrisOgImage}" />
  </head>`
    );
    // Prerendered content for crawlers – React replaces it on load
    missionIrisHtml = missionIrisHtml.replace(
      /<div id="root"><\/div>/,
      `<div id="root">${missionIrisBody}</div>`
    );
    await writePage(`/mission-iris`, missionIrisHtml);
    console.log(`✅ /mission-iris`);
    
    console.log(`\n✨ Generated static policy pages!`);

    // ────────────────────────────────────────────────────────────
    // Generate static pages for GEARS
    // ────────────────────────────────────────────────────────────
    console.log("\n📄 Generating static gear pages...\n");

    const gearsMap = new Map();
    for (const proj of projects) {
      if (!proj.is_online) continue;
      for (const g of (proj._nc_m2m_sehetz_gears || [])) {
        if (g.gear && g.gear.Gear) gearsMap.set(g.gear.Gear, g.gear);
      }
    }

    for (const [gearName, gear] of gearsMap) {
      const gearSlug = slugify(gearName);
      if (!gearSlug) continue;

      const gearTitle = `${gearName} – Sehetz Creative Tools`;
      let gearDesc = `${gearName} is one of the creative tools used by Sarah Heitz in her illustration and design projects.`;
      if (gear.description) {
        const cleaned = gear.description.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
        gearDesc = cleaned.substring(0, 160) + (cleaned.length > 160 ? '...' : '');
      }
      const gearUrl = `https://sehetz.ch/gears/${gearSlug}`;

      let gearHtml = baseHtml;
      gearHtml = gearHtml.replace(/<title>.*?<\/title>/, `<title>${gearTitle}</title>`);
      gearHtml = gearHtml.replace(
        /<\/head>/,
        `    <meta name="description" content="${gearDesc.replace(/"/g, '&quot;')}" />
    <link rel="canonical" href="${gearUrl}" />
    <meta property="og:title" content="${gearTitle}" />
    <meta property="og:description" content="${gearDesc.replace(/"/g, '&quot;')}" />
    <meta property="og:url" content="${gearUrl}" />
    <meta property="og:type" content="website" />
  </head>`
      );

      await writePage(`/gears/${gearSlug}`, gearHtml);
      console.log(`✅ /gears/${gearSlug}`);
    }

    // ────────────────────────────────────────────────────────────
    // Generate static pages for TEAMS
    // ────────────────────────────────────────────────────────────
    console.log("\n📄 Generating static team pages...\n");

    const teamsMap = new Map();
    for (const proj of projects) {
      if (!proj.is_online) continue;
      for (const t of (proj._nc_m2m_sehetz_teams || [])) {
        if (t.team && t.team.Team) teamsMap.set(t.team.Team, t.team);
      }
    }

    for (const [teamName, team] of teamsMap) {
      const teamSlug = slugify(teamName);
      if (!teamSlug) continue;

      const teamTitle = `${teamName} – Sehetz Team`;
      let teamDesc = `Projects and work done by Sarah Heitz together with ${teamName}.`;
      if (team.description) {
        const cleaned = team.description.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
        teamDesc = cleaned.substring(0, 160) + (cleaned.length > 160 ? '...' : '');
      } else if (team.role && team.location) {
        teamDesc = `Sarah Heitz worked as ${team.role} at ${teamName} in ${team.location}.`;
      }
      const teamUrl = `https://sehetz.ch/teams/${teamSlug}`;

      let teamHtml = baseHtml;
      teamHtml = teamHtml.replace(/<title>.*?<\/title>/, `<title>${teamTitle}</title>`);
      teamHtml = teamHtml.replace(
        /<\/head>/,
        `    <meta name="description" content="${teamDesc.replace(/"/g, '&quot;')}" />
    <link rel="canonical" href="${teamUrl}" />
    <meta property="og:title" content="${teamTitle}" />
    <meta property="og:description" content="${teamDesc.replace(/"/g, '&quot;')}" />
    <meta property="og:url" content="${teamUrl}" />
    <meta property="og:type" content="website" />
  </head>`
      );

      await writePage(`/teams/${teamSlug}`, teamHtml);
      console.log(`✅ /teams/${teamSlug}`);
    }

    console.log(`\n✨ Generated static gear and team pages!`);
  } catch (err) {
    console.error("❌ Error generating static pages:", err.message);
    process.exit(1);
  }
}

generateStaticPages();
