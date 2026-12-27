# Layer `modal`

**Provides.** Perspective: necessity projects a proposition into a place; possibility is a witness bridge with that place.

**Depends on.** [`rpl`](rpl.md).

**Not provided.** Existential lifecycle or interpretive languages.

---

### modal.1 — Necessity and possibility

**Law.** `A ~: B` is necessity: it projects A into place B and stores it there. A is then non-live in base reality and held inside B. A label or keyword B (`:preferences`, `:project`, `:goals`) is a known named place. A variable B (`?r`, `$r`) is an anonymous place held by that variable: `(true ~: $r)` seeds a fresh anonymous open-world place, and `$r` may be held as a scalar handle such as `$w = <$r, ?t>`. `B :~ A` is possibility: one declarative witness bridge with place B, with no fixed direction. When B is known, the bridge reads A out of B without making B live (`:preferences :~ theme(?t)`, `:goals :~ milestone(?m)`, `?r :~ theme(?t)`). When A is known, the bridge justifies place B (`:project :~ deadline(:friday)`). The Log of existential logic is not a modal place.

**FOL reading.** *Comment.* Modal operators, not Horn connectives.

**Surface.** `~:`, `:~`, `:preferences`, `:project`, `:goals`, `$r`, `(true ~: $r)`, `$w = <$r, ?t>`.

**Spec.** [logics.md §3](../../docs/rpl/specification/logics.md#3-additional-logic-b-modal).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `theme(:dark) ~: :preferences` | `theme(:dark) □ :preferences` |
| `deadline(:friday) ~: :project` | `deadline(:friday) □ :project` |
| `:preferences :~ theme(?t)` | `:preferences ◇ theme(?t)` |
| `:goals :~ milestone(?m)` | `:goals ◇ milestone(?m)` |
| `(true ~: $r)` | `(true □ $r)` |
| `?r :~ theme(?t)` | `?r ◇ theme(?t)` |
| `:project :~ deadline(:friday)` | `:project ◇ deadline(:friday)` |

**Not.** Flat identification of a user goal with a safety requirement. Modes keep those contexts apart. A proposition projected into a place is not thereby live in base reality.
