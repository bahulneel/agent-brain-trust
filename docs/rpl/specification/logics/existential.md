# Existential Logic

This logic governs **materialization and synchronization** of expressions. The overview and quick reference are in [logics.md §2](../logics.md#2-additional-logic-a-existential).

This logic introduces explicit lifecycle operators: **`:%`** and **`%:`**. The names head and tail for those arrows are [notation.md §1.10](../notation.md#110-head-and-tail).

**Assertion.** The **Log** is the store of traces. Nothing is a log unless it
contains only traces. **To log** a sentence is to write its trace; that is the
same act as tracing it. **`:%`** on the head side materialises that assertion
([§1](#1-the-four-operational-modes)). An impulse is traced as an event and
is non-persistent.

**Canonical log entries.** A [canonical trace entry in the Log](../rpl.md#123-trace-format)
(`op SEP meta SEP sentence`) is **`op ^ meta :% sentence`** in existential logic,
using `^` metadata ([rpl.md §11](../rpl.md#11-metadata)) and `:%` (empty **`meta`**
elided). **`true ^ meta :% F`** asserts **`F`**, and **`false ^ meta :% F`**
asserts **`¬F`** (equivalent to retracting **`F`**). A retraction **`F -: false`**
logs as **`false ^ meta :% F`** — one canonical Log writing for retraction,
preserving the append-only log nature of memory.

## 1. The Four Operational Modes

By decomposing canonical forms into existential components, we find four core states.
Empty operands read as **`true`** ([notation.md §1.9](../notation.md#19-implicit-true)).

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

## 2. Trace, impulse, and delta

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

## 3. Reasoning: The Self-Cleaning Trace

The **Impulse** is the key innovation. Using `A %: false` for intermediates
(flags, steps) records the event and keeps it out of active state after
quiescence. Assuming `true` on an omitted side ([notation.md §1.9](../notation.md#19-implicit-true))
gives **persistence** for a bare assertion. An impulse uses a **false tail**
(`… %: false`): it is traced, and it evaporates from active state at
quiescence. A delta is that impulse with an SSA head ([notation.md §1.9](../notation.md#19-implicit-true)).
