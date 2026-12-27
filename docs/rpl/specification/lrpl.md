# Lazy Relational Prompt Language (LRPL) — Formal Specification

Extends RPL ([rpl.md](rpl.md)). Defines only the delta. All base
definitions are as specified in rpl.md unless explicitly overridden here.
LRPL inherits the **declarative reading** of surface syntax (see [motivation.md](../motivation.md#language-overview-why-rpl-is-shaped-this-way)); sections
below add **meaning** for lazy evaluation, memos, and warrants, not a mandatory
execution recipe.

LRPL builds only on base RPL. It needs no modal, existential, or other
additional logic.

---

## 1. Overview

LRPL defines a lazy evaluation model for RPL. It says what lazy evaluation
means so that constraint propagation can also be defined. Constraints are
carried forward, and an expression is evaluated only when a value is needed,
so formal evaluation is delayed as long as possible.

A warrant is the constraint on which worlds a trace applies in. The memo
constrains possible solutions.

LRPL adds these capabilities to RPL:

- **Lazy expressions** — an expression is evaluated only when a value is needed
- **Constraint memos** — evaluation records possible solutions for an unbound lvar
- **Warrants** — a warrant is the constraint on which worlds a trace applies in
- **Satisfactory quiescence** — goal-relative quiescence boundary in place of
  full fixpoint

And standard library additions:

- **`$index`** — external data mapped into relation positions
- **`$read`** — external content read into a binding (optionally spliced into heads via expansion)
- **`$generate`**, **`$write`** — generation and persistence
- **`$json`** — built-in chat emission of an lvar’s binding as NDJSON (see rpl.md §14.2)

**Session store (optional host)** — When the runtime can **write files** (via **`$write`**
or an equivalent capability), it **should** append every trace, in order, to one
append-only log under a **`.rpl`** working directory and read **`.rplrc`** at
session start (§9). This delta does not require a filesystem. Any other file is
a copy for convenience and is not memory.

**Lazy tool dispatch** — LRPL’s delta on rpl.md §14: a tool invocation **`$label(…)`**
does not run its external capability until forward progress needs a result only
that call can supply (normative detail §7.0). That is independent of **`$<expr>`**
(§2), which holds a statement without evaluating it; `$<$label(…)>` applies both
mechanisms.

Academic grounding (Bloom, CALM, monotonic vs non-monotonic points) —
[theory.md](../theory.md).

**LRPL coordination points** — Lazy evaluation and memo narrowing are
**monotonic** where facts accumulate. **Rubric retraction** and **lazy entry**
are additional **non-monotonic coordination points** alongside those in
[rpl.md §18.1](rpl.md#181-two-layers)
([theory.md](../theory.md#monotonic-and-non-monotonic-points-lrpl)). A memo
changes only by writing a new trace for a statement (rpl.md §12).

### 1.1 Extended Variable Space

Adds to rpl.md §3:

| ASCII | Unicode |
| --- | --- |
| <code>$&lt;expr&gt;    lazy: held until a value is needed, or until `#$&lt;expr&gt;` expands it</code> | <code>$&lt;expr&gt;    lazy: held until a value is needed, or until `#$&lt;expr&gt;` expands it</code> |

All other variable forms are as in rpl.md.

---

## 2. Lazy Expressions

Adds to rpl.md §3, §10.

Lazy evaluation means that constraints are carried forward, and an expression
is evaluated only when a value is needed, so formal evaluation is delayed as
long as possible.

```
LAZY-EXPR = '$' '<' EXPR '>'
```

**`$<`** is one opening token, recognised before **`$name`** and before an
aggregate **`<`**. **`$`** already marks a value that arrives later, and a lazy
expression is one. `$<...>` holds a statement without evaluating it.

Valid wherever `VAR` is valid, since a memo holds one as a value. A bare
**`<slot, ...>`** is an aggregate (rpl.md §4.1).

The **meaning** of `$<expr>` includes **deferral**: constraints from outside may
bear on its free variables, but the interior is **not** yet asserted as the same
reading as plain `EXPR` until a value is needed, or **`#$<expr>`** supplies the
**syntax** reading of the lazy wrapper at that site (rpl.md §5.7). Once the
interior counts as **present** under that reading, accumulated constraints on
those variables apply as usual; novelty and store updates follow rpl.md §18.2.

**Expansion at a lazy site.** `#$<expr>` is the form whose **meaning** is: at this
position, the deferred body is read **as** `EXPR` (brackets dropped) for purposes
of constraints and derivation (rpl.md §3, §5.7). That is the LRPL-specific
expansion case; all other expansion **meaning** is as in rpl.md.

**Deferral without `#$<expr>`.** The lazy form still **says** that the interior is
not yet contributing as a full `EXPR` would; **when** implementations widen that
assertion is not fixed by this delta (cf. [motivation.md](../motivation.md#language-overview-why-rpl-is-shaped-this-way) on non-prescriptive scheduling).

**Free variable scope.** Variables appearing both inside and outside `$<expr>`
are shared. Variables appearing only inside are scoped to the expression.
In a rubric, sections 3 and 4 apply instead: a plain lvar is never closed by
the rubric.

**Avar interaction.** An avar inside `$<expr>` is not dispatched until the
expression is entered. Dispatch then occurs in the next cycle's phase 8
(§8 below).

**Comparisons.** A comparison using **`<`**, **`>`**, **`<=`** or **`>=`**
inside a lazy expression must be parenthesised: `$<(?age > 3)>`. Otherwise a
closing **`>`** can be read as a comparison, as in `[$<?a> ?b]`.

**Commas.** Commas inside `$<...>` are conjunction, as in any body, not slot
separators.

---

## 3. Constraint Memos

Adds to rpl.md §11, §12.

The memo constrains possible solutions. Evaluation writes a memo. Rules do not
put it there. A memo on a rule is a trace. It updates that rule in the world
given by the trace's warrant. The rule as first written is still in memory.

A lazy expression is a **rubric** because it is the value, or a member of the
value, of `^:memo`. There is no extra marker. A **caveat** is a statement in a
rubric; it narrows what precedes it. A rubric is a conjunction of caveats
written as one lazy expression, `$<caveat, caveat>`. It is met when every
caveat holds. Caveat order does not change what it admits: the result of the
narrowing is the same in any order. The caveats are held, not asserted.

The value of `:memo` on an lvar is a rubric or a set of rubrics, stored in the
lvar's metadata. The set is 'or', and each rubric is a conjunction of caveats.

Evaluation may write a memo such as:

| ASCII | Unicode |
| --- | --- |
| <code>?room ^:memo #{<br>  $&lt;noise(?room, ?_level), (?_level &lt; 40)&gt;<br>  $&lt;near(?room, ?_station), open(?_station)&gt;<br>}.</code> | <code>?room ^:memo #{<br>  $&lt;noise(?room, ?_level), (?_level &lt; 40)&gt;<br>  $&lt;near(?room, ?_station), open(?_station)&gt;<br>}.</code> |

| ASCII | Unicode |
| --- | --- |
| <code>?room ^:memo #{<br>  $&lt;noise(?room, ?level), (?level &lt; 40)&gt;<br>  $&lt;near(?room, ?station), open(?station)&gt;<br>}.</code> | <code>?room ^:memo #{<br>  $&lt;noise(?room, ?level), (?level &lt; 40)&gt;<br>  $&lt;near(?room, ?station), open(?station)&gt;<br>}.</code> |

In the second form, `?level` and `?station` would have to come from the
decorated statement, so the rubric does not close them. In the first form the
rubric does. The point of the notation is that the reader can tell which is
meant.

The memo says something about the lvar it is attached to, so every rubric in
the memo mentions that lvar. Inside a rubric, an unknown `?_name` marks a
value the rubric itself must close. Any other plain lvar `?name` is not the
rubric's to close: its value has to be provided by the statement the memo
decorates. A rubric with an unknown still open is not finished.

Each rubric is its own scope for unknown names. Occurrences of `?_station` in
one rubric co-refer, and `?_station` in another rubric of the same set is a
different unknown. A rubric is a held value, not a rule body, so unknowns may
be written in it (rpl.md §3).

| ASCII | Unicode |
| --- | --- |
| `?room ^:memo $<quiet(?room), cheap(?room)>` | `?room ^:memo $<quiet(?room), cheap(?room)>` |
| `?room ^:memo ?memo` | `?room ^:memo ?memo` |

A single rubric may be written without the set, because base RPL treats a
singleton and a set of one as equivalent (rpl.md §18.2). The first line is a
memo evaluation has written. `?room ^:memo ?memo` reads a memo.

```
RUBRIC = LAZY-EXPR
MEMO   = RUBRIC | '#' '{' RUBRIC [ RUBRIC ]* '}' | LVAR
```

### 3.1 Purpose

**Constraint propagation** — the point of constraint propagation is to avoid
choosing a value until the last possible step. Choosing is cheapest then,
because all the constraints on the value are known.

**Early conflict detection** — incompatible constraints on the same lvar surface
before a value is chosen.

**Non-monotonic reasoning** — a rubric drops out when its caveats cannot all
hold. That is retraction, it is non-monotonic, and it is recorded as a new
trace (rpl.md §12).

### 3.2 Change

A memo changes only by writing a new trace for a statement. Repeating
`^:memo` does not add a rubric, so `:memo` is an exception to the
accumulate-as-a-set rule for metadata, alongside `:given` and `:warrant`
(rpl.md §11).
Retraction of a rubric is non-monotonic.

A trace adds its constraints to another trace of the same statement when the
other trace's warrant entails its own. Those constraints must all hold. A
`false` trace withdraws an answer under the same condition. A trace with no
warrant reaches every trace of its statement. Rubrics within one memo remain
alternatives. Two traces are of the same statement when their sentences are
the same up to renaming variables, once metadata is removed. A separate trace never adds an alternative to an earlier
memo. It adds a constraint. Allowing an alternative again means retracting the
narrower trace first.

A goal can trigger once it has at least one complete binding, and it may
trigger with more than one answer. A binding is not complete while an active
constraint in the warrant is unmet (§4). Being able to trigger does not mean
the goal must trigger at once.

When no rubric is left, there is no solution in that world and the goal fails
as `%fail(?reason, ?explanation)`. `%fail(?reason, ?explanation)` means this
goal has no solution. An empty `#{}` memo is never written. The last rubric's
retraction is what is logged.

---

## 4. Warrants

Adds to rpl.md §11, §12, §15.

A warrant is the constraint on which worlds a trace applies in. It is not
defined in terms of goals. Any trace can carry one.

A trace with no warrant applies in every world. A goal that makes no
assumptions needs no warrant. Facts produced while evaluating a goal share
the warrant of the goal trace that produced them. This includes intermediate
facts, not only the goal's answer. A fact the user asserts was not produced
for a goal, so it keeps an empty `{}` and applies in every world.

Goal evaluation is where a warrant is first needed. A goal makes assumptions.
The warrant encodes them. A value handed to the goal is such an assumption
from the moment the goal is introduced, however the goal is evaluated.

The warrant is data. Without warrants there is no clean way to handle
constraints, so evaluation is forced into order. Putting memos on the whole
goal would modify the goal. The warrant is enough metadata to keep concurrent
evaluations separate. Variable names do not identify a world. An answer is
not yet a choice: a goal may have several answers in one world, and each
shares the goal's warrant. When a later goal takes one of those values as its
own, that is choosing a binding, and it forks the world. The warrant in the
fork carries the chosen value. A trace from before the fork still applies in
the fork when the fork entails its warrant. The choice is part of the forked
world. A world that chose `"r15"` for the `?room` of `booking("d4", ?room)`
does not entail a warrant that gives that `?room` the value `"r12"`, even if
`booking("d4", "r12")` holds there too. Traces of different statements are not
separated because their warrants use the same variable name.

Lazy evaluation is not the cause of the warrant. It is what makes the warrant
easy to encode, because `$<...>` holds a statement without evaluating it.

The surface is the metadata key `:warrant`. The value is
`<MEMO, BINDING-MAP>`. A repeated `:warrant` on one entry does not accumulate.
It is an exception to the accumulate-as-a-set rule, like `:memo` and `:given`.

```
WARRANT = '<' MEMO ',' BINDING-MAP '>'
```

The bare `LVAR` alternative of `MEMO` reads a memo. A warrant states the
caveats it holds, so that alternative is not a warrant value. If the memo has
several rubrics, the warrant keeps that set as "or". It is not split into one
warrant per rubric. Under `:warrant`, the second slot is read as a
`BINDING-MAP`, even though an aggregate slot is an `ELEMENT`.

Every plain lvar (`?name`) in a warrant's caveats must appear as a key in its
binding map. A plain lvar that does not is free, and the warrant is invalid.
An unknown (`?_name`) does not need a binding.
An unknown in the binding map is local to that warrant, and `^:given`
identifies it outside.

A goal's warrant is written with the constraints that are active for that goal
at that moment: the assumptions the goal was introduced with, and the
constraints on any variable it shares with an earlier goal. It does
not repeat the rest of memory. The warrant is updated as things are learned,
and this is the propagation. An update is a new trace of the goal with the
updated warrant. The earlier trace stays in memory. Meeting a constraint drops
nothing from the warrant. An answer shares the warrant of the goal trace that
produced it.

Caveats in a warrant may be fully ground under the bindings. The rules that a
rubric mentions the memo's lvar, and that a rubric has something left to
close, apply only to memos.

Evaluation reads the warrant. A goal is re-evaluated when a new trace affects
one of the active constraints in its warrant.

A trace applies in a world when that world logically entails its warrant. If
the world does not entail it, the trace does not apply there. An unknown in a
warrant means that some value satisfies it, and `^:given` says which variable
that value belongs to. A goal whose warrant is not entailed yet is still open:
it takes part in propagation, but it cannot trigger until its warrant is
entailed.

Other traces are unaffected. That is different from
`%fail(?reason, ?explanation)`, which means this goal has no solution (§3.2).

### 4.1 Scope

The spec does not define scope. The agent manages it, and can use the warrant to do so.

---

## 5. Propagation between goals

Goals communicate through constraints, in both directions. A constraint on a
shared variable goes from the earlier goal's memo into the later goal's
warrant. While the variable is open, a constraint the later goal puts on that
variable goes back as a new trace that adds to the memo on it. That trace
carries the earlier goal's warrant, because it updates that goal's memo. While
the variable is open, what passes between goals is constraints, not chosen
values.

`^:given` says that both goals mean the same variable, so constraints from
either goal build up on it. It is not a lookup of a value the first goal has
chosen. `<:book, "d4", :room>` means the `?room` of the `%book` goal for desk
`"d4"`.

A shared variable may be open or known when the later goal is defined. If it
is open, the later goal's warrant binds it to an unknown with `^:given`. If
its value is already known, that value is an assumption of the later goal, and
the warrant binds the variable to the value. The warrant also carries the
condition that gave the value, so the later goal stops applying if that
condition stops holding. If several values are already known, each is a
separate assumption, so the later goal is written once for each value, with
its own warrant.

When an open variable becomes known, the later goal's warrant is updated to
the form it would have had if the value had been known from the start.

A goal's warrant is written with the constraints that are active for that goal
(§4). A new trace is written when a constraint changes.

An answer stops applying when its warrant is no longer entailed, and that
alone needs no `false` trace. If the answer loses a fact it needs that its
warrant does not carry, evaluation writes a `false` trace for the answer, with
the answer's own warrant, whether or not that warrant is entailed at the time.

### 5.1 Worked example

The dialogue below is a simulated trace. In this example `;` stands in for SEP
(rpl.md §12.3) and is not the activation token of rpl.md §16.

User (rules):

| ASCII | Unicode |
| --- | --- |
| `suitable(?room) :- room(?room)` | `suitable(?room) ← room(?room)` |
| `quiet(?room) :- noise(?room, ?level), ?level < 40` | `quiet(?room) ← noise(?room, ?level), ?level < 40` |
| `booking(?desk, ?room) :- desk(?desk), suitable(?room)` | `booking(?desk, ?room) ← desk(?desk), suitable(?room)` |

User (facts):

| ASCII | Unicode |
| --- | --- |
| `desk("d4")` | `desk("d4")` |
| `room("r12")` | `room("r12")` |
| `room("r15")` | `room("r15")` |
| `floor("r12", 1)` | `floor("r12", 1)` |
| `floor("r15", 2)` | `floor("r15", 2)` |
| `noise("r15", 60)` | `noise("r15", 60)` |

User: Book a quiet room for desk d4.

The goal is introduced with the value `"d4"`. That value is an assumption of
the goal from the moment the goal is introduced. The warrant encodes it.

System:

| ASCII | Unicode |
| --- | --- |
| `true;` | `true;` |
| `{:warrant <$<desk(?desk)>, {?desk "d4"}>};` | `{:warrant ⟪$<desk(?desk)>, {?desk "d4"}⟫};` |
| <code>%book(?room) :-<br>  booking("d4", ?room),<br>  quiet(?room).</code> | <code>%book(?room) ←<br>  booking("d4", ?room),<br>  quiet(?room).</code> |

`desk("d4")` holds, so the assumption encoded in this warrant holds. `booking("d4", ?room)` can use
`desk("d4")` and either room, because `suitable` holds for every room.
`quiet(?room)` needs a noise level below 40. The noise level of `r15` is 60,
so `r15` cannot match early: the noise constraint cannot be met for it. The
noise level of `r12` is not known, so `?room` stays open. Evaluation writes
this memo as a trace of the same goal:

| ASCII | Unicode |
| --- | --- |
| `true;` | `true;` |
| `{:warrant <$<desk(?desk)>, {?desk "d4"}>};` | `{:warrant ⟪$<desk(?desk)>, {?desk "d4"}⟫};` |
| <code>%book(?room ^:memo $&lt;quiet(?room)&gt;) :-<br>  booking("d4", ?room),<br>  quiet(?room).</code> | <code>%book(?room ^:memo $&lt;quiet(?room)&gt;) ←<br>  booking("d4", ?room),<br>  quiet(?room).</code> |

The memo is on `?room`, and the rubric mentions that lvar. The rule as first
written is still in memory. The memo matters when a second goal depends on
`?room`.

User: Which floor will desk d4's room be on?

The second goal depends on `?room`. The active constraint from the memo goes
into the warrant of the new goal, because the new goal relies on it. The desk
check is an assumption of the first goal, so it stays in that goal's warrant.
`?room` is still open, so the binding map binds the goal's own `?room` to an
unknown. `^:given` says that both goals mean the same variable.
`<:book, "d4", :room>` means the `?room` of the `%book` goal for desk `"d4"`.

System:

| ASCII | Unicode |
| --- | --- |
| `true;` | `true;` |
| <code>{:warrant &lt;<br>  $&lt;quiet(?room)&gt;,<br>  {?room ?_room ^:given &lt;:book, "d4", :room&gt;}&gt;};</code> | <code>{:warrant ⟪<br>  $&lt;quiet(?room)&gt;,<br>  {?room ?_room ^:given ⟪:book, "d4", :room⟫}⟫};</code> |
| `%which-floor(?floor) :- floor(?room, ?floor).` | `%which-floor(?floor) ← floor(?room, ?floor).` |

User (fact): noise("r12", 35)

`35` is below 40, so `r12` is quiet. The noise fact completes the bindings,
and the answers follow. The user's `noise("r12", 35)` keeps an empty `{}`,
because it was not produced for a goal and applies in every world. Every
answer, and every intermediate fact, shares the warrant of the goal trace that
produced it. `booking("d4", "r12")` and `%book("r12")` share the warrant of
`%book`. Choosing `r12` for the floor goal forks the world. The floor goal is
traced again with its warrant updated: `?room` is `"r12"`, and the booking
that gave the value is carried beside `quiet`. `%which-floor(1)` shares that
updated warrant.

System:

| ASCII | Unicode |
| --- | --- |
| `true;{};noise("r12", 35)` | `true;{};noise("r12", 35)` |
| `true;{:warrant <$<desk(?desk)>, {?desk "d4"}>};booking("d4", "r12")` | `true;{:warrant ⟪$<desk(?desk)>, {?desk "d4"}⟫};booking("d4", "r12")` |
| `true;{:warrant <$<desk(?desk)>, {?desk "d4"}>};%book("r12")` | `true;{:warrant ⟪$<desk(?desk)>, {?desk "d4"}⟫};%book("r12")` |
| `true;` | `true;` |
| <code>{:warrant &lt;<br>  $&lt;booking("d4", ?room), quiet(?room)&gt;,<br>  {?room "r12"}&gt;};</code> | <code>{:warrant ⟪<br>  $&lt;booking("d4", ?room), quiet(?room)&gt;,<br>  {?room "r12"}⟫};</code> |
| `%which-floor(?floor) :- floor(?room, ?floor).` | `%which-floor(?floor) ← floor(?room, ?floor).` |
| `true;` | `true;` |
| <code>{:warrant &lt;<br>  $&lt;booking("d4", ?room), quiet(?room)&gt;,<br>  {?room "r12"}&gt;};</code> | <code>{:warrant ⟪<br>  $&lt;booking("d4", ?room), quiet(?room)&gt;,<br>  {?room "r12"}⟫};</code> |
| `%which-floor(1).` | `%which-floor(1).` |

If two rooms were quiet, `%book` would trigger with both answers, and the
floor goal would fork once for each room.

If `noise("r12", 35)` is retracted, evaluation writes a `false` trace for
`%book("r12")`, with that answer's own warrant, because the answer needs
`quiet("r12")` and its warrant does not carry it. The updated warrant of the
floor goal is no longer entailed, so
`%which-floor(1)` stops applying. The floor goal's first trace is still in
memory, with `?room` open. `booking("d4", "r12")` stays, because its rule does
not use `quiet`.

---

## 6. Satisfactory Quiescence

Overrides rpl.md §18.3.

Full quiescence (fixpoint over all relations) is neither required nor assumed.
**Satisfactory quiescence** is goal-relative.

Bloom/CALM framing of satisfactory quiescence — [theory.md](../theory.md#satisfactory-quiescence-lrpl-bloomcalm-framing).

### 6.1 Required Binding Set

For goal `%g`, the required binding set is the transitive closure of the goal's
argument lvars and the lvars of every relation in its dependency graph,
excluding bindings inside lazy expressions until those expressions are entered.

Quiescence of the required binding set is sufficient to select the goal.
A goal can trigger once it has at least one complete binding (§3.2).

### 6.2 Runtime Responsibility

The satisfactory quiescence boundary is derived by the runtime from the
dependency graph and memo state. It is never declared by authors.

### 6.3 Exploration Heuristics

When no goal is selectable, the runtime explores by two drives:

**Shared-first** — prefer bindings in the required binding sets of the most
goals simultaneously.

**Adversarial early stopping** — seek the constraint or input that invalidates
the most goals. Fewest necessary concrete bindings, not most thorough
exploration.

These define the stopping shape, not the algorithm.

---

## 7. Standard Library

### 7.0 Tool dispatch

For every **`$label(…)`** (rpl.md §14), the runtime must not invoke the external
capability until derivation, goal satisfaction, or memo propagation **requires** a
value, binding, or effect that only that invocation can provide. Speculative or
eager tool execution is not prescribed by this document.

**`$<expr>`** (§2) is a different axis: it defers when the interior participates as
ordinary syntax in the rule. Wrapping `$<$label(…)>` combines expression deferral with
lazy tool dispatch; an unwrapped tool call is subject only to the latter.

### 7.1 `$index`

Maps an external source to an atom's argument positions.

| ASCII | Unicode |
| --- | --- |
| `$index(LOCATION)` | `$index(LOCATION)` |
| `$index(LOCATION, "projection hint")` | `$index(LOCATION, "projection hint")` |
| `$index(SOURCE-RELATION(?a, $collection), "projection hint"?)` | `$index(SOURCE-RELATION(?a, $collection), "projection hint"?)` |

**Location** — string path, URL, or atom.

**Projection hint** — string, not unifiable. Omit when mapping is self-evident.
When the string names an **interpretive language** (see [interpretive.md §1](logics/interpretive.md#1-syntax-and-semantics)),
hosts apply the projection / reading rules associated with that label; otherwise
the string is an opaque host-defined hint.

**Collection avar** — the `$`-marked argument in a source atom identifies
the collection to enumerate. One `$`-marked arg per call. Nesting is unwound
by repeated application, each level carrying parent bindings forward.

Accumulated constraints filter the scan before entry.

### 7.2 `$read`

Reads external content at a location into an lvar. Lazy dispatch (§7.0) applies.

| ASCII | Unicode |
| --- | --- |
| `$read(?location, ?options) ^:result ?content` | `$read(?location, ?options) ^:result ?content` |

**Location** — string path, URL, or other host-defined locator (same broad family
as `$index` locations where applicable).

**Options** — map of read hints (encoding, format, range, etc.); does not
participate in unification unless the host defines otherwise.

**Result** — `^:result ?content` binds the read payload (opaque to this spec except
that it is the tool’s value reading for `?content`).

**Asserting read content as rule heads** — When `?rels` is bound to an expression
whose **syntax** reading is valid at a **head-compatible** position, the author
may splice it with expansion (rpl.md §5.7):

| ASCII | Unicode |
| --- | --- |
| `#?rels :- $read(?location, ?options) ^:result ?rels` | `#?rels ← $read(?location, ?options) ^:result ?rels` |

Head-position validity for `#?rels` is as in rpl.md §5.7: every expanded result
must be valid for that head grammar site.

### 7.3 `$generate`

| ASCII | Unicode |
| --- | --- |
| `$generate(?prompt) ^:result ?content` | `$generate(?prompt) ^:result ?content` |
| `$generate(?prompt, ?options) ^:result ?content` | `$generate(?prompt, ?options) ^:result ?content` |

**Options** — map of generation hints; does not participate in unification.

Generated values carry `:generated true` provenance in the trace.

### 7.4 `$write`

| ASCII | Unicode |
| --- | --- |
| `$write(?content, ?location)` | `$write(?content, ?location)` |
| `$write(?content, ?location, ?options)` | `$write(?content, ?location, ?options)` |

A trace stratum written via `$write` is a valid `$index` source for a future
stratum.

### 7.5 `$json`

Same semantics as rpl.md §14.2. **`$json`** is a **built-in** tool (no external
capability URL): it **only** serializes an lvar’s **value reading** to **JSON**
and appends **NDJSON** lines to the **chat** transcript.

Lazy dispatch (§7.0) applies: the call is not executed until progress requires it.
Authors use `$json(?x)` to **trace** or **debug** bindings visible to the user
without defining a custom tool.

---

## 8. Extended Timestep

Extends rpl.md §18. Phases 3, 7, and 8 are modified:

```
1. Assert new avars                              (unchanged)
2. Assert input novelty                          (unchanged)
3. Quiesce + propagate memos                     (extended)
4. Activate goals (satisfactory quiescence)      (extended)
5. Update plans                                  (unchanged)
6. Progress plan                                 (unchanged)
7. Quiesce + propagate memos                     (extended)
8. Dispatch asyncs — lazy exprs excluded         (extended)
```

**Memo propagation** (phases 3 and 7, after satisfactory quiescence (§6)):
1. Apply accumulated constraints to each unbound lvar's memo.
2. Retract a rubric when its caveats cannot all hold, and record that as a new trace.
3. Goal triggering is §3.2.
4. Re-evaluate a goal when a new trace affects an active constraint in its warrant (§4).
5. When no rubric remains, there is no solution in that world and the goal fails as `%fail(?reason, ?explanation)`.

**Lazy dispatch** — avars inside `$<expr>` are not dispatched at phase 8 unless
the expression has been entered (via stall or expansion `#$<expr>`).

**Additional failure modes** (extends rpl.md §18.6):

```
Memo conflict (no rubric remains)      the goal fails as %fail(?reason, ?explanation); this goal has no solution
Lazy expr never entered                silent; goal may be unsatisfiable
```

---

## 9. Session persistence: `.rpl` memory files and `.rplrc`

This section applies to **hosts** that give the agent **durable file output** (at
minimum **`$write`**, rpl.md §14 / §7.4 here). It does not require a filesystem for
core LRPL; it normatively describes one append-only log that holds every
trace in order.

### 9.1 The trace log

Memory is the aggregate of all traces so far (rpl.md §12.3). When the agent
**can** write files, it **should** **append** every trace, in order, to one
append-only log. Earlier lines are never rewritten in place. A later trace
adds to earlier ones and does not replace them.

Encoding is **host-defined** (NDJSON lines, EDN, or canonical RPL sentence per
line) but **must** be stable enough for **`$index`** or **`$read`** to reload
in a later session if the host advertises that workflow (§7.1–7.2).

Any other file is a copy for convenience and is not memory.

### 9.2 The `.rpl` directory

Conforming hosts that implement file-backed memory **should** place these artifacts
under a directory named **`.rpl`** at the **workspace root** (or the host’s
nearest equivalent: the single project-scoped folder the user treats as the programme’s
home). Typical layout:

| Role | Convention (non-normative names) |
| --- | --- |
| Trace log | e.g. `.rpl/trace.log` or `.rpl/trace.ndjson` — **one append-only file** |

Exact paths and suffixes are **host-defined**. Hosts **should** keep one
append-only log under **`.rpl`**.

### 9.3 `.rplrc` (session bootstrap)

Hosts **should** read a file named **`.rplrc`** at the **start of every session**
(before user messages are applied, after programme load). Search order is
**host-defined**; a common rule is: **`.rplrc`** in the workspace root, then optional
fallbacks (user home, etc.) if the host documents them.

**Purpose** — propagate **preferences** (tone, defaults, tool choices) and **background
knowledge** (stable facts the user wants treated as always-on context) **between**
sessions. The file is not memory. What a session takes from it is written to
the log as traces.

**Format** — not fixed by this spec: plain prose, markdown, EDN/RPL fragments, or a
small structured block are all acceptable if the host defines how it merges **`.rplrc`**
content into the initial store or metadata. A conflict with a later fact is
handled like any other: the later trace adds to memory, and the earlier one
stops holding only when it is retracted.

### 9.4 Interaction with `$write`

**`$write`** (§7.4) is the natural surface for these commits. Hosts **may** map
`$write` targets under **`.rpl`** automatically or expose explicit paths; either way,
behaviour in §9.1–9.3 **should** hold when file output is available.

---

## Appendix. Grammar Extensions

Extends rpl.md Appendix. Nonterminals not listed here are unchanged there—including
`STRING`, which allows both single- and double-quoted strings (rpl.md §2).

```
VAR       += LAZY-EXPR
EXPANSION += '#' LAZY-EXPR
LAZY-EXPR  = '$' '<' EXPR '>'
-- '$<' is one opening token, recognised before '$' NAME and before AGGREGATE.
-- A comparison inside LAZY-EXPR is parenthesised: $<(?age > 3)>.
-- Commas inside LAZY-EXPR are conjunction, not slot separators.

RUBRIC     = LAZY-EXPR
MEMO       = RUBRIC | '#' '{' RUBRIC [ RUBRIC ]* '}' | LVAR
WARRANT    = '<' MEMO ',' BINDING-MAP '>'
-- The bare LVAR alternative of MEMO is not a warrant value.
-- Under :warrant the second slot is read as BINDING-MAP.

INDEX-TOOL         = '$index' '(' INDEX-LOC [ ',' STRING ]? ')'
INDEX-LOC          = STRING | ATOM-WITH-AVAR
ATOM-WITH-AVAR     = LABEL '(' [ INDEX-ARG [ ',' INDEX-ARG ]* ]? ')'
INDEX-ARG          = LVAR | ASYNC-VAR | SSA-VAR | WILDCARD | UNKNOWN | CONSTANT | '_'

READ-TOOL          = '$read' '(' READ-ARG ',' READ-ARG ')'
READ-ARG           = LVAR | STRING

STDLIB = '$index' | '$read' | '$generate' | '$write' | '$json' | '$copy'
       | '$transform'
```

`:memo` is a reserved metadata key; its value must be `MEMO`.
`:warrant` is a reserved metadata key; its value must be `WARRANT`.
A repeated `:warrant` on one entry does not accumulate.
One `$`-marked arg per `$index` tool call.
`READ-TOOL` is the surface form for the `$read` tool (label `read`).
`STDLIB` names may not be used as user-defined predicate symbols.
