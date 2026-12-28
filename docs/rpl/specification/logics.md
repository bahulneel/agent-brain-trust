# (L)RPL Additional Logics: Linear, Modal, Interpretive, and Quantified Frameworks

## 1. Motivation and Base Logic

The core of **(L)RPL** operates on a series of nested assumptions that simplify expressing relations. To understand why additional logics are necessary, we first deconstruct the language's canonical forms.

### 1.1 The Canonical Form

Every expression in (L)RPL is shorthand for a deeper structural commitment. For example, a standalone relation like `expr` is interpreted through multistage expansion:

```
true :- expr
```

This declares that the expression exists.

```
expr -: true
```

This asserts that the claim must hold.

The composition is:

```
true :- (expr -: true)
```

It anchors the expression as a positive existence and as a necessary validity. Which written side is called the head and which the tail is left open by the notation ([notation.md §1.10](notation.md#110-head-and-tail)).

### 1.1.1 Implicit `true`

The reading of an omitted side of a paired connective is a rule of the notation ([notation.md §1.9](notation.md#19-implicit-true)).

### 1.2 Fact vs. Proof

There is a key distinction between a **fact** and a **proof** (truth). A statement that a parent link holds claims existence (fact), but does not constitute a proof.

```
true :- parent(:ann, :pat)
```

This asserts the existence.

```
parent(:ann, :pat) -: true
```

This asserts the proof.

The names head and tail for those two writings are left open ([notation.md §1.10](notation.md#110-head-and-tail)).

Without the invariant, a fact is a floating possibility. Without the assertion, a proof has no subject.

The base logic ensures that fact and proof are inseparable for any standard expression.

The base logic is `:-` and `-:`. **`C`** is the body, in the middle.

```
A :- (C -: B)
```

**`C`** queries the current graph. **`B`** unifies against **`C`**. **`A`** unifies against **`B`** and **`C`**. The full account is in [rpl.md §10](rpl.md#unification-in-the-base-logic).

### 1.3 Rules and invariants

**`:-`** states what must be present for an assertion.

**`-:`** states the invariant: what must hold for the assertion.

The names head and tail are left open ([notation.md §1.10](notation.md#110-head-and-tail)).

In the base logic, these two are balanced. Composable additional logics support further distinctions: **linear**, **modal**, **interpretive**, and the **quantified** logics, of which **existential** is one (below).

---

## 2. Additional Logic A: Linear

This logic is linear logic. **`C`** must not participate in unification. **`A`** and **`B`** query the current graph. **`A`** can only say versions of holds or not holds. **`B`** can only say persistent or ephemeral. The full account is in [linear.md](logics/linear.md).

The arrows are **`:%`** and **`%:`**. Empty operands read as **`true`** ([notation.md §1.9](notation.md#19-implicit-true)).

| Form | Unicode | ASCII |
| --- | --- | --- |
| `:%` | `:%` | `:%` |
| `%:` | `%:` | `%:` |

The positions are **`A`**, **`C`**, and **`B`**.

```
A :% (C %: B)
```

- **`A`.** Can only say versions of holds or not holds.
- **`C`.** The body. It must not participate in unification.
- **`B`.** Can only say persistent or ephemeral.

| ASCII | Unicode |
| --- | --- |
| `true :% parent(:ann, :pat)` | `true :% parent(:ann, :pat)` |
| `false :% parent(:ann, :pat)` | `false :% parent(:ann, :pat)` |
| `parent(:ann, :pat) %: true` | `parent(:ann, :pat) %: true` |
| `parent(:ann, :pat) %: false` | `parent(:ann, :pat) %: false` |

---

## 3. Additional Logic B: Modal

This logic is about worlds. A world is a graph. A place is a graph. **`C`** is the body. The reading goes from **`B`** to **`A`**. **`C ~: B`** is about an existing world. **`A :~ C`** is about a future world. The statement holds if and only if **`C`** holds in **`B`** and, if **`A`** exists, **`C`** also holds in **`A`**. The default interpretation is **`A = B ∪ C`**. A place is written in metadata. **`:place`** is a placeholder key. The full account is in [modal.md](logics/modal.md).

The arrows are **`:~`** and **`~:`**.

| Form | Unicode | ASCII |
| --- | --- | --- |
| `:~` | ◇ | `:~` |
| `~:` | □ | `~:` |

The positions are **`A`**, **`C`**, and **`B`**.

```
A :~ (C ~: B)
```

- **`A`.** The future world. If **`A`** exists, **`C`** also holds in **`A`**.
- **`C`.** The body. It holds in **`B`**.
- **`B`.** The existing world.

| ASCII | Unicode |
| --- | --- |
| `true ^ {:place :preferences} :~ theme(:dark)` | `true ^ {:place :preferences} ◇ theme(:dark)` |
| `theme(?theme) ~: true ^ {:place :preferences}` | `theme(?theme) □ true ^ {:place :preferences}` |
| `true ~: theme(:dark) ^ {:place :preferences}` | `true □ theme(:dark) ^ {:place :preferences}` |
| `theme(:dark) :~ true` | `theme(:dark) ◇ true` |

---

## 4. Additional Logic C: Interpretive

This logic governs interpretation under named languages. It is the logic for reading a Statement under a named Language, and for defining a Language from a Specification when the agent does not already know that language. A **Language** is a named reading agent, identified by a label written under the name rules of [notation.md §1.1](notation.md#11-identifiers). A **Specification** is any value the agent can interpret as a language definition. A **Statement** is a surface expression queried under a Language. An **Interpretation** is the RPL program that results, always RPL, regardless of source Language. Unification is the same as the base logic. Most programs need no definition rules: `sql`, `foaf`, `sparql`, and others are available without a `:@` rule. `rpl` has special standing: it refers not to RPL in the abstract but to the RPL language as currently instantiated for this run — the active dialect, extensions, and logics included. A bare Statement is sugar for its Interpretation under `rpl`; the wrapper is elided because source and target coincide. The full account is in [interpretive.md](logics/interpretive.md).

The arrows are **`:@`** and **`@:`**.

| Form | Unicode | ASCII |
| --- | --- | --- |
| `:@` | `:@` | `:@` |
| `@:` | `@:` | `@:` |

The positions are **`A`**, **`C`**, and **`B`**.

```
A :@ (C @: B)
```

- **`A`.** Unifies against **`B`** and **`C`**. **`:@`** defines a Language from a Specification.
- **`C`.** The body. It is the Statement. It queries the current graph.
- **`B`.** Unifies against **`C`**. **`@:`** requests the Interpretation of a Statement in a named Language.

| ASCII | Unicode |
| --- | --- |
| `'SELECT * FROM foo' @: sql(_)` | `'SELECT * FROM foo' @: sql(_)` |
| `'SELECT * FROM foo' @: sql(~ foo(_))` | `'SELECT * FROM foo' @: sql(~ foo(_))` |
| `team-dsl(?spec) :@ $read(?path) ^:result ?spec` | `team-dsl(?spec) :@ $read(?path) ^:result ?spec` |

---

## 5. Quantified logics

A quantified logic names a binding, names what that binding ranges over, and names a quantifier. The quantifiers are some, chosen, all, distinct, conditional, and stepped. Any logic can take a quantified form: the statement keeps that logic's arrows, and the quantified form attaches after `;`. The writings already in use are `%` goals and the abductives `@when`, `@choose`, `@distinct`, `@each`, and `@for`. Those writings keep their present forms. The full account is in [quantified.md](logics/quantified.md).

```
% :- OVER
```

```
; @choose(BINDING, OVER)
```

```
; @distinct(BINDING, OVER)
```

```
; @each(BINDING)
```

```
; @each(BINDING, OVER)
```

```
; @when(OVER)
```

```
; @for(BINDING, OVER, STEP)
```

| ASCII | Unicode |
| --- | --- |
| `% :- parent(:ann, ?x)` | `% ← parent(:ann, ?x)` |
| `chosen-parent(?x) :- parent(:ann, ?x) ; @choose(?x, parent(:ann, ?x))` | `chosen-parent(?x) ← parent(:ann, ?x) ; @choose(?x, parent(:ann, ?x))` |
| `each-child(?x) :- parent(?x, :pat) ; @each(?x)` | `each-child(?x) ← parent(?x, :pat) ; @each(?x)` |
| `ready-child(?x) :- parent(?x, :pat) ; @when(ready(?x))` | `ready-child(?x) ← parent(?x, :pat) ; @when(ready(?x))` |

---

## 6. Additional Logic D: Existential

This logic is about existence. A goal claims that a witness of the body exists. Chosen existence is `@choose`. The positions are **`A`**, **`C`**, and **`B`**. **`A`** is the goal. **`C`** is the range and queries the current graph. **`B`** is the invariant. The full account is in [existential.md](logics/existential.md).

```
% :- C
```

```
%name(?a, ?b) :- C
```

```
A :- C ; @choose(BINDING, OVER)
```

| ASCII | Unicode |
| --- | --- |
| `% :- parent(:ann, ?x)` | `% ← parent(:ann, ?x)` |
| `%child(?x) :- parent(?x, :pat)` | `%child(?x) ← parent(?x, :pat)` |
| `% :- parent(:ann, ?x) ; @choose(?x, parent(:ann, ?x))` | `% ← parent(:ann, ?x) ; @choose(?x, parent(:ann, ?x))` |

---

## 7. Composition

These logics can be used separately or combined. The linear, modal, interpretive, quantified, and existential readings are in [linear.md](logics/linear.md), [modal.md](logics/modal.md), [interpretive.md](logics/interpretive.md), [quantified.md](logics/quantified.md), and [existential.md](logics/existential.md).

A composed statement keeps each logic's positions. Linear logic can only say versions of holds or not holds, and persistent or ephemeral. Modal logic says that a body holds in an existing world and, if the future world exists, in that future world. Interpretive logic defines a language or requests an interpretation, with the same unification as the base logic. A quantified form names a binding, a range, and a quantifier, and any of these logics can take it.

---

## 8. Composition of the base logic with the additional logics

The base logic and the additional logics compose:

- **Base logic** ([rpl.md §10](rpl.md#unification-in-the-base-logic))
- **Linear logic** ([linear.md](logics/linear.md))
- **Modal logic** ([modal.md](logics/modal.md))
- **Interpretive logic** ([interpretive.md](logics/interpretive.md))
- **Quantified logics** ([quantified.md](logics/quantified.md))
- **Existential logic** ([existential.md](logics/existential.md))

Each logic keeps its own unification. The base logic and the interpretive logic query **`C`** against the current graph, unify **`B`** against **`C`**, and unify **`A`** against **`B`** and **`C`**. Linear logic does not unify **`C`**. Modal logic unifies **`B`** against all known worlds, **`C`** against the worlds **`B`** matched, and **`A`** against what **`B`** and **`C`** matched together with what **`C`** produces. Existential logic queries **`C`** as the range of a witness. A quantified form attaches to a statement of any of these logics.

---

## 9. Summary

Linear, modal, interpretive, and quantified constructs are additional logics. Existential logic is one of the quantified logics. The base language stays in [rpl.md](rpl.md). Each additional logic has its own document, and this document is the overview and quick reference.

---

## 10. Related Documents

- [../README.md](../README.md) — RPL entry point and worked example.
- [notation.md](notation.md) — Notation used to write logic down, and the rules for extending that notation.
- [rpl.md](rpl.md) — Base normative specification (syntax, semantics, runtime).
- [lrpl.md](lrpl.md) — Lazy extension delta.
- [logics/linear.md](logics/linear.md) — Linear logic: holds, persistence, and ephemeral holdings.
- [logics/modal.md](logics/modal.md) — Modal logic: worlds, places, and the hint.
- [logics/interpretive.md](logics/interpretive.md) — Interpretive logic: named languages, specifications, and interpretations.
- [logics/quantified.md](logics/quantified.md) — Quantified logics: binding, range, and quantifier.
- [logics/existential.md](logics/existential.md) — Existential logic: existence of a witness.
- [../theory.md](../theory.md) — Bloom/CALM grounding and formal-vs-mck layer.
- [../vision.md](../vision.md) — Central ideas and design principles.
