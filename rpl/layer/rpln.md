# Layer `rpln`

**Provides.** Nucleus: execution over warrants, rubrics, mandates, and deltas. A model of cognition, not a deterministic checker.

**Depends on.** [`rpl`](rpl.md), [`existential`](existential.md).

**Not provided.** Modal or interpretive operators. A yes-or-no decision procedure. The general grammar of aggregate brackets, `d`, `++`, `&`, and `x` — those spellings are base RPL extensions. This layer states their meaning on warrants.

Sentences stay **HEAD ARROW BODY ARROW TAIL**. Parentheses only where the reading needs them.

---

### rpln.1 — Execution, not a check

**Law.** RPL/n runs a model of cognition. A warrant holds a rubric and the answer substitutions still open under it. Collapse materialises mandates. Several answers are a normal result.

**FOL reading.** *Comment.* Not a new Horn connective. Execution over `rpl` and [`existential`](existential.md).

**Surface.** `<R, T>`, `<R, t>`.

**Spec.** [rpln.md §1](../../docs/rpl/specification/rpln.md#1-overview), [cognition.md](../../docs/rpl/cognition.md).

**Example.**

```rpl
<swatch(?id, "red"), #{ {?id "s1"} {?id "s2"} }>
```

**Not.** A deterministic checker that must return one of `true` or `false`.

---

### rpln.2 — Mandate and rubric

**Law.** Claims compose a mandate: ground claims presented by a context, equivalently a fully ground rubric. Caveats compose a rubric `R`, an attenuation of the open world. A mandate passes a rubric when it meets every caveat. Caveat order does not change scope. Order is provenance only.

**FOL reading.** Passing is every caveat holding of the mandate.

**Surface.** A conjunctive body of claims, or of caveats.

**Spec.** [rpln.md §3.1](../../docs/rpl/specification/rpln.md#31-claim-and-mandate), [rpln.md §3.2](../../docs/rpl/specification/rpln.md#32-caveat-and-rubric).

**Example.**

```rpl
swatch("s1", "red"), finish("s1", "matte")
swatch(?id, "red"), finish(?id, "matte")
```

**Not.** A change of caveat order is not a change of what passes.

---

### rpln.3 — Substitution, answer set, world

**Law.** Bindings compose a substitution `θ` (`t`). An answer substitution set `Θ` (`T`) is a set of those substitutions. A world is a collection of mandates. `Sol(R)` is the set of `θ` such that `Rθ` is a mandate and passes `R`.

**FOL reading.** `θ` is a finite map from lvars to values. `Sol(R)` is the solution set of the rubric.

**Surface.** `{?id "s1"}`, `#{ {?id "s1"} {?id "s2"} }`.

**Spec.** [rpln.md §3.3](../../docs/rpl/specification/rpln.md#33-binding-and-substitution), [rpln.md §3.4](../../docs/rpl/specification/rpln.md#34-answer-substitution-set), [rpln.md §3.5](../../docs/rpl/specification/rpln.md#35-world).

**Example.** `{?id "s1"}` solves `swatch(?id, "red"), finish(?id, "matte")` when that pair is the ground mandate for `"s1"`.

**Not.** An open rubric is not a mandate.

---

### rpln.4 — Warrant and match

**Law.** A warrant pairs a rubric with an answer set, `⟪R, Θ⟫` / `<R, T>`. The single-substitution form is `<R, t>`. Matching uses `~`. The lvar form binds both slots. The value form may discard the answer slot. The answer slot binds as one value.

**FOL reading.** *Comment.* A pair, not a Horn clause.

**Surface.**

```rpl
?w ~ <?R, ?T>
W ~ <?R, _>
```

**Spec.** [rpln.md §4.1](../../docs/rpl/specification/rpln.md#41-aggregate), [rpln.md §4.2](../../docs/rpl/specification/rpln.md#42-matching).

**Example.**

```rpl
?w ~ <?rubric, ?answers>
?warrant ~ <?rubric, _>
```

**Not.** Set-instance distribution ([rpl.md §7](../../docs/rpl/specification/rpl.md#7-set-instance-semantics)) does not split the answer slot at this match. It applies when that set is later matched against a non-set pattern.

---

### rpln.5 — Collapse

**Law.** Juxtaposition `RΘ` (`RT`) applies the rubric to the answer set and yields `{Rθ | θ ∈ Θ}`. Each `Rθ` is a mandate. Collapse requires `Θ ⊆ Sol(R)`. The inclusion is not required at each `++`.

**FOL reading.** Application of the rubric under each answer substitution. The inclusion is a requirement of that application, not a generator.

**Surface.** `RT`.

**Spec.** [rpln.md §4.3](../../docs/rpl/specification/rpln.md#43-collapse), [rpln.md §4.4](../../docs/rpl/specification/rpln.md#44-inclusion-at-collapse).

**Example.**

```rpl
swatch(?id, "red") #{ {?id "s1"} }
```

**Not.** A call `R(T)`. Not an eager check on `++`. When the inclusion fails, the collapse does not hold.

---

### rpln.6 — Both hold

**Law.** `⟪R₁, Θ₁⟫ · ⟪R₂, Θ₂⟫` / `<R1, T1> & <R2, T2>` is the filtered natural join: rubric union, and answer pairs that match and whose union solves the joined rubric. Cross product `Θ₁ × Θ₂` (`T1 x T2`) is only that pairing when the vocabularies are disjoint.

**FOL reading.** A join, continuing the splice metaphor of `&` ([rpl.md §8](../../docs/rpl/specification/rpl.md#8-collection-destructuring)).

**Surface.** `&`, and `x` for the disjoint pairing.

**Spec.** [rpln.md §5.1](../../docs/rpl/specification/rpln.md#51-both-hold).

**Example.**

```rpl
<swatch(?id, "red"), #{ {?id "s1"} {?id "s2"} }> & <finish(?id, "matte"), #{ {?id "s1"} {?id "s3"} }>
```

**Not.** Unfiltered cross product on shared lvars.

---

### rpln.7 — Alternatives

**Law.** On one fixed rubric, `⟪R, Θ₁⟫ + ⟪R, Θ₂⟫ = ⟪R, Θ₁ ∪ Θ₂⟫`. Different rubrics or worlds are a set of warrants, not `+`.

**FOL reading.** Union of answer sets. The rubric is unchanged.

**Surface.** `+` between two warrants that share `R`. Numeric `+` stays [`rpl`](rpl.md).

**Spec.** [rpln.md §5.2](../../docs/rpl/specification/rpln.md#52-alternatives).

**Example.**

```rpl
<swatch(?id, "red"), #{ {?id "s1"} }> + <swatch(?id, "red"), #{ {?id "s2"} }>
```

**Not.** `+` across two rubrics. That is a set of warrants.

---

### rpln.8 — Semiring on answer sets

**Law.** For a fixed rubric `R`, `(∪, ⋈)` is a commutative idempotent semiring on `Θ`. `∪` is addition, from `+`. `⋈` is multiplication, the filtered natural join inside `·`. The structure is not a semiring on warrants `⟪R, Θ⟫` in general.

**FOL reading.** *Comment.* Algebra of answer sets at a fixed rubric.

**Surface.** `+` and `&` as in rpln.6 and rpln.7. `⋈` is not a separate spelling.

**Spec.** [rpln.md §5.3](../../docs/rpl/specification/rpln.md#53-semiring-on-answer-sets).

**Example.** Union of answer sets under one `swatch(?id, "red")` rubric is idempotent. Joining two warrants replaces the rubric, so the warrant pair is outside this semiring.

**Not.** A semiring whose carrier is the warrant `⟪R, Θ⟫`.

---

### rpln.9 — Rubric change at collapse

**Law.** When the rubric changes and collapse is evaluated, `not` is non-monotonic and the affected strongly connected component is recomputed. `++` does not run that recomputation.

**FOL reading.** *Comment.* Negation by absence ([rpl.md §5.5](../../docs/rpl/specification/rpl.md#55-logical-operators)). The semiring of rpln.8 stays with a fixed `R`.

**Surface.** None beyond collapse `RT` after a rubric update.

**Spec.** [rpln.md §5.4](../../docs/rpl/specification/rpln.md#54-rubric-change).

**Example.** A rubric slot updated by `++` is not re-solved until `RT`.

**Not.** An SCC pass on every `++`.

**Comment.** That collapse is a coordination point when [`mck`](mck.md) is taken.

---

### rpln.10 — Delta, log, standing constraint

**Law.** A delta `ΔF` (`dF`) is an impulse `F %: false`, ephemeral, gone at quiescence. `++` applies a delta and drops that ephemerality. On a warrant, `++` is lazy: vector-like `<R, t> ++ <dR, dt>`, or map-like `<R, t> ++ dR = ...` with `d` the delta prefix and `=` local binding. `true :% F` is a log assertion, the same log writing as `F`, and it persists after the triggering impulse is gone. `false :% F` asserts `¬F` in the ordered log. `A -: false` remains the standing constraint filter on `Θ`.

**FOL reading.** *Comment.* Impulse, log, and `-:` are [`existential`](existential.md) and [`rpl`](rpl.md). `++` is not `union`.

**Surface.**

```rpl
swatch("s3", "red") %: false
true :% swatch("s1", "red")
false :% swatch("s1", "red")
swatch(?id, "red"), swatch(?id, "blue") -: false
<R, t> ++ <dR, dt>
<R, t> ++ dR = ...
```

**Spec.** [rpln.md §6](../../docs/rpl/specification/rpln.md#6-deltas-and-the-log).

**Example.** `true :% swatch("s1", "red")` remains in the ordered log after its triggering impulse has gone.

**Not.** `++` as plain `union`. `++` as a collapse. A second log envelope besides `true :%` / `false :%`.
