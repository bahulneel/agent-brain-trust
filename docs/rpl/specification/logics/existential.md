# Existential Logic

This logic is about existence. The overview is in [logics.md §6](../logics.md#6-additional-logic-d-existential). It is one of the quantified logics ([quantified.md](quantified.md)).

A goal asks for a witness. A witness is a binding of the range.

## 1. Shape and reading

A goal is the existence writing already in use ([rpl.md §15](../rpl.md#15-goals)). The positions are **`A`**, **`C`**, and **`B`**, as in the base logic.

```
A :- (C -: B)
```

**`A`** is the goal. It asks for a witness.

**`C`** queries the current graph.

**`B`** is the invariant. When **`B`** is omitted it reads as **`true`** ([notation.md §1.9](../notation.md#19-implicit-true)).

The current graph is the one graph unification is working on.

```
% :- range
```

This asks for a witness of the range.

```
%name :- range
```

This asks for a witness of the range, under the name **`%name`**.

```
%name(?a, ?b) :- range
```

This asks for a witness of the range. The capture arguments **`?a`** and **`?b`** attach bindings on the grouped body.

| ASCII | Unicode |
| --- | --- |
| `% :- parent(:ann, ?x)` | `% ← parent(:ann, ?x)` |
| `%child :- parent(?x, :pat)` | `%child ← parent(?x, :pat)` |
| `%child(?x) :- parent(?x, :pat)` | `%child(?x) ← parent(?x, :pat)` |

Unbound arguments of the range ask for a witness. The statement holds when such a witness can be bound so that the range holds and **`B`** holds.

Several `%` rules disjoin ([rpl.md §15.2](../rpl.md#152-root-goal)):

```
% :- %needs-discovery | %needs-edit
```

The root goal asks for a witness of `%needs-discovery`, or a witness of `%needs-edit`.

## 2. Chosen existence

Chosen existence is `@choose` ([rpl.md §16.2](../rpl.md#162-choose), [quantified.md §2](quantified.md#2-the-writings-in-use)).

```
; @choose(binding, range)
```

One binding of the binding that satisfies the range is the witness. Existence here is that chosen witness, not every witness.

```
chosen-parent(?x) :- parent(:ann, ?x) ; @choose(?x, parent(:ann, ?x))
```

**`?x`** is the chosen witness of `parent(:ann, ?x)`.

A goal may take chosen existence as well:

```
% :- parent(:ann, ?x) ; @choose(?x, parent(:ann, ?x))
```

## 3. Mapping of goals

The goal forms in [rpl.md §15](../rpl.md#15-goals) keep their present writings.

| Current form | Existence reading |
| --- | --- |
| `% :- range` | asks for a witness of the range |
| `%name :- range` | asks for a witness of the range, named `%name` |
| `%name(?a, ?b) :- range` | asks for a witness of the range; capture arguments attach bindings |
| `% :- range ; @choose(binding, range)` | asks for a chosen witness of the range |

Root `%`, named-goal choice when no root `%` is present, goal traces `%goal ^ true` and `%goal ^ false`, and `%fail(?reason, ?explanation)` stay as [rpl.md §15](../rpl.md#15-goals) states them.

## 4. What existence is not

A rule `ancestor(?x, ?y) :- parent(?x, ?y)` is the base-logic reading of `:-` ([rpl.md §10](../rpl.md#10-rules-and-implication), [fol.6](../../../rpl/layer/fol.md)). That reading is not a goal that asks for a witness.

An unknown `?_name` is a value that may still unify ([rpl.md §3](../rpl.md#3-variables)). It is not a witness of this logic.

`$choose` asks a tool for a choice from a list ([rpl.md §14.2](../rpl.md#142-built-in-tools)). It is not `@choose`.
