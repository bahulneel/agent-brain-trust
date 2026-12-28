# Existential Logic

This logic is about existence. The overview is in [logics.md §6](../logics.md#6-additional-logic-d-existential). It is one of the quantified logics ([quantified.md](quantified.md)).

Existence here is the claim that a witness is there. A witness is a binding of the range.

## 1. Shape and reading

A goal is the existence writing already in use ([rpl.md §15](../rpl.md#15-goals)). The positions are **`A`**, **`C`**, and **`B`**, as in the base logic.

```
A :- (C -: B)
```

**`A`** is the goal. It claims that a witness exists.

**`C`** is the range. It is what existence is over. **`C`** queries the current graph.

**`B`** is the invariant. When **`B`** is omitted it reads as **`true`** ([notation.md §1.9](../notation.md#19-implicit-true)).

The current graph is the one graph unification is working on.

```
% :- C
```

This says some witness of **`C`** exists.

```
%name :- C
```

This says some witness of **`C`** exists, under the name **`%name`**.

```
%name(?a, ?b) :- C
```

This says some witness of **`C`** exists, and the capture arguments **`?a`** and **`?b`** are that witness.

| ASCII | Unicode |
| --- | --- |
| `% :- parent(:ann, ?x)` | `% ← parent(:ann, ?x)` |
| `%child :- parent(?x, :pat)` | `%child ← parent(?x, :pat)` |
| `%child(?x) :- parent(?x, :pat)` | `%child(?x) ← parent(?x, :pat)` |

Unbound arguments of **`C`** ask for a witness. The statement holds when such a witness can be bound so that **`C`** holds and **`B`** holds.

Several `%` rules disjoin ([rpl.md §15.2](../rpl.md#152-root-goal)):

```
% :- %needs-discovery | %needs-edit
```

Some witness of `%needs-discovery` exists, or some witness of `%needs-edit` exists.

## 2. Chosen existence

Chosen existence is `@choose` ([rpl.md §16.2](../rpl.md#162-choose), [quantified.md §2](quantified.md#2-the-writings-in-use)).

```
; @choose(BINDING, OVER)
```

One binding of **`BINDING`** that satisfies **`OVER`** is the witness. Existence here is that chosen witness, not every witness.

```
chosen-parent(?x) :- parent(:ann, ?x) ; @choose(?x, parent(:ann, ?x))
```

Some parent of **`:ann`** exists, and **`?x`** is the chosen one.

A goal may take chosen existence as well:

```
% :- parent(:ann, ?x) ; @choose(?x, parent(:ann, ?x))
```

## 3. Mapping of goals

The goal forms in [rpl.md §15](../rpl.md#15-goals) keep their present writings.

| Current form | Existence reading |
| --- | --- |
| `% :- C` | some witness of `C` exists |
| `%name :- C` | some witness of `C` exists, named `%name` |
| `%name(?a, ?b) :- C` | some witness of `C` exists; `?a` and `?b` are that witness |
| `% :- C ; @choose(BINDING, OVER)` | some chosen witness exists |

Root `%`, named-goal choice when no root `%` is present, goal traces `%goal ^ true` and `%goal ^ false`, and `%fail(?reason, ?explanation)` stay as [rpl.md §15](../rpl.md#15-goals) states them.

## 4. What existence is not

A rule `ancestor(?x, ?y) :- parent(?x, ?y)` is the base-logic reading of `:-` ([rpl.md §10](../rpl.md#10-rules-and-implication), [fol.6](../../../rpl/layer/fol.md)). That reading is not this logic's existence claim.

An unknown `?_name` is a value that may still unify ([rpl.md §3](../rpl.md#3-variables)). It is not a witness of this logic.

`$choose` asks a tool for a choice from a list ([rpl.md §14.2](../rpl.md#142-built-in-tools)). It is not `@choose`.
