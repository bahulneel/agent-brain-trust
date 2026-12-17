# Relational Prompt Language / Nucleus (RPL/n) — Formal Specification

Extends RPL ([rpl.md](rpl.md)) and existential logic
([logics.md §2](logics.md#2-additional-logic-a-existential)). Defines only the
nucleus delta. Sentences keep the shape **HEAD ARROW BODY ARROW TAIL**
([rpl.md §5.6](rpl.md#56-operator-precedence), [rpl.md §10](rpl.md#10-rules-and-implication)).
Parentheses appear only where the reading needs them.

**Nucleus** names this layer: an execution language for modelling cognition.
It is not the parenthesized impulse of [rpl.md §5.6](rpl.md#56-operator-precedence).

Aggregate brackets, the delta prefix, apply-delta, both-hold, and cross
product are base RPL extensions. This document does not restate that grammar.
It states what those forms mean for rubrics, substitutions, and warrants.
Source spellings are ASCII. The presentation column is the same form.

| Role | Presentation | ASCII |
| --- | --- | --- |
| Warrant | `⟪R, Θ⟫` | `<R, T>` |
| Single substitution | `⟪R, θ⟫` | `<R, t>` |
| Substitution | `θ` | `t` |
| Answer set | `Θ` | `T` |
| Delta | `ΔF` | `dF` |
| Apply delta | `⊕` | `++` |
| Both hold | `·` | `&` |
| Cross product | `×` | `x` |
| Collapse | `RΘ` | `RT` |

In schemata, `R` is the rubric slot and `T` / `t` the answer slot. A program
writes those slots with ordinary lvars ([rpl.md §3](rpl.md#3-variables)).

---

## 1. Overview

RPL/n **executes a model of cognition**. A warrant keeps a rubric and the
answer substitutions still open under it. Collapse materialises mandates.
The layer does not reduce that run to one `true` or one `false`.

It builds on RPL, on existential logic, and on the aggregate and delta
extensions. Where this document is silent, [rpl.md](rpl.md) and
[logics.md §2](logics.md#2-additional-logic-a-existential) stand.

RPL/n is not a deterministic checker. Several answers in an answer set are
a normal result. Agent judgment remains where the language is silent
([rpl.md §18](rpl.md#18-runtime--operating-model)).

---

## 2. Sentence shape

A sentence is read as head, then body, then tail:

```
HEAD :- BODY -: TAIL
HEAD :% BODY %: TAIL
```

Paired arrows are left-associative ([rpl.md §5.6](rpl.md#56-operator-precedence)).
`A :- B -: C` is `(A :- B) -: C`. An omitted side reads as `true`
([logics.md §1.1.1](logics.md#111-implicit-true)). An omitted `true` **persists**.
An impulse uses a false tail and does not persist.

On the **log**, the default head is `true :%`. These are the same log assertion:

```
F
true :% F
```

`true :% F` is a log assertion, not an impulse. `F` stays in the ordered log
after any triggering impulse has gone at quiescence.

```
false :% F       retraction, asserts ¬F in the ordered log
F %: false       impulse, ephemeral, gone at quiescence
A -: false       standing constraint
```

Empty metadata is elided. The canonical log writing is `op ^ meta :% sentence`
([rpl.md §12.3](rpl.md#123-trace-format),
[logics.md §2](logics.md#2-additional-logic-a-existential)). With no metadata
that is `true :% F` or `false :% F`.

Parentheses group a body, override left-associativity, or attach metadata to
an impulse rather than to `false` ([rpl.md §5.6](rpl.md#56-operator-precedence)).
They are not written around a bare `true :% F` or a bare `F %: false`.

---

## 3. Vocabulary

### 3.1 Claim and mandate

A **claim** is an RPL sentence used as a ground or open assertion.

**Claims compose a mandate.** A **mandate** is a collection of ground claims
presented by a context. Equivalently, a mandate is a fully ground rubric.

```rpl
swatch("s1", "red"), finish("s1", "matte")
```

That conjunction, fully ground, is one mandate.

### 3.2 Caveat and rubric

**Caveats compose a rubric** `R`. A rubric is an attenuation: it narrows the
open world. A mandate **passes** a rubric when it meets every caveat.

Caveat **order does not change scope**. Order is significant only as
provenance of the rubric. Two rubrics with the same caveats in a different
order pass the same mandates. `union` of rubrics is union of those caveats.

```rpl
swatch(?id, "red"), finish(?id, "matte")
```

The same caveats written `finish(?id, "matte"), swatch(?id, "red")` are the
same scope.

### 3.3 Binding and substitution

A **binding** is one lvar-to-value pair.

**Bindings compose a substitution** `θ`, ASCII `t`. The source writing is a
map ([rpl.md §4](rpl.md#4-collections)):

```rpl
{?id "s1"}
```

`θ₁ ~ θ₂` is RPL structural match ([rpl.md §6](rpl.md#6-in-place-matching))
on the two maps. Shared lvars must agree. `θ₁ union θ₂` is the combined map,
defined where they match.

### 3.4 Answer substitution set

An **answer substitution set** `Θ`, ASCII `T`, is a set of substitutions.
This document also calls it an **answer set**.

```rpl
#{ {?id "s1"} {?id "s2"} }
```

**Sol(R)** is the set of substitutions `θ` such that `Rθ` is a mandate and
that mandate passes `R`. `Rθ` is the rubric with `θ` applied, the same
application collapse writes by juxtaposition (§4.3). A substitution that
leaves the rubric open is not in `Sol(R)`, because a mandate is fully ground.

### 3.5 World

A **world** is a collection of mandates.

```rpl
swatch("s1", "red"), finish("s1", "matte")  -- one mandate
swatch("s2", "blue"), finish("s2", "gloss") -- another; the world collects both
```

The rubric in §3.2 attenuates this world to the red matte mandate.
`{?id "s1"}` is in `Sol(R)`. `{?id "s2"}` is not.

---

## 4. Warrant

### 4.1 Aggregate

A **warrant** is an aggregate value pairing a rubric with an answer set.
Presentation `⟪R, Θ⟫`. ASCII `<R, T>`.

The single-substitution form `⟪R, θ⟫` / `<R, t>` is the warrant whose answer
set is that one substitution. Collapse of `<R, t>` is the one mandate `Rt`.

```rpl
<swatch(?id, "red"), #{ {?id "s1"} {?id "s2"} }>
<swatch(?id, "red"), {?id "s1"}>
```

A conjunctive rubric is grouped, so the slot comma stays the slot comma:

```rpl
<(swatch(?id, "red"), finish(?id, "matte")), #{ {?id "s1"} }>
```

The second slot of a warrant aggregate is a substitution or an answer set.
That comma is the aggregate comma. A lazy expression ([lrpl.md §2](lrpl.md#2-lazy-expressions))
has no slot comma. This document does not change `<expr>`.

### 4.2 Matching

Pattern matching uses RPL `~`.

Lvar form and value form:

```rpl
?w ~ <?R, ?T>
W ~ <?R, _>
```

`?R` binds the rubric slot. `?T` binds the second slot as **one value**:
the answer set, or the single substitution in `<R, t>`. `_` discards that
slot. Distribution of a set into instances
([rpl.md §7](rpl.md#7-set-instance-semantics)) applies when an answer set is
later matched against a non-set pattern, not when the aggregate slot is
bound.

The same match with ordinary lvars:

```rpl
?w ~ <?rubric, ?answers>
?warrant ~ <?rubric, _>
```

### 4.3 Collapse

**Collapse** is application of the rubric to the answer set by
juxtaposition. Presentation `RΘ`. ASCII `RT`.

```
RΘ  =  { Rθ | θ ∈ Θ }
RT  =  { Rt | t in T }
```

Each `Rθ` (`Rt`) is a mandate. Juxtaposition is not a call. No `R(T)`.

```rpl
swatch(?id, "red") #{ {?id "s1"} }
```

That collapse is the mandate `swatch("s1", "red")` when the inclusion in
§4.4 holds. A single-substitution warrant collapses as `Rt`, one mandate.

Parentheses group a rubric or an answer set that is itself infix. They are
not part of the juxtaposition.

### 4.4 Inclusion at collapse

Collapse **requires**

```
Θ ⊆ Sol(R)
```

ASCII: `T` is included in `Sol(R)`. The inclusion is enforced when the
warrant is collapsed, `RT`. It is **not** enforced on every apply-delta,
`++` (§6).

Keeping `R` and `Θ` in one warrant is what makes that delay possible.
Algebraic composition (§5) and lazy updates (§6.3) run while the pair is
intact. Collapse is the point at which the mandates are paid for.

When the inclusion does not hold, the collapse does not hold. This document
does not add a failure goal for that case.

A warrant may therefore carry an answer that does not solve `R`, until
collapse:

```rpl
<swatch(?id, "red"), #{ {?id "s1"} {?id "s2"} }>
```

`{?id "s2"}` is not in `Sol` of `swatch(?id, "red")` in the world of §3.5.
The warrant is still a warrant. `RT` does not hold for it.

---

## 5. Warrant algebra

Mixed warrant operators are grouped with parentheses when more than one of
`&`, `+`, and `++` appears. This document does not rank them. Numeric `+`
stays arithmetic ([rpl.md §5.1](rpl.md#51-comparison-and-arithmetic)).

### 5.1 Both hold

**Both hold**, presentation `·`, ASCII `&`, is the filtered natural join of
two warrants. It continues the splice metaphor of `&`
([rpl.md §8](rpl.md#8-collection-destructuring)): shared structure is one
structure, and the parts that do not meet are dropped.

```
⟪R₁, Θ₁⟫ · ⟪R₂, Θ₂⟫
  = ⟪R₁ ∪ R₂, {θ₁ ∪ θ₂ | θ₁ ∈ Θ₁, θ₂ ∈ Θ₂, θ₁ ~ θ₂, θ₁ ∪ θ₂ ∈ Sol(R₁ ∪ R₂)}⟫
```

ASCII: `<R1, T1> & <R2, T2>`, with `union`, `in`, and `~` as in RPL.

```rpl
<swatch(?id, "red"), #{ {?id "s1"} {?id "s2"} }> & <finish(?id, "matte"), #{ {?id "s1"} {?id "s3"} }>
```

The only matching pair is `{?id "s1"}` with `{?id "s1"}`. In the world of
§3.5 that union solves the joined rubric. The result is

```rpl
<(swatch(?id, "red"), finish(?id, "matte")), #{ {?id "s1"} }>
```

Plain cross product `Θ₁ × Θ₂`, ASCII `T1 x T2`, is only the special case of
independent components with **disjoint** vocabularies. Then `θ₁ ~ θ₂` holds
for every pair, and the pairing inside `&` is `x`. The `Sol` filter of the
joined rubric remains.

```rpl
<hue(?x, "red"), #{ {?x "a"} }> & <tone(?y, "matte"), #{ {?y "b"} }>
```

`?x` and `?y` are disjoint, so the pair is the cross product
`{?x "a", ?y "b"}`, still only if that substitution solves the joined rubric.

### 5.2 Alternatives

**Alternatives** `+` are defined on a **fixed** rubric `R`:

```
⟪R, Θ₁⟫ + ⟪R, Θ₂⟫  =  ⟪R, Θ₁ ∪ Θ₂⟫
```

```rpl
<swatch(?id, "red"), #{ {?id "s1"} }> + <swatch(?id, "red"), #{ {?id "s2"} }>
```

is

```rpl
<swatch(?id, "red"), #{ {?id "s1"} {?id "s2"} }>
```

`+` unions the answer sets. It does not apply `Sol`. Collapse still requires
the inclusion (§4.4).

**Hard alternatives** — different rubrics, or different worlds — are a set
of warrants. `+` is not that set.

```rpl
#{ <swatch(?id, "red"), #{ {?id "s1"} }> <finish(?id, "matte"), #{ {?id "s1"} }> }
```

### 5.3 Semiring on answer sets

For a **fixed** rubric `R`, `(∪, ⋈)` is a commutative idempotent semiring
**on `Θ`**.

`∪` is the addition. It is the answer-set union inside `+`. It is idempotent.
`⋈` is the multiplication. It is the filtered natural join inside `·`:
compatible pairs, then the `Sol(R)` filter, since the rubric is fixed so
`R ∪ R` is `R`.

That semiring is on answer sets. It is **not** a semiring on warrants
`⟪R, Θ⟫` in general. `+` is defined only when both sides carry that same `R`.
`·` replaces the rubric with `R₁ ∪ R₂`.

### 5.4 Rubric change

Non-monotonicity (`not`, [rpl.md §5.5](rpl.md#55-logical-operators)) and
**SCC recomputation** — recomputation of the affected strongly connected
component — apply when rubrics change **and** collapse is evaluated.

`++` does not re-solve and does not run that recomputation. The semiring of
§5.3 is the algebra of answer sets while `R` stays fixed. A changed rubric
meets `not` at collapse, not at the update that wrote the new rubric into
the warrant.

---

## 6. Deltas and the log

### 6.1 Impulse

A **delta** `ΔF`, ASCII `dF`, is an event encoded as an impulse:

```rpl
F %: false
```

It is ephemeral by default. It is gone at quiescence
([logics.md §2.3](logics.md#23-reasoning-the-self-cleaning-trace),
[rpl.md §18](rpl.md#18-runtime--operating-model)). When `lrpl` is taken, that
boundary is satisfactory quiescence ([lrpl.md §4](lrpl.md#4-satisfactory-quiescence)).
Taking `lrpl` is not required for the impulse to be ephemeral.

```rpl
swatch("s3", "red") %: false
```

### 6.2 Apply

`⊕`, ASCII `++`, **applies** a delta and **drops its ephemerality**.

The applied update remains after the impulse is gone. Dropping ephemerality
is not `union`, and it is not by itself the log assertion `true :% F`.

### 6.3 Lazy update

On a warrant, `++` is **lazy**. It updates the addressed slot or slots and
does not re-solve until collapse `RT`.

**Vector-like**, component-wise, both slots:

```rpl
<R, t> ++ <dR, dt>
```

**Map-like**, one slot. The delta prefix `d` / `Δ` marks the slot. `=` is
local binding, the same `=` as in an RPL statement
([rpl.md §5.1](rpl.md#51-comparison-and-arithmetic)):

```rpl
<R, t> ++ dR = ...
<R, t> ++ dt = ...
```

```rpl
<swatch(?id, "red"), {?id "s1"}> ++ dR = swatch(?id, "blue")
<swatch(?id, "red"), {?id "s1"}> ++ <dR, dt>
```

`++` does not enforce `Θ ⊆ Sol(R)`. It updates the addressed slot and drops
ephemerality. That update is not plain `union`.

### 6.4 Log assertion

```rpl
true :% swatch("s1", "red")
```

is the log assertion of that claim. On the log it is the same writing as

```rpl
swatch("s1", "red")
```

because `true :%` is the default head (§2). Once written, `true :% F` is a
log assertion, not an impulse. `F` persists in the ordered log after any
triggering impulse evaporates at quiescence.

### 6.5 Retraction

```rpl
false :% swatch("s1", "red")
```

asserts `¬swatch("s1", "red")` in the ordered log. In general, `false :% F`
asserts `¬F`. Log order is significant
([rpl.md §12.3](rpl.md#123-trace-format)). A later line is read after an
earlier line. Empty metadata is elided, so this is the canonical retraction
`false ^ meta :% F` ([logics.md §2](logics.md#2-additional-logic-a-existential)).

### 6.6 Standing constraint

```rpl
swatch(?id, "red"), swatch(?id, "blue") -: false
```

`A -: false` remains the **standing constraint** filter on `Θ`. Answer sets
are those the standing constraints admit. This filter is the `-:` invariant
([rpl.md §12](rpl.md#12-constraints-and-tracing)), including exclusion.
`¬A` remains sugar for `A -: false` ([rpl.md §12.4](rpl.md#124-trace-retraction)).

The standing constraint filters `Θ`. The log retraction is the ordered-log
writing `false :% F`. [logics.md §2](logics.md#2-additional-logic-a-existential)
already logs a retraction `F -: false` as `false :% F` when metadata is
empty. This layer does not add a second log envelope. It keeps the filter
on answer sets.

---

## 7. Execution

A run of RPL/n keeps warrants, an ordered log, and worlds of mandates.
Deltas arrive as impulses. `++` applies a delta to a warrant without
collapsing it. `&` and `+` compose warrants under §5. Collapse is the step
that turns a warrant into mandates.

That is a model of cognition in the sense of [cognition.md](../cognition.md):
the world is what is ground, the rubric is what narrows it, and the trace
log is what a later stratum can stand on. The run records the open answers
and the ground mandates. It does not replace them with a single check.

---

## Appendix. Forms

Extends [rpl.md](rpl.md) Appendix only for the nucleus uses below. Aggregate
brackets, `d`, `++`, `&`, and `x` are base extensions. Nonterminals not
listed here are unchanged.

```
WARRANT         = '<' RUBRIC ',' ANSWERS '>'
ANSWERS         = SUBSTITUTION | ANSWER-SET
ANSWER-SET      = '#' '{' SUBSTITUTION* '}'
SUBSTITUTION    = '{' BINDING* '}'
BINDING         = LVAR ELEMENT

MATCH           = TERM '~' '<' SLOT ',' SLOT '>'
SLOT            = LVAR | '_'

COLLAPSE        = RUBRIC ANSWERS

BOTH            = WARRANT '&' WARRANT
ALTERNATIVES    = WARRANT '+' WARRANT
DELTA-APPLY     = WARRANT '++' DELTA
DELTA           = '<' DELTA-SLOT ',' DELTA-SLOT '>' | SLOT-BINDING
SLOT-BINDING    = DELTA-SLOT '=' EXPR
DELTA-SLOT      = 'd' SLOT-NAME

IMPULSE         = EXPR '%:' 'false'
LOG-ASSERT      = 'true' ':%' EXPR
LOG-RETRACT     = 'false' ':%' EXPR
STANDING        = EXPR '-:' 'false'
```

`SLOT-NAME` in the schemata is `R` or `t`, written `dR` and `dt`.
`RUBRIC` is a body ([rpl.md §10](rpl.md#10-rules-and-implication)). A
conjunctive rubric is parenthesized in `WARRANT` so one comma separates the
slots. `COLLAPSE` is juxtaposition, `RT`.

`IMPULSE`, `LOG-ASSERT`, `LOG-RETRACT`, and `STANDING` restate
[logics.md §2](logics.md#2-additional-logic-a-existential) and
[rpl.md §12](rpl.md#12-constraints-and-tracing) for this layer. They do not
replace those sections.

---

## Related documents

- [rpl.md](rpl.md) — Base specification.
- [logics.md](logics.md) — Existential log, impulse, consistency, and eventually.
- [lrpl.md](lrpl.md) — Satisfactory quiescence, when that layer is taken.
- [../cognition.md](../cognition.md) — Cognition: world, trace, stratified ground.
- [../../../rpl/layer/rpln.md](../../../rpl/layer/rpln.md) — Layer `rpln`.
