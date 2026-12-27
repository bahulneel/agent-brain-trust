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

This logic governs **materialization and synchronization** of expressions. It introduces explicit lifecycle operators: **`:%`** and **`%:`**. The names head and tail for those arrows are [notation.md §1.10](notation.md#110-head-and-tail).

**Assertion.** The **Log** is the store of traces. Nothing is a log unless it
contains only traces. **To log** a sentence is to write its trace; that is the
same act as tracing it. **`:%`** on the head side materialises that assertion
([§2.1](#21-the-four-operational-modes)). An impulse is traced as an event and
is non-persistent.

**Canonical log entries.** A [canonical trace entry in the Log](rpl.md#123-trace-format)
(`op SEP meta SEP sentence`) is **`op ^ meta :% sentence`** in existential logic,
using `^` metadata ([rpl.md §11](rpl.md#11-metadata)) and `:%` (empty **`meta`**
elided). **`true ^ meta :% F`** asserts **`F`**, and **`false ^ meta :% F`**
asserts **`¬F`** (equivalent to retracting **`F`**). A retraction **`F -: false`**
logs as **`false ^ meta :% F`** — one canonical Log writing for retraction,
preserving the append-only log nature of memory.

### 2.1 The Four Operational Modes

By decomposing canonical forms into existential components, we find four core states.
Empty operands read as **`true`** ([notation.md §1.9](notation.md#19-implicit-true)).

| Mode         | Syntax                          | Concept              | Description                                                |
|--------------|---------------------------------|----------------------|------------------------------------------------------------|
| The Log      | `true :% A` / `false :% A`      | Assertion            | Permanent history—assertion or retraction in the Log       |
| The Impulse  | `A %: false`                    | Transient Trigger    | Traced as an event; evaporates from active state at quiescence |
| Consistency  | `true %: A`                     | Structural Invariant | Hard constraint—logic is invalid if it contradicts A       |
| Eventually   | `A %: true`                     | Liveness Promise     | Pending—obligation until A is met                          |

| Form | Unicode | ASCII |
| --- | --- | --- |
| `:%` | `:%` | `:%` |
| `%:` | `%:` | `%:` |

### 2.2 Trace, impulse, and delta

- **The Log** (`true :% theme(:dark)`): the trace is written. The theme
  assertion stays in the trace log.

- **The Impulse** (`true :% theme(:dark) %: false`): the impulse is traced as
  an event. It evaporates from active state at the next quiescence.

- **The delta** (`$_d_theme :% (d_theme = :dark) %: false`): a delta is that
  impulse with the head redirected to the lexical SSA variable **`$_d_theme`**,
  bound to the delta fact **`(d_theme = :dark)`**. It expands to
  **`true :% $_d_theme :% (d_theme = :dark) %: false`**. **`++`** consumes that
  bound SSA delta variable and yields the updated value.

- **Consistency** (`true %: theme(:dark)`): the theme must hold.

- **Eventually** (`theme(:dark) %: true`): pending until the theme holds.

### 2.3 Reasoning: The Self-Cleaning Trace

The **Impulse** is the key innovation. Using `A %: false` for intermediates
(flags, steps) records the event and keeps it out of active state after
quiescence. Assuming `true` on an omitted side ([notation.md §1.9](notation.md#19-implicit-true))
gives **persistence** for a bare assertion. An impulse uses a **false tail**
(`… %: false`): it is traced, and it evaporates from active state at
quiescence. A delta is that impulse with an SSA head ([notation.md §1.9](notation.md#19-implicit-true)).

---

## 3. Additional Logic B: Modal

This logic governs **perspective**: a statement is evaluated in a **place**,
also called a **mode**. It introduces two operators on that place:

- **`~:`** (Necessity) — projecting and storing a proposition into a place.
- **`:~`** (Possibility) — a bidirectional witness bridge with a place.

Memory is already an ordered Log in existential logic (`true :% F`,
`false :% F`, [§2](#2-additional-logic-a-existential)). A place is not that Log.

### 3.1 Syntax and Semantics

**Necessity, `A ~: B`.** Projects proposition **`A`** into place **`B`** and
stores it there. **`A`** is then **non-live** in base reality and held inside
**`B`**. **`A`** is true within the world-view of **`B`**.

**Possibility, `B :~ A`.** One declarative witness bridge with place **`B`**.

| Form | Unicode | ASCII |
| --- | --- | --- |
| `~:` | □ | `~:` |
| `:~` | ◇ | `:~` |

The relation has no fixed direction, in the same sense that **`:-`** has no
fixed head-to-body direction
([rpl.md §10](rpl.md#10-rules-and-implication), inference modes). Place **`B`**
witnesses **`A`** in the base context.

**Places.**

- When **`B`** is a label or keyword, such as **`:preferences`**,
  **`:project`**, or **`:goals`**, **`B`** is a **known, named place**,
  reachable by that name.
- When **`B`** is a variable, such as **`?r`** or **`$r`**, **`B`** is an
  **anonymous place** held by that variable. **`(true ~: $r)`** seeds a fresh
  anonymous open-world place **`$r`**. Further propositions can be projected
  into **`$r`** without becoming live in base reality. **`$r`** can then be
  held as a plain scalar handle, for example **`$w = <$r, ?t>`**.

**Reading `B :~ A`.**

- When **`B`** is known, the bridge reads **`A`** out of place **`B`**,
  without making **`B`** live: **`:preferences :~ theme(?t)`**,
  **`:goals :~ milestone(?m)`**, **`?r :~ theme(?t)`**.
- When **`A`** is known, the bridge justifies place **`B`**:
  **`:project :~ deadline(:friday)`**.

### 3.2 Named places and an anonymous place

- **Necessity** (`theme(:dark) ~: :preferences`): stores the theme in the
  known place **`:preferences`**. The proposition is not live in base reality.
- **Necessity** (`deadline(:friday) ~: :project`): stores the deadline in
  **`:project`**.
- **Possibility** (`:preferences :~ theme(?t)`): reads a theme out of
  **`:preferences`**.
- **Possibility** (`:goals :~ milestone(?m)`): reads a milestone out of
  **`:goals`**.
- **Anonymous place** (`(true ~: $r)`): seeds **`$r`**. A later
  **`?r :~ theme(?t)`** reads from the place held by **`?r`**.

### 3.3 Reasoning: Contextual Integrity

Modal logic prevents "Flat Logic" errors (e.g., confusing a **User Goal** with a **Safety Requirement**) by using modes to explicitly define evaluation context. The model can now distinguish simulation truths from ground reality.

---

---

## 4. Additional Logic C: Interpretive

This logic governs **interpretation under named languages**. It introduces:

- **`:@`** — on the assertion side, to **define** a Language from a Specification.
- **`@:`** — on the goal side, to request the **Interpretation** of a Statement in a named Language.

### 4.1 Syntax and Semantics

Four concepts organise this logic:

| Concept | Role |
|---|---|
| **Language** | A named reading agent, identified by a label written under the name rules of [notation.md §1.1](notation.md#11-identifiers) — e.g. `sql`, `foaf`, `markdown` |
| **Specification** | Any value the agent can interpret as a language definition |
| **Statement** | A surface expression to be read under a Language |
| **Interpretation** | The RPL program that results — always RPL, regardless of source Language |

The operator `@:` places an interpretive request in goal position: `Statement @: lang-name(Interpretation)`. A Statement that is valid in a Language holds when `Interpretation` unifies with its RPL reading:

| Form | Unicode | ASCII |
| --- | --- | --- |
| `@:` | `@:` | `@:` |

| ASCII | Unicode |
| --- | --- |
| `'SELECT * FROM foo' @: sql(_)           # holds if the statement is valid sql` | `'SELECT * FROM foo' @: sql(_)           # holds if the statement is valid sql` |
| `'SELECT * FROM foo' @: sql(~ foo(_))    # holds if it reads as foo(...)` | `'SELECT * FROM foo' @: sql(~ foo(_))    # holds if it reads as foo(...)` |

Definitions use `:@` at head-compatible sites, supplying a Specification from which the agent derives the Language:

| Form | Unicode | ASCII |
| --- | --- | --- |
| `:@` | `:@` | `:@` |

| ASCII | Unicode |
| --- | --- |
| `team-dsl(?spec) :@ $read(?path) ^:result ?spec` | `team-dsl(?spec) :@ $read(?path) ^:result ?spec` |

After which `Statement @: team-dsl(Interpretation)` is available.

### 4.2 Analogy: Meaning as Interlingua

A linguist asking whether an English and a German utterance mean the same thing does not compare their words — she translates both into a shared meaning and checks if they align. The meaning is the interlingua; neither language needs to know anything about the other.

Interpretation plays the same role. Two Statements in different Languages share an Interpretation when their RPL readings unify. Here, an English surface is expanded and a German rendering is resolved through a shared `?i`:

| ASCII | Unicode |
| --- | --- |
| `en-to-de(?en, $de) :- ~ $de @: german(?i), #?en @: english(?i)` | `en-to-de(?en, $de) ← ~ $de @: german(?i), #?en @: english(?i)` |

A Specification is the linguist's semantic theory — it tells the agent how to produce an Interpretation for Statements in that Language.

### 4.3 Reasoning: Diversity and Bridging

**Diversity of representation.** Any Language whose Interpretations are RPL-compatible can contribute facts and structure to the same program. Here a SQL statement is interpreted to derive a projection, which then drives indexing into JSON data:

| ASCII | Unicode |
| --- | --- |
| <code>user(?id, ?email, ?verified) :-<br>    'SELECT * FROM Users' @: sql(?projection),<br>    $index('/path/to/data', ?projection) ^:result ?json,<br>    #?json @: json(~ {:id ?id, :email ?email, :info {:verified ?verified}}).</code> | <code>user(?id, ?email, ?verified) ←<br>    'SELECT * FROM Users' @: sql(?projection),<br>    $index('/path/to/data', ?projection) ^:result ?json,<br>    #?json @: json(~ {:id ?id, :email ?email, :info {:verified ?verified}}).</code> |

**Cross-linguistic bridging.** Because every Interpretation is RPL, unification works across Languages without special machinery. Here a markdown table and a SQL query are bridged via a shared `?code`:

| ASCII | Unicode |
| --- | --- |
| <code>errors(?id, ?message, ?timestamp) :-<br>    $read('tables.md#Message+Codes', _) @: markdown(~ message-codes(?code, ?message)),<br>    $query('SELECT id, code, timestamp FROM error') ^:result ?error,<br>    #?error @: sql(~ error(?id, ?code, ?timestamp)).</code> | <code>errors(?id, ?message, ?timestamp) ←<br>    $read('tables.md#Message+Codes', _) @: markdown(~ message-codes(?code, ?message)),<br>    $query('SELECT id, code, timestamp FROM error') ^:result ?error,<br>    #?error @: sql(~ error(?id, ?code, ?timestamp)).</code> |

### 4.4 Implicit Languages

Most programs need no definition rules. The agent's background already fixes how common language names interpret — `sql`, `foaf`, `sparql`, and others are available without a `:@` rule. Definitions are only needed for languages the agent does not already know.

`rpl` has special standing: it refers not to RPL in the abstract but to the RPL language as currently instantiated for this run — the active dialect, extensions, and logics included. A bare Statement is sugar for its Interpretation under `rpl`; the wrapper is elided because source and target coincide.

### 4.5 Run-time reader for every available language

When the set of languages is not fixed at authoring time, a program can define
an interpretive reader for **each** language the run can supply, then splice those
definitions into one asserted block:

| ASCII | Unicode |
| --- | --- |
| `:% #&[& ?reader] :- (?reader = #"{?lang}(~ rel(?a, ?b)) :@ _prose" :- ?lang = $generate('available languages')) ; @each(?lang)` | `:% #&[& ?reader] ← (?reader = #"{?lang}(~ rel(?a, ?b)) :@ _prose" ← ?lang = $generate('available languages')) ; @each(?lang)` |

Reading this form in order:

- **`$generate('available languages')`** yields the language names for this run.
  The spec does not enumerate which languages exist; generation supplies them
  ([lrpl.md](lrpl.md) for `$generate`).

- **`@each(?lang)`** ([rpl.md §16.4](rpl.md#164-each)) forces **one branch per**
  binding of `?lang`, so each language is handled separately in the body.

- Each branch equates **`?reader`** to the **syntax** of a small program:
  **`{?lang}(~ rel(?a, ?b)) :@ _prose`** — a **value** string template (§2, §6)
  whose `{?lang}` slot is the language name, defining a language whose
  specification prose is `_prose` (placeholder, [rpl.md §3](rpl.md#3-variables))
  and whose statements read as `rel(?a, ?b)` under structural matching.

- The rule **head** **`[& ?reader]`** **gathers** every branch’s `?reader` into
  one list ([rpl.md §8](rpl.md#8-collection-destructuring)).

- **`#&[& ?reader]`** **splices** that gathered collection in at the assertion
  site ([rpl.md §5.7](rpl.md#57-expansion-and-collection-splice)).

- **`:%`** logs the spliced readers in the trace Log ([§2.1](#21-the-four-operational-modes)):
  a permanent assertion of what was materialised for this run.

The relation **`rel(?a, ?b)`** is neutral illustration only; any head-compatible
relation would serve the same structural role.

**Mixed logics and `:pred`.** When assertion, modal, and interpretive operators
combine, `:pred` signposts schema without treating an ungrounded atom as fact:

| ASCII | Unicode |
| --- | --- |
| `(rel(?a, ?b) %: false) ^:pred #"rel(?a,?b)" ^:lang :sketch-dsl :- ~ sketch-dsl(?a, ?b) ~: true` | `(rel(?a, ?b) %: false) ^:pred #"rel(?a,?b)" ^:lang :sketch-dsl ← ~ sketch-dsl(?a, ?b) □ true` |

Here `:pred` records that `rel(?a,?b)` is the intended predicate shape; `~:`
fixes modal context; **`^:lang :sketch-dsl`** names the same language as the
**sketch-dsl** label in §4.1 (keyword **`:sketch-dsl`** in metadata, language name written under [notation.md §1.1](notation.md#11-identifiers) in interpretive rules).

---

## 5. Composition and Dual Meaning

These logics can be used separately or combined—yielding a "physics of information." The "Fact vs. Proof" duality is made explicit.

### 5.1 Composing the Impulse and the Mode

- **Filtered Impulse**:  
  `(A ~: B) %: false`  
  *Analogy*: Impulse to read a theme from **`:preferences`** — triggers only if the stored theme matches.

- **Modal Log**:  
  `true :% (A ~: B)`  
  *Analogy*: Grounds the fact that the theme is stored in **`:preferences`** — the projection is now permanent.

### 5.2 The Meaning of the Dual

The same two readings as §3:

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
- **Existential Logic**
- **Modal Logic**
- **Interpretive Logic**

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
- [../theory.md](../theory.md) — Bloom/CALM grounding and formal-vs-mck layer.
- [../vision.md](../vision.md) — Central ideas and design principles.
