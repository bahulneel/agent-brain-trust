# Layer `rpln`

**Provides.** RPL/n: two orthogonal languages used together. Nucleus is for execution. RPL is for belief. Contextual queries against worlds, and one closed async form from RPL into Nucleus.

**Depends on.** [`rpl`](rpl.md), [`lrpl`](lrpl.md).

**Not provided.** A new relational core. Memo, rubric, and caveat stay [`lrpl`](lrpl.md). A world is defined here from the warrants of [`lrpl`](lrpl.md). Modal places stay [`modal`](modal.md). Nucleus itself is not this layer: [Nucleus](https://github.com/michaelwhitford/nucleus).

---

### rpln.1 — Two languages, two meeting places

**Law.** RPL/n is two separate, orthogonal languages used together. Nucleus is for execution. RPL is for belief. Neither encodes the other. Nucleus is an execution language for modelling cognition. They meet in two places only, and only what crosses there has to be compatible: RPL is Nucleus's knowledge base, and Nucleus queries it; RPL's async relations are where Nucleus surfaces from RPL's side. A symbol that appears in both languages does not matter unless it crosses.

**FOL reading.** *Comment.* Two languages. Compatibility is required only of what crosses.

**Surface.** None beyond rpln.4 and rpln.6.

**Spec.** [rpln.md §1](../../docs/rpl/specification/rpln.md#1-overview), [rpl.md §13](../../docs/rpl/specification/rpl.md#13-async-variables).

**Example.** A predicate symbol used only inside Nucleus, and never in a query or an async form, does not have to match an RPL predicate symbol.

**Not.** Nucleus is not a checker of RPL. RPL is not an encoding of Nucleus.

---

### rpln.2 — A query runs against one or more worlds

**Law.** Nucleus sees belief through contextual queries, each run against one or more worlds. RPL is text-driven, so memory is text. At rest is the only form. A world is all the traces whose warrants are mutually compatible. A warrant is not a world. A trace applies in a world when that world logically entails the trace's warrant. A trace with no warrant applies in every world. A goal that makes no assumptions needs no warrant, and applies to any world. Facts produced while evaluating a goal share the warrant of the goal trace that produced them. Updating a warrant is writing new traces, which gives a new world at rest. Choosing a binding forks the world. A world can match any subgraph of the belief graph: the traces of that subgraph whose warrants are mutually compatible. A modal world, a time frame, and plain `now` are all worlds. A world is built by narrowing, step by step, in RPL's own logic or in plain text. Narrowing adds constraints to the warrants a world must be compatible with. Plain text is for a world that is hard to describe in logic and easy to describe in English. The agent's understanding is at work in that step. A plain-text step is a step of the same kind as a step in logic. Choosing the world outside the query also helps reduce the many logics to first-order or second-order logic.

**FOL reading.** Choosing the world outside the query also helps reduce the many logics to first-order or second-order logic.

**Surface.** The world or worlds of a query form (rpln.4).

**Spec.** [rpln.md §2](../../docs/rpl/specification/rpln.md#2-worlds), [lrpl.md §4](../../docs/rpl/specification/lrpl.md#4-warrants), [logics.md §3](../../docs/rpl/specification/logics.md#3-additional-logic-b-modal), [rpl.md §5.4](../../docs/rpl/specification/rpl.md#54-temporal-operators).

**Example.** At rest, the traces whose warrants are mutually compatible are a world. Plain `now` is a world. A modal world is a world. A time frame is a world.

**Not.** The query does not carry the world inside its `where`.

---

### rpln.3 — Writing to memory

**Law.** Location is where a statement is said: a chat, or a file. A chat, and a file, is a sequence of statements. Prose is ignored as RPL. Copying a statement, or writing it to a file, says it there too. To say something new in RPL, a statement is appended to the end. That is ordinary append-only log semantics. A log is a store of only traces, and to log is to write a trace ([rpl.md §12.3](../../docs/rpl/specification/rpl.md#123-trace-format), [rpl.md §12.6](../../docs/rpl/specification/rpl.md#126-deltas-and-the-trace)). A Markdown document is still parsed as a whole ([rpl.md §17](../../docs/rpl/specification/rpl.md#17-source-format)). Which worlds a statement applies to is determined only by its warrant, never by its location.

**FOL reading.** *Comment.* Saying something new is appending a statement.

**Surface.** A statement appended to a chat or a file.

**Spec.** [rpln.md §3](../../docs/rpl/specification/rpln.md#3-writing-to-memory), [rpl.md §12.3](../../docs/rpl/specification/rpl.md#123-trace-format), [rpl.md §12.6](../../docs/rpl/specification/rpl.md#126-deltas-and-the-trace), [rpl.md §17](../../docs/rpl/specification/rpl.md#17-source-format).

**Example.** A statement appended to the end of a chat.

**Not.** Location deciding which worlds a statement applies to.

---

### rpln.4 — Three query forms

**Law.** The query forms are exactly `query(select, where, in: [W...])`, `join(select, on: { where: [W...] })`, and `diff(select, where, in-src, in-dst)`. `select` comes first in every form and is the lvars that act as the head. `where` is the query. `in` is the world or worlds. In `query`, several worlds mean union: an answer that holds in any of them. In `join`, each query is paired with a list of worlds and must hold in all of them, and the `select` lvars are the joint head of all the queries. `where` in `on: { where: [W...] }` stands for a query. It is not a literal key. Each key of `on` is a query. Its value is the list of worlds that query must hold in. `diff` is one query against exactly two worlds and gives three sets: answers only in `in-src`, answers only in `in-dst`, and answers in both.

**FOL reading.** `query` is satisfaction in some chosen world. `join` is satisfaction in every world of each paired list. `diff` compares one query in two worlds.

**Surface.** `query(...)`, `join(...)`, `diff(...)`.

**Spec.** [rpln.md §4](../../docs/rpl/specification/rpln.md#4-query-forms).

**Example.** `query(select, where, in: [W...])`. `join(select, on: { q1: [W1, W2], q2: [W3] })`.

**Not.** A fourth query form.

---

### rpln.5 — An answer is a set of bindings

**Law.** RPL thinks in bindings, not values. An answer is a set of bindings for the `select` lvars. A result coming back from Nucleus is matched with lvars in metadata, as in Relational abstraction ([rpl.md §13.3](../../docs/rpl/specification/rpl.md#133-resolution-as-grounded-constraint)).

**FOL reading.** An answer is a set of substitutions for the head lvars.

**Surface.** Bindings of the `select` lvars.

**Spec.** [rpln.md §5](../../docs/rpl/specification/rpln.md#5-answers), [rpl.md §13.3](../../docs/rpl/specification/rpl.md#133-resolution-as-grounded-constraint).

**Example.** An answer for `select` lvar `?bed` is a set of bindings for `?bed`.

**Not.** A result treated as a value rather than as bindings matched with lvars in metadata.

---

### rpln.6 — One closed async form

**Law.** The hook from RPL into Nucleus is one closed general form: `async(label, binding: {lvars: val}, world)`. Nucleus defines a multimethod. This form dispatches on `label` to an explicit method for that label, with a default method for labels it does not know. The method for a label has the explicit form `rpl[label](world, ...lvars)`. The form RPL depends on stays closed and can always fall back. The set of methods stays open. Dispatch sites compose over several sources.

**FOL reading.** *Comment.* Dispatch on a label, with a default. Not a new RPL connective.

**Surface.** `async(label, binding: {lvars: val}, world)`.

**Spec.** [rpln.md §6](../../docs/rpl/specification/rpln.md#6-the-hook-from-rpl-into-nucleus), [rpl.md §13](../../docs/rpl/specification/rpl.md#13-async-variables), [rpl.md §13.3](../../docs/rpl/specification/rpl.md#133-resolution-as-grounded-constraint).

**Example.** An unknown `label` still has the default method, so the closed form can fall back.

**Not.** An open set of forms that RPL must know.

---

### rpln.7 — A source is a fact; an action becomes belief as a trace

**Law.** A source is a fact like any other. Acquiring one is an action of the agent, recorded as a trace, so it takes part in reasoning. Acquiring a source is temporal and conflicts between sources are modal, so the sources active at a point are also a world. Two sources that disagree are a matter of which world applies. Provenance in a fact's metadata records what the fact is contingent on ([rpl.md §11](../../docs/rpl/specification/rpl.md#11-metadata)). Facts from a conversation may be contingent on sources, and sources on conversation facts, in any combination. Any action Nucleus takes becomes belief once it is recorded as a trace. The trace is not a special async mechanism. Async is one use of it.

**FOL reading.** *Comment.* Sources and Nucleus actions enter the same memory as other traces ([`rpl.6`](rpl.md)).

**Surface.** A trace ([rpl.md §12](../../docs/rpl/specification/rpl.md#12-constraints-and-tracing)).

**Spec.** [rpln.md §7](../../docs/rpl/specification/rpln.md#7-sources), [rpln.md §8](../../docs/rpl/specification/rpln.md#8-actions-and-traces), [rpl.md §12](../../docs/rpl/specification/rpl.md#12-constraints-and-tracing).

**Example.** Two sources that disagree: which world applies.

**Not.** Disagreement of sources as an error of RPL/n.
