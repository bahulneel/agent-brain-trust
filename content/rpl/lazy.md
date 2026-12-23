# Lazy Relational Prompt Language (LRPL)

LRPL defines a lazy evaluation model for RPL. It says what lazy evaluation means so that constraint propagation can also be defined. Constraints are carried forward, and an expression is evaluated only when a value is needed, so formal evaluation is delayed as long as possible. LRPL builds only on base RPL. It needs no modal, existential, or other additional logic.

A warrant is the constraint on which worlds a trace applies in. The memo constrains possible solutions.

## 1. Lazy Expressions
`LAZY-EXPR = '$' '<' EXPR '>'`

- **Opening token**: `$<` is one opening token, recognised before `$name` and before an aggregate `<`. `$` already marks a value that arrives later, and a lazy expression is one.
- **Deferral**: The interior of `$<expr>` is not asserted until a value is needed or `#$<expr>` expands it. `$<...>` holds a statement without evaluating it.
- **Expansion**: `#$<expr>` supplies the syntax reading of the lazy wrapper at that site.
- **Free Variables**: Variables appearing both inside and outside `$<expr>` are shared. Variables appearing only inside are scoped to the expression. In a rubric, sections 2 and 3 apply instead: a plain lvar is never closed by the rubric.
- **Async Interaction**: An avar inside `$<expr>` is not dispatched until the expression is entered.
- **Comparisons**: A comparison using `<`, `>`, `<=` or `>=` inside a lazy expression must be parenthesised: `$<(?age > 3)>`. Otherwise a closing `>` can be read as a comparison, as in `[$<?a> ?b]`.
- **Commas**: Commas inside `$<...>` are conjunction, as in any body, not slot separators.
- **Aggregates**: A bare `<slot, ...>` is an aggregate.

## 2. Constraint Memos
The memo constrains possible solutions. Evaluation writes a memo. Rules do not put it there. A memo on a rule is a trace. It updates that rule in the world given by the trace's warrant. The rule as first written is still in memory.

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
- Each rubric is its own scope for unknown names. `?_station` in one rubric does not co-refer with `?_station` in another rubric of the same set. Inside a rubric, in a memo or a warrant, `?_name` is local to that rubric. In a warrant's binding map, it is local to that warrant. Across those boundaries, only `^:given` makes two unknowns the same.
- A rubric is a held value, not a rule body, so unknowns may be written in it.
- `?room ^:memo $<quiet(?room), cheap(?room)>` is one rubric evaluation has written. A singleton and a set of one are equivalent.
- `?room ^:memo ?memo` reads a memo.
- `RUBRIC = LAZY-EXPR`
- `MEMO = RUBRIC | '#' '{' RUBRIC [ RUBRIC ]* '}' | LVAR`

**Purpose**:
- Avoid choosing a value until the last possible step. Choosing is cheapest then, because all the constraints on the value are known.
- Detect early conflicts between incompatible constraints.
- Retract a rubric when its caveats cannot all hold. That retraction is non-monotonic and is recorded as a new trace.

**Change**:
A memo changes only by writing a new trace for a statement. Repeating `^:memo` does not add a rubric. A trace adds its constraints to another trace of the same statement when the other trace's warrant entails its own. Those constraints must all hold. A `false` trace withdraws an answer under the same condition. A trace with no warrant reaches every trace of its statement. Rubrics within one memo remain alternatives. A separate trace never adds an alternative to an earlier memo. It adds a constraint. Allowing an alternative again means retracting the narrower trace first.

A goal can trigger once it has at least one complete binding, and it may trigger with more than one answer. A binding is not complete while an active constraint in the warrant is unmet. Being able to trigger does not mean the goal must trigger at once.

When no rubric is left, there is no solution in that world and the goal fails as `%fail(?reason, ?explanation)`. `%fail(?reason, ?explanation)` means this goal has no solution. An empty `#{}` memo is never written. The last rubric's retraction is what is logged.

## 3. Warrants
A warrant is the constraint on which worlds a trace applies in. It is not defined in terms of goals. Any trace can carry one. A trace with no warrant applies in every world. A goal that makes no assumptions needs no warrant.

Goal evaluation is where a warrant is first needed. A goal makes assumptions, and the warrant encodes them. A value handed to the goal is such an assumption from the moment the goal is introduced.

The warrant is data. The surface is `:warrant`, with value `<MEMO, BINDING-MAP>`, for example `<$<desk(?desk)>, {?desk "d4"}>`. A repeated `:warrant` on one entry does not accumulate. Every plain lvar (`?name`) in a warrant's caveats must appear as a key in its binding map; a plain lvar that does not is free, and the warrant is invalid, and an unknown (`?_name`) does not need a binding. A goal's warrant is written with the constraints that are active for that goal at that moment: the assumptions the goal was introduced with, and the constraints on any variable it shares with an earlier goal. It does not repeat the rest of memory. The warrant is updated as things are learned, and this is the propagation. An update is a new trace of the goal with the updated warrant. The earlier trace stays in memory. Meeting a constraint drops nothing from the warrant. An answer shares the warrant of the goal trace that produced it. Variable names do not identify a world. An answer is not yet a choice: a goal may have several answers in one world, and each shares the goal's warrant. When a later goal takes one of those values as its own, that is choosing a binding, and it forks the world. The warrant in the fork carries the chosen value. A trace from before the fork still applies in the fork when the fork entails its warrant. The choice is part of the forked world. A world that chose `"r15"` for the `?room` of `booking("d4", ?room)` does not entail a warrant that gives that `?room` the value `"r12"`, even if `booking("d4", "r12")` holds there too. Traces of different statements are not separated because their warrants use the same variable name.

- If the memo has several rubrics, the warrant keeps that set as "or". It is not split into one warrant per rubric.
- Caveats in a warrant may be fully ground under the bindings.
- The rules that a rubric mentions the memo's lvar, and that a rubric has something left to close, apply only to memos.
- Evaluation reads the warrant. A goal is re-evaluated when a new trace affects one of the active constraints in its warrant.
- A trace applies in a world when that world logically entails its warrant. If the world does not entail it, the trace does not apply there. An unknown in a warrant means that some value satisfies it, and `^:given` says which variable that value belongs to. A goal whose warrant is not entailed yet is still open: it takes part in propagation, but it cannot trigger until its warrant is entailed. Other traces are unaffected. That is different from `%fail(?reason, ?explanation)`, which means this goal has no solution.
- `WARRANT = '<' MEMO ',' BINDING-MAP '>'`

## 4. Propagation between goals
Goals communicate through constraints, in both directions. A constraint on a shared variable goes from the earlier goal's memo into the later goal's warrant. While the variable is open, a constraint the later goal puts on that variable goes back as a new trace that adds to the memo on it. That trace carries the earlier goal's warrant, because it updates that goal's memo. While the variable is open, what passes between goals is constraints, not chosen values. `^:given` says that both goals mean the same variable, so constraints from either goal build up on it. It is not a lookup of a value the first goal has chosen. A shared variable may be open or known when the later goal is defined. If it is open, the later goal's warrant binds it to an unknown with `^:given`. If its value is already known, that value is an assumption of the later goal, and the warrant binds the variable to the value. The warrant also carries the condition that gave the value, so the later goal stops applying if that condition stops holding. If several values are already known, each is a separate assumption, so the later goal is written once for each value, with its own warrant. When an open variable becomes known, the later goal's warrant is updated to the form it would have had if the value had been known from the start. A new trace is written when a constraint changes. An answer stops applying when its warrant is no longer entailed, and that alone needs no `false` trace. If the answer loses a fact it needs that its warrant does not carry, evaluation writes a `false` trace for the answer, with the answer's own warrant, whether or not that warrant is entailed at the time.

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
- **Phase 3 & 7 (Quiesce + propagate memos)**: After satisfactory quiescence, apply constraints to memos, retract a rubric when its caveats cannot all hold, re-evaluate a goal when a new trace affects an active constraint in its warrant, and when no rubric is left the goal fails as `%fail(?reason, ?explanation)`. A goal can trigger once it has at least one complete binding, and it may trigger with more than one answer.
- **Phase 8 (Dispatch asyncs)**: Lazy expressions are excluded from dispatch unless entered.
