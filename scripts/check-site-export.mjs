import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url);
const { blogSource, postUpdatedDate } = await jiti.import(
  "../src/lib/blog-source.ts",
);
const { siteConfig } = await jiti.import("../src/data/site.ts");
const { mathMapNodes } = await jiti.import("../src/data/math-map.ts");
const { courseAtlases } = await jiti.import("../src/data/course-maps/index.ts");
const { k12Atlases, k12Topics } = await jiti.import("../src/data/k12/index.ts");
const { subjectAtlases } = await jiti.import(
  "../src/data/k12-subjects/atlas.ts",
);
const { physicsFormulaAtlas } = await jiti.import(
  "../src/data/physics-formulas.ts",
);
const root = path.resolve("out");
assert(
  existsSync(path.join(root, "index.html")),
  "Build the site before checking its export",
);
const base = new URL(siteConfig.url);
const failures = [];
const htmlCache = new Map();

// Lessons load on demand: every node must ship both complete language assets.
for (const locale of ["zh", "en"]) {
  for (const node of mathMapNodes) {
    const relative = path.join(
      "assets/math-lessons",
      locale,
      node.id + ".json",
    );
    const exported = readFileSync(path.join(root, relative), "utf8");
    assert.equal(
      exported,
      readFileSync(path.join("public", relative), "utf8"),
      `Stale lesson export: ${relative}`,
    );
    const lesson = JSON.parse(exported);
    assert(
      lesson.beginner &&
        lesson.formal &&
        lesson.intro.beginner &&
        lesson.intro.formal,
      `Incomplete lesson: ${relative}`,
    );
  }
}

// Course lessons are loaded on demand; verify the actual exported payloads.
for (const atlas of [
  ...courseAtlases,
  ...subjectAtlases,
  physicsFormulaAtlas,
]) {
  for (const locale of ["zh", "en"]) {
    const prefix = locale === "en" ? "/en" : "";
    assert(
      existsSync(path.join(root, prefix + atlas.href, "index.html")),
      `Missing course map: ${atlas.href}`,
    );
  }
  for (const node of atlas.nodes) {
    const ref = node.lesson;
    if (
      !ref ||
      !/^(?:(course|school)-lessons\/|physics-formulas$)/.test(ref.namespace)
    )
      continue;
    const relative = `assets/${ref.namespace}/${ref.locale}/${ref.id}.json`;
    assert.equal(
      readFileSync(path.join(root, relative), "utf8"),
      readFileSync(path.join("public", relative), "utf8"),
      `Stale course lesson: ${relative}`,
    );
  }
}
for (const topic of k12Topics) {
  const relative = "assets/k12-lessons/zh/" + topic.id + ".json";
  assert.equal(
    readFileSync(path.join(root, relative), "utf8"),
    readFileSync(path.join("public", relative), "utf8"),
    "Stale K12 lesson: " + topic.id,
  );
}
// The two mathematics readers share the same authored text. Verify a local
// export contains each lazy reading packet as well as each standalone page.
const { skyStudies, studySlug } = await jiti.import(
  "../src/data/k12/sky-studies.ts",
);
const { readMathStudy } = await jiti.import("../src/lib/math-study-note.ts");
const { constellations } = await jiti.import("../src/data/k12/high-sky.ts");
for (const study of skyStudies) {
  const slug = studySlug(study);
  const packet = JSON.parse(
    readFileSync(
      path.join(root, "assets/k12-lessons/sky", study.id + ".json"),
      "utf8",
    ),
  );
  const source = readFileSync(
    path.join("content/k12", study.source, slug + ".md"),
    "utf8",
  );
  assert.deepEqual(
    packet,
    readMathStudy(source),
    "Stale mathematics study: " + study.id,
  );
  for (const prefix of ["", "en/"])
    assert(
      existsSync(
        path.join(
          root,
          prefix + "learning/k12/observations",
          slug,
          "index.html",
        ),
      ),
      slug,
    );
}
for (const field of constellations) {
  const packet = JSON.parse(
    readFileSync(
      path.join(root, "assets/k12-lessons/sky", "sky-" + field.id + ".json"),
      "utf8",
    ),
  );
  assert.equal(
    packet.body,
    readFileSync(
      path.join("content/k12/field-notes", field.id + ".md"),
      "utf8",
    ),
  );
}
function isAtlasSelection(url, fragment) {
  const pathname = url.pathname.replace(/^\/en(?=\/)/, "").replace(/\/$/, "");
  const nodes =
    pathname === "/learning/math-map"
      ? mathMapNodes
      : [
          ...courseAtlases,
          ...k12Atlases,
          ...subjectAtlases,
          physicsFormulaAtlas,
        ].find((a) => a.href === pathname)?.nodes;
  return nodes?.some((n) => n.id === fragment) ?? false;
}

function filesIn(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? filesIn(file) : [file];
  });
}

function decode(value) {
  return value
    .replace(/&#(x[\da-f]+|\d+);/gi, (_, number) =>
      String.fromCodePoint(
        number[0].toLowerCase() === "x"
          ? parseInt(number.slice(1), 16)
          : Number(number),
      ),
    )
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'");
}

function attr(tag, name) {
  const match = tag.match(
    new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"),
  );
  return match ? decode(match[1] ?? match[2] ?? match[3]) : null;
}

function html(file) {
  if (!htmlCache.has(file)) {
    // Ignore payload strings, examples in scripts, CSS and comments, but keep opening tags.
    const text = readFileSync(file, "utf8")
      .replace(/<!--[^]*?-->/g, "")
      .replace(/(<(?:script|style)\b[^>]*>)[^]*?<\/(?:script|style)>/gi, "$1");
    const tags = text.match(/<[a-z][^>]*>/gi) ?? [];
    const ids = new Set(
      tags
        .flatMap((tag) => [
          attr(tag, "id"),
          /^<a\b/i.test(tag) ? attr(tag, "name") : null,
        ])
        .filter(Boolean),
    );
    htmlCache.set(file, { tags, ids });
  }
  return htmlCache.get(file);
}

function resolveFile(pathname) {
  let file = path.resolve(root, "." + decodeURIComponent(pathname));
  assert(
    file.startsWith(root + path.sep) || file === root,
    `Path escapes export: ${pathname}`,
  );
  if (existsSync(file) && statSync(file).isDirectory())
    file = path.join(file, "index.html");
  return file;
}

const pages = filesIn(root).filter((file) => file.endsWith(".html"));
let linkCount = 0;
for (const file of pages) {
  const route = "/" + path.relative(root, file).split(path.sep).join("/");
  const pageUrl = new URL(route.replace(/index\.html$/, ""), base);
  for (const tag of html(file).tags) {
    const name = tag.match(/^<([a-z]+)/i)?.[1].toLowerCase();
    const value = ["a", "link"].includes(name)
      ? attr(tag, "href")
      : ["img", "iframe", "script", "source"].includes(name)
        ? attr(tag, "src")
        : null;
    if (!value) continue;
    const url = new URL(value, pageUrl);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.hostname !== base.hostname
    )
      continue;
    linkCount += 1;
    const target = resolveFile(url.pathname);
    if (!existsSync(target)) {
      failures.push(`${route} → ${value}: missing file`);
    } else if (url.hash && target.endsWith(".html")) {
      const fragment = decodeURIComponent(url.hash.slice(1)).split(
        ":~:text=",
      )[0];
      if (
        fragment &&
        !html(target).ids.has(fragment) &&
        !isAtlasSelection(url, fragment)
      )
        failures.push(`${route} → ${value}: missing anchor`);
    }
  }
}

const sitemap = readFileSync(path.join(root, "sitemap.xml"), "utf8");
for (const prefix of ["", "/en"]) {
  const route = `${prefix}/learning/math-lab/rotations`;
  const file = path.join(root, route, "index.html");
  assert(existsSync(file), `Rotation workshop missing: ${route}`);
  const canonical = html(file).tags.find(
    (tag) => /^<link\b/i.test(tag) && attr(tag, "rel") === "canonical",
  );
  assert.equal(
    new URL(attr(canonical ?? "", "href") ?? "", base).pathname.replace(
      /\/$/,
      "",
    ),
    route,
    `Wrong rotation workshop canonical: ${route}`,
  );
  const lab = html(path.join(root, prefix + "/learning/math-lab/index.html"));
  assert(
    lab.tags.some(
      (tag) =>
        /^<a\b/i.test(tag) && [route, route + "/"].includes(attr(tag, "href")),
    ),
    `Mathematics lab omits rotation workshop: ${route}`,
  );
  const mapEntry = [...sitemap.matchAll(/<url>([^]*?)<\/url>/g)].find(
    (entry) =>
      entry[1].includes(`${route}</loc>`) ||
      entry[1].includes(`${route}/</loc>`),
  );
  assert(
    mapEntry?.[1].includes("<lastmod>2026-10-06T00:00:00.000Z</lastmod>"),
    `Rotation workshop sitemap entry missing or outdated: ${route}`,
  );
}
for (const prefix of ["", "/en"]) {
  const route = `${prefix}/learning/math-lab/galois`;
  const file = path.join(root, route, "index.html");
  assert(existsSync(file), `Group theory workshop missing: ${route}`);
  const page = readFileSync(file, "utf8");
  const title = prefix ? "Group Theory Workshop" : "群论工坊";
  assert(
    page.includes(`<title>${title}`) && page.includes("<h1>群论工坊</h1>"),
    `Wrong group theory workshop title: ${route}`,
  );
  const canonical = html(file).tags.find(
    (tag) => /^<link\b/i.test(tag) && attr(tag, "rel") === "canonical",
  );
  assert.equal(
    new URL(attr(canonical ?? "", "href") ?? "", base).pathname.replace(
      /\/$/,
      "",
    ),
    route,
    `Wrong group theory workshop canonical: ${route}`,
  );
  const lab = html(path.join(root, prefix + "/learning/math-lab/index.html"));
  assert(
    lab.tags.some(
      (tag) =>
        /^<a\b/i.test(tag) && [route, route + "/"].includes(attr(tag, "href")),
    ),
    `Mathematics lab omits group theory workshop: ${route}`,
  );
  const mapEntry = [...sitemap.matchAll(/<url>([^]*?)<\/url>/g)].find(
    (entry) =>
      entry[1].includes(`${route}</loc>`) ||
      entry[1].includes(`${route}/</loc>`),
  );
  assert(
    mapEntry?.[1].includes("<lastmod>2026-10-06T00:00:00.000Z</lastmod>"),
    `Group theory workshop sitemap entry missing or outdated: ${route}`,
  );
}
const feed = readFileSync(path.join(root, "api/feed/atom.xml"), "utf8");
const feedEntries = [...feed.matchAll(/<entry>([^]*?)<\/entry>/g)].map(
  (entry) => entry[1],
);
for (const locale of ["zh", "en"]) {
  const directory = path.resolve("content/blog", locale);
  if (!existsSync(directory)) continue;
  const prefix = locale === "en" ? "/en" : "";
  const publicPosts = blogSource.list(locale);
  const publicSlugs = new Set(publicPosts.map((post) => post.slug));
  for (const filename of readdirSync(directory).filter((name) =>
    name.endsWith(".mdx"),
  )) {
    const slug = path.basename(filename, ".mdx");
    const route = `${prefix}/blog/${slug}`;
    const target = path.join(root, route, "index.html");
    if (!publicSlugs.has(slug)) {
      assert(!existsSync(target), `Draft exported: ${route}`);
      assert(
        !sitemap.includes(`${route}</loc>`) &&
          !sitemap.includes(`${route}/</loc>`),
        `Draft in sitemap: ${route}`,
      );
      if (locale === "zh")
        assert(
          !feedEntries.some((entry) =>
            entry.includes(`<id>${base.origin}${route}</id>`),
          ),
          `Draft in feed: ${route}`,
        );
      // Check public HTML and Next's static payloads for links to the hidden route.
      for (const file of filesIn(root).filter((file) =>
        /\.(html|txt)$/.test(file),
      )) {
        const text = readFileSync(file, "utf8").replaceAll('\\"', '"');
        assert(
          !text.includes(`href="${route}"`) &&
            !text.includes(`href="${route}/"`),
          `Draft link in ${file}`,
        );
      }
    }
  }
  for (const post of publicPosts) {
    const route = `${prefix}/blog/${post.slug}`;
    assert(
      existsSync(path.join(root, route, "index.html")),
      `Published article missing: ${route}`,
    );
    const update = postUpdatedDate(post.metadata);
    const mapEntry = [...sitemap.matchAll(/<url>([^]*?)<\/url>/g)].find(
      (entry) =>
        entry[1].includes(`${route}</loc>`) ||
        entry[1].includes(`${route}/</loc>`),
    );
    assert(
      mapEntry?.[1].includes(
        `<lastmod>${new Date(update).toISOString()}</lastmod>`,
      ),
      `Wrong sitemap date: ${route}`,
    );
    const article = readFileSync(path.join(root, route, "index.html"), "utf8");
    const missingTranslation = !blogSource.read(
      post.slug,
      locale === "en" ? "zh" : "en",
    );
    const languageLabel = missingTranslation
      ? locale === "en"
        ? "Chinese version is not published yet"
        : "英文版本尚未发布"
      : locale === "en"
        ? "切换到中文"
        : "Switch to English";
    const languageButton = (article.match(/<button\b[^>]*>/g) ?? []).find(
      (tag) => attr(tag, "aria-label") === languageLabel,
    );
    assert(languageButton, `Missing language control: ${route}`);
    assert.equal(
      /\sdisabled(?:[\s=>]|$)/.test(languageButton),
      missingTranslation,
      `Translation control disagrees with publication state: ${route}`,
    );
    assert(
      article.includes(`"dateModified":"${update}"`),
      `Wrong article modification date: ${route}`,
    );
    if (locale === "zh") {
      const entry = feedEntries.find((entry) =>
        entry.includes(`<id>${base.origin}${route}</id>`),
      );
      assert(
        entry?.includes(`<updated>${new Date(update).toISOString()}</updated>`),
        `Wrong feed date: ${route}`,
      );
    }
  }
}
const expectedFeedDate = new Date(
  Math.max(
    0,
    ...blogSource
      .list("zh")
      .map((post) => Date.parse(postUpdatedDate(post.metadata))),
  ),
).toISOString();
assert.equal(
  feed.match(/<updated>(.*?)<\/updated>/)?.[1],
  expectedFeedDate,
  "Feed freshness must follow content, not build time",
);
assert.equal(
  feedEntries.length,
  blogSource.list("zh").length,
  "Feed publication count",
);
assert.equal(
  failures.length,
  0,
  `Broken local references:\n${failures.join("\n")}`,
);
console.log(
  `Site export verified: ${pages.length} HTML pages, ${linkCount} local references, publication visibility and update dates.`,
);
