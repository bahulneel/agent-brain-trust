import { readFileSync } from "node:fs";
import { join } from "node:path";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import {
  expandLayerBundleEntries,
  parseLayerFrontmatter,
  resolveLayerManifest,
} from "./layer-resolve.js";

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const RPL_ROOT = join(REPO_ROOT, "rpl");

describe("layer-resolve", () => {
  it("resolves mck front matter to the RPL eager closure", () => {
    const mck = readFileSync(join(REPO_ROOT, "rpl/layer/mck.md"), "utf-8");
    const manifest = parseLayerFrontmatter(mck);
    expect(manifest).toEqual({
      fol: true,
      rpl: true,
      source: true,
      runtime: true,
      modal: "modal.md",
      lrpl: "lrpl.md",
    });
    expect(resolveLayerManifest(RPL_ROOT, manifest!)).toEqual([
      "fol.md",
      "rpl.md",
      "source/rpl.md",
      "runtime/rpl.md",
      "lrpl.md",
      "modal.md",
    ]);
  });

  it("expands rplEager bundle entry through mck", () => {
    const expanded = expandLayerBundleEntries(RPL_ROOT, ["mck.md"], (filename) =>
      readFileSync(join(REPO_ROOT, "rpl/layer", filename), "utf-8")
    );
    expect(expanded).toEqual([
      "fol.md",
      "rpl.md",
      "source/rpl.md",
      "runtime/rpl.md",
      "lrpl.md",
      "mck.md",
      "modal.md",
    ]);
  });
});