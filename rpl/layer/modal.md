# Layer `modal`

**Provides.** Perspective: necessity and possibility over `rpl` sentences.

**Depends on.** [`rpl`](rpl.md).

**Not provided.** Existential lifecycle or interpretive languages.

---

### modal.1 — Necessity and possibility

**Law.** `A ~: B` projects A into place B. A is then non-live in base reality and held inside B. A label or keyword B (`:Australia`, `:log`) is a known named place. A variable B (`?r`, `$r`) is an anonymous place held by that variable: `(true ~: $r)` seeds a fresh anonymous open-world place, and `$r` may be held as a scalar handle such as `$w = <$r, ?t>`. `B :~ A` is one declarative relation with no fixed direction: place B witnesses A in the base context. When B is known, it reads A out of B without making B live (`?r :~ swatch(?id, "red")`, `:log :~ user(?u)`). When A is known, it justifies place B (`:Rare :~ BlackSwan`).

**FOL reading.** *Comment.* Modal operators, not Horn connectives.

**Surface.** `~:`, `:~`, `:Australia`, `$r`, `(true ~: $r)`, `$w = <$r, ?t>`.

**Spec.** [logics.md §3](../../docs/rpl/specification/logics.md#3-additional-logic-b-modal).

**Example.**

```rpl
BlackSwan ~: :Australia
:Rare :~ BlackSwan
(true ~: $r)
?r :~ swatch(?id, "red")
:log :~ user(?u)
```

**Not.** Flat identification of a user goal with a safety requirement. Modes keep those contexts apart. A proposition projected into a place is not thereby live in base reality.
