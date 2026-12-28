# Existential Logic

Existential logic is the some and chosen reading of a quantified form, in the lexicon of a witness. The overview is in [logics.md §6](../logics.md#6-existential-logic). The binder is defined in [notation.md §1.11](../notation.md#111-quantified-forms). The quantified form is in [quantified.md](quantified.md).

## 1. Some

[rpl.md §15](../rpl.md#15-goals) says: "A **goal** is a rule whose head is in the **`%`** namespace." [rpl.8](../../../rpl/layer/rpl.md) says: "Unbound arguments ask for a witness." **`A`** is that goal.

```
% :- range
```

```
some(binding, range)
```

The binding is the unbound arguments of the range. The goal asks for a witness from the domain of **some**.

```
%name :- range
```

```
%name(?a, ?b) :- range
```

The name and the capture arguments stay with the goal writing. The quantified form is still **some**.

| ASCII | Unicode |
| --- | --- |
| `% :- parent(:ann, ?x)` | `% ← parent(:ann, ?x)` |
| `%child :- parent(?x, :pat)` | `%child ← parent(?x, :pat)` |
| `%child(?x) :- parent(?x, :pat)` | `%child(?x) ← parent(?x, :pat)` |

## 2. Chosen

[rpl.md §16.2](../rpl.md#162-choose) says: "Activated; **one** binding satisfying `tail` is selected." Chosen is `@choose` ([quantified.md §2](quantified.md#2-the-writings-in-use)). **`A`** is still the goal.

```
% :- range ; @choose(binding, range)
```

```
chosen(binding, range)
```

The choice function returns a member of the domain of **some** ([quantified.md §1](quantified.md#1-shape)). That assignment is the chosen witness. The chosen assignment binds the body's lvars. Nested quantifiers read right-associatively: the inner one is evaluated under each assignment of the outer one.

```
% :- parent(:ann, ?x) ; @choose(?x, parent(:ann, ?x))
```

The goal asks for a chosen witness of `parent(:ann, ?x)`.

## 3. What this reading is not

The readings this form is not are in [quantified.md §5](quantified.md#5-what-this-notation-is-not).
