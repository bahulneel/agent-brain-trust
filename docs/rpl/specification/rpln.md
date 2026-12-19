# Relational Prompt Language / Nucleus (RPL/n) — Formal Specification

Extends RPL ([rpl.md](rpl.md)), existential logic
([logics.md §2](logics.md#2-additional-logic-a-existential)), and modal places
([logics.md §3](logics.md#3-additional-logic-b-modal)). Defines only the
nucleus delta. Sentences keep the shape **HEAD ARROW BODY ARROW TAIL**
([rpl.md §5.6](rpl.md#56-operator-precedence), [rpl.md §10](rpl.md#10-rules-and-implication)).
Parentheses appear where the reading needs them. Inside a comma-body they
are grammatically required around a modal clause (`~:` / `:~`): a body is a
list of clauses, and a modal form is an expression, so the clause is the
parenthesized expression ([rpl.md §10](rpl.md#10-rules-and-implication)).

**Depends on.** `rpl`, including aggregates ([rpl.md §4.1](rpl.md#41-aggregates)),
deltas ([rpl.md §5.8](rpl.md#58-deltas)), and unknowns ([rpl.md §3](rpl.md#3-variables));
and `modal`, for modal places. Existential logic supplies the log and the
impulse this layer uses.

**Nucleus** names this layer: an execution language for modelling cognition.
It is not the parenthesized impulse of [rpl.md §5.6](rpl.md#56-operator-precedence).

Aggregate brackets, the delta prefix, `++`, `&`, and `x` are base RPL
([rpl.md §4.1](rpl.md#41-aggregates), [rpl.md §5.3](rpl.md#53-set-operators),
[rpl.md §5.8](rpl.md#58-deltas), [rpl.md §5.9](rpl.md#59-infix-combinator)).
This document does not restate that grammar. It states what those forms mean
for rubrics, substitutions, and warrants. Source spellings are ASCII. The
presentation column is the same form.

| Role | Presentation | ASCII |
| --- | --- | --- |
| Warrant | `⟪R, Θ⟫` | `<R, T>` |
| Single substitution | `⟪R, θ⟫` | `<R, t>` |
| Substitution | `θ` | `t` |
| Answer set | `Θ` | `T` |
| Delta | `ΔF` | `dF` |
| Apply delta | `⊕` | `++` |
| Both hold | `·` | `&` |
| Collapse | `RΘ` | `RT` |

In schemata, `R` is the rubric slot and `T` / `t` the answer slot. A program
writes those slots with ordinary handles: a place variable, a named place, or
an answer collection ([rpl.md §3](rpl.md#3-variables), [rpl.md §4.1](rpl.md#41-aggregates)).

---

## 1. Overview

RPL/n **executes a model of cognition**. A warrant keeps a rubric place and
the answer substitutions still open under it. Collapse materialises mandates.
The layer does not reduce that run to one `true` or one `false`.

It builds on RPL, on existential logic, and on modal places. Where this
document is silent, [rpl.md](rpl.md), [logics.md §2](logics.md#2-additional-logic-a-existential),
and [logics.md §3](logics.md#3-additional-logic-b-modal) stand.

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
Inside a comma-body, a modal clause (`~:` / `:~`) is written in parentheses,
because the body admits clauses and a parenthesized expression is a clause
([rpl.md §10](rpl.md#10-rules-and-implication)).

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

A rubric is stored as a **modal place** ([logics.md §3](logics.md#3-additional-logic-b-modal)).
`A ~: B` stores proposition `A` in place `B`. `A` is then non-live in base
reality. A label or keyword, such as `:red`, is a known place. A variable,
such as `?r` or `$r`, is an anonymous place.

Seed an anonymous place with the open world, or with the first caveat, then
accumulate further caveats into that same place:

```rpl
(true ~: $r)
(swatch(?id, "red") ~: $r)
(finish(?id, "matte") ~: $r)
```

The place handle `$r` is the rubric. The caveats stay in the place. They are
not written into an aggregate slot.

`B :~ A` is one declarative witness relation, with no fixed direction. When
the place is known, it reads a caveat out of the place without making the
place live. When the caveat is known, it justifies the place:

```rpl
$r :~ swatch(?id, "red")
:red :~ swatch(?id, "red")
```

Caveat **order does not change scope**. Order is significant only as
provenance of the place. Two places that hold the same caveats in a different
order pass the same mandates. Union of rubrics is union of those caveats,
held in a place.

The ordered **Log** is existential memory
([logics.md §2](logics.md#2-additional-logic-a-existential)): `true :% F` and
`false :% F`. A place is not that Log
([logics.md §3](logics.md#3-additional-logic-b-modal)). A rubric place holds
the attenuation a warrant carries. A named place beside an anonymous `$r`
is a keyword such as `:red`, `:preferences`, `:project`, or `:goals`.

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
that mandate passes the caveats held in place `R`. `Rθ` is that rubric with
`θ` applied, the same application collapse writes by juxtaposition (§4.3).
A substitution that leaves the rubric open is not in `Sol(R)`, because a
mandate is fully ground.

### 3.5 World

A **world** is a collection of mandates.

```rpl
swatch("s1", "red"), finish("s1", "matte")  -- one mandate
swatch("s2", "blue"), finish("s2", "gloss") -- another; the world collects both
```

The rubric place in §3.2 attenuates this world to the red matte mandate.
`{?id "s1"}` is in `Sol(R)`. `{?id "s2"}` is not.

---

## 4. Warrant

### 4.1 Aggregate

A **warrant** is an aggregate value pairing a rubric place with an answer set.
Presentation `⟪R, Θ⟫`. ASCII `<R, T>`.

The rubric slot holds the place handle. A relation call is not an aggregate
slot ([rpl.md §4.1](rpl.md#41-aggregates)). The caveats live in the place.
The handle is the scalar the slot can hold.

```rpl
(swatch(?id, "red") ~: $r)
$w = <$r, #{ {?id "s1"} {?id "s2"} }>
$w = <$r, {?id "s1"}>
```

A named place is the same handle, written as the keyword:

```rpl
(swatch(?id, "red") ~: :red)
<:red, #{ {?id "s1"} }>
```

The single-substitution form `⟪R, θ⟫` / `<R, t>` is the warrant whose answer
slot is that one substitution. Collapse of that warrant is the one mandate
`Rt`.

The second slot of a warrant aggregate is a substitution or an answer set.
That comma is the aggregate comma ([rpl.md §4.1](rpl.md#41-aggregates)).

### 4.2 Matching

Pattern matching uses RPL `~` ([rpl.md §4.1](rpl.md#41-aggregates),
[rpl.md §6](rpl.md#6-in-place-matching)).

Lvar form and value form:

```rpl
?w ~ <?R, ?T>
W ~ <?R, _>
```

`?R` binds the rubric slot, which is the place handle. `?T` binds the second
slot as **one value**: the answer set, or the single substitution. `_`
discards that slot. Distribution of a set into instances
([rpl.md §7](rpl.md#7-set-instance-semantics)) applies when an answer set is
later matched against a non-set pattern, not when the aggregate slot is
bound.

The same match with ordinary lvars:

```rpl
?w ~ <?rubric, ?answers>
?warrant ~ <?rubric, _>
```

### 4.3 Collapse

**Collapse** is application of the rubric place to the answer set by
juxtaposition. Presentation `RΘ`. ASCII `RT`.

```
RΘ  =  { Rθ | θ ∈ Θ }
RT  =  { Rt | t in T }
```

Each `Rθ` (`Rt`) is a mandate. The caveats applied are the propositions held
in the place. Juxtaposition is not a call. No `R(T)`.

```rpl
(swatch(?id, "red") ~: $r)
$r #{ {?id "s1"} }
```

That collapse is the mandate `swatch("s1", "red")` when the inclusion in
§4.4 holds. A single-substitution warrant collapses as `Rt`, one mandate.

Base RPL demands an aggregate as a scalar at matching, equality, cardinality,
or a constraint that grounds ([rpl.md §5.8](rpl.md#58-deltas)). Warrant
collapse `RT` is that demand for this type: the scalar demanded is the set of
mandates. Collapse does not retract a prior slot update.

### 4.4 Inclusion at collapse

Collapse **requires**

```
Θ ⊆ Sol(R)
```

ASCII: `T` is included in `Sol(R)`. The inclusion is enforced when the
warrant is collapsed, `RT`. It is **not** enforced on every apply-delta,
`++` (§6).

Keeping the place and `Θ` in one warrant is what makes that delay possible.
Algebraic composition (§5) and lazy updates (§6.3) run while the pair is
intact. Collapse is the point at which the mandates are paid for.

A failed collapse is a **constraint failure**. That includes a warrant whose
inclusion `Θ ⊆ Sol(R)` fails at `RT`. The failure is reported as
`%fail(?reason, ?explanation)` ([rpl.md §4.1](rpl.md#41-aggregates),
[rpl.md §5.8](rpl.md#58-deltas), [rpl.md §15.7](rpl.md#157-fail-reserved-built-in-goal),
[rpl.md §18.6](rpl.md#186-failure-modes)).

A warrant may carry an answer that does not solve the place, until collapse:

```rpl
(swatch(?id, "red") ~: $r)
<$r, #{ {?id "s1"} {?id "s2"} }>
```

`{?id "s2"}` is not in `Sol` of that place in the world of §3.5. The warrant
is still a warrant. Collapse of it is a constraint failure,
`%fail(?reason, ?explanation)`.

---

## 5. Warrant algebra

Precedence and left-associativity of `&`, `++`, `+`, and `x` are those of
[rpl.md §5.6](rpl.md#56-operator-precedence). Numeric `+` stays arithmetic
([rpl.md §5.1](rpl.md#51-comparison-and-arithmetic)). On warrants, `+` is
alternatives (§5.2). Parentheses group a mixed form when the reading needs
them.

### 5.1 Both hold

**Both hold**, presentation `·`, ASCII `&`, is the filtered natural join of
two warrants. Base `&` is the infix combinator
([rpl.md §5.9](rpl.md#59-infix-combinator)). On warrants it is this type’s
law for that combinator: shared structure is one structure, and the parts
that do not meet are dropped.

```
⟪R₁, Θ₁⟫ · ⟪R₂, Θ₂⟫
  = ⟪R₁ ∪ R₂, {θ₁ ∪ θ₂ | θ₁ ∈ Θ₁, θ₂ ∈ Θ₂, θ₁ ~ θ₂, θ₁ ∪ θ₂ ∈ Sol(R₁ ∪ R₂)}⟫
```

`R₁ ∪ R₂` is a place that holds the caveats of both places. The result
warrant holds that place handle, not the caveat text.

ASCII: `<R1, T1> & <R2, T2>`, with `union`, `in`, and `~` as in RPL.

```rpl
(swatch(?id, "red") ~: $r1)
(finish(?id, "matte") ~: $r2)
<$r1, #{ {?id "s1"} {?id "s2"} }> & <$r2, #{ {?id "s1"} {?id "s3"} }>
```

The only matching pair is `{?id "s1"}` with `{?id "s1"}`. In the world of
§3.5 that union solves the joined place. The result holds a place `$r3` into
which both caveats have been projected, with answer set `#{ {?id "s1"} }`:

```rpl
(swatch(?id, "red") ~: $r3)
(finish(?id, "matte") ~: $r3)
<$r3, #{ {?id "s1"} }>
```

When the two substitutions have **disjoint** vocabularies, every pair
matches, and the pairing is the cross product of the two answer sets. The
`Sol` filter of the joined place remains. Surface `x` is the set primitive
of [rpl.md §5.3](rpl.md#53-set-operators): both operands are sets, and the
result is a set of two-element lists, not a warrant. The warrant join stays
`&`.

```rpl
(hue(?x, "red") ~: $rh)
(tone(?y, "matte") ~: $rt)
<$rh, #{ {?x "a"} }> & <$rt, #{ {?y "b"} }>
```

`?x` and `?y` are disjoint, so the pair is `{?x "a", ?y "b"}`, still only if
that substitution solves the joined place.

### 5.2 Alternatives

**Alternatives** `+` are defined on a **fixed** rubric place `R`:

```
⟪R, Θ₁⟫ + ⟪R, Θ₂⟫  =  ⟪R, Θ₁ ∪ Θ₂⟫
```

The place handle is the same on both sides.

```rpl
(swatch(?id, "red") ~: $r)
<$r, #{ {?id "s1"} }> + <$r, #{ {?id "s2"} }>
```

is

```rpl
<$r, #{ {?id "s1"} {?id "s2"} }>
```

`+` unions the answer sets. It does not apply `Sol`. Collapse still requires
the inclusion (§4.4).

**Hard alternatives** — different places, or different worlds — are a set
of warrants. `+` is not that set.

```rpl
(swatch(?id, "red") ~: $r)
(finish(?id, "matte") ~: $f)
#{ <$r, #{ {?id "s1"} }> <$f, #{ {?id "s1"} }> }
```

### 5.3 Semiring on answer sets

For a **fixed** rubric place `R`, `(∪, ⋈)` is a commutative idempotent
semiring **on `Θ`**.

`∪` is the addition. It is the answer-set union inside `+`. It is idempotent.
`⋈` is the multiplication. It is the filtered natural join inside `·`:
compatible pairs, then the `Sol(R)` filter, since the place is fixed so
`R ∪ R` is `R`.

That semiring is on answer sets. It is **not** a semiring on warrants
`⟪R, Θ⟫` in general. `+` is defined only when both sides carry that same
place. `·` replaces the place with the joined place `R₁ ∪ R₂`.

### 5.4 Rubric change

Non-monotonicity (`not`, [rpl.md §5.5](rpl.md#55-logical-operators)) and
**SCC recomputation** — recomputation of the affected strongly connected
component — apply when the place’s caveats change **and** collapse is
evaluated.

`++` does not re-solve and does not run that recomputation. The semiring of
§5.3 is the algebra of answer sets while the place stays fixed. A changed
place meets `not` at collapse, not at the update that wrote the new handle
into the warrant.

---

## 6. Deltas and the log

### 6.1 Impulse

A **delta** `ΔF`, ASCII `dF`, is an event encoded as an impulse
([rpl.md §5.8](rpl.md#58-deltas)):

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

`⊕`, ASCII `++`, **applies** a delta and **drops its ephemerality**
([rpl.md §5.8](rpl.md#58-deltas)).

The applied update remains after the impulse is gone. Dropping ephemerality
is not `union`, and it is not by itself the log assertion `true :% F`.

### 6.3 Lazy update

On a warrant, `++` is **lazy**. It updates the addressed slot or slots and
does not re-solve until collapse `RT` ([rpl.md §5.8](rpl.md#58-deltas)).

**Vector-like**, component-wise, both slots. A positional warrant updates by
position:

```rpl
<$r, ?t> ++ <$r2, ?t2>
```

**Map-like**, one slot. A named delta selects a **labeled** slot. A slot
written as a name is labeled by that name. A positional slot, such as `$r`,
has no label, and a named delta against it is ill-formed
([rpl.md §4.1](rpl.md#41-aggregates), [rpl.md §5.8](rpl.md#58-deltas)).
The delta prefix `d` / `Δ` marks the slot. `=` is the delta binding on the
right of `++`:

```rpl
<rubric, answers> = <$r, {?id "s1"}>
<rubric, answers> ++ drubric = $r2
<rubric, answers> ++ danswers = {?id "s2"}
```

`++` does not enforce `Θ ⊆ Sol(R)`. It updates the addressed slot and drops
ephemerality. That update is not plain `union`. Collapse does not retract
the slot update. A type invariant that fails when collapse is demanded is
`%fail(?reason, ?explanation)` (§4.4).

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
A rubric place holds non-live propositions. The ordered log keeps
`true :% F` and `false :% F`. Deltas arrive as impulses. `++` applies a
delta to a warrant without collapsing it. `&` and `+` compose warrants
under §5. Collapse is the step that turns a warrant into mandates. A failed
collapse is `%fail(?reason, ?explanation)`.

That is a model of cognition in the sense of [cognition.md](../cognition.md):
the world is what is ground, the rubric place is what narrows it, and the
trace log is what a later stratum can stand on. The run records the open
answers and the ground mandates. It does not replace them with a single check.

---

## Appendix. Forms

Extends [rpl.md](rpl.md) Appendix only for the nucleus uses below. Aggregate
brackets, `d`, `++`, `&`, and `x` are base RPL. Nonterminals not listed here
are unchanged. An aggregate slot is an `ELEMENT` ([rpl.md §4.1](rpl.md#41-aggregates)).

```
WARRANT         = '<' PLACE ',' ANSWERS '>'
PLACE           = LVAR | ASYNC-VAR | KEYWORD | NAME
ANSWERS         = SUBSTITUTION | ANSWER-SET
ANSWER-SET      = '#' '{' SUBSTITUTION* '}'
SUBSTITUTION    = '{' BINDING* '}'
BINDING         = LVAR ELEMENT

MATCH           = TERM '~' '<' SLOT ',' SLOT '>'
SLOT            = LVAR | '_'

COLLAPSE        = PLACE ANSWERS

BOTH            = WARRANT '&' WARRANT
ALTERNATIVES    = WARRANT '+' WARRANT
DELTA-APPLY     = WARRANT '++' DELTA
DELTA           = '<' DELTA-SLOT ',' DELTA-SLOT '>' | SLOT-BINDING
SLOT-BINDING    = DELTA-SLOT '=' EXPR
DELTA-SLOT      = 'd' SLOT-NAME
```

`PLACE` is the rubric handle. A relation call is not a `PLACE` and not a
warrant slot. Caveats enter the place by `~:` before the handle is written
in the warrant.

`SLOT-NAME` is the label of a warrant slot. Map-like `++` requires that
label. A positional warrant updates by a positional delta aggregate.

`COLLAPSE` is juxtaposition, `RT`. A failed collapse is
`%fail(?reason, ?explanation)`.

---

## Related documents

- [rpl.md](rpl.md) — Base specification, including aggregates, deltas, and unknowns.
- [logics.md](logics.md) — Existential log and impulse; modal places.
- [lrpl.md](lrpl.md) — Satisfactory quiescence, when that layer is taken.
- [../cognition.md](../cognition.md) — Cognition: world, trace, stratified ground.
- [../../../rpl/layer/rpln.md](../../../rpl/layer/rpln.md) — Layer `rpln`.
- [../../../rpl/layer/modal.md](../../../rpl/layer/modal.md) — Layer `modal`.
