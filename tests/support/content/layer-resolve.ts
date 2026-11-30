import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import { parse as parseYaml } from "yaml";

/** Stable load order when resolving a layer closure from front matter. */
export const CANONICAL_LAYER_ORDER = [
  "fol.md",
  "rpl.md",
  "source/rpl.md",
  "runtime/rpl.md",
  "lrpl.md",
  "mck.md",
  "existential.md",
  "modal.md",
  "interpretive.md",
] as const;

export type LayerManifestValue = boolean | string | LayerManifestObject;

export interface LayerManifestObject {
  [key: string]: LayerManifestValue;
}

export type LayerManifest = string[] | LayerManifestObject;

function stripFrontmatter(markdown: string): { yaml: string | null; body: string } {
  if (!markdown.startsWith("---")) {
    return { yaml: null, body: markdown };
  }
  const end = markdown.indexOf("\n---", 3);
  if (end === -1) {
    return { yaml: null, body: markdown };
  }
  const yaml = markdown.slice(3, end).trim();
  const body = markdown.slice(end + 4).replace(/^\n/, "");
  return { yaml, body };
}

function sortLayerPaths(paths: string[]): string[] {
  const order = new Map<string, number>(
    CANONICAL_LAYER_ORDER.map((p, i) => [p, i])
  );
  return [...paths].sort((a, b) => {
    const ia = order.get(a) ?? 999;
    const ib = order.get(b) ?? 999;
    if (ia !== ib) return ia - ib;
    return a.localeCompare(b);
  });
}

/** Paths under `rpl/layer/…` from one segment name (file or folder under `rpl/layer/`). */
function resolveLayerSegment(rplRoot: string, segment: string): string[] {
  const layerRoot = join(rplRoot, "layer");
  const asFile = join(layerRoot, `${segment}.md`);
  if (existsSync(asFile)) {
    return [`${segment}.md`];
  }
  const asDir = join(layerRoot, segment);
  if (existsSync(asDir) && statSync(asDir).isDirectory()) {
    return readdirSync(asDir)
      .filter((name) => name.endsWith(".md"))
      .sort()
      .map((name) => `${segment}/${name}`);
  }
  throw new Error(`Layer segment not found under rpl/layer: ${segment}`);
}

function resolveManifestNode(
  rplRoot: string,
  manifest: LayerManifest,
  baseSegment?: string
): string[] {
  if (Array.isArray(manifest)) {
    return manifest.flatMap((entry) => {
      if (typeof entry !== "string") {
        throw new Error(`Layer list entries must be strings, got ${typeof entry}`);
      }
      return resolveLayerSegment(rplRoot, entry);
    });
  }

  const out: string[] = [];
  for (const [key, value] of Object.entries(manifest)) {
    if (value === true) {
      const segment = baseSegment ? `${baseSegment}/${key}` : key;
      out.push(...resolveLayerSegment(rplRoot, segment));
      continue;
    }
    if (typeof value === "string") {
      const segment = baseSegment ? `${baseSegment}/${key}` : key;
      const layerRoot = join(rplRoot, "layer");
      const asFile = join(layerRoot, segment, `${value}.md`);
      const asNested = join(layerRoot, `${segment}.md`);
      if (existsSync(asFile)) {
        out.push(`${segment}/${value}.md`);
      } else if (existsSync(join(layerRoot, segment, value))) {
        out.push(...resolveLayerSegment(rplRoot, `${segment}/${value}`));
      } else if (existsSync(asNested) && !baseSegment) {
        out.push(`${segment}.md`);
      } else {
        throw new Error(`Layer manifest string "${value}" under "${key}" did not resolve`);
      }
      continue;
    }
    if (typeof value === "object" && value !== null) {
      const childBase = baseSegment ? `${baseSegment}/${key}` : key;
      out.push(...resolveManifestNode(rplRoot, value, childBase));
      continue;
    }
    throw new Error(`Invalid layer manifest value for key "${key}"`);
  }
  return out;
}

/**
 * Resolve `layer` front matter (paths relative to the `rpl/` directory root).
 * Keys are folders under `rpl/layer/`; `true` means all markdown in that folder;
 * a string names a file or subfolder; a list names several segments.
 */
export function resolveLayerManifest(
  rplRoot: string,
  manifest: LayerManifest
): string[] {
  const paths = resolveManifestNode(rplRoot, manifest);
  return sortLayerPaths([...new Set(paths)]);
}

export function parseLayerFrontmatter(markdown: string): LayerManifest | null {
  const { yaml } = stripFrontmatter(markdown);
  if (!yaml) return null;
  const doc = parseYaml(yaml) as { layer?: LayerManifest } | null;
  if (!doc || doc.layer === undefined) return null;
  return doc.layer;
}

/** Expand bundle entries: `mck.md` pulls its declared dependency closure. */
export function expandLayerBundleEntries(
  rplRoot: string,
  entryFilenames: readonly string[],
  readEntry: (filename: string) => string
): string[] {
  const out: string[] = [];
  for (const filename of entryFilenames) {
    if (filename === "mck.md") {
      const raw = readEntry(filename);
      const manifest = parseLayerFrontmatter(raw);
      if (!manifest) {
        throw new Error("mck.md must declare layer front matter");
      }
      const deps = resolveLayerManifest(rplRoot, manifest);
      for (const dep of deps) {
        if (!out.includes(dep)) out.push(dep);
      }
      if (!out.includes("mck.md")) out.push("mck.md");
      continue;
    }
    if (!out.includes(filename)) out.push(filename);
  }
  return sortLayerPaths(out);
}