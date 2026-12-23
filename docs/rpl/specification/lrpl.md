# Lazy Relational Prompt Language (LRPL) — Formal Specification

Extends RPL ([rpl.md](rpl.md)). Defines only the delta. All base
definitions are as specified in rpl.md unless explicitly overridden here.
LRPL inherits the **declarative reading** of surface syntax (see [motivation.md](../motivation.md#language-overview-why-rpl-is-shaped-this-way)); sections
below add **meaning** for lazy forms and memos, not a mandatory execution recipe.

---

## 1. Overview

LRPL adds three capabilities to RPL:

- **Lazy expressions** — deferred evaluation until forward progress requires it
- **Constraint memos** — candidate world tracking for unbound lvars as a set of rubrics
- **Satisfactory quiescence** — goal-relative quiescence boundary in place of
  full fixpoint

And standard library additions:

- **`$index`** — external data mapped into relation positions
- **`$read`** — external content read into a binding (optionally spliced into heads via expansion)
- **`$generate`**, **`$write`** — generation and persistence
- **`$json`** — built-in chat emission of an lvar’s binding as NDJSON (see rpl.md §14.2)

**Session store (optional host)** — When the runtime can **write files** (via **`$write`**
or an equivalent capability), it **should** persist **ground truth** and **intermediate
constraint state** under a **`.rpl`** working directory and read **`.rplrc`** at session
start (§7). This delta does not require a filesystem; it specifies how conforming hosts
layer long- and short-term memory on top of one.

**Lazy tool dispatch** — LRPL’s delta on rpl.md §14: a tool invocation **`$label(…)`**
does not run its external capability until forward progress needs a result only
that call can supply (normative detail §5.0). That is independent of **`$<expr>`**
(§2), which defers when a wrapped subexpression counts as fully present for
derivation; `$<$label(…)>` applies both mechanisms.

Academic grounding (Bloom, CALM, monotonic vs non-monotonic points) —
[theory.md](../theory.md).

**LRPL coordination points** — Lazy evaluation, memo narrowing, and forced
realisation are **monotonic** where facts accumulate; **rubric retraction**,
**lazy entry**, and **forced lvar realisation** are additional
**non-monotonic coordination points** alongside those in [rpl.md §18.1](rpl.md#181-two-layers)
([theory.md](../theory.md#monotonic-and-non-monotonic-points-lrpl)). A memo’s
value changes only by writing a new trace for a statement (rpl.md §12).

**Additional logics** — Existential, modal, and interpretive operators are specified in
[logics.md](logics.md). Hosts may also add tools and grammar in separate specs;
normative text for such an extension lives only in its own document.

### 1.1 Extended Variable Space

Adds to rpl.md §3:

```
$<expr>    lazy: deferred until progress stalls or until `#$<expr>` expands it
```

All other variable forms are as in rpl.md.

---

## 2. Lazy Expressions

Adds to rpl.md §3, §10.

```
LAZY-EXPR = '$' '<' EXPR '>'
```

**`$<`** is one opening token, recognised before **`$name`** and before an
aggregate **`<`**. **`$`** already marks a value that arrives later, and a lazy
expression is one.

Valid wherever LITERAL is valid (rpl.md §10). A bare **`<slot, ...>`** is an
aggregate (rpl.md §4.1).

The **meaning** of `$<expr>` includes **deferral**: constraints from outside may
bear on its free variables, but the interior is **not** yet asserted as the same
reading as plain `EXPR` until either progress **stalls** without the bindings it
would yield, or **`#$<expr>`** supplies the **syntax** reading of the lazy wrapper
at that site (rpl.md §5.7). Once the interior counts as **present** under that
reading, accumulated constraints on those variables apply as usual; novelty and
store updates follow rpl.md §18.2.

**Expansion at a lazy site.** `#$<expr>` is the form whose **meaning** is: at this
position, the deferred body is read **as** `EXPR` (brackets dropped) for purposes
of constraints and derivation (rpl.md §3, §5.7). That is the LRPL-specific
expansion case; all other expansion **meaning** is as in rpl.md.

**Deferral without `#$<expr>`.** The lazy form still **says** that the interior is
not yet contributing as a full `EXPR` would; **when** implementations widen that
assertion (e.g. on stall) is not fixed by this delta (cf. [motivation.md](../motivation.md#language-overview-why-rpl-is-shaped-this-way) on non-prescriptive scheduling).

**Free variable scope.** Variables appearing both inside and outside `$<expr>`
are shared. Variables appearing only inside are scoped to the expression.

**Avar interaction.** An avar inside `$<expr>` is not dispatched until the
expression is entered. Dispatch then occurs in the next cycle's phase 8
(§6 below).

**Comparisons.** A comparison using **`<`**, **`>`**, **`<=`** or **`>=`**
inside a lazy expression must be parenthesised: `$<(?age > 3)>`. Otherwise a
closing **`>`** can be read as a comparison, as in `[$<?a> ?b]`.

**Commas.** Commas inside `$<...>` are conjunction, as in any body, not slot
separators.

---

## 3. Constraint Memos

Adds to rpl.md §11, §12.

A lazy expression is a **rubric** because it is the value, or a member of the
value, of `^:memo`. There is no extra marker. A **caveat** is a statement in a
rubric; it narrows what precedes it. A rubric is a conjunction of caveats
written as one lazy expression, `$<caveat, caveat>`. It is met when every
caveat holds. Caveat order does not change what it admits: the result of the
narrowing is the same in any order. The caveats are held, not asserted.

Before an lvar is bound, the agent records candidate worlds as a constraint
memo. The value of `:memo` on an lvar is a set of rubrics, stored in the
lvar's metadata. This is disjunctive normal form: the set is the disjunction
and each rubric is a conjunction.

```rpl
?room ^:memo #{
  $<noise(?room, ?_level), (?_level < 40)>
  $<near(?room, ?_station), open(?_station)>
}
```

```rpl
?room ^:memo #{
  $<noise(?room, ?level), (?level < 40)>
  $<near(?room, ?station), open(?station)>
}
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
singleton and a set of one as equivalent (rpl.md §18.2). `?room ^:memo ?memo`
reads a memo.

```
RUBRIC = LAZY-EXPR
MEMO   = RUBRIC | '#' '{' RUBRIC [ RUBRIC ]* '}' | LVAR
```

### 3.1 Purpose

**Deferred binding** — binding is deferred while the constraint space is large
or uncertain.

**Early conflict detection** — incompatible constraints on the same lvar surface
before either rule fires.

**Constraint propagation** — the memo stays on the variable and carries the
caveats that still hold.

**Non-monotonic reasoning** — a rubric drops out when its caveats cannot all
hold. That is retraction, it is non-monotonic, and it is recorded as a new
trace (rpl.md §12).

### 3.2 Change and Realisation

A memo's value changes only by writing a new trace for a statement. A second
memo never adds an alternative to the set; it narrows the ones that are there.
`:memo` is an exception to the accumulate-as-a-set rule for metadata,
alongside `:given` (rpl.md §11).

Memos accumulate by conjunction. When two rules put different memos on the
same lvar, the lvar must satisfy both. The combined memo pairs every rubric
of one memo with every rubric of the other. Each pair is one rubric that
holds the caveats of both. The combined memo is written as a new trace, so
the rule that a memo's value changes only by a new trace still holds. A pair
whose caveats cannot all hold drops out, as any rubric does. If no pair is
left, the result is `%fail(?reason, ?explanation)`. This is how incompatible
constraints on one lvar surface before either rule fires. Unknown names are
scoped per rubric, so when two rubrics are combined, their unknowns stay
distinct: `?_x` from one and `?_x` from the other are not made to co-refer.
Rename one of them if the names clash. Repeating the same memo changes
nothing.

```rpl
?room ^:memo $<quiet(?room)>
?room ^:memo #{ $<cheap(?room)> $<near-station(?room)> }
```

combine to

```rpl
?room ^:memo #{
  $<quiet(?room), cheap(?room)>
  $<quiet(?room), near-station(?room)>
}
```

Retraction of a rubric is non-monotonic.

An lvar is **realised** (bound to a ground value) when:
- exactly one rubric remains and it is fully ground, including having no unknown left open, or
- a downstream goal requires a ground value and no further progress is possible

When no rubric remains, the result is `%fail(?reason, ?explanation)`
(rpl.md §15.7).

Realisation is a last resort. Forced realisation is non-monotonic and is
recorded in the trace.

---

## 4. Satisfactory Quiescence

Overrides rpl.md §18.3.

Full quiescence (fixpoint over all relations) is neither required nor assumed.
**Satisfactory quiescence** is goal-relative.

Bloom/CALM framing of satisfactory quiescence — [theory.md](../theory.md#satisfactory-quiescence-lrpl-bloomcalm-framing).

### 4.1 Required Binding Set

For goal `%g`, the required binding set is the transitive closure of the goal's
argument lvars and the lvars of every relation in its dependency graph,
excluding bindings inside lazy expressions until those expressions are entered.

Quiescence of the required binding set is sufficient to select the goal.

### 4.2 Runtime Responsibility

The satisfactory quiescence boundary is derived by the runtime from the
dependency graph and memo state. It is never declared by authors.

### 4.3 Exploration Heuristics

When no goal is selectable, the runtime explores by two drives:

**Shared-first** — prefer bindings in the required binding sets of the most
goals simultaneously.

**Adversarial early stopping** — seek the constraint or input that invalidates
the most goals. Fewest necessary concrete bindings, not most thorough
exploration.

These define the stopping shape, not the algorithm.

---

## 5. Standard Library

### 5.0 Tool dispatch

For every **`$label(…)`** (rpl.md §14), the runtime must not invoke the external
capability until derivation, goal satisfaction, or memo propagation **requires** a
value, binding, or effect that only that invocation can provide. Speculative or
eager tool execution is not prescribed by this document.

**`$<expr>`** (§2) is a different axis: it defers when the interior participates as
ordinary syntax in the rule. Wrapping `$<$label(…)>` combines expression deferral with
lazy tool dispatch; an unwrapped tool call is subject only to the latter.

### 5.1 `$index`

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

### 5.2 `$read`

Reads external content at a location into an lvar. Lazy dispatch (§5.0) applies.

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

### 5.3 `$generate`

```
$generate(?prompt) ^:result ?content
$generate(?prompt, ?options) ^:result ?content
```

**Options** — map of generation hints; does not participate in unification.

Generated values carry `:generated true` provenance in the trace.

### 5.4 `$write`

```
$write(?content, ?location)
$write(?content, ?location, ?options)
```

A trace stratum written via `$write` is a valid `$index` source for a future
stratum.

### 5.5 `$json`

Same semantics as rpl.md §14.2. **`$json`** is a **built-in** tool (no external
capability URL): it **only** serializes an lvar’s **value reading** to **JSON**
and appends **NDJSON** lines to the **chat** transcript.

Lazy dispatch (§5.0) applies: the call is not executed until progress requires it.
Authors use `$json(?x)` to **trace** or **debug** bindings visible to the user
without defining a custom tool.

---

## 6. Extended Timestep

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
2. When two rules put different memos on the same lvar, combine them by conjunction and write the combined memo as a new trace.
3. Retract a rubric when its caveats cannot all hold, and record that as a new trace.
4. Realise lvars when exactly one rubric remains and it is fully ground, including having no unknown left open.
5. When no rubric remains, the result is `%fail(?reason, ?explanation)` (rpl.md §15.7).

**Lazy dispatch** — avars inside `$<expr>` are not dispatched at phase 8 unless
the expression has been entered (via stall or expansion `#$<expr>`).

**Additional failure modes** (extends rpl.md §18.6):

```
Memo conflict (no rubric remains)      %fail(?reason, ?explanation) (rpl.md §15.7)
Lazy expr never entered                silent; goal may be unsatisfiable
Realisation forced prematurely         agent warns; records in trace
```

---

## 7. Session persistence: `.rpl` memory files and `.rplrc`

This section applies to **hosts** that give the agent **durable file output** (at
minimum **`$write`**, rpl.md §14 / §5.4 here). It does not require a filesystem for
core LRPL; it normatively describes how such hosts **separate** long-lived fact
accumulation from ephemeral constraint work.

### 7.1 Long-term vs short-term memory

**Long-term memory** is an **append-only** record of **ground truths** — facts and
constraints that are already **fully grounded** in the sense of rpl.md §12 (traces,
stable conclusions the agent is willing to treat as durable). Each committed line is
one **append** to a single **tail-only log** file; earlier lines are never rewritten
in place.

**Short-term memory** holds **intermediate** material: open **constraint** checks,
partial memo state (§3), candidate worlds not yet realised, scratch derivations, and
other **non-final** structures the host needs between timesteps or goals but does not
treat as permanent ground. Hosts **may** split this across **one or more** files (for
example by goal, topic, or stratum) and **may** truncate or rotate these files between
sessions or tasks without contradicting long-term memory.

### 7.2 The `.rpl` directory

Conforming hosts that implement file-backed memory **should** place these artifacts
under a directory named **`.rpl`** at the **workspace root** (or the host’s
nearest equivalent: the single project-scoped folder the user treats as the programme’s
home). Typical layout:

| Role | Convention (non-normative names) |
| --- | --- |
| Long-term ground log | e.g. `.rpl/long-term.log` or `.rpl/ground.ndjson` — **one append-only file** |
| Short-term scratch | e.g. `.rpl/short-term/` with one or more files, or `.rpl/constraints-*.ndjson` |

Exact paths and suffixes are **host-defined**; the **normative** requirements are:
append-only long-term log, separate short-term store(s), both under **`.rpl`**.

### 7.3 Committing ground truth (long-term)

When the agent **can** write files, it **should** **append** newly established ground
truths to the long-term log as they become traces (rpl.md §12.2–12.3). Encoding is
**host-defined** (NDJSON lines, EDN, or canonical RPL sentence per line) but **must**
be stable enough for **`$index`** or **`$read`** to reload in a later session if the
host advertises that workflow (§5.1–5.2).

**Must not** place intermediate or unrealised memo-only state in the long-term log;
those belong in short-term memory (§7.4).

### 7.4 Committing intermediate results (short-term)

When the agent **can** write files, it **should** persist **constraint** and memo
**intermediate results** — including rubric memos (§3), open invariants, and partial
bindings — to **short-term** files under **`.rpl`**, not to the long-term append log.
Hosts **may** merge or discard short-term files when a task completes, a session ends,
or satisfactory quiescence (§4) settles the relevant bindings into ground form; at that
point the **ground** outcomes **should** be appended to long-term memory (§7.3).

### 7.5 `.rplrc` (session bootstrap)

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

### 7.6 Interaction with `$write`

**`$write`** (§5.4) is the natural surface for these commits. Hosts **may** map
`$write` targets under **`.rpl`** automatically or expose explicit paths; either way,
behaviour in §7.1–7.5 **should** hold when file output is available.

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
One `$`-marked arg per `$index` tool call.
`READ-TOOL` is the surface form for the `$read` tool (label `read`).
`STDLIB` names may not be used as user-defined predicate symbols.
