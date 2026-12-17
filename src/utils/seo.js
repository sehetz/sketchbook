// ============================================
// SEO UTILITIES – Consolidated
// ============================================
// 
// All SEO-related utilities in one place:
//   - Meta tags & Open Graph (head_update)
//   - Alt text & descriptions
//   - JSON-LD structured data
//   - Sitemap generation
// ============================================

import { text_labelToSlug } from "./routing.js";

// ============================================
// META TAGS & OPEN GRAPH
// ============================================

/**
 * Generate OG image URL from project slug
 * Checks if generated OG image exists, otherwise falls back to default
 * 
 * @param {String} slug - Project slug (e.g., "harbourwalk")
 * @returns {String} OG image URL
 */
export function getOgImage(slug) {
  if (!slug) return "https://sehetz.ch/og-image.jpg";
  return `https://sehetz.ch/og/${slug}.jpg`;
}

/**
 * Dynamic meta tags hook
 * Used in: App.jsx, CaseDetail.jsx
 * What: Updates document title, meta tags, OG tags, and canonical URL
 * 
 * @param {Object} options - { title, description, image, url, slug }
 */
export function head_update({ 
  title = "Sehetz Sketchbook", 
  description = "Creative portfolio showcasing design, illustration, and digital art.",
  image = "https://sehetz.ch/og-image.jpg",
  url = "https://sehetz.ch",
  slug = null
} = {}) {
  // Auto-generate OG image from slug if not explicitly provided
  const ogImage = slug ? getOgImage(slug) : image;
  
  // Update document title
  if (typeof document !== 'undefined') {
    document.title = title;
  }

  // Update/create meta tags
  const setMetaTag = (name, content, isProperty = false) => {
    if (typeof document === 'undefined') return;
    
    const attr = isProperty ? 'property' : 'name';
    let tag = document.querySelector(`meta[${attr}="${name}"]`);
    
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute(attr, name);
      document.head.appendChild(tag);
    }
    
    tag.setAttribute('content', content);
  };

  // Standard meta tags
  setMetaTag('description', description);
  setMetaTag('viewport', 'width=device-width, initial-scale=1.0');
  
  // Open Graph
  setMetaTag('og:title', title, true);
  setMetaTag('og:description', description, true);
  setMetaTag('og:image', ogImage, true);
  setMetaTag('og:url', url, true);
  setMetaTag('og:type', 'website', true);
  setMetaTag('og:image:width', '1200', true);
  setMetaTag('og:image:height', '630', true);
  
  // Twitter Card
  setMetaTag('twitter:card', 'summary_large_image');
  setMetaTag('twitter:title', title);
  setMetaTag('twitter:description', description);
  setMetaTag('twitter:image', ogImage);

  // Canonical URL
  if (typeof document !== 'undefined') {
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;
  }
}

// ============================================
// ALT TEXT & DESCRIPTIONS
// ============================================

/**
 * Generate descriptive alt text from filename or project title
 * Used in: ImageBlock.jsx, LinkBlock.jsx, CaseTeaser.jsx
 * What: Creates accessible image descriptions from filename or project metadata
 * 
 * Examples:
 *   - "my-project-sketch.jpg" → "My Project Sketch"
 *   - alt_generate("img.png", "Web Design", 2) → "Web Design - Image 3"
 *   
 * @param {String} filename - Image filename with extension
 * @param {String} projectTitle - Project title (optional fallback)
 * @param {Number} blockIndex - Block position in content (0-indexed)
 * @returns {String} Descriptive alt text
 */
export function alt_generate(filename, projectTitle = "", blockIndex = 0) {
  if (!filename && !projectTitle) return "Project image";
  
  // If custom text provided, use it
  if (projectTitle) {
    return `${projectTitle} - Image ${blockIndex + 1}`;
  }
  
  // Parse filename: remove extension, replace separators with spaces
  const nameWithoutExt = filename?.replace(/\.[^.]+$/, '') || "image";
  const formatted = nameWithoutExt
    .replace(/[-_]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  
  // Capitalize first letter of each word
  return formatted
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Extract first text block from blocks array for meta description
 * Used in: CaseDetail.jsx, DataView.jsx
 * What: Finds first text content block, removes HTML, truncates to 160 characters
 * 
 * @param {Array} blocks - Array of { type, data } content blocks
 * @param {Number} maxLength - Maximum description length (default: 160 SEO standard)
 * @returns {String} Cleaned text excerpt with ellipsis if truncated
 */
export function desc_extractFirst(blocks, maxLength = 160) {
  if (!blocks?.length) return "";
  
  // Find first text block
  const textBlock = blocks.find(b => b.type?.includes('text'));
  
  if (!textBlock || typeof textBlock.data !== 'string') {
    return "";
  }
  
  // Clean HTML and truncate
  const text = textBlock.data
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/\s+/g, ' ')     // Normalize whitespace
    .trim();
  
  return text.substring(0, maxLength) + (text.length > maxLength ? '...' : '');
}

// ============================================
// STRUCTURED DATA (JSON-LD)
// ============================================

// Single source for client AND static HTML (scripts/generate-static-pages.js).
// All pages point to the same @id, so Google reads them as one person.
const SITE_URL = "https://sehetz.ch";
const PERSON_ID = `${SITE_URL}/#sarah-heitz`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const PERSON_REF = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: "Sarah Elena Heitz",
  url: `${SITE_URL}/sarah-heitz`,
};

/**
 * Person: who Sarah is. No current employer: former employers and
 * schools are all in alumniOf.
 */
function schema_getPerson() {
  return {
    ...PERSON_REF,
    alternateName: ["Sarah Heitz", "Sehetz"],
    description: "Sarah Elena Heitz is an illustrator, graphic and information designer based in Basel, Switzerland. Under the name Sehetz she works on illustration, comics, data visualization, packaging, photography and web development.",
    jobTitle: ["Illustrator", "Graphic Designer", "Information Designer"],
    email: "mailto:hoi@sehetz.ch",
    image: `${SITE_URL}/media/Sarah-Heitz-sehetz.jpg`,
    birthDate: "1995-10-10",
    gender: "female",
    nationality: { "@type": "Country", name: "Germany" },
    knowsLanguage: ["de", "en"],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Basel",
      addressCountry: "CH",
    },
    brand: {
      "@type": "Brand",
      name: "Sehetz",
      url: SITE_URL,
      logo: `${SITE_URL}/icon-512.png`,
    },
    alumniOf: [
      { "@type": "CollegeOrUniversity", name: "Hochschule Trier", url: "https://www.hochschule-trier.de/" },
      { "@type": "CollegeOrUniversity", name: "Akademia Sztuk Pięknych, Kraków", url: "https://www.asp.krakow.pl/" },
      { "@type": "Organization", name: "Superdot", url: "https://www.superdot.studio/" },
      { "@type": "Organization", name: "Carnault", url: "https://carnault.com/en" },
    ],
    memberOf: { "@type": "Organization", name: "Comic Crew BL/BS" },
    hasCredential: {
      "@type": "EducationalOccupationalCredential",
      name: "Bachelor of Arts",
      credentialCategory: "degree",
    },
    knowsAbout: [
      "Illustration",
      "Comics",
      "Graphic Design",
      "Information Design",
      "Data Visualization",
      "Packaging Design",
      "Photography",
      "UX Design",
      "UI Design",
      "Design Systems",
      "Frontend Development",
    ],
    sameAs: [
      "https://www.instagram.com/sehetz/",
      "https://www.linkedin.com/in/sehetz/",
      "https://www.behance.net/sehetz",
      "https://ch.pinterest.com/sehetzch/",
    ],
  };
}

function schema_getWebSite() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: "Sehetz",
    alternateName: ["Sehetz Sketchbook", "sehetz.ch"],
    description: "Portfolio of Sarah Elena Heitz, illustrator, graphic and information designer in Basel, Switzerland.",
    inLanguage: "en",
    publisher: { "@id": PERSON_ID },
  };
}

function schema_getMissionIris() {
  return {
    "@type": "ComicSeries",
    "@id": `${SITE_URL}/mission-iris#comic`,
    name: "Mission Iris",
    url: `${SITE_URL}/mission-iris`,
    description: "Mission Iris is a visual sci-fi rock opera about autonomy, control, and the quiet moment when a human being begins to think for themselves.",
    image: `${SITE_URL}/og/mission-iris-og-image.webp`,
    genre: "Science Fiction",
    inLanguage: "en",
    author: PERSON_REF,
    creator: PERSON_REF,
    isPartOf: { "@id": WEBSITE_ID },
  };
}

/**
 * Schema for every page that is not a single project
 * Used in: App.jsx, scripts/generate-static-pages.js
 *
 * @param {String} pathname - e.g. "/", "/sarah-heitz", "/mission-iris"
 * @returns {Object} JSON-LD @graph
 */
export function schema_getPage(pathname = "/") {
  const path = pathname.replace(/\/$/, "");
  const graph = [schema_getWebSite(), schema_getPerson()];

  if (path === "/sarah-heitz" || path === "/about") {
    graph.push({
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/sarah-heitz#page`,
      url: `${SITE_URL}/sarah-heitz`,
      name: "Sarah Elena Heitz – Illustrator & Designer",
      inLanguage: "en",
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: { "@id": PERSON_ID },
    });
  }
  if (path === "/mission-iris") graph.push(schema_getMissionIris());

  return { "@context": "https://schema.org", "@graph": graph };
}

/**
 * CreativeWork schema for a single project
 * Used in: CaseDetail.jsx, scripts/generate-static-pages.js
 *
 * @param {Object} project - Project from NocoDB (raw or normalized)
 * @param {String} description - Plain text description
 * @param {Array} images - Site paths of existing images ("/media/x.webp"), static build only
 * @returns {Object} JSON-LD CreativeWork
 */
export function schema_getCreativeWork(project, description = "", images = []) {
  const title = project.Title || "Untitled Project";
  const slug = text_labelToSlug(title);
  const skills = (project._nc_m2m_sehetz_skills || []).map(s => s.skill?.Skill).filter(Boolean);
  const gears = (project._nc_m2m_sehetz_gears || []).map(g => g.gear?.Gear).filter(Boolean);
  // "sehetz" is Sarah herself, every other team contributed
  const teams = (project._nc_m2m_sehetz_teams || [])
    .map(t => t.team)
    .filter(t => t?.Team && t.Team !== "sehetz");
  // Same URL as the canonical static page, also when opened via /gears or /teams
  const url = skills.length
    ? `${SITE_URL}/skills/${text_labelToSlug(skills[0])}/${slug}`
    : SITE_URL;

  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${url}#work`,
    name: title,
    url,
    ...(description ? { description } : {}),
    ...(project.Datum ? { dateCreated: project.Datum } : {}),
    ...(skills.length ? { genre: skills } : {}),
    keywords: [...skills, ...gears].join(", "),
    ...(images.length ? { image: images.map(src => SITE_URL + encodeURI(src)) } : {}),
    creator: PERSON_REF,
    ...(teams.length
      ? {
          contributor: teams.map(t => ({
            "@type": "Organization",
            name: t.Team,
            ...(t.link ? { url: t.link } : {}),
          })),
        }
      : {}),
    isPartOf: { "@type": "WebSite", "@id": WEBSITE_ID, name: "Sehetz", url: SITE_URL },
  };
}

/**
 * JSON-LD as <script> tag for static HTML ("<" escaped, so text can't close the tag)
 * Used in: scripts/generate-static-pages.js
 */
export function schema_toScript(schema) {
  return `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>`;
}

/**
 * Inject JSON-LD schema script into document head
 * Used in: App.jsx, CaseDetail.jsx
 * What: Removes existing schema script, creates new one, appends to <head>
 * 
 * @param {Object} schema - JSON-LD schema object to inject
 * @side-effect Modifies document.head
 */
export function schema_inject(schema) {
  if (typeof document === 'undefined') return;

  // Remove existing schema script if present
  const existing = document.querySelector('script[type="application/ld+json"]');
  // Prerendered schema of the same project is already there and has the images → keep
  if (existing && schema["@id"] && existing.textContent.includes(`"@id":"${schema["@id"]}"`)) return;
  if (existing) existing.remove();

  // Create and inject new schema
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(schema);
  document.head.appendChild(script);
}

// ============================================
// SITEMAP GENERATION
// ============================================

/**
 * Escape XML special characters for safe XML output
 * @private
 */
function xml_escape(unsafe) {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Generate XML sitemap from projects data
 * Used in: scripts/generate-sitemap.js (run during build to create public/sitemap.xml)
 * What: Creates XML sitemap with all project URLs, priorities, and lastmod dates
 * 
 * @param {Array} projects - Array of projects from NocoDB
 * @returns {String} XML sitemap content ready to write to file
 */
export function sitemap_generate(projects = []) {
  const baseUrl = "https://sehetz.ch";
  
  // Start with base URLs (homepage, etc)
  const urls = [
    { loc: baseUrl, lastmod: new Date().toISOString().split('T')[0], priority: "1.0" },
    { loc: `${baseUrl}/sarah-heitz`, lastmod: new Date().toISOString().split('T')[0], priority: "0.9" },
    { loc: `${baseUrl}/mission-iris`, lastmod: new Date().toISOString().split('T')[0], priority: "0.8" },
    { loc: `${baseUrl}/impressum`, lastmod: new Date().toISOString().split('T')[0], priority: "0.3" },
    { loc: `${baseUrl}/privacy`, lastmod: new Date().toISOString().split('T')[0], priority: "0.3" },
  ];

  // Add project URLs from data
  const onlineProjects = projects.filter(p => p.is_online === 1 || p.is_online === true || p.is_online === "1" || typeof p.is_online === 'undefined');
  
  console.log(`[Sitemap] Total projects: ${projects.length}`);
  console.log(`[Sitemap] is_online values:`, projects.map((p, i) => `${i}: ${p.is_online}`).join(', '));
  console.log(`[Sitemap] Processing ${onlineProjects.length} projects (after filter)`);
  
  onlineProjects.forEach((project, idx) => {
    const title = project.Title || "";
    const slug = text_labelToSlug(title);
    const datum = project.Datum || new Date().toISOString().split('T')[0];

    // Skills (M2M)
    const skills = Array.isArray(project._nc_m2m_sehetz_skills)
      ? project._nc_m2m_sehetz_skills.map(s => s.skill?.Skill).filter(Boolean)
      : [];

    // Logging for debug
    console.log(`[Sitemap] Project ${idx + 1}: "${title}" | skills=[${skills.join(', ')}]`);

    // Add skill URLs (have real static HTML pages)
    skills.forEach(skillName => {
      const skillSlug = text_labelToSlug(skillName);
      urls.push({
        loc: `${baseUrl}/skills/${skillSlug}/${slug}`,
        lastmod: datum,
        priority: "0.8"
      });
    });

    // Note: /gears/ and /teams/ filter pages are SPA-only, no static HTML → excluded from sitemap
  });

  // Remove duplicates (use Map to keep first occurrence)
  const uniqueUrls = Array.from(new Map(urls.map(u => [u.loc, u])).values());

  // Generate XML
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${uniqueUrls.map(url => `  <url>
    <loc>${xml_escape(url.loc)}</loc>
    <lastmod>${url.lastmod}</lastmod>
    <priority>${url.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

  return xml;
}
