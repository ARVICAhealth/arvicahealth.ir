/**
 * Read only the known script shape in our generated Vite HTML template.
 * This is a build invariant for controlled source, not an HTML sanitizer.
 * Fail closed if the template adds another script or changes the entry
 * module shape; exact unmodified inline bytes are used for CSP hashes.
 */
export function readBootScripts(html: string): string[] {
  const tags = [...html.matchAll(/<script\b[^>]*>/gi)];
  const modules = tags.filter(([tag]) => /^<script type="module" crossorigin src="\/assets\/[a-z0-9_-]+\.js">$/i.test(tag));
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)].map(match => match[1]);
  if (tags.length !== 3 || modules.length !== 1 || inline.length !== 2) {
    throw new Error('Unexpected script tag in generated route shell');
  }
  return inline;
}
