# Layer `existential`

**Provides.** Lifecycle operators that split `rpl.5`’s two-sided commitment into log, impulse, consistency, and eventually.

**Depends on.** [`rpl`](rpl.md).

**Not provided.** Modal or interpretive operators. Those are sibling layers.

---

### existential.1 — Head `:%` and tail `%:`

**Law.** Empty operand sides read as `true` ([logics.md §1.1.1](../../docs/rpl/specification/logics.md#111-implicit-true)). The Log is **assertion**—`:%` records what was asserted. Canonical log entries are **`true :% A`** (assert *A* holds) or **`false :% A`** (retract *A*); equivalently [rpl.md §12.3](../../docs/rpl/specification/rpl.md#123-trace-format) trace shape **`op ^ meta :% sentence`**. Four modes:

| Mode | Surface | Reading |
| --- | --- | --- |
| Log | `:% A` (`true :% A`) | Permanent assertion |
| Impulse | `A %: false` | Transient until next quiescence |
| Consistency | `true %: A` | Structural invariant |
| Eventually | `A %: true` | Pending until A holds |

**FOL reading.** *Comment.* Not Horn. An additional logic over `rpl` sentences.

**Surface.** `:%`, `%:`.

**Spec.** [logics.md §2](../../docs/rpl/specification/logics.md#2-additional-logic-a-existential).

**Example.**

```rpl
:% BlackSwan
BlackSwan %: true
```

**Not.** A replacement for `:-` or `-:`. Impulses evaporate at satisfactory quiescence when [`lrpl`](lrpl.md) is also taken; that interaction is specified in [logics.md](../../docs/rpl/specification/logics.md), not here.
