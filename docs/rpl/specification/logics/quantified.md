# Quantified forms

A quantified form writes a binder. The binder, the binding, the assignment, and the range are defined in [notation.md §1.11](../notation.md#111-quantified-forms). The overview is in [logics.md §5](../logics.md#5-quantified-forms). Existential logic is the some and chosen reading of this form; its account is in [existential.md](existential.md).

A witness is an assignment for which the range holds.

Any logic that extends the notation can take a quantified form. The statement keeps that logic's own arrows and positions.

## 1. Shape

The three parts of the binder are the quantifier, the binding, and the range ([notation.md §1.11](../notation.md#111-quantified-forms)).

```
some(binding, range)
```

```
chosen(binding, range)
```

```
all(binding, range)
```

The binding is written as a `BINDING` ([rpl.md](../rpl.md) Appendix). A ground goal has the empty binding.

The quantifiers are **some**, **chosen**, and **all**. **Some** and **chosen** stay two operators.

The domain of **some** is the set of assignments for which the range holds. A goal asks for a witness from that domain. **Some** fails on an empty domain.

The choice function of **chosen** takes the domain of **some** of the same binding and range and returns a member of that domain. That is the membership law. The chosen assignment binds the body's lvars.

The domain of **all** is the set of assignments for which the range holds. **All** holds on an empty domain. **All** takes the body once for each assignment in that domain.

Nested quantifiers read right-associatively: the inner one is evaluated under each assignment of the outer one. A goal that carries **some**, followed by **chosen**, is **some** whose range is evaluated under the assignment that **chosen** returns.

A statement of any logic may take `@choose` or two-argument `@each` after the activation **`;`** ([rpl.md §16](../rpl.md#16-activation--abductives)):

```
A :- (C -: B) ; @choose(binding, range)
```

```
A :~ (C ~: B) ; @choose(binding, range)
```

```
A :@ (C @: B) ; @each(binding, range)
```

A constraint **`-:`** after an abductive is written as [rpl.md §10](../rpl.md#10-rules-and-implication) already says: after an abductive it is written `-:` **TAIL**.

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

The binding is the unbound arguments of the range. Existential logic reads this form as a witness of the range ([existential.md](existential.md)).

**Chosen** is `@choose` ([rpl.md §16.2](../rpl.md#162-choose)):

```
; @choose(binding, range)
```

**All** is two-argument `@each` ([rpl.md §16.4](../rpl.md#164-each)):

```
; @each(binding, range)
```

`@when`, `@distinct`, and `@for` are abductives. They compose with a quantified form. Their meanings stay as [rpl.md §16](../rpl.md#16-activation--abductives) gives them.

| ASCII | Unicode |
| --- | --- |
| `% :- parent(:ann, ?x)` | `% ← parent(:ann, ?x)` |
| `% :- parent(:ann, ?x) ; @choose(?x, parent(:ann, ?x))` | `% ← parent(:ann, ?x) ; @choose(?x, parent(:ann, ?x))` |
| `each-child(?x) :- parent(?x, :pat) ; @each(?x, parent(?x, :pat))` | `each-child(?x) ← parent(?x, :pat) ; @each(?x, parent(?x, :pat))` |
| `ready-child(?x) :- parent(?x, :pat) ; @when(ready(?x))` | `ready-child(?x) ← parent(?x, :pat) ; @when(ready(?x))` |

## 3. Activation on a logic

The current writings follow the activation **`;`** after a rule ([rpl.md §16](../rpl.md#16-activation--abductives)). The same activation works on a statement of linear, modal, or interpretive logic, because a rule is a `LOGIC-EXPR` followed by an optional abductive ([rpl.md](../rpl.md) Appendix).

```
theme(?theme) ~: true ^ {:place :preferences} ; @when(ready)
```

```
'SELECT parent FROM family' @: sql(_) ; @when(ready)
```

A goal already carries **some**. A further quantified form may follow it. Nested quantifiers read right-associatively:

```
% :- parent(:ann, ?x) ; @choose(?x, parent(:ann, ?x))
```

## 4. Translation of the current forms

The forms in [rpl.md §15](../rpl.md#15-goals) and [rpl.md §16](../rpl.md#16-activation--abductives) keep their present writings and their present meanings. Programs keep writing those forms.

A goal translates to **some**. The range is what the goal writes after `:-`. The binding is the unbound arguments of that range, written as a `BINDING`. A ground goal has the empty binding.

```
% :- parent(:ann, ?x)
```

```
some(?x, parent(:ann, ?x))
```

```
% :- parent(:ann, :pat)
```

```
some(, parent(:ann, :pat))
```

```
%child :- parent(?x, :pat)
```

```
some(?x, parent(?x, :pat))
```

A named goal keeps its name. The name stays with the goal writing.

```
%child(?x) :- parent(?x, :pat)
```

```
some(?x, parent(?x, :pat))
```

[rpl.md §15](../rpl.md#15-goals) says: "A **goal** is a rule whose head is in the **`%`** namespace. Goals drive execution. A logged goal with a body asserts the rule. It does not claim that the head has been answered." [rpl.8](../../../rpl/layer/rpl.md) says: "Unbound arguments ask for a witness." [rpl.md §15.5](../rpl.md#155-goal-truth-and-negation) writes:

| ASCII | Unicode |
| --- | --- |
| `%goal ^ true     -- trace: goal satisfied` | `%goal ^ true     -- trace: goal satisfied` |
| `%goal ^ false    -- trace: goal not satisfied` | `%goal ^ false    -- trace: goal not satisfied` |

The agreement of a goal and **some** is derived as follows. A goal is a rule whose head is in the `%` namespace. Unbound arguments ask for a witness. A witness is an assignment for which the range holds. The domain of **some** is those assignments. **Some** fails on an empty domain. The traces `%goal ^ true` and `%goal ^ false` are the satisfied and not-satisfied traces of that ask. The two sides agree on that ask.

This row is a translation of the ask. Goals drive execution. A logged goal with a body asserts the rule. It does not claim that the head has been answered ([rpl.md §15](../rpl.md#15-goals)). Several `%` rules disjoin ([rpl.md §15.2](../rpl.md#152-root-goal)). The selection among named goals when no root `%` is present stays in [rpl.md §15.3](../rpl.md#153-named-goals-and-agent-choice). Those meanings stay with the old form.

Capture arguments attach bindings on the grouped body ([rpl.md §15.1](../rpl.md#151-goal-syntax)). They are not a second binding of **some**. When a capture argument is an unbound argument of the range, it is that binding. A capture argument outside the range stays with the old form.

```
%note(?tag) :- parent(?x, :pat)
```

`?tag` is outside the range `parent(?x, :pat)`. It stays with the old form. The binding of **some** is `?x`.

`@choose` translates to **chosen**. The binding and the range are the two arguments. In [rpl.md §16.2](../rpl.md#162-choose) the second argument is written `tail`. That argument is the range.

```
; @choose(?x, parent(:ann, ?x))
```

```
chosen(?x, parent(:ann, ?x))
```

[rpl.md §16.2](../rpl.md#162-choose) says: "Activated; **one** binding satisfying `tail` is selected." [rpl.md §16](../rpl.md#16-activation--abductives) says: "The activation **`;`** runs **before** the body. If it holds, bindings flow into the body. If not, the rule is **ineligible** — not blocked, not waiting."

The agreement of `@choose` and **chosen** is derived as follows. Tail is the range. One binding satisfying `tail` is one assignment for which the range holds. The domain of **some** of the same binding and range is those assignments. The choice function returns a member of that domain. Bindings flow into the body. The chosen assignment binds the body's lvars. The two sides agree.

When the domain is empty, the membership law has no member to return. That is what the membership law gives. This row adds no §16.2 clause for an empty domain.

[rpl.md §16.4](../rpl.md#164-each) writes `; @each(binding, items)` and says: "Force iteration over **all** bindings of items." That prose defines two-argument `@each`. The second argument is written `items`. That argument is the range.

Two-argument `@each` translates to **all**. The binding and the range are the two arguments.

```
; @each(?x, parent(?x, :pat))
```

```
all(?x, parent(?x, :pat))
```

The identity of the two sides is derived as follows. §16.4 says force iteration over all bindings of items. Items is the range. Iteration over all bindings of the range takes each assignment for which the range holds. The domain of **all** is those assignments. **All** holds on an empty domain. Taking the body once for each assignment in that domain is that iteration. The two sides agree.

The grammar writing `; @each(binding)` is left as it is. It is not given a new meaning here.

`@when`, `@distinct`, and `@for` keep the meanings in [rpl.md §16](../rpl.md#16-activation--abductives). They compose with a quantified form. They are not quantifiers.

Decomposition in [rpl.md §16.6](../rpl.md#166-decomposition-patterns-htn-shaped-expressivity) is several rules that share a goal head, each with `@when`. This row is a translation. The goal is **some**. Each `@when` is a condition on that method. The nested method bodies stay with the old form.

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
