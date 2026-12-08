import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const siteUrl = (process.env.VITE_SITE_URL || "https://www.gebc.co.kr").replace(/\/$/, "");
const today = new Date().toISOString().slice(0, 10);

const STATIC_ROUTES = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/instructors", priority: "0.9", changefreq: "weekly" },
  { path: "/programs", priority: "0.9", changefreq: "monthly" },
  { path: "/inquiry", priority: "0.9", changefreq: "monthly" },
  { path: "/apply", priority: "0.8", changefreq: "monthly" },
  { path: "/resources", priority: "0.8", changefreq: "weekly" },
  { path: "/about", priority: "0.7", changefreq: "monthly" },
  { path: "/notices", priority: "0.7", changefreq: "weekly" },
  { path: "/faq", priority: "0.7", changefreq: "monthly" },
  { path: "/privacy", priority: "0.3", changefreq: "yearly" },
  { path: "/terms", priority: "0.3", changefreq: "yearly" },
];

const CATEGORY_SLUGS = [
  "leadership-comm",
  "strategy-trend",
  "sales-marketing",
  "hr-organization",
  "cs-manner",
  "finance-wealth",
  "humanities-star",
  "motivation-wellbeing",
];

const instructorsJsonPath = path.join(rootDir, "client", "src", "data", "instructors_cleaned.json");
const outSitemapPath = path.join(rootDir, "client", "public", "sitemap.xml");

const instructors = JSON.parse(fs.readFileSync(instructorsJsonPath, "utf-8"));

const urls = [
  ...STATIC_ROUTES.map((r) => ({
    loc: `${siteUrl}${r.path}`,
    lastmod: today,
    changefreq: r.changefreq,
    priority: r.priority,
  })),
  ...CATEGORY_SLUGS.map((slug) => ({
    loc: `${siteUrl}/instructors/${slug}`,
    lastmod: today,
    changefreq: "weekly",
    priority: "0.85",
  })),
  ...instructors.map((inst) => ({
    loc: `${siteUrl}/instructor/${inst.id}`,
    lastmod: today,
    changefreq: "monthly",
    priority: inst.isFeatured ? "0.8" : "0.65",
  })),
];

const xmlLines = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(
    (u) =>
      `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`,
  ),
  "</urlset>",
  "",
];

fs.mkdirSync(path.dirname(outSitemapPath), { recursive: true });
fs.writeFileSync(outSitemapPath, xmlLines.join("\n"), "utf-8");
console.log(`[sitemap] Generated ${outSitemapPath} with ${urls.length} URLs (${siteUrl})`);
