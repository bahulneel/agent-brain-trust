# (L)RPL Additional Logics: Existential, Modal, and Interpretive Frameworks

## 1. Motivation and Base Logic

The core of **(L)RPL** operates on a series of nested assumptions that simplify expressing relations. To understand why additional logics are necessary, we first deconstruct the language's canonical forms.

### 1.1 The Canonical Form

Every expression in (L)RPL is shorthand for a deeper structural commitment. For example, a standalone relation like `expr` is interpreted through multistage expansion:

- **Assertion**:  
  `true :- expr`  
  Declares that the expression exists—an existence statement within the logic.

- **Invariant**:  
  `expr -: true`  
  Asserts that the claim must hold—i.e., the expression's truth.

The composition `true :- expr -: true` anchors the expression at both ends: as a positive existence and as a necessary validity. Which written side is called the head and which the tail is a rule of the notation ([notation.md §1.10](notation.md#110-head-and-tail)).

### 1.1.1 Implicit `true`

The reading of an omitted side of a paired connective is a rule of the notation ([notation.md §1.9](notation.md#19-implicit-true)).

### 1.2 Fact vs. Proof

There is a key distinction between a **fact** and a **proof** (truth). A statement like "There is a black swan" claims existence (fact), but does not constitute a proof. In canonical form:

- **`true :- expr`** asserts the existence.
- **`expr -: true`** asserts the proof.

The names head and tail for those two writings are [notation.md §1.10](notation.md#110-head-and-tail).

> - Without the tail (invariant), a fact is a floating possibility.  
> - Without the head (assertion), a proof has no subject.

The base logic ensures that fact and proof are inseparable for any standard expression.

The base logic is `:-` and `-:`. **`C`** is the body, in the middle.

```
A :- (C -: B)
```

**`C`** queries the current graph. **`B`** unifies against **`C`**. **`A`** unifies against **`B`** and **`C`**. The full account is in [rpl.md §10](rpl.md#unification-in-the-base-logic).

### 1.3 Relations vs. Goals

A critical distinction is made between a **Relation** and a **Goal**:

- **Relations (`:-`)**:  
  *Backward looking*. Describe the provenance of logic (what must be present for an assertion).

- **Goals (`-:`)**:  
  *Forward looking*. Define the invariant (what must be true for the assertion to hold).

The names head and tail are [notation.md §1.10](notation.md#110-head-and-tail).

In the base logic, these two are balanced. But at scale, managing these independently provides power. Three composable additional logics support this: **existential**, **modal**, and **interpretive** (below).

---

## 2. Additional Logic A: Existential

This logic governs **materialization and synchronization** of expressions. It is the logic for a sentence that must be written into the Log, traced as a transient impulse, held as a structural invariant, or left pending until it holds. The **Log** is the store of traces. **To log** a sentence is to write its trace. An impulse is traced as an event and is non-persistent. Using `A %: false` for intermediates records the event and keeps it out of active state after quiescence. A delta is that impulse with an SSA head. The full account is in [existential.md](logics/existential.md).

The arrows are **`:%`** and **`%:`**. The names head and tail for those arrows are [notation.md §1.10](notation.md#110-head-and-tail). Empty operands read as **`true`** ([notation.md §1.9](notation.md#19-implicit-true)).

| Form | Unicode | ASCII |
| --- | --- | --- |
| `:%` | `:%` | `:%` |
| `%:` | `%:` | `%:` |

A statement is read as head, body, and tail.

- **Head.** **`:%`** is on the head side. It materialises the assertion. `true :% A` writes an assertion in the Log. `false :% A` writes a retraction.
- **Body.** The body is the expression whose lifecycle is written, as `A` in `true :% A`.
- **Tail.** **`%:`** is on the tail side. `A %: false` is an impulse: traced as an event, and it evaporates from active state at quiescence. `true %: A` is a structural invariant. `A %: true` is pending until `A` is met.

| ASCII | Unicode |
| --- | --- |
| `true :% A` | `true :% A` |
| `false :% A` | `false :% A` |
| `A %: false` | `A %: false` |
| `true %: A` | `true %: A` |
| `A %: true` | `A %: true` |

---

## 3. Additional Logic B: Modal

This logic governs **perspective**: a statement is evaluated in a **place**, also called a **mode**. **Necessity, `A ~: B`.** Projects proposition **`A`** into place **`B`** and stores it there. **`A`** is then **non-live** in base reality and held inside **`B`**. **Possibility, `B :~ A`.** One declarative witness bridge with place **`B`**. Memory is already an ordered Log in existential logic (`true :% F`, `false :% F`, [§2](#2-additional-logic-a-existential)). A place is not that Log. A label or keyword such as `:preferences` is a known, named place. A variable such as `?r` or `$r` holds an anonymous place. Modes define evaluation context, so a user goal is not confused with a safety requirement, and simulation truths can be distinguished from ground reality. The full account is in [modal.md](logics/modal.md).

The arrows are **`~:`** (Necessity) and **`:~`** (Possibility).

| Form | Unicode | ASCII |
| --- | --- | --- |
| `~:` | □ | `~:` |
| `:~` | ◇ | `:~` |

A statement is read as head, body, and tail.

- **Head.** **`:~`** is the head. Possibility is one declarative witness bridge with place **`B`**. When **`B`** is known, the bridge reads **`A`** out of place **`B`**, without making **`B`** live. When **`A`** is known, the bridge justifies place **`B`**.
- **Body.** The body is the proposition under evaluation, as `theme(?t)` in `:preferences :~ theme(?t)`.
- **Tail.** **`~:`** is the tail. Necessity projects proposition **`A`** into place **`B`** and stores it there. **`A`** is then non-live in base reality and held inside **`B`**.

| ASCII | Unicode |
| --- | --- |
| `theme(:dark) ~: :preferences` | `theme(:dark) □ :preferences` |
| `:preferences :~ theme(?t)` | `:preferences ◇ theme(?t)` |
| `:project :~ deadline(:friday)` | `:project ◇ deadline(:friday)` |
| `(true ~: $r)` | `(true □ $r)` |

---

## 4. Additional Logic C: Interpretive

This logic governs **interpretation under named languages**. It is the logic for reading a Statement under a named Language, and for defining a Language from a Specification when the agent does not already know that language. A **Language** is a named reading agent, identified by a label written under the name rules of [notation.md §1.1](notation.md#11-identifiers). A **Specification** is any value the agent can interpret as a language definition. A **Statement** is a surface expression to be read under a Language. The operator `@:` places an interpretive request in goal position: `Statement @: lang-name(Interpretation)`. An **Interpretation** is the RPL program that results, always RPL, regardless of source Language. Two Statements in different Languages share an Interpretation when their RPL readings unify. Most programs need no definition rules: `sql`, `foaf`, `sparql`, and others are available without a `:@` rule. `rpl` has special standing: it refers not to RPL in the abstract but to the RPL language as currently instantiated for this run — the active dialect, extensions, and logics included. A bare Statement is sugar for its Interpretation under `rpl`; the wrapper is elided because source and target coincide. The full account is in [interpretive.md](logics/interpretive.md).

The arrows are **`:@`** and **`@:`**.

| Form | Unicode | ASCII |
| --- | --- | --- |
| `:@` | `:@` | `:@` |
| `@:` | `@:` | `@:` |

A statement is read as head, body, and tail.

- **Head.** **`:@`** is the head, on the assertion side. It defines a Language from a Specification. Definitions use `:@` at head-compatible sites.
- **Body.** The body is the Statement to be read, as `'SELECT * FROM foo'` in `'SELECT * FROM foo' @: sql(_)`.
- **Tail.** **`@:`** is the tail, on the goal side. It requests the Interpretation of a Statement in a named Language. A Statement that is valid in a Language holds when `Interpretation` unifies with its RPL reading.

| ASCII | Unicode |
| --- | --- |
| `'SELECT * FROM foo' @: sql(_)` | `'SELECT * FROM foo' @: sql(_)` |
| `'SELECT * FROM foo' @: sql(~ foo(_))` | `'SELECT * FROM foo' @: sql(~ foo(_))` |
| `team-dsl(?spec) :@ $read(?path) ^:result ?spec` | `team-dsl(?spec) :@ $read(?path) ^:result ?spec` |

After which `Statement @: team-dsl(Interpretation)` is available.

---

## 5. Composition and Dual Meaning

These logics can be used separately or combined—yielding a "physics of information." The "Fact vs. Proof" duality is made explicit. The existential, modal, and interpretive readings used below are in [existential.md](logics/existential.md), [modal.md](logics/modal.md), and [interpretive.md](logics/interpretive.md).

### 5.1 Composing the Impulse and the Mode

- **Filtered Impulse**:  
  `(A ~: B) %: false`  
  *Analogy*: Impulse to read a theme from **`:preferences`** — triggers only if the stored theme matches.

- **Modal Log**:  
  `true :% (A ~: B)`  
  *Analogy*: Grounds the fact that the theme is stored in **`:preferences`** — the projection is now permanent.

### 5.2 The Meaning of the Dual

The same two readings as [modal.md](logics/modal.md):

- **Necessity** (`A ~: B`): projecting and storing **`A`** into place **`B`**.
- **Possibility** (`B :~ A`): the bidirectional witness bridge with place
  **`B`**. When **`A`** is known, that bridge justifies **`B`**.

With existential anchors, precise assertions arise:

- `true %: (theme(:dark) ~: :preferences)` — the stored theme is a structural invariant of **`:preferences`**.
- `true :% (:project :~ deadline(:friday)) %: false` — an impulse that reads the deadline out of **`:project`**. The impulse is traced and evaporates from active state at quiescence.

### 5.3 Interpretive with existential and modal

- **Interpretive invariant under a mode:**  
  `French(Paragraph, ?i) ~: French(PullQuote, ?i) ~: true` — same as **`(Paragraph @: french(?i)) ~: (PullQuote @: french(?i)) ~: true`**; shared **`?i`** ties the same RPL program across nested modal goals; hosts may treat `~: true` as an elidable default tail where the spec allows.

- **Pending an interpretive reading:**  
  `Sql(A) %: true` — same as **`(A @: sql) %: true`**; liveness until the **Sql** interpretation is satisfiable alongside existential quiescence.

- **Impulse under a language:**  
  `Foaf(Fact) %: false` — same as **`(fact @: foaf) %: false`**; transient **Foaf** interpretation without forcing the inner graph to be asserted as base RPL truth.

---

## 6. Composition of Core with Additional Logics

The true power of (L)RPL emerges by synthesizing:

- **Core Form**
- **Existential Logic** ([existential.md](logics/existential.md))
- **Modal Logic** ([modal.md](logics/modal.md))
- **Interpretive Logic** ([interpretive.md](logics/interpretive.md))

This enables "reasoning machinery" that manages truth, temporal presence, modes, and **cross-language** interpretations.

### 6.1 The Teleological Modal Impulse

**Form:**  
`(A ~: B) %: false -: C`

Combine existential impulse, modal projection, and base relation.

*Analogy*: Impulse to store a milestone in **`:goals`**, `(milestone(:ship) ~: :goals) %: false`. If so, the consequence can follow.

*Meaning*: The consequence follows only for a transient projection that satisfies the modal goal; the impulse fades, but the consequence remains.

### 6.2 The Invariant Proof of Possibility

**Form:**  
`true %: (B :~ A) :- C`

Anchors modal possibility as structural invariant.

*Analogy*: Law (`true %:`) that place **`:project`** is witnessed because the deadline holds (`:project :~ deadline(:friday)`).

*Meaning*: The invariant fails if the place cannot witness that deadline.

### 6.3 The Eventually Nested Necessity

**Form:**  
`(A ~: B) %: true`

Uses liveness promise to wait for a modal necessity.

*Analogy*: The system is pending (`%: true`) until it can store the theme in **`:preferences`** (`theme(:dark) ~: :preferences`).

*Meaning*: Quiescence waits until that projection holds in the named place.

---

## 7. Summary

By treating existential, modal, and interpretive constructs as **additional logics**, we preserve the performance of the core language while equipping developers to build sophisticated, clean, context-aware agents—including **cross-surface** programs shared via interpretive witnesses. This modular approach ensures logic stability even as the agent's world-view becomes more complex.

---

## 8. Related Documents

- [../README.md](../README.md) — RPL entry point and worked example.
- [notation.md](notation.md) — Notation used to write logic down, and the rules for extending that notation.
- [rpl.md](rpl.md) — Base normative specification (syntax, semantics, runtime).
- [lrpl.md](lrpl.md) — Lazy extension delta.
- [logics/existential.md](logics/existential.md) — Existential logic: materialization, the Log, impulses, and deltas.
- [logics/modal.md](logics/modal.md) — Modal logic: perspective, places, necessity, and possibility.
- [logics/interpretive.md](logics/interpretive.md) — Interpretive logic: named languages, specifications, and interpretations.
- [../theory.md](../theory.md) — Bloom/CALM grounding and formal-vs-mck layer.
- [../vision.md](../vision.md) — Central ideas and design principles.
