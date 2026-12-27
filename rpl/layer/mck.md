---
layer:
  fol: true
  rpl: true
  source: true
  runtime: true
---

# Layer `mck`

**Provides.** Cognitive anchors and coordination points: where logic stops and the agent must choose. No new syntax.

**Depends on.** [`fol`](fol.md), [`rpl`](rpl.md), [`source.rpl`](source/rpl.md), [`runtime.rpl`](runtime/rpl.md) (declared in front matter).

**Not provided.** Agent habits, planning policies, or axiomatised interpretations of programs. McK supplies the mechanism for consistency and structured thinking only.

Relations in taken layers are **cognitive anchors**: fixed points the agent's thinking can hold onto, such as a belief, a constraint, a world, or a decision. The agent does the thinking; McK only supplies the anchors.

---

### mck.1 — Cognitive anchors

**Law.** *Comment.* Facts, invariants, grounded witnesses, and coordination outcomes are anchors. The agent may reason freely, but it must not contradict a law in a taken layer.

**FOL reading.** None beyond taken `fol` and `rpl`.

**Surface.** Existing relation and trace forms only.

**Spec.** [agent-mck.md](../../docs/rpl/agent-mck.md); [cognition.md](../../docs/rpl/cognition.md).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `deadline("report", "fri") -: submitted("report")` | `deadline("report", "fri") ⊨ submitted("report")` |

The deadline trace anchors what must hold; the agent plans how to meet it.

**Not.** A new anchor type or operator.

---

### mck.2 — Coordination points

**Law.** *Comment.* Non-monotonic steps are coordination: retraction, forced choice, constraint conflict, non-monotonic schema change, and — if [`lrpl`](lrpl.md) is taken — lazy entry and rubric retraction.

**FOL reading.** These are exactly the steps `fol.9` does not decide.

**Surface.** `-: false` and host choices. No extra operator.

**Spec.** [theory.md](../../docs/rpl/theory.md); [agent-mck.md](../../docs/rpl/agent-mck.md).

**Example.** Two eligible named goals and no root `%` ([rpl.md §15.3](../../docs/rpl/specification/rpl.md#153-named-goals-and-agent-choice)).

**Not.** A missing axiom of `rpl`. The split is deliberate.

---

### mck.3 — Metadata the agent cannot derive

**Law.** *Comment.* Attach metadata (`^`, `^^`, `:can`, `:pred`) only where the agent cannot derive purpose from patterns and usage. Do not pre-fill `:config` or `:result` when the agent can infer them.

**FOL reading.** None.

**Surface.** Existing metadata slots only ([rpl.md §11](../../docs/rpl/specification/rpl.md#11-metadata)).

**Spec.** [agent-mck.md](../../docs/rpl/agent-mck.md) (McK principle); [rpl.md §11](../../docs/rpl/specification/rpl.md#11-metadata).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `job(:nightly) ^:config {:retention ?days}` | `job(:nightly) ^:config {:retention ?days}` |

The relation name does not determine `:retention`; the agent asks the user, and the answer becomes `?days`.

**Not.** A requirement to attach metadata on every binding.
