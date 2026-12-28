# Layer `rpl`

**Provides.** Base Relational Prompt Language: the relational, goal, tool, and constraint language on top of `fol`.

**Depends on.** [`fol`](fol.md).

**Not provided.** Markdown embedding ([`source.rpl`](source/rpl.md)), timestep / shell ([`runtime.rpl`](runtime/rpl.md)), additional logics, lazy evaluation ([`lrpl`](lrpl.md)).

---

### rpl.1 — Relations name facts, not actions

**Law.** Relation labels are declarative. Names and an optional prime suffix are written as in [notation.md §1.1](../../docs/rpl/specification/notation.md#11-identifiers) and [§1.2](../../docs/rpl/specification/notation.md#12-primes). The lowercase ASCII kebab-case convention is [notation.md Part 3](../../docs/rpl/specification/notation.md#part-3-unicodeascii-compatibility).

**FOL reading.** The predicates of `fol`, with an authoring restriction.

**Surface.** `name(?first, ?last)`, not `collect-name(...)`.

**Spec.** [rpl.md §9](../../docs/rpl/specification/rpl.md#9-relations).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `locked-ingredient-line($ingredient, $qtyNote)` | `locked-ingredient-line($ingredient, $qtyNote)` |

**Not.** A relation is not a command.

---

### rpl.2 — `#?x` and `#&` are syntax readings

**Law.** `?x` means the value of the binding. `#?x` means the form of one admissible binding (or several sentences, one per binding). `#"…"` unquotes a string (including `{?x}` templates) into a statement. `#&` splices the syntax of a whole gathered collection—typically `#&[& ?x]` after a head that gathers with `&`.

**FOL reading.** *Partial.* Value reading is `fol`. Expansion, string unquote, and splice are syntactic operations, not FOL connectives.

**Surface.** `?x`, `#?x`, `#"…"`, `#&`, `#&[& ?x]`.

**Spec.** [rpl.md §3](../../docs/rpl/specification/rpl.md#3-variables), [rpl.md §5.7](../../docs/rpl/specification/rpl.md#57-expansion-and-collection-splice).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `outer(?r, ?y) :- ... -: (?r -: inner(?x))` | `outer(?r, ?y) ← ... ⊨ (?r ⊨ inner(?x))` |

**Not.** An lvar as a predicate symbol is still ill-formed.

---

### rpl.2a — `_` and `_name` are literal-scoped wildcards

**Law.** `_` matches any value. Each occurrence is independent and does not co-refer. `_name` is a named wildcard, scoped to one literal (one comma-separated body part): the value is not exposed, and every occurrence of the same `_name` in that literal co-refers. `_name` is not an lvar and not `_`.

**FOL reading.** *Comment.* `_` is a fresh anonymous match. `_name` is one unnamed value shared by its occurrences in the literal.

**Surface.** `_`, `_baz`, `foo(?bar, _, _baz, _baz)`.

**Spec.** [rpl.md §3](../../docs/rpl/specification/rpl.md#3-variables).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `foo(?bar, _, _baz, _baz)` | `foo(?bar, _, _baz, _baz)` |

**Not.** Two `_` do not co-refer. `_baz` does not carry its value out of the literal.

---

### rpl.3 — Matching and collections

**Law.** `~ PATTERN` is structural matching. Collections are lists, sets, and maps. An aggregate `⟪…⟫` / `<…>` is a special kind of scalar and a slot container, vector-like or map-like by operation. As a scalar it may stand wherever a scalar is expected, including a term argument and a metadata value such as `^:given <?x, ?y>`. It assumes a scalar can be collapsed from it later; that collapse may fail when the scalar is demanded, and a failed collapse is a constraint failure reported as `%fail(?reason, ?explanation)`. An atom is not a collection element or an aggregate slot.

**FOL reading.** Unification against a pattern form. Not a FOL connective.

**Surface.** `?x = ~ {:key ?val}`, `[?a ?b]`, `#{?a ?b}`, `{?k ?v}`, `<width, height>`, `?point ~ <?x, ?y>`, `?point ~ <?arm, _>`.

**Spec.** [rpl.md §4](../../docs/rpl/specification/rpl.md#4-collections), [rpl.md §4.1](../../docs/rpl/specification/rpl.md#41-aggregates), [rpl.md §5.8](../../docs/rpl/specification/rpl.md#58-deltas), [rpl.md §6](../../docs/rpl/specification/rpl.md#6-in-place-matching), [rpl.md §18.6](../../docs/rpl/specification/rpl.md#186-failure-modes).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `?s ~ /chest pain/` | `?s ~ /chest pain/` |

**Not.** Bare `=` does not match structure. An aggregate is not a list, set, or map, and `<` `>` between operands stays comparison.

---

### rpl.4 — Invariant implication

**Law.** In `A :- (C -: B)`, `C` queries the current graph, `B` unifies against `C`, and `A` unifies against `B` and `C`. `LEFT -: RIGHT` is the grammar writing of the invariant.

**FOL reading.** An obligation LEFT ⊨ RIGHT, checked, not used to generate heads.

**Surface.** `… -: TAIL`.

**Spec.** [rpl.md §12](../../docs/rpl/specification/rpl.md#12-constraints-and-tracing).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `edit-brief(?d, ?g), editing-goal(?g) -: valid-editing-goal(?g)` | `edit-brief(?d, ?g), editing-goal(?g) ⊨ valid-editing-goal(?g)` |
| `rel1(?x), rel2(?x) -: false` | `rel1(?x), rel2(?x) ⊨ false` |

**Not.** `-:` is not the `%` namespace. [logics.md](../../docs/rpl/specification/logics.md) sometimes calls `-:` “Goals” in the fact/proof sense. That is this invariant. It is not `%`.

---

### rpl.5 — Assertion and proof together

**Law.** A standalone expression is asserted and required to hold.

**FOL reading.** Existence plus obligation. Canonical form:

| ASCII | Unicode |
| --- | --- |
| `true :- expr -: true` | `true ← expr ⊨ true` |

**Surface.** A bare `expr`.

**Spec.** [logics.md §1](../../docs/rpl/specification/logics.md#1-motivation-and-base-logic), [rpl.md §10](../../docs/rpl/specification/rpl.md#10-rules-and-implication).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `names-workflow-phase("explore")` | `names-workflow-phase("explore")` |

**Not.** Splitting holds from persistence is [`linear`](linear.md), not this layer.

---

### rpl.6 — A trace is memory

**Law.** Every statement modifies memory, including a statement that updates a rule in a world by adding metadata to it. A trace is a format, and it is memory. What is not a trace is not remembered. Memory is the aggregate of all traces so far. A later trace adds to earlier ones and does not replace them. There is no distinction between open traces and other traces. Being ground is not a condition of being a trace. Every trace holds from introduction onward. An ungrounded constraint is a live check, re-evaluated during quiescence as new bindings touch it. Re-evaluation does not by itself write a new trace. A new trace is written when a constraint is added, narrowed, or retracted. When every variable is bound, the constraint is settled. Settled does not mean final. Retracting a fact re-checks every constraint that relied on it. Traces are ordinary relations.

**FOL reading.** A sentence recorded as memory, whether it is open or ground.

**Surface.** `… ^^ {…} -: true`; retract with `… -: false` or `¬…`.

**Spec.** [rpl.md §12.2–12.5](../../docs/rpl/specification/rpl.md#122-constraint-grounding), [vision.md](../../docs/rpl/vision.md#the-trace).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `editing-goal(?g) ^^ {?g "publish", ?d "draft-0"} -: true` | `editing-goal(?g) ^^ {?g "publish", ?d "draft-0"} ⊨ true` |

**Not.** The trace is not optional debug output.

**Comment.** Retraction is non-monotonic. Coordination is [`mck`](mck.md).

---

### rpl.7 — Three namespaces, one grammar

**Law.** Relations, goals, and tools are syntactically distinct and uniform under the rule grammar.

**FOL reading.** *Partial.* Relations are predicates. Goals are queries (rpl.8). Tools are oracles: they are not theorems of `fol`.

**Surface.** `rel(…)`, `%goal(…)`, `$tool(…)`.

**Spec.** [rpl.md §1](../../docs/rpl/specification/rpl.md#1-overview), [rpl.md §14](../../docs/rpl/specification/rpl.md#14-tools), [rpl.md §15](../../docs/rpl/specification/rpl.md#15-goals).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `ask(?prompt, ?answer) :- $ask(?prompt) ^ ~ {:result ?answer}` | `ask(?prompt, ?answer) ← $ask(?prompt) ^ ~ {:result ?answer}` |

**Not.** A tool is not a derived relation. Hide it behind a relation when you want a stable interface ([rpl.md §13.3](../../docs/rpl/specification/rpl.md#133-resolution-as-grounded-constraint)).

---

### rpl.8 — A goal is an existential problem

**Law.** A goal is a rule whose head is in `%`. Unbound arguments ask for a witness. A goal is the some writing of a quantified logic. Existential logic reads it as existence of that witness.

**FOL reading.** ∃x⃗ BODY(x⃗). Several `%` rules disjoin (`fol.4`).

**Surface.** `% :- body`, `%name :- body`, `%name(?a, ?b) :- body`.

**Spec.** [rpl.md §15](../../docs/rpl/specification/rpl.md#15-goals), [existential.md](../../docs/rpl/specification/logics/existential.md), [quantified.md](../../docs/rpl/specification/logics/quantified.md).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `% :- %needs-discovery \| %needs-edit` | `% ← %needs-discovery \| %needs-edit` |

**Not.** A goal is not an imperative script.

**Comment.** Named-goal choice with no root `%` is [`mck`](mck.md).

---

### rpl.9 — `$` marks async deduction

**Law.** `?x` is **inferred** (must match existing facts). `$x` is **deduced** (the body or tool **produces** the value). `$x` also **suspends** until a later timestep when async. `$name(...)` is a tool.

**FOL reading.** *Comment.* There is no FOL connective for “the witness arrives later.” The spec treats `$` as a Bloom-style channel ([theory.md](../../docs/rpl/theory.md)). Resolution is a trace ([rpl.md §13.3](../../docs/rpl/specification/rpl.md#133-resolution-as-grounded-constraint)).

**Surface.** `?x`, `$x`, `$tool(...)`, `rel(?a)`, `rel($a)`, sugar `?r = $tool(...)`.

**Spec.** [rpl.md §3](../../docs/rpl/specification/rpl.md#3-variables), [rpl.md §9](../../docs/rpl/specification/rpl.md#9-relations), [rpl.md §13](../../docs/rpl/specification/rpl.md#13-async-variables), [rpl.md §14](../../docs/rpl/specification/rpl.md#14-tools), [scope.md](../../docs/rpl/scope.md#inference-and-deduction).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `pairing(?id)              -- ?id must already be known` | `pairing(?id)              -- ?id must already be known` |
| `pairing($id)              -- $id is produced by this relation` | `pairing($id)              -- $id is produced by this relation` |
| `?answer = $ask("How are you?")` | `?answer = $ask("How are you?")` |

**Not.** `$name` is not a second sort of lvar; it is deduced (and may be async). `$_`, `$_name`, and `$_d_width` are SSA variables, not async vars (rpl.16).

---

### rpl.10 — Abductives activate; they do not generate

**Law.** `; @when`, `@choose`, `@distinct`, `@each`, `@for` control activation of a rule. Each is a quantified form: a quantifier, a binding, and a range. Any logic's statement may take that form. `@when` is conditional. `@choose` is chosen. `@distinct` is distinct. `@each` is all. `@for` is stepped.

**FOL reading.** *Comment.* Formal, not Horn generators ([theory.md](../../docs/rpl/theory.md#layers-formal-and-mck)).

**Surface.** `HEAD :- EXPR ; ABDUCTIVE`.

**Spec.** [rpl.md §16](../../docs/rpl/specification/rpl.md#16-activation--abductives), [quantified.md](../../docs/rpl/specification/logics/quantified.md).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `%needs-edit(?d) :- edit-brief(?d, ?g) ; @when(?g != "unknown")` | `%needs-edit(?d) ← edit-brief(?d, ?g) ; @when(?g != "unknown")` |

**Not.** Nested `HEAD :- (HEAD :- BODY)` is a permitted idiom, not the execution model ([rpl.md §10](../../docs/rpl/specification/rpl.md#10-rules-and-implication)).

---

### rpl.10a — Inference modes (default, goal, linear)

**Law.** Inference is inductive by default; goals bias deductive reading; linear operators: `A` and `B` query the current graph; `A` can only say versions of holds or not holds, and `B` says persistent or ephemeral. One expression may mix these readings. The agent may evaluate in any order if the result matches the modelled inference. `:-` has no fixed direction from one side to the other.

**FOL reading.** *Comment.* Modes describe how authors read rules, not a mandated engine algorithm.

**Surface.** `:-`, `:%`, `%:`, `%`.

**Spec.** [rpl.md §10](../../docs/rpl/specification/rpl.md#10-rules-and-implication) (Inference modes), [linear.md](../../docs/rpl/specification/logics/linear.md).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `ancestor(?x, ?y) :- parent(?x, ?y)` | `ancestor(?x, ?y) ← parent(?x, ?y)` |

**Not.** Top-down or bottom-up evaluation is not required at runtime.

---

### rpl.11 — Data operators

**Law.** Arithmetic, comparison (other than `=` / `!=`, which are [`fol`](fol.md)), set operators (including cross product `x`), the infix combinator `&`, delta application `++`, temporal operators, and cardinality `|…|` are part of this layer’s term language.

**FOL reading.** *Partial.* Functions and defined predicates on terms. They do not change `fol.6`.

**Surface.** `+ - * /`, `++`, `< > <= >=`, `union` `intersect` `difference` `x` `in`, `&`, `before` `after` `within` `between`, `|rel(?x)|`.

**Spec.** [rpl.md §5](../../docs/rpl/specification/rpl.md#5-operators).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `\|locked-ingredient-line(?i, ?q)\|` | `\|locked-ingredient-line(?i, ?q)\|` |

**Not.** `<=` as implication. Implication is `:-` and constraints are `-:`. Infix `&` is not rest and not `#&`. `++` is not `union`. `x` is not multiplication (`*`).

---

### rpl.12 — `$json` writes bindings to chat

**Law.** `$json(?x)` is a built-in tool. It writes the raw binding of the lvar `?x` to the chat (the user-visible transcript), not to an external API. The chat receives NDJSON: each line is the bound value itself, one line per binding instance.

**FOL reading.** *Comment.* An oracle with a chat effect. Not a FOL connective.

**Surface.** `$json(?x)` — exactly one lvar argument. The call dispatches only when `?x` is bound.

**Spec.** [rpl.md §14.2](../../docs/rpl/specification/rpl.md#142-built-in-tools), [rpl.md §14.2.1](../../docs/rpl/specification/rpl.md#1421-user-contract-examples-closed-pure-rpl-programs).

**Example.** A `^^` binding map serialises keys as lvars; several bindings yield one NDJSON line each.

| ASCII | Unicode |
| --- | --- |
| `user('foo')` | `user('foo')` |
| `% :- user(?u) ^^ ?b, $json(?b)` | `% ← user(?u) ^^ ?b, $json(?b)` |

```ndjson
{"?u":"foo"}
```

A `^` metadata projection uses a `:bindings` array (one object per instance):

| ASCII | Unicode |
| --- | --- |
| `user('foo')` | `user('foo')` |
| `% :- user(?u) ^ ?m, $json(?m)` | `% ← user(?u) ^ ?m, $json(?m)` |

```ndjson
{":bindings":[{"?u":"foo"}]}
```

**Not.** `$json` is not an HTTP API, and not an internal-only debug stream. The chat carries the NDJSON; the trace records completion (`$json(?x) ^ ~ {:tool :json} -: true`).

---

### rpl.13 — Metadata is the agent’s meta space

**Law.** Metadata maps belong to the agent. Binding is unify and union: values per key accumulate as a set; metadata is never destructively set; repeating a key adds (including multiple `:pred` signposts). `:given` is an exception: it names one unknown’s dependence, and conflicting `:given` values fail unification or merge rather than unioning. `:memo` is an exception: a separate trace never adds an alternative to an earlier memo, and it adds a constraint ([lrpl.md §3](../../docs/rpl/specification/lrpl.md#3-constraint-memos)). `:warrant` is an exception: a repeated `:warrant` on one entry does not accumulate ([lrpl.md §4](../../docs/rpl/specification/lrpl.md#4-warrants)). A `^ {…}` metadata map has constant keys. A `^^ {…}` binding map may use lvar keys. Spaced `^` / `^^` is metadata attachment; `^^` is read before `^`. Glued `rel^label` is a meta tag, not that attachment ([notation.md §1.6](../../docs/rpl/specification/notation.md#16-metadata-access)). Reserved keys include `:memo`, `:warrant`, `:bindings`, `:result`, `:pred`, `:lang`, `:can` (programs never set `:can`), `:given` (dependence of an unknown), and `:scope` (written scope tracking, not unknown hygiene). `:warrant` is the warrant on a trace ([lrpl.md §4](../../docs/rpl/specification/lrpl.md#4-warrants)).

**FOL reading.** *Comment.* Side information on assertions, not Horn literals.

**Surface.** `^:result ?r`, `^^ {?a ?b}`, `^:pred #"rel(?x,?y)"`, `-: ^:can :notify`. In a rule, `rel^label` (or `column^label` for an argument position) names a relation instance carrying meta tag `label`, so several uses of the same relation in one rule stay distinct ([rpl.md §11 — meta tags on relation references](../../docs/rpl/specification/rpl.md#meta-tags-on-relation-references)).

**Spec.** [rpl.md §11](../../docs/rpl/specification/rpl.md#11-metadata).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `lookup($ref, ?item) :- $fetch($ref) ^:result ?item, ^:pred #"lookup($ref,?item)"` | `lookup($ref, ?item) ← $fetch($ref) ^:result ?item, ^:pred #"lookup($ref,?item)"` |

**Not.** `:can` is not populated by the program; the agent infers capability from usage.

The agent infers contents such as `:result`, `:can`, and `:config` from usage, rather than requiring authors to pre-populate them.

A config is a name and a value from that metadata. This is a source of order, not a sequence of steps:

| ASCII | Unicode |
| --- | --- |
| `config(?name, ?value) :- true ^:config ?c, ?c ~ [?name, ?value]` | `config(?name, ?value) ← true ^:config ?c, ?c ~ [?name, ?value]` |

When the agent cannot infer what an inferred value would even be — for example, when usage does not determine an entry of `:config` — it asks the user for one. The answer is that value. Asking is how that inference is performed, not a licence to invent a value.

---

### rpl.14 — A delta is an SSA impulse; `++` yields the updated value

**Law.** Prefix `d_` / `Δ` denotes a delta. The spelling of that prefix, including `d_p`, is [rpl.md §5.8](../../docs/rpl/specification/rpl.md#58-deltas). A delta is an impulse, not a trace. Bare `F %: false` expands to `true :% (F %: false)` ([notation.md §1.9](../../docs/rpl/specification/notation.md#19-implicit-true)). Forming the delta binds a lexically scoped SSA variable to the delta fact `F`: `$_d_width :% (F %: false)`, expanding to `true :% ($_d_width :% (F %: false))`. The impulse is traced as an event and evaporates from active state at quiescence. `++` / `⊕` consumes that bound SSA delta variable and yields the updated value. On an aggregate, `++` updates the named slot or the aligned components and does not re-solve a type’s invariants until collapse. A failed collapse, including a type invariant that fails when the scalar is demanded, is a constraint failure reported as `%fail(?reason, ?explanation)`. An aggregate type’s own laws are not this rule.

**FOL reading.** *Comment.* The impulse is not Horn ([`linear`](linear.md)). Application is a function on terms.

**Surface.** `d_width`, `Δwidth`, `$_d_width :% ((d_width = 3) %: false)`, `?box ++ $_d_width`, `<width, height> ++ <$_d_width, $_d_height>`, `<width, height> ++ d_width = 3`, `?box ⊕ $_d_width`.

**Spec.** [rpl.md §3](../../docs/rpl/specification/rpl.md#3-variables), [rpl.md §5.8](../../docs/rpl/specification/rpl.md#58-deltas), [rpl.md §12.6](../../docs/rpl/specification/rpl.md#126-deltas-and-the-trace), [rpl.md §18.6](../../docs/rpl/specification/rpl.md#186-failure-modes), [notation.md §1.9](../../docs/rpl/specification/notation.md#19-implicit-true), [linear.md](../../docs/rpl/specification/logics/linear.md).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `measured(?box, ?next) :- ?box = <width, height>, $_d_width :% ((d_width = 1) %: false), ?next = ?box ++ $_d_width -: ?next ~ <?w, _>, ?w = 1` | `measured(?box, ?next) ← ?box = ⟪width, height⟫, $_Δwidth :% ((Δwidth = 1) %: false), ?next = ?box ⊕ $_Δwidth ⊨ ?next ~ ⟪?w, _⟫, ?w = 1` |

**Not.** `++` is not `union`. A delta is not a trace. The impulse of that delta is still traced, and it evaporates from active state at quiescence. An aggregate type states its invariants elsewhere. A warrant is specified in [`lrpl`](lrpl.md), not as an aggregate type of this layer.

---

### rpl.15 — Unknowns are values; `nil` is absence

**Law.** `nil` means no value, or absent. It does not mean unknown. `?_` is an anonymous unknown and `?_name` is a named unknown. Both unify. `?_` is independent at each occurrence. `?_name` co-refers within its graph, outside a rubric or a warrant. A graph is a value, and there are many of them. Inside a rubric, in a memo or a warrant, `?_name` is local to that rubric. In a warrant's binding map, it is local to that warrant. Across those boundaries, only `^:given` makes two unknowns the same. That graph is not Markdown heading scope and not `:scope`. Unknowns are values in facts, heads, and partial knowledge. Rule bodies stay written with `_` or `?x`. A fact or inner rule containing `?_` can satisfy a body only when that slot is not projected into the derived or outer head. A fact containing `?_name` can propagate into a derived or outer head and keeps the co-reference. `^:given` records what the unknown depends on and is its global identity across graph merges and rule expansions. Conflicting `:given` values on the same unknown fail unification or merge; they do not union. A `?_name` with no `^:given` alpha-renames across a merge or an expansion. `:scope` is written scope tracking and is not used for that identity.

**FOL reading.** *Comment.* An unknown is an unbound value that may still unify. `^:given` is a dependence annotation, not a new connective.

**Surface.** `?_`, `?_shelf`, `held(moby-dick, ?_shelf)`, `?_z ^:given <?x, ?y>`, `quote(q1, ?_author ^:given <q1, :author>)`.

**Spec.** [rpl.md §2](../../docs/rpl/specification/rpl.md#2-constants), [rpl.md §3](../../docs/rpl/specification/rpl.md#3-variables), [rpl.md §11](../../docs/rpl/specification/rpl.md#11-metadata), [rpl.md §12.5](../../docs/rpl/specification/rpl.md#125-traces-as-relations).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `hold(?title, ?shelf, ?_call) :- (shelve(?title, ?shelf, ?_call) :- locate(?title, ?shelf), ?_call ^:given <?title, ?shelf>)` | `hold(?title, ?shelf, ?_call) ← (shelve(?title, ?shelf, ?_call) ← locate(?title, ?shelf), ?_call ^:given ⟪?title, ?shelf⟫)` |

**Not.** `nil` is not an unknown. `?_` does not propagate into a derived or outer head. `:scope` is not the hygiene key for an unknown. Conflicting `:given` values do not union.

---

### rpl.16 — `$_` and `$_name` are lexical SSA variables

**Law.** `$_` is an anonymous SSA variable. `$_name` and `$_d_width` are named SSA variables. Each is bound once and never mutated in place. Inside a rule, the variable is scoped to that rule. At the head of a standalone statement, it binds to the enclosing `#` / `--` lexical block ([`rpl-source.3`](source/rpl.md)). A delta binds such a variable (rpl.14).

**FOL reading.** *Comment.* SSA is a binding discipline, not a new connective.

**Surface.** `$_`, `$_name`, `$_d_width`, `$_d_width :% (d_width = 3) %: false`.

**Spec.** [rpl.md §3](../../docs/rpl/specification/rpl.md#3-variables), [rpl.md §5.8](../../docs/rpl/specification/rpl.md#58-deltas), [rpl.md §17.5](../../docs/rpl/specification/rpl.md#175-scope-and---).

**Example.**

| ASCII | Unicode |
| --- | --- |
| `widened(?box, ?next) :- ?box = <width, height>, $_d_width :% (d_width = 3) %: false, ?next = ?box ++ $_d_width` | `widened(?box, ?next) ← ?box = ⟪width, height⟫, $_Δwidth :% (Δwidth = 3) %: false, ?next = ?box ⊕ $_Δwidth` |

**Not.** `$_d_width` is not an async var, a wildcard, or an unknown. A second binding of the same SSA variable in the same scope is ill-formed.

---

### rpl.17 — A multi-line statement ends with `.`

**Law.** A multi-line statement ends with `.`. The writing rule is [notation.md §1.7](../../docs/rpl/specification/notation.md#17-multi-line-statements).

**FOL reading.** *Comment.* Line layout, not a new connective.

**Surface.** A continued line ends with `:-`, `,`, `;`, `|`, or another clause-splitting mark. The finished multi-line statement ends with `.`.

**Spec.** [notation.md §1.7](../../docs/rpl/specification/notation.md#17-multi-line-statements).

**Example.**

| ASCII | Unicode |
| --- | --- |
| <code>counted(?n, ?next) :-<br>  ?n = 3,<br>  ?next = ?n + 1.</code> | <code>counted(?n, ?next) ←<br>  ?n = 3,<br>  ?next = ?n + 1.</code> |

**Not.** A single-line statement does not end with `.`.
