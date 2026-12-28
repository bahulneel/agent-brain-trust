# Layer `existential`

**Provides.** Linear holding: `A :% (C %: B)`. `A` says whether `C` holds. `B` says whether that holding is persistent or ephemeral.

**Depends on.** [`rpl`](rpl.md).

**Not provided.** Modal or interpretive operators. Those are sibling layers.

---

### existential.1 — Holds and persistence

**Law.** Assuming `true` when either side is omitted is a feature of the arrows ([notation.md §1.9](../../docs/rpl/specification/notation.md#19-implicit-true)). In `A :% (C %: B)`, `C` does not participate in unification. `A` queries the current graph and says whether `C` holds or does not hold. `B` queries the current graph and says whether that holding is persistent or ephemeral. `true :% C` says `C` holds. `false :% C` says `C` does not hold. `C %: true` says the holding is persistent. `C %: false` says the holding is ephemeral and is consumed. `true %: C` puts the formula where `B` belongs, so it is not the persistent form. [rpl.md §12.3](../../docs/rpl/specification/rpl.md#123-trace-format) defines the base trace envelope as `op SEP meta SEP sentence`, written `op ^ meta :% sentence` when this layer is active (empty `meta` elided).

**FOL reading.** *Comment.* Not Horn. An additional logic over `rpl` sentences. The source of the persistent and ephemeral distinction is linear logic.

**Surface.** `:%`, `%:`.

**Spec.** [linear.md](../../docs/rpl/specification/logics/linear.md).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `true :% parent(:ann, :pat)` | `true :% parent(:ann, :pat)` |
| `false :% parent(:ann, :pat)` | `false :% parent(:ann, :pat)` |
| `parent(:ann, :pat) %: true` | `parent(:ann, :pat) %: true` |
| `parent(:ann, :pat) %: false` | `parent(:ann, :pat) %: false` |

**Not.** A replacement for `:-` or `-:`. `C` is not queried against the current graph.
