# Layer `runtime.rpl`

**Provides.** Host rhythm for running `rpl`, and the user-facing shell convention.

**Depends on.** [`rpl`](../rpl.md).

**Not provided.** A new meaning for `,` or `:-`. Those stay [`fol`](../fol.md).

---

### rpl-runtime.1 — The timestep is a rhythm

**Law.** A timestep may run eight phases: assert avars, assert novelty, quiesce, activate goals, update plans, progress, quiesce, dispatch asyncs. Where the spec is silent, [`mck`](../mck.md) coordinates.

**FOL reading.** *Comment.* Scheduling, not the semantics of a sentence.

**Surface.** None. Host behaviour.

**Spec.** [rpl.md §18](../../../docs/rpl/specification/rpl.md#18-runtime--operating-model), [theory.md](../../../docs/rpl/theory.md#layers-formal-and-mck).

**Example.** Quiesce derives the `fol`+`rpl` theory to fixpoint (or to [`lrpl`](../lrpl.md) satisfactory quiescence if that layer is taken).

**Not.** Phase order does not redefine conjunction.

---

### rpl-runtime.2 — RPL shell mode

**Law.** When the user’s message ends with a statement whose first non-whitespace character is `%`, that statement is a goal for this turn. A goal may span lines, and a multi-line statement ends with `.` ([notation.md §1.7](../../../docs/rpl/specification/notation.md#17-multi-line-statements)). Lines above are context. Capture arguments ask for values only. Tool-written chat such as `$json` NDJSON is substantive output: the reply is those lines, not `true` and not assistant prose. With no capture values and no such payload, reply `true` or a short reason.

**FOL reading.** *Comment.* A host convention for posing an `rpl` query.

**Surface.** A final statement `% :- …` or `%name(?x) :- …`, which may span lines and then ends with `.`.

**Spec.** [rpl.md §15.9](../../../docs/rpl/specification/rpl.md#159-rpl-shell-mode-user-message-convention), [rpl.md §14.2](../../../docs/rpl/specification/rpl.md#142-built-in-tools).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `parent("ann", "bob")` | `parent("ann", "bob")` |
| `% :- parent("ann", ?c)` | `% ← parent("ann", ?c)` |

When the goal tail calls `$json`, the NDJSON is the reply ([rpl.md §15.9](../../../docs/rpl/specification/rpl.md#159-rpl-shell-mode-user-message-convention) tool output; [rpl.md §14.2.1](../../../docs/rpl/specification/rpl.md#1421-user-contract-examples-closed-pure-rpl-programs) B):

| ASCII | Unicode |
| --- | --- |
| `user('foo')` | `user('foo')` |
| `% :- user(?u) ^^ ?b, $json(?b)` | `% ← user(?u) ^^ ?b, $json(?b)` |

```ndjson
{"?u":"foo"}
```

**Not.** Shell mode is not a new namespace. It is how a turn offers a `%` goal.
