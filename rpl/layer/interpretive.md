# Layer `interpretive`

**Provides.** Interpretation under named languages. Every interpretation is an RPL program.

**Depends on.** [`rpl`](rpl.md).

**Not provided.** The languages themselves (`sql`, `markdown`, …). Those are host or definition rules.

---

### interpretive.1 — Define and interpret

**Law.** `:@` defines a language from a specification. `@:` requests the interpretation of a statement in a named language. In `A :@ (C @: B)`, `C` queries the current graph, `B` unifies against `C`, and `A` unifies against `B` and `C`. A statement holds when its interpretation unifies with the expected RPL reading.

**FOL reading.** *Comment.* A translation into the `rpl` theory, not a FOL quantifier.

**Surface.** `Statement @: lang(Interpretation)`, `name(?spec) :@ Specification`.

**Spec.** [interpretive.md](../../docs/rpl/specification/logics/interpretive.md).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `'SELECT * FROM foo' @: sql(_)` | `'SELECT * FROM foo' @: sql(_)` |
| `'SELECT * FROM foo' @: sql(~ foo(_))` | `'SELECT * FROM foo' @: sql(~ foo(_))` |

**Not.** A comparison of surface strings. Shared meaning is shared `rpl` interpretation.

**Comment.** The name `rpl` as a language refers to the dialect of this run (layers taken, extensions included). A bare statement is sugar for interpretation under that `rpl` ([interpretive.md §4](../../docs/rpl/specification/logics/interpretive.md#4-implicit-languages)).
