# Lazy Relational Prompt Language (LRPL)

LRPL defines a lazy evaluation model for RPL. It says what lazy evaluation means so that constraint propagation can also be defined. Constraints are carried forward, and an expression is evaluated only when a value is needed, so formal evaluation is delayed as long as possible. LRPL builds only on base RPL. It needs no modal, existential, or other additional logic.

The warrant constrains possible worlds and the memo constrains possible solutions.

## 1. Lazy Expressions
`LAZY-EXPR = '$' '<' EXPR '>'`

- **Opening token**: `$<` is one opening token, recognised before `$name` and before an aggregate `<`. `$` already marks a value that arrives later, and a lazy expression is one.
- **Deferral**: The interior of `$<expr>` is not asserted until a value is needed or `#$<expr>` expands it. `$<...>` holds a statement without evaluating it.
- **Expansion**: `#$<expr>` supplies the syntax reading of the lazy wrapper at that site.
- **Free Variables**: Variables appearing both inside and outside `$<expr>` are shared. Variables appearing only inside are scoped to the expression.
- **Async Interaction**: An avar inside `$<expr>` is not dispatched until the expression is entered.
- **Comparisons**: A comparison using `<`, `>`, `<=` or `>=` inside a lazy expression must be parenthesised: `$<(?age > 3)>`. Otherwise a closing `>` can be read as a comparison, as in `[$<?a> ?b]`.
- **Commas**: Commas inside `$<...>` are conjunction, as in any body, not slot separators.
- **Aggregates**: A bare `<slot, ...>` is an aggregate.

## 2. Constraint Memos
The memo constrains possible solutions. Evaluation writes a memo. Rules do not put it there. Adding a memo to a rule updates that rule's definition in a specific world, narrowing which parts can unify to specific values. The rule as written does not change.

A lazy expression is a rubric because it is the value, or a member of the value, of `^:memo`. There is no extra marker. A caveat is a statement in a rubric; it narrows what precedes it. A rubric is a conjunction of caveats written as one lazy expression, `$<caveat, caveat>`. It is met when every caveat holds. Caveat order does not change what it admits: the result of the narrowing is the same in any order. The caveats are held, not asserted.

The value of `:memo` on an lvar is a rubric or a set of rubrics. The set is 'or', and each rubric is a conjunction of caveats.

Evaluation may write a memo such as:

```rpl
?room ^:memo #{
  $<noise(?room, ?_level), (?_level < 40)>
  $<near(?room, ?_station), open(?_station)>
}.
```

```rpl
?room ^:memo #{
  $<noise(?room, ?level), (?level < 40)>
  $<near(?room, ?station), open(?station)>
}.
```

In the second form, `?level` and `?station` would have to come from the decorated statement, so the rubric does not close them. In the first form the rubric does.

- Every rubric in the memo mentions the lvar the memo is attached to.
- Inside a rubric, `?_name` marks a value the rubric itself must close. Any other plain lvar `?name` is not the rubric's to close.
- A rubric with an unknown still open is not finished.
- Each rubric is its own scope for unknown names. `?_station` in one rubric does not co-refer with `?_station` in another rubric of the same set.
- A rubric is a held value, not a rule body, so unknowns may be written in it.
- `?room ^:memo $<quiet(?room), cheap(?room)>` is one rubric evaluation has written. A singleton and a set of one are equivalent.
- `?room ^:memo ?memo` reads a memo.
- `RUBRIC = LAZY-EXPR`
- `MEMO = RUBRIC | '#' '{' RUBRIC [ RUBRIC ]* '}' | LVAR`

**Purpose**:
- Defer binding while the constraint space is large.
- Detect early conflicts between incompatible constraints.
- Propagate constraints on the variable.
- Retract a rubric when its caveats cannot all hold. That retraction is non-monotonic and is recorded as a new trace.

**Change**:
A memo's value changes only by writing a new trace for a statement. Repeating `^:memo` does not add a rubric.

**Realisation**:
An lvar is realised (bound to a ground value) when:
1. Exactly one rubric remains and it is fully ground, including having no unknown left open.
2. A downstream goal requires a ground value and no further progress is possible.

When no rubric is left, there is no solution in that world and the goal fails as `%fail(?reason, ?explanation)`. `%fail(?reason, ?explanation)` means this goal has no solution. A failed warrant rules out the world. An empty `#{}` memo is never written. The last rubric's retraction is what is logged.

## 3. Warrants
The warrant constrains possible worlds. A warrant is introduced when a goal is introduced. It states what must hold, that is, the assumptions the goal rests on. A value handed to the goal is such an assumption from the moment the goal is introduced, however the goal is evaluated.

Lazy evaluation is not the cause of the warrant. It is what makes the warrant easy to encode, because `$<...>` holds a statement without evaluating it.

- Surface: `:warrant` on the goal's log entry, with value `<MEMO, BINDING-MAP>`, for example `<$<desk(?desk)>, {?desk "d4"}>`.
- One goal entry has one warrant. `:warrant` does not accumulate.
- If the memo has several rubrics, the warrant keeps that set as "or". It is not split into one warrant per rubric.
- Caveats in a warrant may be fully ground under the bindings.
- The rules that a rubric mentions the memo's lvar, and that a rubric has something left to close, apply only to memos.
- If a warrant fails, that world is ruled out. A failed warrant rules out the world. `%fail(?reason, ?explanation)` means this goal has no solution.
- The warrant also keeps parallel goals apart.
- `WARRANT = '<' MEMO ',' BINDING-MAP '>'`

## 4. Propagation between goals
When a new goal depends on a variable that an earlier goal has a memo on, that memo's constraint goes into the warrant of the new goal. What constrained possible solutions for the first goal constrains possible worlds for the second. The first goal's own warrant caveats carry over only when the new goal depends on that goal, and those caveats are added to each rubric. A warrant may contain `?_name` placeholders that came from a memo. The binding map binds the new goal's own variable to an unknown, and `^:given` says what that unknown depends on. That dependence is its identity, so the unknown is not renamed apart from the earlier goal's variable. When the memo changes, a new trace of the dependent goal is written with the updated warrant. When the value becomes known, the new trace has the value in the binding map in place of the unknown. The later goal does not choose the value itself. If it needs a ground value and no further progress is possible, the earlier goal's variable is realised first. This is how constraints that leak out of a rule, and bindings already known, are kept without repeating the whole database beside the latest trace.

## 5. Satisfactory Quiescence
LRPL replaces full fixpoint quiescence with goal-relative quiescence.

- **Required Binding Set**: The transitive closure of a goal's argument lvars and the lvars of every relation in its dependency graph (excluding lazy expressions until entered).
- **Quiescence**: Quiescence of the required binding set is sufficient to select the goal.
- **Exploration Heuristics**:
  - **Shared-first**: Prefer bindings in the required binding sets of the most goals simultaneously.
  - **Adversarial early stopping**: Seek the constraint or input that invalidates the most goals.

## 6. Standard Library Additions
- **`$index(LOCATION, "projection hint"?)`**: Maps an external source to an atom's argument positions.
  - `LOCATION` can be a string path, URL, or atom with a `$`-marked argument identifying the collection.
- **`$generate(?prompt, ?options)`**: Generates content. Carries `:generated true` provenance in the trace.
- **`$write(?content, ?location, ?options)`**: Writes content. A trace stratum written via `$write` is a valid `$index` source.
- **`$json(?x)`** (built-in, RPL core): Appends to the **chat** one NDJSON line per possible binding instance of `?x` at that point in evaluation (line payload is the bound value encoded as JSON). No external API—lazy dispatch still applies until the emission is needed for progress.

## 7. Extended Timestep
Phases 3, 7, and 8 of the eager timestep are modified:
- **Phase 3 & 7 (Quiesce + propagate memos)**: Apply constraints to memos, retract a rubric when its caveats cannot all hold, realise an lvar when exactly one rubric remains and it is fully ground, including having no unknown left open, or when a downstream goal requires a ground value and no further progress is possible, and when no rubric is left the goal fails as `%fail(?reason, ?explanation)`.
- **Phase 8 (Dispatch asyncs)**: Lazy expressions are excluded from dispatch unless entered.
