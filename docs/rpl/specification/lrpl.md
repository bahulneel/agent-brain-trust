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

The warrant constrains possible worlds and the memo constrains possible
solutions.

LRPL adds these capabilities to RPL:

- **Lazy expressions** — an expression is evaluated only when a value is needed
- **Constraint memos** — evaluation records possible solutions for an unbound lvar
- **Warrants** — a goal carries the assumptions it rests on
- **Satisfactory quiescence** — goal-relative quiescence boundary in place of
  full fixpoint

And standard library additions:

- **`$index`** — external data mapped into relation positions
- **`$read`** — external content read into a binding (optionally spliced into heads via expansion)
- **`$generate`**, **`$write`** — generation and persistence
- **`$json`** — built-in chat emission of an lvar’s binding as NDJSON (see rpl.md §14.2)

**Session store (optional host)** — When the runtime can **write files** (via **`$write`**
or an equivalent capability), it **should** persist settled ground traces and open
traces under a **`.rpl`** working directory and read **`.rplrc`** at session
start (§9). This delta does not require a filesystem; it specifies how conforming hosts
layer long- and short-term memory on top of one.

**Lazy tool dispatch** — LRPL’s delta on rpl.md §14: a tool invocation **`$label(…)`**
does not run its external capability until forward progress needs a result only
that call can supply (normative detail §7.0). That is independent of **`$<expr>`**
(§2), which holds a statement without evaluating it; `$<$label(…)>` applies both
mechanisms.

Academic grounding (Bloom, CALM, monotonic vs non-monotonic points) —
[theory.md](../theory.md).

**LRPL coordination points** — Lazy evaluation and memo narrowing are
**monotonic** where facts accumulate. **Rubric retraction**, **lazy entry**,
and **forced lvar realisation** are additional **non-monotonic coordination
points** alongside those in [rpl.md §18.1](rpl.md#181-two-layers)
([theory.md](../theory.md#monotonic-and-non-monotonic-points-lrpl)). Forced
realisation is non-monotonic, as §3.2 says. A memo’s value changes only by
writing a new trace for a statement (rpl.md §12).

### 1.1 Extended Variable Space

Adds to rpl.md §3:

```
$<expr>    lazy: held until a value is needed, or until `#$<expr>` expands it
```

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

Valid wherever LITERAL is valid (rpl.md §10). A bare **`<slot, ...>`** is an
aggregate (rpl.md §4.1).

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
put it there. Adding a memo to a rule updates that rule's definition in a
specific world, narrowing which parts can unify to specific values. The rule
as written does not change.

A lazy expression is a **rubric** because it is the value, or a member of the
value, of `^:memo`. There is no extra marker. A **caveat** is a statement in a
rubric; it narrows what precedes it. A rubric is a conjunction of caveats
written as one lazy expression, `$<caveat, caveat>`. It is met when every
caveat holds. Caveat order does not change what it admits: the result of the
narrowing is the same in any order. The caveats are held, not asserted.

The value of `:memo` on an lvar is a rubric or a set of rubrics, stored in the
lvar's metadata. The set is 'or', and each rubric is a conjunction of caveats.

Evaluation may write a memo such as:

```rpl
?room ^:memo #{
  $<noise(?room, ?_level), (?_level < 40)>
  $<near(?room, ?_station), open(?_station)>
}.
```

```rpl
?room ^:memo #{
  $<noise(?room, ?level), (?level < 40)>
  $<near(?room, ?station), open(?station)>
}.
```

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

```rpl
?room ^:memo $<quiet(?room), cheap(?room)>
?room ^:memo ?memo
```

A single rubric may be written without the set, because base RPL treats a
singleton and a set of one as equivalent (rpl.md §18.2). The first line is a
memo evaluation has written. `?room ^:memo ?memo` reads a memo.

```
RUBRIC = LAZY-EXPR
MEMO   = RUBRIC | '#' '{' RUBRIC [ RUBRIC ]* '}' | LVAR
```

### 3.1 Purpose

**Deferred binding** — binding is deferred while the constraint space is large
or uncertain.

**Early conflict detection** — incompatible constraints on the same lvar surface
before a value is committed.

**Constraint propagation** — the memo stays on the variable and carries the
caveats that still hold.

**Non-monotonic reasoning** — a rubric drops out when its caveats cannot all
hold. That is retraction, it is non-monotonic, and it is recorded as a new
trace (rpl.md §12).

### 3.2 Change and Realisation

A memo's value changes only by writing a new trace for a statement. Repeating
`^:memo` does not add a rubric, so `:memo` is an exception to the
accumulate-as-a-set rule for metadata, alongside `:given` and `:warrant`
(rpl.md §11).
Retraction of a rubric is non-monotonic.

An lvar is **realised** (bound to a ground value) when:
- exactly one rubric remains and it is fully ground, including having no unknown left open, or
- a downstream goal requires a ground value and no further progress is possible

When no rubric is left, there is no solution in that world and the goal fails
as `%fail(?reason, ?explanation)`. `%fail(?reason, ?explanation)` means this
goal has no solution. A failed warrant rules out the world (§4). An empty
`#{}` memo is never written. The last rubric's retraction is what is logged.

Realisation is a last resort. Forced realisation is non-monotonic and is
recorded in the trace.

---

## 4. Warrants

Adds to rpl.md §11, §12, §15.

The warrant constrains possible worlds. A warrant is introduced when a goal is
introduced. It states what must hold, that is, the assumptions the goal rests
on. A value handed to the goal is such an assumption from the moment the goal
is introduced, however the goal is evaluated.

Lazy evaluation is not the cause of the warrant. It is what makes the warrant
easy to encode, because `$<...>` holds a statement without evaluating it.

The surface is the metadata key `:warrant` on the goal's log entry. The value
is `<MEMO, BINDING-MAP>`. One goal entry has one warrant. `:warrant` does not
accumulate. It is an exception to the accumulate-as-a-set rule, like `:memo`
and `:given`.

```
WARRANT = '<' MEMO ',' BINDING-MAP '>'
```

The bare `LVAR` alternative of `MEMO` reads a memo. A warrant states the
caveats it holds, so that alternative is not a warrant value. If the memo has
several rubrics, the warrant keeps that set as "or". It is not split into one
warrant per rubric. Under `:warrant`, the second slot is read as a
`BINDING-MAP`, even though an aggregate slot is an `ELEMENT`.

Caveats in a warrant may be fully ground under the bindings. The rules that a
rubric mentions the memo's lvar, and that a rubric has something left to
close, apply only to memos.

If a warrant fails, that world is ruled out. A failed warrant rules out the
world. `%fail(?reason, ?explanation)` means this goal has no solution (§3.2).
The warrant also keeps parallel goals apart.

A warrant may contain `?_name` placeholders that came from a memo (§5).

---

## 5. Propagation between goals

When a new goal depends on a variable that an earlier goal has a memo on, that
memo's constraint goes into the warrant of the new goal. What constrained
possible solutions for the first goal constrains possible worlds for the
second. The first goal's own warrant caveats carry over only when the new goal
depends on that goal. Those caveats are added to each rubric of the warrant.
This is how constraints that leak out of a rule, and bindings already known,
are kept without repeating the whole database beside the latest trace.

A warrant follows the memo it came from. When a memo on the earlier goal's
variable changes, a new trace of the dependent goal is written with the
updated warrant, in the same way that a memo changes only by a new trace.
When the value becomes known, the new trace has the value in the binding map
in place of the unknown. The later goal does not choose the value itself. If
it needs a ground value and no further progress is possible, the earlier
goal's variable is realised first, under the rule in §3.2.

### 5.1 Worked example

The dialogue below is a simulated trace. In this example `;` stands in for SEP
(rpl.md §12.3) and is not the activation token of rpl.md §16.

User (rules):

```rpl
suitable(?room) :- room(?room)
quiet(?room) :- noise(?room, ?level), ?level < 40
booking(?desk, ?room) :- desk(?desk), suitable(?room)
```

User (facts):

```rpl
desk("d4")
room("r12")
room("r15")
floor("r12", 1)
floor("r15", 2)
noise("r15", 60)
```

User: Book a quiet room for desk d4.

The goal is introduced with the value `"d4"`. That value is an assumption of
the goal from the moment the goal is introduced. The warrant records it.

System:

```
true;
{:warrant <$<desk(?desk)>, {?desk "d4"}>};
%book(?room) :-
  booking("d4", ?room),
  quiet(?room).
```

`desk("d4")` holds, so this warrant holds. `booking("d4", ?room)` can use
`desk("d4")` and either room, because `suitable` holds for every room.
`quiet(?room)` needs a noise level below 40. The noise level of `r15` is 60,
so `r15` is not quiet. The noise level of `r12` is not known, so `?room`
stays open. Evaluation holds this memo:

```rpl
?room ^:memo $<noise(?room, ?_level), (?_level < 40)>
```

The memo is on `?room`. The rubric mentions that lvar. `?_level` is closed by
the rubric. With one goal, the goal entry and its warrant are enough. The memo
matters when a second goal depends on `?room`.

User: Which floor will desk d4's room be on?

The second goal depends on `?room`. The memo on `?room` goes into the warrant
of the new goal. The new goal depends on the first goal, so the first goal's
warrant caveat `desk(?desk)` carries over too. The first goal's entry stays as
it is. It already has the connection, because `booking("d4", ?room)` is in its
body. The new goal has no such connection, so its warrant carries it. The
binding map binds the goal's own `?room` to an unknown, and `^:given` says
what that unknown depends on, namely the room from booking desk d4. That
dependence is its identity (rpl.md §3), so the unknown is not renamed apart
from the first goal's room.

System:

```
true;
{:warrant <
  $<desk(?desk), noise(?room, ?_level), (?_level < 40)>,
  {?desk "d4",
   ?room ?_room ^:given <:book, "d4", :room>}>};
%which-floor(?floor) :- floor(?room, ?floor).
```

User (fact): noise("r12", 35)

`35` is below 40, so `r12` is quiet. The booking and the first goal can then
be settled. The memo on the first goal's `?room` has changed, so a new trace
of the second goal is written with the updated warrant. The value is now
known, so the binding map has `"r12"` in place of the unknown. The second
goal does not choose that value itself.

System:

```
true;{};noise("r12", 35)
true;{};booking("d4", "r12")
true;{};%book("r12")
true;
{:warrant <
  $<desk(?desk), noise(?room, ?_level), (?_level < 40)>,
  {?desk "d4", ?room "r12"}>};
%which-floor(?floor) :- floor(?room, ?floor).
true;{};%which-floor(1)
```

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

```
$index(LOCATION)
$index(LOCATION, "projection hint")
$index(SOURCE-RELATION(?a, $collection), "projection hint"?)
```

**Location** — string path, URL, or atom.

**Projection hint** — string, not unifiable. Omit when mapping is self-evident.
When the string names an **interpretive language** (see [logics.md](logics.md) §4.1),
hosts apply the projection / reading rules associated with that label; otherwise
the string is an opaque host-defined hint.

**Collection avar** — the `$`-marked argument in a source atom identifies
the collection to enumerate. One `$`-marked arg per call. Nesting is unwound
by repeated application, each level carrying parent bindings forward.

Accumulated constraints filter the scan before entry.

### 7.2 `$read`

Reads external content at a location into an lvar. Lazy dispatch (§7.0) applies.

```
$read(?location, ?options) ^:result ?content
```

**Location** — string path, URL, or other host-defined locator (same broad family
as `$index` locations where applicable).

**Options** — map of read hints (encoding, format, range, etc.); does not
participate in unification unless the host defines otherwise.

**Result** — `^:result ?content` binds the read payload (opaque to this spec except
that it is the tool’s value reading for `?content`).

**Asserting read content as rule heads** — When `?rels` is bound to an expression
whose **syntax** reading is valid at a **head-compatible** position, the author
may splice it with expansion (rpl.md §5.7):

```rpl
#?rels :- $read(?location, ?options) ^:result ?rels
```

Head-position validity for `#?rels` is as in rpl.md §5.7: every expanded result
must be valid for that head grammar site.

### 7.3 `$generate`

```
$generate(?prompt) ^:result ?content
$generate(?prompt, ?options) ^:result ?content
```

**Options** — map of generation hints; does not participate in unification.

Generated values carry `:generated true` provenance in the trace.

### 7.4 `$write`

```
$write(?content, ?location)
$write(?content, ?location, ?options)
```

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

**Memo propagation** (phases 3 and 7, after standard quiescence):
1. Apply accumulated constraints to each unbound lvar's memo.
2. Retract a rubric when its caveats cannot all hold, and record that as a new trace.
3. Realise an lvar when exactly one rubric remains and it is fully ground, including having no unknown left open, or when a downstream goal requires a ground value and no further progress is possible.
4. When no rubric remains, there is no solution in that world and the goal fails as `%fail(?reason, ?explanation)`.

**Lazy dispatch** — avars inside `$<expr>` are not dispatched at phase 8 unless
the expression has been entered (via stall or expansion `#$<expr>`).

**Additional failure modes** (extends rpl.md §18.6):

```
Memo conflict (no rubric remains)      the goal fails as %fail(?reason, ?explanation); this goal has no solution
Lazy expr never entered                silent; goal may be unsatisfiable
Realisation forced prematurely         agent warns; records in trace
```

---

## 9. Session persistence: `.rpl` memory files and `.rplrc`

This section applies to **hosts** that give the agent **durable file output** (at
minimum **`$write`**, rpl.md §14 / §7.4 here). It does not require a filesystem for
core LRPL; it normatively describes how such hosts keep settled ground traces
in long-term memory and open traces in short-term memory. Both stores hold
traces. The difference is only how long they are kept.

### 9.1 Long-term vs short-term memory

Long-term memory and short-term memory both hold traces. The difference is only
how long they are kept.

**Long-term memory** is an **append-only** record of settled ground traces.
Each committed line is one **append** to a single **tail-only log** file;
earlier lines are never rewritten in place.

**Short-term memory** holds open traces: memos (§3), open goals, warrants (§4),
and live checks. Hosts **may** split this across **one or more** files (for
example by goal, topic, or stratum). A host must not discard a short-term trace
while a live goal depends on it.

### 9.2 The `.rpl` directory

Conforming hosts that implement file-backed memory **should** place these artifacts
under a directory named **`.rpl`** at the **workspace root** (or the host’s
nearest equivalent: the single project-scoped folder the user treats as the programme’s
home). Typical layout:

| Role | Convention (non-normative names) |
| --- | --- |
| Long-term settled traces | e.g. `.rpl/long-term.log` or `.rpl/ground.ndjson` — **one append-only file** |
| Short-term open traces | e.g. `.rpl/short-term/` with one or more files, or `.rpl/constraints-*.ndjson` |

Exact paths and suffixes are **host-defined**; the **normative** requirements are:
append-only long-term log, separate short-term store(s), both under **`.rpl`**.

### 9.3 Committing settled traces (long-term)

When the agent **can** write files, it **should** **append** settled ground
traces to the long-term log (rpl.md §12.2–12.3). Encoding is
**host-defined** (NDJSON lines, EDN, or canonical RPL sentence per line) but **must**
be stable enough for **`$index`** or **`$read`** to reload in a later session if the
host advertises that workflow (§7.1–7.2).

**Must not** place open traces in the long-term log; those belong in short-term
memory (§9.4).

### 9.4 Committing open traces (short-term)

When the agent **can** write files, it **should** persist open traces —
including rubric memos (§3), open goals, warrants (§4), and live checks — to
**short-term** files under **`.rpl`**, not to the long-term append log.
A host must not discard a short-term trace while a live goal depends on it.
When a trace settles into ground form, the settled trace **should** be appended
to long-term memory (§9.3).

### 9.5 `.rplrc` (session bootstrap)

Hosts **should** read a file named **`.rplrc`** at the **start of every session**
(before user messages are applied, after programme load). Search order is
**host-defined**; a common rule is: **`.rplrc`** in the workspace root, then optional
fallbacks (user home, etc.) if the host documents them.

**Purpose** — propagate **preferences** (tone, defaults, tool choices) and **background
knowledge** (stable facts the user wants treated as always-on context) **between**
sessions without duplicating them in the long-term trace log.

**Format** — not fixed by this spec: plain prose, markdown, EDN/RPL fragments, or a
small structured block are all acceptable if the host defines how it merges **`.rplrc`**
content into the initial store or metadata. **Conflict** with facts asserted later in
the session is resolved by normal RPL semantics (later traces and user assertions
win unless the host defines a different policy and documents it).

### 9.6 Interaction with `$write`

**`$write`** (§7.4) is the natural surface for these commits. Hosts **may** map
`$write` targets under **`.rpl`** automatically or expose explicit paths; either way,
behaviour in §9.1–9.5 **should** hold when file output is available.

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
One goal entry has one `:warrant`. `:warrant` does not accumulate.
One `$`-marked arg per `$index` tool call.
`READ-TOOL` is the surface form for the `$read` tool (label `read`).
`STDLIB` names may not be used as user-defined predicate symbols.
