# Interpretive Logic

This logic governs **interpretation under named languages**. The overview and quick reference are in [logics.md §4](../logics.md#4-additional-logic-c-interpretive).

This logic introduces:

- **`:@`** — to **define** a Language from a Specification.
- **`@:`** — to request the **Interpretation** of a Statement in a named Language.

## 1. Syntax and Semantics

The statement is written with three positions. **`C`** is the body, in the middle.

```
A :@ (C @: B)
```

Unification is the same as the base logic.

**`C`** queries the current graph.

**`B`** unifies against **`C`**.

**`A`** unifies against **`B`** and **`C`**.

The current graph is the one graph unification is working on.

Four concepts organise this logic:

| Concept | Role |
|---|---|
| **Language** | A named reading agent, identified by a label written under the name rules of [notation.md §1.1](../notation.md#11-identifiers) — e.g. `sql`, `foaf`, `markdown` |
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

Definitions use `:@`, supplying a Specification from which the agent derives the Language:

| Form | Unicode | ASCII |
| --- | --- | --- |
| `:@` | `:@` | `:@` |

| ASCII | Unicode |
| --- | --- |
| `team-dsl(?spec) :@ $read(?path) ^:result ?spec` | `team-dsl(?spec) :@ $read(?path) ^:result ?spec` |

After which `Statement @: team-dsl(Interpretation)` is available.

## 2. Analogy: Meaning as Interlingua

A linguist asking whether an English and a German utterance mean the same thing does not compare their words — she translates both into a shared meaning and checks if they align. The meaning is the interlingua; neither language needs to know anything about the other.

Interpretation plays the same role. Two Statements in different Languages share an Interpretation when their RPL readings unify. Here, an English surface is expanded and a German rendering is resolved through a shared `?i`:

| ASCII | Unicode |
| --- | --- |
| `en-to-de(?en, $de) :- ~ $de @: german(?i), #?en @: english(?i)` | `en-to-de(?en, $de) ← ~ $de @: german(?i), #?en @: english(?i)` |

A Specification is the linguist's semantic theory — it tells the agent how to produce an Interpretation for Statements in that Language.

## 3. Reasoning: Diversity and Bridging

**Diversity of representation.** Any Language whose Interpretations are RPL-compatible can contribute facts and structure to the same program. Here a SQL statement is interpreted to derive a projection, which then drives indexing into JSON data:

| ASCII | Unicode |
| --- | --- |
| <code>user(?id, ?email, ?verified) :-<br>    'SELECT * FROM Users' @: sql(?projection),<br>    $index('/path/to/data', ?projection) ^:result ?json,<br>    #?json @: json(~ {:id ?id, :email ?email, :info {:verified ?verified}}).</code> | <code>user(?id, ?email, ?verified) ←<br>    'SELECT * FROM Users' @: sql(?projection),<br>    $index('/path/to/data', ?projection) ^:result ?json,<br>    #?json @: json(~ {:id ?id, :email ?email, :info {:verified ?verified}}).</code> |

**Cross-linguistic bridging.** Because every Interpretation is RPL, unification works across Languages without special machinery. Here a markdown table and a SQL query are bridged via a shared `?code`:

| ASCII | Unicode |
| --- | --- |
| <code>errors(?id, ?message, ?timestamp) :-<br>    $read('tables.md#Message+Codes', _) @: markdown(~ message-codes(?code, ?message)),<br>    $query('SELECT id, code, timestamp FROM error') ^:result ?error,<br>    #?error @: sql(~ error(?id, ?code, ?timestamp)).</code> | <code>errors(?id, ?message, ?timestamp) ←<br>    $read('tables.md#Message+Codes', _) @: markdown(~ message-codes(?code, ?message)),<br>    $query('SELECT id, code, timestamp FROM error') ^:result ?error,<br>    #?error @: sql(~ error(?id, ?code, ?timestamp)).</code> |

## 4. Implicit Languages

Most programs need no definition rules. The agent's background already fixes how common language names interpret — `sql`, `foaf`, `sparql`, and others are available without a `:@` rule. Definitions are only needed for languages the agent does not already know.

`rpl` has special standing: it refers not to RPL in the abstract but to the RPL language as currently instantiated for this run — the active dialect, extensions, and logics included. A bare Statement is sugar for its Interpretation under `rpl`; the wrapper is elided because source and target coincide.

## 5. Run-time reader for every available language

When the set of languages is not fixed at authoring time, a program can define
an interpretive reader for **each** language the run can supply, then splice those
definitions into one asserted block:

| ASCII | Unicode |
| --- | --- |
| `:% #&[& ?reader] :- (?reader = #"{?lang}(~ rel(?a, ?b)) :@ _prose" :- ?lang = $generate('available languages')) ; @each(?lang)` | `:% #&[& ?reader] ← (?reader = #"{?lang}(~ rel(?a, ?b)) :@ _prose" ← ?lang = $generate('available languages')) ; @each(?lang)` |

Reading this form in order:

- **`$generate('available languages')`** yields the language names for this run.
  The spec does not enumerate which languages exist; generation supplies them
  ([lrpl.md](../lrpl.md) for `$generate`).

- **`@each(?lang)`** ([rpl.md §16.4](../rpl.md#164-each)) forces **one branch per**
  binding of `?lang`, so each language is handled separately in the body.

- Each branch equates **`?reader`** to the **syntax** of a small program:
  **`{?lang}(~ rel(?a, ?b)) :@ _prose`** — a **value** string template ([rpl.md §2](../rpl.md#2-constants), [rpl.md §6](../rpl.md#6-in-place-matching))
  whose `{?lang}` slot is the language name, defining a language whose
  specification prose is `_prose` (placeholder, [rpl.md §3](../rpl.md#3-variables))
  and whose statements read as `rel(?a, ?b)` under structural matching.

- **`A`**, **`[& ?reader]`**, **gathers** every branch’s `?reader` into
  one list ([rpl.md §8](../rpl.md#8-collection-destructuring)).

- **`#&[& ?reader]`** **splices** that gathered collection in at the assertion
  site ([rpl.md §5.7](../rpl.md#57-expansion-and-collection-splice)).

- **`:%`** says the spliced readers hold, and with the omitted side read as **`true`** that holding is persistent ([linear.md §3](linear.md#3-trace-entries)).

The relation **`rel(?a, ?b)`** is neutral illustration only; any relation
that can stand in **`A`** would serve the same structural role.

**Mixed logics and `:pred`.** When assertion, modal, and interpretive operators
combine, `:pred` signposts schema without treating an ungrounded atom as fact:

| ASCII | Unicode |
| --- | --- |
| `(rel(?a, ?b) %: false) ^:pred #"rel(?a,?b)" ^:lang :sketch-dsl :- ~ sketch-dsl(?a, ?b) ~: true` | `(rel(?a, ?b) %: false) ^:pred #"rel(?a,?b)" ^:lang :sketch-dsl ← ~ sketch-dsl(?a, ?b) □ true` |

Here `:pred` records that `rel(?a,?b)` is the intended predicate shape; `~:`
fixes modal context; **`^:lang :sketch-dsl`** names the same language as the
**sketch-dsl** label (keyword **`:sketch-dsl`** in metadata, language name written under [notation.md §1.1](../notation.md#11-identifiers) in interpretive rules).
