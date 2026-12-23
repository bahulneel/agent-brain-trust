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

**Law.** The memo constrains possible solutions. Evaluation writes a memo. Rules do not put it there. Adding a memo to a rule updates that rule's definition in a specific world, narrowing which parts can unify to specific values. The rule as written does not change. The value is a rubric or a set of rubrics. The set is 'or', and each rubric is a conjunction of caveats. A lazy expression is a rubric because it is that value, or a member of it. A caveat is a statement in a rubric; it narrows what precedes it. The result of the narrowing is the same in any order. Every rubric mentions the lvar the memo is attached to. Inside a rubric, `?_name` is a value the rubric itself must close; any other plain lvar `?name` must come from the decorated statement. Each rubric is its own scope for unknown names. A rubric drops out when its caveats cannot all hold. The value changes only by writing a new trace. Repeating `^:memo` does not add a rubric. When no rubric is left, there is no solution in that world and the goal fails as `%fail(?reason, ?explanation)`. `%fail(?reason, ?explanation)` means this goal has no solution. A failed warrant rules out the world. An empty `#{}` memo is never written. The last rubric's retraction is what is logged.

**FOL reading.** *Comment.* Tracked disjunctions of constraints. Retraction is non-monotonic ([`mck`](mck.md)).

**Surface.** `?x ^:memo #{ $<caveat> }`, `?x ^:memo $<caveat>`, `?x ^:memo ?memo`.

**Spec.** [lrpl.md §3](../../docs/rpl/specification/lrpl.md#3-constraint-memos).

**Example.** Evaluation may write `?room ^:memo $<noise(?room, ?_level), (?_level < 40)>`. That rubric closes `?_level`. `?level` would have to come from the decorated statement. `?room ^:memo ?memo` reads a memo.

**Not.** A memo written by an authored rule. A replacement for `rpl.4` invariants. Memos narrow; invariants still check.

---

### lrpl.3 — Warrants

**Law.** The warrant constrains possible worlds. A warrant is introduced when a goal is introduced. It states what must hold, that is, the assumptions the goal rests on. A value handed to the goal is such an assumption from the moment the goal is introduced, however the goal is evaluated. Lazy evaluation is not the cause of the warrant. It is what makes the warrant easy to encode, because `$<...>` holds a statement without evaluating it. The surface is `:warrant` on the goal's log entry, with value `<MEMO, BINDING-MAP>`. One goal entry has one warrant. `:warrant` does not accumulate. If the memo has several rubrics, the warrant keeps that set as "or". Caveats in a warrant may be fully ground under the bindings. The rules that a rubric mentions the memo's lvar, and that a rubric has something left to close, apply only to memos. If a warrant fails, that world is ruled out. A failed warrant rules out the world. `%fail(?reason, ?explanation)` means this goal has no solution. The warrant also keeps parallel goals apart.

**FOL reading.** *Comment.* Assumptions of a goal, held as a memo and the bindings under which it is read.

**Surface.** `{:warrant <$<desk(?desk)>, {?desk "d4"}>}` on a goal's log entry.

**Spec.** [lrpl.md §4](../../docs/rpl/specification/lrpl.md#4-warrants).

**Example.** A goal that receives desk `d4` carries `<$<desk(?desk)>, {?desk "d4"}>`.

**Not.** A memo. A warrant is not written by the rule text of the goal.

---

### lrpl.4 — Propagation between goals

**Law.** When a new goal depends on a variable that an earlier goal has a memo on, that memo's constraint goes into the warrant of the new goal. What constrained possible solutions for the first goal constrains possible worlds for the second. The first goal's own warrant caveats carry over only when the new goal depends on that goal, and those caveats are added to each rubric. A warrant may contain `?_name` placeholders that came from a memo. The binding map may bind the new goal's own variable to an unknown, and `^:given` says what that unknown depends on. That dependence is its identity, so the unknown is not renamed apart from the earlier goal's variable. When the memo changes, a new trace of the dependent goal is written with the updated warrant. When the value becomes known, the new trace has the value in the binding map in place of the unknown. The later goal does not choose the value itself. If it needs a ground value and no further progress is possible, the earlier goal's variable is realised first. Constraints that leak out of a rule, and bindings already known, are kept without repeating the whole database beside the latest trace.

**FOL reading.** *Comment.* A solution constraint of one goal becomes a world constraint of a later goal that depends on the same variable.

**Surface.** The later goal's `:warrant` value.

**Spec.** [lrpl.md §5](../../docs/rpl/specification/lrpl.md#5-propagation-between-goals).

**Example.** After a booking goal leaves `?room` open under `$<noise(?room, ?_level), (?_level < 40)>`, a floor goal that depends on `?room` carries that constraint, the earlier `desk(?desk)` caveat, and `{?desk "d4", ?room ?_room ^:given <:book, "d4", :room>}` in its warrant.

**Not.** A copy of the whole database beside the latest trace.

---

### lrpl.5 — Satisfactory quiescence

**Law.** Work may stop at the monotonic frontier of the current goal, rather than a full fixpoint.

**FOL reading.** *Comment.* The largest coordination-free prefix of the goal ([theory.md](../../docs/rpl/theory.md#satisfactory-quiescence-lrpl-bloomcalm-framing)).

**Surface.** None. Host evaluation.

**Spec.** [lrpl.md §6](../../docs/rpl/specification/lrpl.md#6-satisfactory-quiescence).

**Example.** Bindings not required by the active goal stay unrealised.

**Not.** A licence to drop `rpl.4` constraints that *are* required by that goal.

---

### lrpl.6 — Lazy stdlib and session store

**Law.** `$index`, `$read`, `$generate`, `$write` are specified here as the lazy stdlib delta. `$json` remains as in `rpl`. Tool calls need not run until progress needs their result. Optional hosts persist settled ground traces and open traces under `.rpl` and read `.rplrc` at session start. Long-term and short-term memory both hold traces. A host must not discard a short-term trace while a live goal depends on it.

**FOL reading.** *Comment.* Oracles and host memory, like `rpl.9`.

**Surface.** `$index(...)`, `$read(...)`, `.rplrc`.

**Spec.** [lrpl.md §1](../../docs/rpl/specification/lrpl.md#1-overview), [lrpl.md §7](../../docs/rpl/specification/lrpl.md#7-standard-library), [lrpl.md §9](../../docs/rpl/specification/lrpl.md#9-session-persistence-rpl-memory-files-and-rplrc).

**Example.** `$<$label(...)>` is lazy expression plus lazy tool dispatch.

**Not.** A requirement that every host have a filesystem.
