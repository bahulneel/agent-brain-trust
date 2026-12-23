# Layer `lrpl`

**Provides.** Lazy Relational Prompt Language: deferred interiors, constraint memos, satisfactory quiescence, and the lazy stdlib delta.

**Depends on.** [`rpl`](rpl.md).

**Not provided.** A new relational core. Every valid `rpl` program remains valid.

Hosts that *run* LRPL also take [`runtime.rpl`](runtime/rpl.md) (and usually [`source.rpl`](source/rpl.md), [`mck`](mck.md)). Those are not dependencies of this layer’s *meaning*.

---

### lrpl.1 — Lazy expressions

**Law.** `$<expr>` participates in outward constraints on its free variables. Its interior is not the same reading as bare `EXPR` until progress requires it or `#$<expr>` expands it. `$<` is one opening token. A comparison inside `$<...>` is parenthesised.

**FOL reading.** *Comment.* Evaluation control, not a new connective on truth.

**Surface.** `$<expr>`, `#$<expr>`.

**Spec.** [lrpl.md §2](../../docs/rpl/specification/lrpl.md#2-lazy-expressions).

**Example.** An avar inside `$<expr>` is not dispatched until the expression is entered.

**Not.** A third variable sigil. `?` and `$` stay [`rpl`](rpl.md).

---

### lrpl.2 — Constraint memos

**Law.** Before an lvar is bound, candidate worlds may be recorded as a memo whose value is a set of rubrics. A lazy expression is a rubric because it is that value, or a member of it. A caveat is a statement in a rubric; it narrows what precedes it. The result of the narrowing is the same in any order. Every rubric mentions the lvar the memo is attached to. Inside a rubric, `?_name` is a value the rubric itself must close; any other plain lvar `?name` must come from the decorated statement. Each rubric is its own scope for unknown names. When two rules put different memos on the same lvar, the memos combine by conjunction: every rubric of one is paired with every rubric of the other. A second memo never adds an alternative to the set; it narrows the ones that are there. A rubric drops out when its caveats cannot all hold. Repeating the same memo changes nothing.

**FOL reading.** *Comment.* Tracked disjunctions of constraints. Retraction is non-monotonic ([`mck`](mck.md)).

**Surface.** `?x ^:memo #{ $<caveat> }`, `?x ^:memo $<caveat>`, `?x ^:memo ?memo`.

**Spec.** [lrpl.md §3](../../docs/rpl/specification/lrpl.md#3-constraint-memos).

**Example.** `?room ^:memo $<noise(?room, ?_level), (?_level < 40)>` closes `?_level` in the rubric. `?level` would have to come from the decorated statement.

**Not.** A replacement for `rpl.4` invariants. Memos narrow; invariants still check.

---

### lrpl.3 — Satisfactory quiescence

**Law.** Work may stop at the monotonic frontier of the current goal, rather than a full fixpoint.

**FOL reading.** *Comment.* The largest coordination-free prefix of the goal ([theory.md](../../docs/rpl/theory.md#satisfactory-quiescence-lrpl-bloomcalm-framing)).

**Surface.** None. Host evaluation.

**Spec.** [lrpl.md](../../docs/rpl/specification/lrpl.md) (satisfactory quiescence).

**Example.** Bindings not required by the active goal stay unrealised.

**Not.** A licence to drop `rpl.4` constraints that *are* required by that goal.

---

### lrpl.4 — Lazy stdlib and session store

**Law.** `$index`, `$read`, `$generate`, `$write` are specified here as the lazy stdlib delta. `$json` remains as in `rpl`. Tool calls need not run until progress needs their result. Optional hosts persist ground truth under `.rpl` and read `.rplrc` at session start.

**FOL reading.** *Comment.* Oracles and host memory, like `rpl.9`.

**Surface.** `$index(...)`, `$read(...)`, `.rplrc`.

**Spec.** [lrpl.md §1](../../docs/rpl/specification/lrpl.md#1-overview), [lrpl.md §5](../../docs/rpl/specification/lrpl.md), [lrpl.md §7](../../docs/rpl/specification/lrpl.md).

**Example.** `$<$label(...)>` is lazy expression plus lazy tool dispatch.

**Not.** A requirement that every host have a filesystem.
