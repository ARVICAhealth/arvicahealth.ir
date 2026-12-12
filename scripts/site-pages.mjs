import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const pages = {
  "/": { key: "home", file: "home.html", title: "ARVICA | سلامت هوشمند آرویکا", description: "راهکارهای دیجیتال برای آزمایشگاه؛ پلتفرم دیجیتال و دستیارهای هوشمند آرویکا." },
  "/products/": { key: "products", file: "products.html", title: "محصولات | سلامت هوشمند آرویکا", description: "آشنایی با پلتفرم دیجیتال آزمایشگاه و دستیارهای هوشمند آرویکا." },
  "/solutions/": { key: "solutions", file: "solutions.html", title: "راهکارها | سلامت هوشمند آرویکا", description: "زمینه‌های کاری و سازمانی آزمایشگاه برای شناخت نیازها و آغاز گفت‌وگو." },
  "/about/": { key: "about", file: "about.html", title: "درباره ما | سلامت هوشمند آرویکا", description: "نحوه عملکرد مفهومی و اصول طراحی راهکارهای سلامت هوشمند آرویکا." },
  "/contact/": { key: "contact", file: "contact.html", description: "راهی برای آغاز گفت‌وگو درباره راهکارهای دیجیتال آزمایشگاه آرویکا.", title: "تماس با ما | سلامت هوشمند آرویکا" },
};

export function normalizeRoute(pathname) {
  if (pathname === "/") return "/";
  const clean = pathname.replace(/\/{2,}/g, "/").replace(/\/$/, "");
  const route = `${clean}/`;
  return pages[route] ? route : null;
}

export async function renderPage(pathname, root = resolve(fileURLToPath(new URL("..", import.meta.url)))) {
  const route = normalizeRoute(pathname);
  if (!route) return null;
  const page = pages[route];
  const [shell, content] = await Promise.all([
    readFile(resolve(root, "index.html"), "utf8"),
    readFile(resolve(root, "pages", page.file), "utf8"),
  ]);
  return shell
    .replace("{{PAGE_CONTENT}}", content.trim())
    .replaceAll("{{PAGE_TITLE}}", page.title)
    .replaceAll("{{PAGE_DESCRIPTION}}", page.description)
    .replace(/<a href="([^"]+)" data-nav-page="([^"]+)">/g, (match, href, key) =>
      key === page.key ? `<a href="${href}" aria-current="page">` : `<a href="${href}">`,
    )
    .replace("</head>", route === "/solutions/"
      ? '    <link rel="icon" type="image/svg+xml" href="/assets/illustrations/solutions-map-mark.svg">\n  </head>'
      : "</head>");
}
