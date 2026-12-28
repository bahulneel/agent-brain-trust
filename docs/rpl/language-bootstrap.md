# Language Bootstrap — Layers

This is the **language** bootstrap. It is not an agent-habit sketch.

The language is offered as **named layers**. A layer depends on zero or more other layers and provides one part of the language. You take a layer by taking its **dependency closure**. You do not take comments from a layer you did not take.

## Authority

Language **layers** live under [`rpl/layer/`](../../rpl/layer/). **Normative specifications** live under [`docs/rpl/specification/`](specification/).

- **Notation:** [notation.md](specification/notation.md) — how logic is written down, and the rules for extending that notation. Notation sits above RPL and above the logics.
- **Normative:** [rpl.md](specification/rpl.md), and [lrpl.md](specification/lrpl.md) where a host adopts `lrpl`.
- **Optional logics:** [logics.md](specification/logics.md) (overview), [linear.md](specification/logics/linear.md), [modal.md](specification/logics/modal.md), and [interpretive.md](specification/logics/interpretive.md) — layers `linear`, `modal`, `interpretive`. Quantified logics and existential logic are [quantified.md](specification/logics/quantified.md) and [existential.md](specification/logics/existential.md); their writings stay in the `rpl` layer.
- **Grounding (non-normative):** [theory.md](theory.md), [motivation.md](motivation.md), [vision.md](vision.md), [scope.md](scope.md).

If a layer and a normative section disagree, the specification wins.

Trees outside `rpl/` and `docs/rpl/` are non-authoritative. [bootstrapping.md](bootstrapping.md) is an incomplete agent sketch. It is not a layer and not a source.

## How to take a layer

1. Choose the named layer you want (`rpl`, `lrpl`, `mck`, `modal`, …).
2. Include every layer in its **Depends on** list or YAML `layer` front matter, recursively, until the set is closed.
3. Read only those layer files. Laws in an omitted layer are not in force.

Some layers (notably [`mck`](../../rpl/layer/mck.md)) declare dependencies in YAML front matter at the top of the file, relative to the [`rpl/`](../../rpl/) root. A key names a folder under `rpl/layer/`; `true` means every markdown file in that folder; a string names one file or subfolder; a list names several segments. The human-readable **Depends on** line must match that declaration.

A **law** is a theorem of that layer. A **comment** in a layer is in force when you take the layer, but it is not a theorem.

Each law uses: **Law**, **FOL reading** (or *comment*), **Surface**, **Spec**, **Example**, **Not**.

## Catalog

| Layer | Provides | Depends on | Spec |
| --- | --- | --- | --- |
| [`fol`](../../rpl/layer/fol.md) | Horn / FOL fragment: truth, atoms, `,` `\|` `not`, `:-`, `?x`, `=` | — | [rpl.md](specification/rpl.md) §2, §3, §5.5, §10; [theory.md](theory.md) |
| [`rpl`](../../rpl/layer/rpl.md) | Base RPL: relations, `-:`, traces, `%`, `$`, matching, abductives | `fol` | [rpl.md](specification/rpl.md) |
| [`source.rpl`](../../rpl/layer/source/rpl.md) | Markdown source format; prose materialisation | `rpl` | [rpl.md](specification/rpl.md) §17 |
| [`runtime.rpl`](../../rpl/layer/runtime/rpl.md) | Timestep rhythm; RPL shell mode | `rpl` | [rpl.md](specification/rpl.md) §15.9, §18 |
| [`mck`](../../rpl/layer/mck.md) | Cognitive anchors and coordination points; no new syntax | `fol`, `rpl`, `source.rpl`, `runtime.rpl` (front matter) | [theory.md](theory.md); [agent-mck.md](agent-mck.md) |
| [`linear`](../../rpl/layer/linear.md) | Linear holding `:%` `%:` | `rpl` | [linear.md](specification/logics/linear.md) |
| [`modal`](../../rpl/layer/modal.md) | Worlds and places `~:` `:~` | `rpl` | [modal.md](specification/logics/modal.md) |
| [`interpretive`](../../rpl/layer/interpretive.md) | Languages `:@` `@:` | `rpl` | [interpretive.md](specification/logics/interpretive.md) |
| [`lrpl`](../../rpl/layer/lrpl.md) | Lazy evaluation, memos, satisfactory quiescence, lazy stdlib | `rpl` | [lrpl.md](specification/lrpl.md) |

```mermaid
flowchart BT
  fol
  rpl --> fol
  sourceRpl["source.rpl"] --> rpl
  runtimeRpl["runtime.rpl"] --> rpl
  mck --> rpl
  mck --> sourceRpl
  mck --> runtimeRpl
  mck --> fol
  linear --> rpl
  modal --> rpl
  interpretive --> rpl
  lrpl --> rpl
```

`fol` is not full classical first-order logic. It is the definite Horn / Datalog-shaped fragment the specs write. `not` is negation by absence (failure to prove); `¬A` is stated retraction, sugar for `A -: false` ([fol.5](../../rpl/layer/fol.md), [rpl.md §12.4](specification/rpl.md#124-trace-retraction)).

## Instantiations

These names are **closures**, not extra layers.

| Instantiation | Take | Meaning |
| --- | --- | --- |
| **RPL** | `mck` | Base language as a Markdown-hosted protocol. Taking `mck` loads `fol`, `rpl`, `source.rpl`, and `runtime.rpl` via its front matter, then `mck`. |
| **LRPL** | `lrpl` plus the **RPL** set | Every valid RPL program remains valid. Adds lazy forms and goal-relative quiescence. |
| **(L)RPL + logics** | **RPL** or **LRPL**, plus any of `linear`, `modal`, `interpretive` | Additional logics are pairwise independent. Each depends only on `rpl`. |

You may take `rpl` without `source.rpl` if you only care about the logic, not Markdown. You may take `lrpl` without `source.rpl`. You may not take `lrpl` without `rpl`.

## Worked example (instantiation **RPL**)

Needs `fol` + `rpl` (the `%` query).

| ASCII | Unicode |
| --- | --- |
| `parent("ann", "bob")` | `parent("ann", "bob")` |
| `parent("bob", "cam")` | `parent("bob", "cam")` |
| `ancestor(?x, ?y) :- parent(?x, ?y)` | `ancestor(?x, ?y) ← parent(?x, ?y)` |
| `ancestor(?x, ?z) :- parent(?x, ?y), ancestor(?y, ?z)` | `ancestor(?x, ?z) ← parent(?x, ?y), ancestor(?y, ?z)` |
| `% :- ancestor("ann", ?desc)` | `% ← ancestor("ann", ?desc)` |

**FOL reading** (`fol`): ∀-clauses for `ancestor`, two ground facts, query ∃d ancestor(ann, d). Witnesses `bob` and `cam`.

**Not a law:** “Trace a path back to the origin of an idea.” That reading is not in any taken layer.

## What this bootstrap is not

- Not a rewrite of the normative grammar.
- Not a metacognitive kernel ([agent-mck.md](agent-mck.md)).
- Not a replacement for the [tutorial/](tutorial/).
- Not an enterprise runtime ([enterprise.md](enterprise.md)).

## Related documents

- Layer files: [`rpl/layer/`](../../rpl/layer/)
- [notation.md](specification/notation.md), [rpl.md](specification/rpl.md), [lrpl.md](specification/lrpl.md), [logics.md](specification/logics.md), [linear.md](specification/logics/linear.md), [modal.md](specification/logics/modal.md), [interpretive.md](specification/logics/interpretive.md), [quantified.md](specification/logics/quantified.md), [existential.md](specification/logics/existential.md)
- [theory.md](theory.md), [motivation.md](motivation.md), [README.md](README.md)
- [bootstrapping.md](bootstrapping.md) — not a layer
- [bots/rpl-bot.md](bots/rpl-bot.md) — test-bot brief for the metacognitive kernel; not a layer
