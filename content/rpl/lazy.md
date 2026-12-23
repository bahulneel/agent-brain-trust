# Lazy Relational Prompt Language (LRPL)

LRPL extends RPL with lazy evaluation, constraint memos, and goal-relative quiescence. It defers evaluation until forward progress requires it.

## 1. Lazy Expressions
`LAZY-EXPR = '$' '<' EXPR '>'`

- **Opening token**: `$<` is one opening token, recognised before `$name` and before an aggregate `<`. `$` already marks a value that arrives later, and a lazy expression is one.
- **Deferral**: The interior of `$<expr>` is not asserted until progress stalls or `#$<expr>` expands it.
- **Expansion**: `#$<expr>` supplies the syntax reading of the lazy wrapper at that site.
- **Free Variables**: Variables appearing both inside and outside `$<expr>` are shared. Variables appearing only inside are scoped to the expression.
- **Async Interaction**: An avar inside `$<expr>` is not dispatched until the expression is entered.
- **Comparisons**: A comparison using `<`, `>`, `<=` or `>=` inside a lazy expression must be parenthesised: `$<(?age > 3)>`. Otherwise a closing `>` can be read as a comparison, as in `[$<?a> ?b]`.
- **Commas**: Commas inside `$<...>` are conjunction, as in any body, not slot separators.
- **Aggregates**: A bare `<slot, ...>` is an aggregate.

## 2. Constraint Memos
A rubric is a conjunction of caveats written as one lazy expression, `$<caveat, caveat>`. It is met when every caveat holds. Caveat order does not change what it admits. The caveats are held, not asserted.

Before an lvar is bound, the agent records candidate worlds as a constraint memo. The value of `:memo` on an lvar is a set of rubrics.

```rpl
?room ^:memo #{
  $<quiet(?room), cheap(?room)>
  $<near-station(?room)>
}
```

- `?room ^:memo $<quiet(?room), cheap(?room)>` writes one rubric. A singleton and a set of one are equivalent.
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
1. Exactly one rubric remains and it is fully ground.
2. A downstream goal requires a ground value and no further progress is possible.

When no rubric remains, the result is `%fail(?reason, ?explanation)`.

## 3. Satisfactory Quiescence
LRPL replaces full fixpoint quiescence with goal-relative quiescence.

- **Required Binding Set**: The transitive closure of a goal's argument lvars and the lvars of every relation in its dependency graph (excluding lazy expressions until entered).
- **Quiescence**: Quiescence of the required binding set is sufficient to select the goal.
- **Exploration Heuristics**:
  - **Shared-first**: Prefer bindings in the required binding sets of the most goals simultaneously.
  - **Adversarial early stopping**: Seek the constraint or input that invalidates the most goals.

## 4. Standard Library Additions
- **`$index(LOCATION, "projection hint"?)`**: Maps an external source to an atom's argument positions.
  - `LOCATION` can be a string path, URL, or atom with a `$`-marked argument identifying the collection.
- **`$generate(?prompt, ?options)`**: Generates content. Carries `:generated true` provenance in the trace.
- **`$write(?content, ?location, ?options)`**: Writes content. A trace stratum written via `$write` is a valid `$index` source.
- **`$json(?x)`** (built-in, RPL core): Appends to the **chat** one NDJSON line per possible binding instance of `?x` at that point in evaluation (line payload is the bound value encoded as JSON). No external API—lazy dispatch still applies until the emission is needed for progress.

Further LRPL-related **additional logics** (existential, modal, interpretive) are specified in [logics.md](../../docs/rpl/specification/logics.md). This summary does not track that syntax in full; read `logics.md` when you need those operators.

## 5. Extended Timestep
Phases 3, 7, and 8 of the eager timestep are modified:
- **Phase 3 & 7 (Quiesce + propagate memos)**: Apply constraints to memos, retract a rubric when its caveats cannot all hold, realise lvars when exactly one rubric remains and it is fully ground, and report `%fail(?reason, ?explanation)` when no rubric remains.
- **Phase 8 (Dispatch asyncs)**: Lazy expressions are excluded from dispatch unless entered.
