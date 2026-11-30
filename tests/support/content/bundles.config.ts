/**
 * Content bundle map only (for `keyof` in types and runtime `content.load`.
 * No imports from `content.ts` to avoid cycles.
 *
 * Instantiations from docs/rpl/language-bootstrap.md:
 *   RPL  = fol + rpl + source.rpl + runtime.rpl + agent
 *   LRPL = RPL set + lrpl
 */
export const bundles = {
  basePath: "rpl/layer",
  byLabel: {
    rplEager: [
      "fol.md",
      "rpl.md",
      "source/rpl.md",
      "runtime/rpl.md",
      "agent.md",
    ],
    rplLazy: [
      "fol.md",
      "rpl.md",
      "source/rpl.md",
      "runtime/rpl.md",
      "agent.md",
      "lrpl.md",
    ],
  },
} as const;