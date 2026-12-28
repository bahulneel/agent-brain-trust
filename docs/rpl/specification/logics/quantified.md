# Quantified logics

A quantified logic names a binding, names what that binding ranges over, and names a quantifier. The overview is in [logics.md §5](../logics.md#5-quantified-logics). Existential logic is one of these logics; its account is in [existential.md](existential.md).

Any logic that extends the notation can take a quantified form. The statement the quantifier attaches to keeps that logic's own arrows and positions.

## 1. Shape

The three parts are the quantifier, the binding, and the range.

```
QUANTIFIER ( BINDING , OVER )
```

**`OVER`** is what the binding ranges over. It is a body: atoms, goals, and the other literals of [rpl.md §10](../rpl.md#10-rules-and-implication).

**`BINDING`** is the binding the quantifier talks about. It is a literal, or a conjunction of literals ([rpl.md](../rpl.md) Appendix, `BINDING`).

The quantifiers are **some**, **chosen**, **all**, **distinct**, **conditional**, and **stepped**.

A statement of any logic may take a quantified form after **`;`**:

```
A :- (C -: B) ; QUANTIFIED
```

```
A :% (C %: B) ; QUANTIFIED
```

```
A :~ (C ~: B) ; QUANTIFIED
```

```
A :@ (C @: B) ; QUANTIFIED
```

The arrows stay right-associative ([notation.md §2.4](../notation.md#24-right-associativity)). The quantified form attaches to the whole statement.

Several quantified forms on one statement are joined by `,`:

```
A :- C ; QUANTIFIED , QUANTIFIED
```

## 2. The writings in use

The writings already in use fill the three parts as follows.

**Some** is a goal ([rpl.md §15](../rpl.md#15-goals)):

```
% :- OVER
```

```
%name :- OVER
```

```
%name(?a, ?b) :- OVER
```

The binding is the unbound arguments of **`OVER`**, together with any capture arguments on the goal. Existential logic reads this form as existence ([existential.md](existential.md)).

**Chosen** is `@choose` ([rpl.md §16.2](../rpl.md#162-choose)):

```
; @choose(BINDING, OVER)
```

**Distinct** is `@distinct` ([rpl.md §16.3](../rpl.md#163-distinct)):

```
; @distinct(BINDING, OVER)
```

**All** is `@each` ([rpl.md §16.4](../rpl.md#164-each)). The grammar writing names the binding:

```
; @each(BINDING)
```

§16.4 also names the range:

```
; @each(BINDING, OVER)
```

When **`OVER`** is omitted, the binding ranges over the bindings already in hand for that rule.

**Conditional** is `@when` ([rpl.md §16.1](../rpl.md#161-when)):

```
; @when(OVER)
```

The binding is the bindings of the statement. Activation holds when **`OVER`** holds.

**Stepped** is `@for` ([rpl.md §16.5](../rpl.md#165-for)):

```
; @for(BINDING, OVER, STEP)
```

**`STEP`** is the step relation, written as a literal or a conjunction of literals.

| ASCII | Unicode |
| --- | --- |
| `% :- parent(:ann, ?x)` | `% ← parent(:ann, ?x)` |
| `chosen-parent(?x) :- parent(:ann, ?x) ; @choose(?x, parent(:ann, ?x))` | `chosen-parent(?x) ← parent(:ann, ?x) ; @choose(?x, parent(:ann, ?x))` |
| `listed(?x) :- parent(:ann, ?x) ; @distinct(?x, parent(:ann, ?x))` | `listed(?x) ← parent(:ann, ?x) ; @distinct(?x, parent(:ann, ?x))` |
| `each-child(?x) :- parent(?x, :pat) ; @each(?x)` | `each-child(?x) ← parent(?x, :pat) ; @each(?x)` |
| `ready-child(?x) :- parent(?x, :pat) ; @when(ready(?x))` | `ready-child(?x) ← parent(?x, :pat) ; @when(ready(?x))` |
| `walk(?n) :- true ; @for(?n, start(?n), next(?n, ?m))` | `walk(?n) ← true ; @for(?n, start(?n), next(?n, ?m))` |

## 3. Attachment to a logic

The current writings attach with **`;`** after a rule ([rpl.md §16](../rpl.md#16-activation--abductives)). The same attachment works on a statement of linear, modal, or interpretive logic, because a rule is a `LOGIC-EXPR` followed by an optional abductive ([rpl.md](../rpl.md) Appendix).

```
true :% parent(?x, :pat) ; @each(?x)
```

```
theme(?theme) ~: true ^ {:place :preferences} ; @when(ready)
```

```
'SELECT parent FROM family' @: sql(_) ; @when(ready)
```

A goal already carries **some**. A further quantified form may follow it:

```
% :- parent(:ann, ?x) ; @choose(?x, parent(:ann, ?x))
```

## 4. Mapping of the current forms

The forms in [rpl.md §15](../rpl.md#15-goals) and [rpl.md §16](../rpl.md#16-activation--abductives) keep their present writings and their present meanings.

| Current form | Quantifier | Binding | Over |
| --- | --- | --- | --- |
| `% :- OVER` | some | unbound arguments of `OVER` | `OVER` |
| `%name :- OVER` | some | unbound arguments of `OVER` | `OVER` |
| `%name(?a, ?b) :- OVER` | some | capture arguments and unbound arguments of `OVER` | `OVER` |
| `; @choose(BINDING, OVER)` | chosen | `BINDING` | `OVER` |
| `; @distinct(BINDING, OVER)` | distinct | `BINDING` | `OVER` |
| `; @each(BINDING)` | all | `BINDING` | bindings already in hand |
| `; @each(BINDING, OVER)` | all | `BINDING` | `OVER` |
| `; @when(OVER)` | conditional | bindings of the statement | `OVER` |
| `; @for(BINDING, OVER, STEP)` | stepped | `BINDING` | `OVER`, advanced by `STEP` |

Decomposition in [rpl.md §16.6](../rpl.md#166-decomposition-patterns-htn-shaped-expressivity) is several rules that share a goal head, each with **conditional**. The goal is **some**. Each `@when` is **conditional** on that method's range.

```
%task(?a) :- (method-one(?a) :- tail-one(?a)) ; @when(!%task, precondition-one(?a))
```

```
%task(?a) :- (method-two(?a) :- tail-two(?a)) ; @when(!%task, precondition-two(?a))
```

## 5. What this notation is not

The universal reading of a rule in [fol.6](../../../rpl/layer/fol.md) is the base Horn reading of `:-`. It is not a quantified form of this notation.

An unknown `?_name` ([lrpl.md](../lrpl.md), [rpl.md §3](../rpl.md#3-variables)) is a value. It is not a binding of these quantifiers.

`$choose` ([rpl.md §14.2](../rpl.md#142-built-in-tools)) is a tool. `@choose` is the chosen quantifier.
