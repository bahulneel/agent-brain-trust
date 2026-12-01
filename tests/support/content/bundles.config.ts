/**
 * Content bundle map only (for `keyof` in types and runtime `content.load`.
 * No imports from `content.ts` to avoid cycles.
 *
 * Instantiations from docs/rpl/language-bootstrap.md:
 *   RPL  = `mck` (front matter pulls fol, rpl, source.rpl, runtime.rpl)
 *   LRPL = RPL set + lrpl
 */
export const bundles = {
  basePath: "rpl/layer",
  byLabel: {
    rplEager: ["mck.md"],
    rplLazy: ["mck.md", "lrpl.md"],
  },
} as const;