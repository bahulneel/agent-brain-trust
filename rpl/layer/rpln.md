# Layer `rpln`

**Provides.** Nucleus: execution over warrants, rubric places, mandates, and deltas. A model of cognition, not a deterministic checker.

**Depends on.** [`rpl`](rpl.md), including aggregates, deltas, and unknowns; [`modal`](modal.md), for modal places; [`existential`](existential.md), for the log and the impulse.

**Not provided.** Interpretive operators. A yes-or-no decision procedure. The general grammar of aggregate brackets, `d`, `++`, `&`, and `x` — those spellings are base [`rpl`](rpl.md). This layer states their meaning on warrants. A relation call is not an aggregate slot.

Sentences stay **HEAD ARROW BODY ARROW TAIL**. Parentheses appear where the reading needs them. Inside a comma-body, parentheses are grammatically required around a modal clause (`~:` / `:~`).

---

### rpln.1 — Execution, not a check

**Law.** RPL/n runs a model of cognition. A warrant holds a rubric place and the answer substitutions still open under it. Collapse materialises mandates. Several answers are a normal result.

**FOL reading.** *Comment.* Not a new Horn connective. Execution over [`rpl`](rpl.md), [`modal`](modal.md), and [`existential`](existential.md).

**Surface.** `<$r, ?t>`, `<:red, ?t>`.

**Spec.** [rpln.md §1](../../docs/rpl/specification/rpln.md#1-overview), [cognition.md](../../docs/rpl/cognition.md).

**Example.**

```rpl
(swatch(?id, "red") ~: $r)
<$r, #{ {?id "s1"} {?id "s2"} }>
```

**Not.** A deterministic checker that must return one of `true` or `false`. Not a relation call inside `<...>`.

---

### rpln.2 — Mandate and rubric place

**Law.** Claims compose a mandate: ground claims presented by a context, equivalently a fully ground rubric. Caveats compose a rubric, an attenuation of the open world. The rubric is a modal place. `A ~: B` stores caveat `A` in place `B`, non-live in base reality. Seed an anonymous place with `(true ~: $r)` or with a caveat, accumulate further caveats into that place, and hold the handle `$r`. A label or keyword is a known place. `B :~ A` reads a caveat out of a known place, or justifies the place when the caveat is known. A mandate passes a rubric when it meets every caveat in the place. Caveat order does not change scope. Order is provenance only. The ordered Log stays in existential logic (`true :% F` / `false :% F`). A place is not that Log. A named place beside `$r` is a keyword such as `:red`, `:preferences`, `:project`, or `:goals`.

**FOL reading.** Passing is every caveat in the place holding of the mandate.

**Surface.** `(true ~: $r)`, `(swatch(?id, "red") ~: $r)`, `$r :~ swatch(?id, "red")`, `:red :~ swatch(?id, "red")`.

**Spec.** [rpln.md §3.1](../../docs/rpl/specification/rpln.md#31-claim-and-mandate), [rpln.md §3.2](../../docs/rpl/specification/rpln.md#32-caveat-and-rubric), [logics.md §3](../../docs/rpl/specification/logics.md#3-additional-logic-b-modal).

**Example.**

```rpl
swatch("s1", "red"), finish("s1", "matte")
(true ~: $r)
(swatch(?id, "red") ~: $r)
(finish(?id, "matte") ~: $r)
```

**Not.** A change of caveat order is not a change of what passes. A caveat projected into a place is not thereby live in base reality.

---

### rpln.3 — Substitution, answer set, world

**Law.** Bindings compose a substitution `θ` (`t`). An answer substitution set `Θ` (`T`) is a set of those substitutions. A world is a collection of mandates. `Sol(R)` is the set of `θ` such that `Rθ` is a mandate and passes the caveats held in place `R`.

**FOL reading.** `θ` is a finite map from lvars to values. `Sol(R)` is the solution set of the place.

**Surface.** `{?id "s1"}`, `#{ {?id "s1"} {?id "s2"} }`.

**Spec.** [rpln.md §3.3](../../docs/rpl/specification/rpln.md#33-binding-and-substitution), [rpln.md §3.4](../../docs/rpl/specification/rpln.md#34-answer-substitution-set), [rpln.md §3.5](../../docs/rpl/specification/rpln.md#35-world).

**Example.** `{?id "s1"}` solves the place that holds `swatch(?id, "red")` and `finish(?id, "matte")` when that pair is the ground mandate for `"s1"`.

**Not.** An open rubric is not a mandate.

---

### rpln.4 — Warrant and match

**Law.** A warrant pairs a rubric place with an answer set, `⟪R, Θ⟫` / `<R, T>`. The rubric slot holds the place handle `$r`, `?r`, or a named place such as `:red`. The single-substitution form holds one substitution. Matching uses `~`. The lvar form binds both slots. The value form may discard the answer slot. The answer slot binds as one value. A relation call is not a slot.

**FOL reading.** *Comment.* A pair of scalars, not a Horn clause.

**Surface.**

```rpl
?w ~ <?rubric, ?answers>
?warrant ~ <?rubric, _>
$w = <$r, #{ {?id "s1"} }>
```

**Spec.** [rpln.md §4.1](../../docs/rpl/specification/rpln.md#41-aggregate), [rpln.md §4.2](../../docs/rpl/specification/rpln.md#42-matching), [rpl.md §4.1](../../docs/rpl/specification/rpl.md#41-aggregates).

**Example.**

```rpl
(swatch(?id, "red") ~: $r)
$w = <$r, #{ {?id "s1"} }>
?w ~ <?rubric, ?answers>
?warrant ~ <?rubric, _>
```

**Not.** Set-instance distribution ([rpl.md §7](../../docs/rpl/specification/rpl.md#7-set-instance-semantics)) does not split the answer slot at this match. It applies when that set is later matched against a non-set pattern. A grouped body is not written inside `<...>`.

---

### rpln.5 — Collapse

**Law.** Juxtaposition `RΘ` (`RT`) applies the caveats held in the rubric place to the answer set and yields `{Rθ | θ ∈ Θ}`. Each `Rθ` is a mandate. Collapse requires `Θ ⊆ Sol(R)`. The inclusion is not required at each `++`. A failed collapse, including a warrant whose inclusion fails at `RT`, is a constraint failure reported as `%fail(?reason, ?explanation)`.

**FOL reading.** Application of the place under each answer substitution. The inclusion is a requirement of that application, not a generator.

**Surface.** `RT`. Failure: `%fail(?reason, ?explanation)`.

**Spec.** [rpln.md §4.3](../../docs/rpl/specification/rpln.md#43-collapse), [rpln.md §4.4](../../docs/rpl/specification/rpln.md#44-inclusion-at-collapse), [rpl.md §4.1](../../docs/rpl/specification/rpl.md#41-aggregates), [rpl.md §5.8](../../docs/rpl/specification/rpl.md#58-deltas), [rpl.md §18.6](../../docs/rpl/specification/rpl.md#186-failure-modes).

**Example.**

```rpl
(swatch(?id, "red") ~: $r)
$r #{ {?id "s1"} }
```

**Not.** A call `R(T)`. Not an eager check on `++`. Collapse does not retract the slot update.

---

### rpln.6 — Both hold

**Law.** `⟪R₁, Θ₁⟫ · ⟪R₂, Θ₂⟫` is the filtered natural join: a place that holds the caveats of both places, and answer pairs that match and whose union solves that joined place. When the vocabularies are disjoint, every pair matches. Surface `x` stays the set primitive of [`rpl`](rpl.md): it yields lists, not a warrant. The warrant join is `&`.

**FOL reading.** A join. Base `&` is the infix combinator ([rpl.md §5.9](../../docs/rpl/specification/rpl.md#59-infix-combinator)). On warrants it is this type’s law for that combinator.

**Surface.** `&`.

**Spec.** [rpln.md §5.1](../../docs/rpl/specification/rpln.md#51-both-hold).

**Example.**

```rpl
(swatch(?id, "red") ~: $r1)
(finish(?id, "matte") ~: $r2)
<$r1, #{ {?id "s1"} {?id "s2"} }> & <$r2, #{ {?id "s1"} {?id "s3"} }>
```

**Not.** Unfiltered pairing on shared lvars. Not `x` as a warrant operator.

---

### rpln.7 — Alternatives

**Law.** On one fixed rubric place, `⟪R, Θ₁⟫ + ⟪R, Θ₂⟫ = ⟪R, Θ₁ ∪ Θ₂⟫`. Different places or worlds are a set of warrants, not `+`.

**FOL reading.** Union of answer sets. The place is unchanged.

**Surface.** `+` between two warrants that share the place handle. Numeric `+` stays [`rpl`](rpl.md).

**Spec.** [rpln.md §5.2](../../docs/rpl/specification/rpln.md#52-alternatives).

**Example.**

```rpl
(swatch(?id, "red") ~: $r)
<$r, #{ {?id "s1"} }> + <$r, #{ {?id "s2"} }>
```

**Not.** `+` across two places. That is a set of warrants.

---

### rpln.8 — Semiring on answer sets

**Law.** For a fixed rubric place `R`, `(∪, ⋈)` is a commutative idempotent semiring on `Θ`. `∪` is addition, from `+`. `⋈` is multiplication, the filtered natural join inside `·`. The structure is not a semiring on warrants `⟪R, Θ⟫` in general.

**FOL reading.** *Comment.* Algebra of answer sets at a fixed place.

**Surface.** `+` and `&` as in rpln.6 and rpln.7. `⋈` is not a separate spelling.

**Spec.** [rpln.md §5.3](../../docs/rpl/specification/rpln.md#53-semiring-on-answer-sets).

**Example.** Union of answer sets under one place that holds `swatch(?id, "red")` is idempotent. Joining two warrants replaces the place, so the warrant pair is outside this semiring.

**Not.** A semiring whose carrier is the warrant `⟪R, Θ⟫`.

---

### rpln.9 — Rubric change at collapse

**Law.** When the place’s caveats change and collapse is evaluated, `not` is non-monotonic and the affected strongly connected component is recomputed. `++` does not run that recomputation.

**FOL reading.** *Comment.* Negation by absence ([rpl.md §5.5](../../docs/rpl/specification/rpl.md#55-logical-operators)). The semiring of rpln.8 stays with a fixed place.

**Surface.** None beyond collapse `RT` after a rubric update.

**Spec.** [rpln.md §5.4](../../docs/rpl/specification/rpln.md#54-rubric-change).

**Example.** A rubric slot updated by `++` is not re-solved until `RT`.

**Not.** An SCC pass on every `++`.

**Comment.** That collapse is a coordination point when [`mck`](mck.md) is taken.

---

### rpln.10 — Delta, log, standing constraint

**Law.** A delta `ΔF` (`dF`) is an impulse `F %: false`, ephemeral, gone at quiescence. `++` applies a delta and drops that ephemerality. On a warrant, `++` is lazy. Vector-like update aligns slots by position. Map-like `drubric = ...` selects a labeled slot; a positional handle has no label. `true :% F` is a log assertion, the same log writing as `F`, and it persists after the triggering impulse is gone. `false :% F` asserts `¬F` in the ordered log. `A -: false` remains the standing constraint filter on `Θ`.

**FOL reading.** *Comment.* Impulse, log, and `-:` are [`existential`](existential.md) and [`rpl`](rpl.md). Places are [`modal`](modal.md). `++` is not `union`.

**Surface.**

```rpl
swatch("s3", "red") %: false
true :% swatch("s1", "red")
false :% swatch("s1", "red")
swatch(?id, "red"), swatch(?id, "blue") -: false
<$r, ?t> ++ <$r2, ?t2>
<rubric, answers> ++ drubric = $r2
```

**Spec.** [rpln.md §6](../../docs/rpl/specification/rpln.md#6-deltas-and-the-log).

**Example.** `true :% swatch("s1", "red")` remains in the ordered log after its triggering impulse has gone.

**Not.** `++` as plain `union`. `++` as a collapse. A second log envelope besides `true :%` / `false :%`.
