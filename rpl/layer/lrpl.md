# Layer `lrpl`

**Provides.** Lazy Relational Prompt Language: lazy evaluation, constraint memos, warrants, satisfactory quiescence, and the lazy stdlib delta.

**Depends on.** [`rpl`](rpl.md).

**Not provided.** A new relational core. Every valid `rpl` program remains valid. LRPL builds only on base RPL. It needs no modal, existential, or other additional logic.

Hosts that *run* LRPL also take [`runtime.rpl`](runtime/rpl.md) (and usually [`source.rpl`](source/rpl.md), [`mck`](mck.md)). Those are not dependencies of this layer’s *meaning*.

---

### lrpl.1 — Lazy expressions

**Law.** Constraints are carried forward, and an expression is evaluated only when a value is needed, so formal evaluation is delayed as long as possible. `$<...>` holds a statement without evaluating it. The statement is held, not asserted. Its interior is not the same reading as bare `EXPR` until a value is needed or `#$<expr>` expands it. `$<` is one opening token. A comparison inside `$<...>` is parenthesised.

**FOL reading.** *Comment.* Evaluation control, not a new connective on truth.

**Surface.** `$<expr>`, `#$<expr>`.

**Spec.** [lrpl.md §1](../../docs/rpl/specification/lrpl.md#1-overview), [lrpl.md §2](../../docs/rpl/specification/lrpl.md#2-lazy-expressions).

**Example.** An avar inside `$<expr>` is not dispatched until the expression is entered.

**Not.** A third variable sigil. `?` and `$` stay [`rpl`](rpl.md).

---

### lrpl.2 — Constraint memos

**Law.** The memo constrains possible solutions. Evaluation writes a memo. Rules do not put it there. A memo on a rule is a trace. It updates that rule in the world given by the trace's warrant. The rule as first written is still in memory. The value is a rubric or a set of rubrics. The set is 'or', and each rubric is a conjunction of caveats. A lazy expression is a rubric because it is that value, or a member of it. A caveat is a statement in a rubric; it narrows what precedes it. The result of the narrowing is the same in any order. Every rubric mentions the lvar the memo is attached to. Inside a rubric, `?_name` is a value the rubric itself must close; any other plain lvar `?name` must come from the decorated statement. Each rubric is its own scope for unknown names. Inside a rubric, this overrides the graph scope of `?_name` in rpl.md §3. A rubric drops out when its caveats cannot all hold. The memo changes only by writing a new trace. Constraints from traces of the same statement must all hold when those traces carry the same warrant (lrpl.md §4). A trace with no warrant applies in every world, so its constraints hold there too. A separate trace never adds an alternative to an earlier memo. It adds a constraint. When no rubric is left, there is no solution in that world and the goal fails as `%fail(?reason, ?explanation)`. `%fail(?reason, ?explanation)` means this goal has no solution. An empty `#{}` memo is never written. The last rubric's retraction is what is logged. A goal can trigger once it has at least one complete binding, and it may trigger with more than one answer. A goal does not wait for every variable in its statement's traces to be settled. One complete binding is enough ([lrpl.md §3](../../docs/rpl/specification/lrpl.md#3-constraint-memos)).

**FOL reading.** *Comment.* Tracked disjunctions of constraints. Retraction is non-monotonic ([`mck`](mck.md)).

**Surface.** `?x ^:memo #{ $<caveat> }`, `?x ^:memo $<caveat>`, `?x ^:memo ?memo`.

**Spec.** [lrpl.md §3](../../docs/rpl/specification/lrpl.md#3-constraint-memos).

**Example.** Evaluation may write `?room ^:memo $<noise(?room, ?_level), (?_level < 40)>`. That rubric closes `?_level`. `?level` would have to come from the decorated statement. `?room ^:memo ?memo` reads a memo.

**Not.** A memo written by an authored rule. A replacement for `rpl.4` invariants. Memos narrow; invariants still check.

---

### lrpl.3 — Warrants

**Law.** A warrant is the constraint on which worlds a trace applies in. It is not defined in terms of goals. Any trace can carry one. A trace with no warrant applies in every world. A goal that makes no assumptions needs no warrant. Facts produced while evaluating a goal share that goal's warrant, including intermediate facts, not only the goal's answer. A fact the user asserts keeps an empty `{}` and applies in every world. Goal evaluation is where a warrant is first needed. A goal makes assumptions, and the warrant encodes them. A value handed to the goal is such an assumption from the moment the goal is introduced. The warrant is data. The surface is `:warrant`, with value `<MEMO, BINDING-MAP>`. A repeated `:warrant` on one entry does not accumulate. Every plain lvar (`?name`) in a warrant's caveats must appear as a key in its binding map; a plain lvar that does not is free, and the warrant is invalid, and an unknown (`?_name`) does not need a binding. A warrant carries only active constraints. A constraint stays active while it still restricts which worlds the trace applies in. Binding a variable, or meeting the constraint, does not drop it. Completing a binding does not change the warrant. The value is carried by the trace's bindings (rpl.md §12.3). The name of a plain lvar is local to its trace, and the warrant and the sentence of that trace share it. Two warrants are the same when they differ only in the names of plain lvars. Using the same name in two traces does not relate them. `^:given` does. Evaluation reads the warrant. A goal is re-evaluated when a new trace affects one of the active constraints in its warrant. A failed warrant rules out that world. The goal fails as `%fail(?reason, ?explanation)` only when no world is left for it.

**FOL reading.** *Comment.* The constraint on which worlds a trace applies in, held as a memo and the bindings under which it is read.

**Surface.** `{:warrant <$<desk(?desk)>, {?desk "d4"}>}` on a trace.

**Spec.** [lrpl.md §4](../../docs/rpl/specification/lrpl.md#4-warrants).

**Example.** A goal that receives desk `d4` carries `<$<desk(?desk)>, {?desk "d4"}>`.

**Not.** A memo. A warrant is not written by the rule text of the goal.

---

### lrpl.4 — Propagation between goals

**Law.** Goals communicate through constraints, in both directions. A constraint on a shared variable goes from the earlier goal's memo into the later goal's warrant. A constraint the later goal puts on that variable goes back as a new trace that adds to the memo on it. What passes between goals is constraints, not chosen values. `^:given` says that both goals mean the same variable, so constraints from either goal build up on it. A `?_name` copied from a memo into a warrant is the same unknown. A new trace is written when a constraint changes. An answer holds while its goal still has the complete binding that gave it. When a fact it needs is retracted, evaluation retracts the answer by writing a `false` trace for it (rpl.md §12.4).

**FOL reading.** *Comment.* A solution constraint of one goal becomes a world constraint of a later goal that depends on the same variable.

**Surface.** The later goal's `:warrant` value.

**Spec.** [lrpl.md §5](../../docs/rpl/specification/lrpl.md#5-propagation-between-goals).

**Example.** After a booking goal leaves `?room` open under `$<noise(?room, ?_level), (?_level < 40)>`, a floor goal that depends on `?room` carries that active constraint and `{?room ?_room ^:given <:book, "d4", :room>}` in its warrant.

**Not.** A copy of the whole database beside the latest trace.

---

### lrpl.5 — Satisfactory quiescence

**Law.** Work may stop at the monotonic frontier of the current goal, rather than a full fixpoint.

**FOL reading.** *Comment.* The largest coordination-free prefix of the goal ([theory.md](../../docs/rpl/theory.md#satisfactory-quiescence-lrpl-bloomcalm-framing)).

**Surface.** None. Host evaluation.

**Spec.** [lrpl.md §6](../../docs/rpl/specification/lrpl.md#6-satisfactory-quiescence).

**Example.** Bindings not required by the active goal stay open.

**Not.** A licence to drop `rpl.4` constraints that *are* required by that goal.

---

### lrpl.6 — Lazy stdlib and session store

**Law.** `$index`, `$read`, `$generate`, `$write` are specified here as the lazy stdlib delta. `$json` remains as in `rpl`. Tool calls need not run until progress needs their result. Optional hosts append every trace, in order, to one append-only log under `.rpl` and read `.rplrc` at session start. Any other file is a copy for convenience and is not memory.

**FOL reading.** *Comment.* Oracles and host memory, like `rpl.9`.

**Surface.** `$index(...)`, `$read(...)`, `.rplrc`.

**Spec.** [lrpl.md §1](../../docs/rpl/specification/lrpl.md#1-overview), [lrpl.md §7](../../docs/rpl/specification/lrpl.md#7-standard-library), [lrpl.md §9](../../docs/rpl/specification/lrpl.md#9-session-persistence-rpl-memory-files-and-rplrc).

**Example.** `$<$label(...)>` is lazy expression plus lazy tool dispatch.

**Not.** A requirement that every host have a filesystem.
