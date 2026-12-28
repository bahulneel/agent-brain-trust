# Quantified logics

A quantified form names a quantifier, a binding, and a range. The range is defined in [notation.md §1.11](../notation.md#111-quantified-forms). The overview is in [logics.md §5](../logics.md#5-quantified-logics). Existential logic is the some and chosen reading of this form; its account is in [existential.md](existential.md).

Any logic that extends the notation can take a quantified form. The statement keeps that logic's own arrows and positions.

## 1. Shape

The three parts are the quantifier, the binding, and the range.

```
some(binding, range)
```

```
chosen(binding, range)
```

```
all(binding, range)
```

The binding is a literal, or a conjunction of literals ([rpl.md](../rpl.md) Appendix, `BINDING`).

The quantifiers are **some**, **chosen**, and **all**.

The domain of **some** is the set of bindings of the range for which the range holds. A goal asks for a witness from that domain.

The choice function of **chosen** selects one binding of the binding from the domain of the range. If that domain is empty, the activation does not hold.

The domain of **all** is the set of bindings of the range for which the range holds. **All** takes the statement once for each binding in that domain.

A statement of any logic may take a quantified form after **`;`**:

```
A :- (C -: B) ; chosen(binding, range)
```

```
A :% (C %: B) ; all(binding, range)
```

```
A :~ (C ~: B) ; chosen(binding, range)
```

```
A :@ (C @: B) ; all(binding, range)
```

The arrows stay right-associative ([notation.md §2.4](../notation.md#24-right-associativity)). The quantified form attaches to the whole statement.

Several quantified forms on one statement are joined by `,`:

```
A :- C ; chosen(binding, range) , all(binding, range)
```

## 2. The writings in use

The writings already in use fill the three parts as follows.

**Some** is a goal ([rpl.md §15](../rpl.md#15-goals)):

```
% :- range
```

```
%name :- range
```

```
%name(?a, ?b) :- range
```

The binding is the unbound arguments of the range, together with any capture arguments on the goal. Existential logic reads this form as a witness of the range ([existential.md](existential.md)).

**Chosen** is `@choose` ([rpl.md §16.2](../rpl.md#162-choose)):

```
; @choose(binding, range)
```

**All** is `@each` ([rpl.md §16.4](../rpl.md#164-each)). The grammar writing names the binding:

```
; @each(binding)
```

§16.4 also names the range:

```
; @each(binding, range)
```

When the range is omitted, the binding ranges over the bindings already in hand for that rule.

`@when`, `@distinct`, and `@for` are abductives. They compose with a quantified form. Their meanings stay as [rpl.md §16](../rpl.md#16-activation--abductives) gives them.

| ASCII | Unicode |
| --- | --- |
| `% :- parent(:ann, ?x)` | `% ← parent(:ann, ?x)` |
| `chosen-parent(?x) :- parent(:ann, ?x) ; @choose(?x, parent(:ann, ?x))` | `chosen-parent(?x) ← parent(:ann, ?x) ; @choose(?x, parent(:ann, ?x))` |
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

## 4. Translation of the current forms

The forms in [rpl.md §15](../rpl.md#15-goals) and [rpl.md §16](../rpl.md#16-activation--abductives) keep their present writings and their present meanings.

A goal translates to **some**. The range is the body. The binding is the unbound arguments of that range, written as a `BINDING`.

```
% :- parent(:ann, ?x)
```

```
some(?x, parent(:ann, ?x))
```

```
%child :- parent(?x, :pat)
```

```
some(?x, parent(?x, :pat))
```

```
%child(?x) :- parent(?x, :pat)
```

```
some(?x, parent(?x, :pat))
```

[rpl.md §15](../rpl.md#15-goals) and [rpl.8](../../../rpl/layer/rpl.md) say unbound arguments ask for a witness. The domain of **some** is the bindings of the range for which the range holds. The two sides agree: the goal asks for a witness from that domain.

Capture arguments attach bindings on the grouped body ([rpl.md §15.1](../rpl.md#151-goal-syntax)). They are not a second binding of **some**. When a capture argument is an unbound argument of the range, it is that binding.

Goals drive execution. A logged goal with a body asserts the rule. It does not claim that the head has been answered ([rpl.md §15](../rpl.md#15-goals)). Several `%` rules disjoin ([rpl.md §15.2](../rpl.md#152-root-goal)). Named-goal choice when no root `%` is present stays in [rpl.md §15.3](../rpl.md#153-named-goals-and-agent-choice). Those meanings have no counterpart in **some**. They stay with the old form.

`@choose` translates to **chosen**. The binding and the range are the two arguments.

```
; @choose(?x, parent(:ann, ?x))
```

```
chosen(?x, parent(:ann, ?x))
```

[rpl.md §16.2](../rpl.md#162-choose) says one binding satisfying the range is selected. The choice function of **chosen** selects one binding from the domain of the range. The two sides agree. Activation still runs before the body ([rpl.md §16](../rpl.md#16-activation--abductives)). If the domain is empty, the rule is ineligible.

Two-argument `@each` translates to **all**. The binding and the range are the two arguments. In [rpl.md §16.4](../rpl.md#164-each) the second argument is written `items`. That argument is the range.

```
; @each(?x, parent(?x, :pat))
```

```
all(?x, parent(?x, :pat))
```

[rpl.md §16.4](../rpl.md#164-each) says force iteration over all bindings of the range. The domain of **all** is those bindings, and the statement is taken once for each. The two sides agree.

`; @each(binding)` stays as the grammar writing. Its mapping is not this translation.

`@when`, `@distinct`, and `@for` keep the meanings in [rpl.md §16](../rpl.md#16-activation--abductives). They compose with a quantified form. They are not quantifiers.

Decomposition in [rpl.md §16.6](../rpl.md#166-decomposition-patterns-htn-shaped-expressivity) is several rules that share a goal head, each with `@when`. The goal is **some**. Each `@when` is a condition on that method.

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

`@when`, `@distinct`, and `@for` are not quantifiers of this notation.
