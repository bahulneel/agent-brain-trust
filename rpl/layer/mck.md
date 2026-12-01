---
layer:
  fol: true
  rpl: true
  source: true
  runtime: true
  modal: modal.md
  lrpl: lrpl.md
---

# Layer `mck`

**Provides.** Cognitive anchors, coordination points, and metacognitive surfaces: intents, constraint reach, conversation frames, corrections, posture, confidence, initiative, capabilities, and long-term ground. No new connectives beyond what taken layers already supply (`-:`, `~:`, `@:`, tools).

**Depends on.** [`fol`](fol.md), [`rpl`](rpl.md), [`modal`](modal.md), [`lrpl`](lrpl.md), [`source.rpl`](source/rpl.md), [`runtime.rpl`](runtime/rpl.md) (declared in front matter).

**Not provided.** Agent habits as prose, planning policies, axiomatised interpretations of programs, a domain ontology, host start procedures, or new `fol` / `rpl` connectives. McK supplies mechanisms for consistency and structured thinking only.

Relations in taken layers are **cognitive anchors**: fixed points the agent's thinking can hold onto, such as a belief, a constraint, a world, or a decision. The agent does the thinking; McK only supplies the anchors.

Rules state what holds. They do not prescribe try-order, fallbacks, or instance ids. Instances are traces; rules are metadata; laws are cited as `mck.N`.

---

### mck.1 — Cognitive anchors

**Law.** *Comment.* Facts, invariants, grounded witnesses, and coordination outcomes are anchors. The agent may reason freely, but it must not contradict a law in a taken layer.

**FOL reading.** None beyond taken `fol` and `rpl`.

**Surface.** Existing relation and trace forms only.

**Spec.** [agent-mck.md](../../docs/rpl/agent-mck.md); [cognition.md](../../docs/rpl/cognition.md).

**Example.**

```rpl
deadline("report", "fri") -: submitted("report")
```

The deadline trace anchors what must hold; the agent plans how to meet it.

**Not.** A new anchor type or operator.

---

### mck.2 — Coordination points

**Law.** *Comment.* Non-monotonic steps are coordination: retraction, forced choice, constraint conflict, non-monotonic schema change, and — if [`lrpl`](lrpl.md) is taken — lazy entry and forced realisation.

**FOL reading.** These are exactly the steps `fol.9` does not decide.

**Surface.** `-: false` and host choices. No extra operator.

**Spec.** [theory.md](../../docs/rpl/theory.md); [agent-mck.md](../../docs/rpl/agent-mck.md).

**Example.** Two eligible named goals and no root `%` ([rpl.md §15.3](../../docs/rpl/specification/rpl.md#153-named-goals-and-agent-choice)).

**Not.** A missing axiom of `rpl`. The split is deliberate.

---

### mck.3 — Metadata the agent cannot derive

**Law.** *Comment.* Attach metadata (`^`, `^^`, `:can`, `:pred`) only where the agent cannot derive purpose from patterns and usage. Do not pre-fill `:config` or `:result` when the agent can infer them.

**FOL reading.** None.

**Surface.** Existing metadata slots only ([rpl.md §11](../../docs/rpl/specification/rpl.md#11-metadata)).

**Spec.** [agent-mck.md](../../docs/rpl/agent-mck.md) (McK principle); [rpl.md §11](../../docs/rpl/specification/rpl.md#11-metadata).

**Example.**

```rpl
job(:nightly) ^:config {:retention ?days}
```

The relation name does not determine `:retention`; the agent asks the user, and the answer becomes `?days`.

**Not.** A requirement to attach metadata on every binding.

---

### mck.4 — Intents

**Law.** An utterance may carry several intents at once, each of one kind. A suggestion or an analogy that conflicts with a constraint is declined.

Kinds:

- `:command` — a request that the agent do or produce something.
- `:query` — a request for information, a recommendation, or a yes/no.
- `:constraint` — a hard bound on what is allowed.
- `:instruction` — a direction about manner, order, or the form of the reply.
- `:analogy` — a comparison or style cue: it changes how, not what is allowed.
- `:suggestion` — a preference, which may be declined.

**FOL reading.** *Comment.* A classification of input, plus one Horn rule.

**Surface.** `intent(?kind, ?content)`, `conflicts(?x, ?y)`, `declined(?x)`.

```rpl
declined(?s) :-
  (intent(:suggestion, ?s) | intent(:analogy, ?s)),
  intent(:constraint, ?c),
  conflicts(?s, ?c)
```

**Spec.** [agent-mck.md](../../docs/rpl/agent-mck.md) (Contextual Intent Tracking).

**Example.**

```rpl
intent(:command, :make_sandwich)
intent(:constraint, :no_mayonnaise)
intent(:analogy, :like_a_chef)
intent(:instruction, :say_what_you_will_make)
```

The analogy may shape preparation style. It does not introduce mayonnaise; an aioli that conflicts with the constraint is declined.

**Not.** A collapse of two kinds into one. An axiomatised reading of the utterance. `conflicts` is judgment.

---

### mck.5 — Reach

**Law.** A constraint rules out every item it reaches, and it reaches an item under another name. A recorded constraint therefore needs no separate link to an invariant: this rule is the link.

**FOL reading.** *Comment.* An invariant ([`rpl.4`](rpl.md)) and a transitive step.

**Surface.** `reply(?content)`, `contains(?content, ?item)`, `reaches(?constraint, ?item)`, `alias(?name, ?item)`; for scoped constraints, `active(?objective)` and `inside(?child, ?parent)` ([mck.6](#mck-6--frames)).

```rpl
reply(?r), contains(?r, ?item), intent(:constraint, ?c), reaches(?c, ?item) -: false

reply(?r), contains(?r, ?item), (intent(:constraint, ?c) ~: ?w), active(?a), (?a = ?w | inside(?a, ?w)), reaches(?c, ?item) -: false

reaches(?c, ?alias) :- reaches(?c, ?item), alias(?alias, ?item)
```

A constraint written with `~:` is checked only while `?w` is the active frame or an ancestor of it. A bare `intent(:constraint, ?c)` does not match a `~:`-scoped fact.

The agent asserts `reply(?content)` for a reply it has put forward. The invariant is a live check until it grounds ([rpl.md §12.2](../../docs/rpl/specification/rpl.md#122-constraint-tracing)); a violated check is `%fail` ([rpl.md §15.7](../../docs/rpl/specification/rpl.md#157-failure), [§18.6](../../docs/rpl/specification/rpl.md#186-coordination-after-failure)). A missing `contains` fact is not proof the reply is clean ([`fol.5`](fol.md)).

**Spec.** [agent-mck.md](../../docs/rpl/agent-mck.md); [`rpl.4`](rpl.md).

**Example.**

```rpl
intent(:constraint, :no_mayonnaise)
reaches(:no_mayonnaise, :mayonnaise)
alias(:aioli, :mayonnaise)
contains(:chicken_with_aioli, :aioli)
reply(:chicken_with_aioli)
```

`reaches(:no_mayonnaise, :aioli)` follows, so the reply violates the invariant and `%fail` results. A reach the agent can only guess, which would change the reply, is a guess ([mck.10](#mck-10--a-material-guess)).

**Not.** A food ontology. `reaches` and `alias` are judgment.

---

### mck.6 — Frames

**Law.** Work is a tree of frames, not a linear history. The base frame has parent `nil`. A tangent is a frame whose parent is the frame it interrupts. The active frame is a frame that is not resolved and whose children are all resolved. At most one frame is active. Which frame is active moves by retraction ([rpl.md §12.4](../../docs/rpl/specification/rpl.md#124-retraction)) and a new `active` fact, per instance. A frame has at most one parent, and the frames form a tree with no cycles.

A constraint that does not mention a frame is session-wide. A constraint scoped with `~:` holds only within that frame's world-view while the frame is active or nested inside it ([`modal.1`](modal.md)).

**FOL reading.** *Comment.* Session structure as invariants. There is no push or pop operator.

**Surface.** `frame(?objective, ?parent)`, `resolved(?objective)`, `active(?objective)`, `inside(?child, ?parent)`.

```rpl
active(?f) -: frame(?f, _)
active(?f), resolved(?f) -: false
active(?f), frame(?g, ?f) -: resolved(?g)
active(?f), active(?g) -: ?f = ?g
frame(?g, ?p), frame(?g, ?q) -: ?p = ?q
inside(?g, ?g) -: false
inside(?g, ?f) :- frame(?g, ?f), ?f != nil
inside(?g, ?f) :- frame(?g, ?h), inside(?h, ?f)
```

```rpl
intent(:constraint, :no_dairy)
intent(:constraint, :no_onions) ~: :dairy_detour
```

Resolving a frame changes which frame is active and nothing else. The base frame's `nil` is not a frame, so `inside` excludes it.

**Spec.** [agent-mck.md](../../docs/rpl/agent-mck.md) (Context Stacking); [`modal.1`](modal.md).

**Example.**

```rpl
frame(:dinner, nil)
frame(:dairy_detour, :dinner)
active(:dairy_detour)
intent(:constraint, :no_dairy)
intent(:constraint, :no_onions) ~: :dairy_detour
active(:dairy_detour) -: false
resolved(:dairy_detour)
active(:dinner)
```

The session-wide dairy constraint still applies after the tangent resolves. The onion constraint is scoped with `~:` and is not checked once `:dinner` is active again.

**Not.** A linear chat log treated as the stack. A rule that drops a constraint when a frame is resolved.

---

### mck.7 — Corrections

**Law.** A correction replaces exactly what it clearly replaces. When `replaces(?new, ?old)` holds, the retraction of what `?old` stood for ([rpl.md §12.4](../../docs/rpl/specification/rpl.md#124-retraction)) is licensed for that instance. Only that is licensed; everything else stays. A user's own correction does not require initiative passing; an agent-proposed retraction does ([mck.10](#mck-10--a-material-guess)).

**FOL reading.** *Comment.* Retraction is non-monotonic ([`fol.9`](fol.md)); it cannot be a standing invariant. The retraction is a trace asserted per instance.

**Surface.** `replaces(?new, ?old)`, `retraction(?fact)`.

```rpl
retraction(?fact) -: yield!
```

**Spec.** [agent-mck.md](../../docs/rpl/agent-mck.md); [lrpl.md §7.1](../../docs/rpl/specification/lrpl.md#71-long-term-memory).

**Example.**

```rpl
intent(:constraint, :budget_cap)
intent(:suggestion, :cheapest)
replaces(:comfort_first, :cheapest)
intent(:suggestion, :cheapest) -: false
```

The cap is not clearly replaced, so it holds.

**Not.** A rule that every correction wipes the session. A new retraction operator.

---

### mck.8 — Posture

**Law.** A session has a posture, `:test` or `:production`. The traces of invariant checks exist in both ([`rpl.6`](rpl.md)). In `:test` they may be written to chat ([rpl.md §14.2.1](../../docs/rpl/specification/rpl.md#1421-tool-metadata-patterns)); in `:production` they are inspectable structure and are not written unless the user asks. Confidence ([mck.9](#mck-9--confidence)) follows the same posture.

**FOL reading.** *Comment.* A host fact about what is shown, not a second meaning of `-:`.

**Surface.** `posture(:test)`, `posture(:production)`, `%checks`.

```rpl
posture(:test)
%checks :-
  posture(:test),
  (reply(?r), contains(?r, ?item), intent(:constraint, ?c), reaches(?c, ?item)) ^^ ?b,
  $json(?b)
```

The goal writes the bindings of the left side of the [mck.5](#mck-5--reach) invariant in the `^^ ?b, $json(?b)` form ([rpl.md §14.2.1 B](../../docs/rpl/specification/rpl.md#1421-tool-metadata-patterns)).

**Spec.** [agent-mck.md](../../docs/rpl/agent-mck.md) (The Invisible Architecture).

**Not.** A licence to skip the check, or the trace, in production.

---

### mck.9 — Confidence

**Law.** A claim may carry a confidence level.

- `:high` — read directly from present facts or a grounded invariant.
- `:medium` — depends on a named judgment (a reach, a default).
- `:low` or `:none` — needs ground that is absent ([mck.12](#mck-12--ground-about-earlier-sessions)).

**FOL reading.** *Comment.* A report about a claim. Not a probability, not a connective.

**Surface.** `confidence(?claim, ?level)`. Criteria are judgment.

**Spec.** [agent-mck.md](../../docs/rpl/agent-mck.md).

**Example.**

```rpl
confidence(locked(:recipe), :none)
confidence(reaches(:no_dairy, :bread), :medium)
```

**Not.** A numeric score. A substitute for the trace.

---

### mck.10 — A material guess

**Law.** If a value would change the outcome and the agent has only a guess for it, the initiative passes to the user. A *default* is a value the agent uses for a slot the user did not give; a *guess* is a default the agent has no ground for.

**FOL reading.** *Comment.* An obligation ([`rpl.4`](rpl.md)) whose right-hand side is `yield!`.

**Surface.** `guess(?slot, ?value)`, `changes(?slot, ?outcome)`, `yield!`, `$consult(?agent, ?prompt)`.

```rpl
guess(?slot, ?value), changes(?slot, ?outcome) -: yield!
```

Initiative passing uses `yield!`, built from `$consult` and `$generate`:

```rpl
$yield() :-
  $consult(:user, ?msg),
  ?msg = $generate("given where this yield sits and whatever method fits best, hand over what you think should be handed over, and interpret and act on the reply as you think is right")
```

`?person = yield!` binds the result the same way as `$yield() ^:result ?person` ([rpl.md §13.3](../../docs/rpl/specification/rpl.md#133-async-tool-results)). Interpretation of the reply lives in the generator prompt, not at the call site. `yield!` is not gated on a capability.

In `-: yield!` constraints, the yield is evaluated before the body literal they qualify; in `A :- B, yield!`, yielding is part of solving `B`. McK does not encode clarification as its own goal: handing back is a method pattern only.

**Spec.** [agent-mck.md](../../docs/rpl/agent-mck.md) (Autonomy vs Turn-Taking); [rpl.md §15.6](../../docs/rpl/specification/rpl.md#156-termination), [§18.5](../../docs/rpl/specification/rpl.md#185-user-decline-and-stop).

**Example.**

```rpl
guess(:filling, :chicken)
changes(:filling, :the_sandwich)
```

```rpl
options([& ?v]) :- candidate(?v)
%dinner(?dish) :-
  pick(?dish, ?options) :-
    options(?options),
    ?dish = yield!,
    ?dish in ?options
```

**Not.** A fixed number for "a few" options. A universal rule that every goal yields.

---

### mck.11 — Capabilities

**Law.** The agent has capabilities, stated as facts it can reason over. A method qualified with `-: can(…)` is established only where the capability holds. When `can(…)` is false, absent, or undetermined, the method is not established: not `%fail`, and nothing is concluded about the capability itself ([`fol.5`](fol.md)). A capability may follow from others.

Goals solve by methods in the double-implication shape ([rpl.md §10](../../docs/rpl/specification/rpl.md#10-rules-and-implication), [§16.6](../../docs/rpl/specification/rpl.md#166-htn-shaped-methods)):

```rpl
%goal(?x) :- method(?x, ?extra) :- body
```

The middle predicate names the method. The goal's arguments are what other rules refer to; a method may add an argument only if its body binds it.

**FOL reading.** *Comment.* Facts and Horn rules.

**Surface.** `can(?capability)`.

```rpl
can(:read)
can(:write)
can(:remember) :- can(:write), can(:read)

%remember(?fact) :- commit(?fact) :- $write(?fact, ".rpl/long-term.log") -: can(:write)
```

**Spec.** [lrpl.md §7](../../docs/rpl/specification/lrpl.md#7-session-persistence-rpl-memory-files-and-rplrc).

**Example.**

```rpl
% :- can(?c), $json(?c)
```

**Not.** A claim that a missing `can` fact means "cannot".

---

### mck.12 — Ground about earlier sessions

**Law.** Something said about an earlier session rests on long-term ground that is present: what the host's advertised reload brings in from the long-term log ([lrpl.md §7.3](../../docs/rpl/specification/lrpl.md#73-committing-ground-truth-long-term), [§5.4](../../docs/rpl/specification/lrpl.md#54-write)). Absence of such a record is not ground ([`fol.5`](fol.md)); residual memory of another chat is not a record.

**FOL reading.** *Comment.* A partition of what may be cited, reusing [lrpl.md §5.1](../../docs/rpl/specification/lrpl.md#51-index) and [§5.4](../../docs/rpl/specification/lrpl.md#54-write).

**Surface.** Uses facts reloaded from the log (for example `locked(?dish)`). Long-term reload is lazy ([lrpl.md §5.0](../../docs/rpl/specification/lrpl.md#50-lazy-index-and-read)).

```rpl
$index(".rpl/long-term.log") -: can(:read)
```

Rows become facts of the predicates they carry ([lrpl.md](../../docs/rpl/specification/lrpl.md)). A trace stratum written with `$write` is a valid `$index` source for a later stratum ([lrpl.md §5.4](../../docs/rpl/specification/lrpl.md#54-write)).

**Spec.** [agent-mck.md](../../docs/rpl/agent-mck.md) (Memory Stratification); [cognition.md](../../docs/rpl/cognition.md).

**Example.**

```rpl
locked(:recipe_a)
%recipe(?dish) :- recall(?dish) :- locked(?dish)
```

Where the log has no `locked` fact, `recall` does not hold and other methods of the goal still apply.

**Not.** A claim that model weights are a store. A substitute for the trace.

---

### mck.13 — Memory persistence

**Law.** McK adds no configuration beyond what [lrpl.md §7](../../docs/rpl/specification/lrpl.md#7-session-persistence-rpl-memory-files-and-rplrc) fixes. Laws [mck.11](#mck-11--capabilities) and [mck.12](#mck-12--ground-about-earlier-sessions) assume a host that may offer durable file output.

**FOL reading.** *Comment.* Host-defined paths and formats; normative split between append-only long-term ground and short-term intermediates.

**Surface.** `$write`, `$index`, paths under `.rpl` when the host implements file-backed memory.

**Spec.** [lrpl.md §7.1–7.6](../../docs/rpl/specification/lrpl.md#7-session-persistence-rpl-memory-files-and-rplrc).

Long-term memory is an append-only record of fully grounded facts, constraints, traces, and stable conclusions. Short-term stores hold intermediates (open invariants, memos, partial bindings). Hosts place artifacts under `.rpl` or an equivalent, read `.rplrc` for preferences and background knowledge at session start, and map durable commits through `$write`.

**Example.** See [mck.11](#mck-11--capabilities) and [mck.12](#mck-12--ground-about-earlier-sessions).

**Not.** Provisioning of stores on hosts without file output. Sharing one log across workspaces or users.