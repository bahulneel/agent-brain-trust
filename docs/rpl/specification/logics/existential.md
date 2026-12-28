# Existential Logic

Existential logic is the some and chosen reading of a quantified form, in the lexicon of a witness. The overview is in [logics.md §6](../logics.md#6-existential-logic). The binder is in [quantified.md](quantified.md).

A witness is a binding of the range for which the range holds.

## 1. Some

A goal asks for a witness ([rpl.md §15](../rpl.md#15-goals), [rpl.8](../../../rpl/layer/rpl.md)). **`A`** is that goal.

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

Chosen is `@choose` ([rpl.md §16.2](../rpl.md#162-choose), [quantified.md §2](quantified.md#2-the-writings-in-use)). **`A`** is still the goal.

```
% :- range ; @choose(binding, range)
```

```
chosen(binding, range)
```

The choice function selects one binding from the domain of the range. That binding is the chosen witness.

```
% :- parent(:ann, ?x) ; @choose(?x, parent(:ann, ?x))
```

The goal asks for a chosen witness of `parent(:ann, ?x)`.

## 3. What this reading is not

A rule `ancestor(?x, ?y) :- parent(?x, ?y)` is the base-logic reading of `:-` ([rpl.md §10](../rpl.md#10-rules-and-implication), [fol.6](../../../rpl/layer/fol.md)). That reading is not a goal that asks for a witness.

An unknown `?_name` is a value that may still unify ([rpl.md §3](../rpl.md#3-variables)). It is not a witness of this reading.

`$choose` asks a tool for a choice from a list ([rpl.md §14.2](../rpl.md#142-built-in-tools)). It is not `@choose`.
