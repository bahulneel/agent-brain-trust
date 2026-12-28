# Layer `modal`

**Provides.** Worlds and places as graphs: `A :~ C ~: B` holds when `C` holds in `B` and, if `A` exists, `C` also holds in `A`.

**Depends on.** [`rpl`](rpl.md).

**Not provided.** Linear `:%` `%:` or interpretive languages.

---

### modal.1 — Worlds, places, and the hint

**Law.** The form is `A :~ (C ~: B)`. `C` is the body. The reading goes from `B` to `A`. `C ~: B` is about an existing world. `A :~ C` is about a future world. The statement holds if and only if `C` holds in `B` and, if `A` exists, `C` also holds in `A`. `A` is the future of `B`. The default interpretation is `A = B ∪ C`. Worlds are graphs and containers, not statements of truth. `true` is all worlds. `false` is no worlds. A place is written in metadata. `:place` is a placeholder key. `true ~: B` asserts `B`. `true ~: false` always fails. `A :~ true` is the hint.

**FOL reading.** *Comment.* Modal operators, not Horn connectives.

**Surface.** `:~`, `~:`, `{:place :preferences}`, `theme(:dark)`, `A :~ true`.

**Spec.** [modal.md](../../docs/rpl/specification/logics/modal.md).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `true ^ {:place :preferences} :~ theme(:dark)` | `true ^ {:place :preferences} ◇ theme(:dark)` |
| `theme(?theme) ~: true ^ {:place :preferences}` | `theme(?theme) □ true ^ {:place :preferences}` |
| `true ~: theme(:dark) ^ {:place :preferences}` | `true □ theme(:dark) ^ {:place :preferences}` |
| `theme(:dark) :~ true` | `theme(:dark) ◇ true` |

**Not.** A named place used as a store on either side of `~:` or `:~`. The place is metadata.
