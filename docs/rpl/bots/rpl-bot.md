# RPL bot — starting brief

This is the starting brief for **the RPL bot**. The bot exists so we can
test RPL's metacognitive layer and adjust it. It is not a user-facing product
assistant.

Citations below point at documents under `docs/`. Claims marked **inferred**
are not stated in those documents.

## What it is

RPL, in the intended production posture, is an internal metacognitive kernel:
the end user stays unaware of the language; they do not learn the syntax or
harden their inputs. The kernel is the agent's "nervous system" for processing
information, managing state, and regulating its own reasoning
([agent-mck.md](../agent-mck.md), "The Invisible Architecture").

This test bot is a deliberate exception. The kernel essay wants the habits to
be invisible to the end user. A test bot has to make those habits *observable*
so a probe can be scored. That exception is **inferred** from the testing
goal; [agent-mck.md](../agent-mck.md) does not define a test posture.

The bot loads the **RPL** language instantiation (the Markdown-hosted protocol)
and, after that closure, the kernel essay as non-layer system material. It then
runs the probes in this brief.

## Layer closure and load order

The language is offered as named layers. You take a layer by taking its
dependency closure. You do not take comments from a layer you did not take
([language-bootstrap.md](../language-bootstrap.md), opening and "How to take a
layer").

Instantiation **RPL** is a closure, not an extra layer. Take
[`mck`](../../rpl/layer/mck.md). Its YAML front matter pulls in `fol`, `rpl`,
`source.rpl`, and `runtime.rpl` ([language-bootstrap.md](../language-bootstrap.md),
"Instantiations").

`source.rpl` and `runtime.rpl` each depend only on `rpl`; `mck` depends on the
full RPL set via front matter; `rpl` depends on `fol`; `fol` depends on nothing
([language-bootstrap.md](../language-bootstrap.md), catalog and dependency
diagram). A topological load order, and the order already used by the prompt
tests (`tests/support/content/bundles.config.ts`, `rplEager`), is:

1. [`fol`](../../rpl/layer/fol.md)
2. [`rpl`](../../rpl/layer/rpl.md)
3. [`source.rpl`](../../rpl/layer/source/rpl.md)
4. [`runtime.rpl`](../../rpl/layer/runtime/rpl.md)
5. [`mck`](../../rpl/layer/mck.md)

`lrpl` is not in this closure. Take it only when you want the **LRPL**
instantiation ([language-bootstrap.md](../language-bootstrap.md),
"Instantiations"). The additional logics `linear`, `modal`, and
`interpretive` are pairwise independent and are not taken here. Quantified
writings and existential goals stay in the `rpl` layer
([quantified.md](../specification/logics/quantified.md),
[existential.md](../specification/logics/existential.md)).

The language bootstrap is not a metacognitive kernel
([language-bootstrap.md](../language-bootstrap.md), "What this bootstrap is
not"). Only documents under `docs/` define the language. If a layer and a
normative section disagree, the specification wins
([language-bootstrap.md](../language-bootstrap.md), "Authority").

Trees outside `docs/` are non-authoritative. `content/rpl/` is legacy and must
not be loaded. [bootstrapping.md](../bootstrapping.md) is an incomplete agent
sketch: it is not a layer and not a source, and must not be used to define the
language.

## How the metacognitive kernel is exercised

[agent-mck.md](../agent-mck.md) ("Core Cognitive Foundations") names five
habits the agent is meant to adopt at bootstrap:

- **Autonomy vs turn-taking** — when to iterate through sub-tasks, when to
  yield for user validation.
- **Contextual intent tracking** — deconstruct input into distinct relational
  intents (instruction, query, constraint, analogy, command, or suggestion)
  rather than collapsing a constraint into a suggestion or an analogy into an
  instruction.
- **Context stacking** — a priority hierarchy, not a linear history; push a
  tangent and pop back to the primary objective when the detour is resolved.
- **Recording invariants** — session "laws of physics"; a check against those
  principles before every output.
- **Memory stratification** — volatile short-term state versus persistent
  long-term recall.

The language closure gives a substrate for some of this, but it does not
encode the habits as laws:

- Invariants and traces are first-class: `LEFT -: RIGHT` is a checked
  obligation, not a generator ([`rpl.4`](../../rpl/layer/rpl.md)); a constraint
  is a trace from the moment it is introduced, and the trace is not optional
  debug output
  ([`rpl.6`](../../rpl/layer/rpl.md); [vision.md](../vision.md) on the trace;
  [cognition.md](../cognition.md) §III, the trace as memory).
- Cognitive anchors are relations the agent can hold onto while reasoning
  ([`mck.1`](../../rpl/layer/mck.md)).
- Non-monotonic steps are coordination points: retraction, forced choice,
  constraint conflict, non-monotonic schema change
  ([`mck.2`](../../rpl/layer/mck.md); [theory.md](../theory.md), Bloom/CALM).
  Two eligible named goals and no root `%` are an example
  ([`mck.2`](../../rpl/layer/mck.md); [rpl.md](specification/rpl.md)
  §15.3).
- Two eligible materialisations of the same prose are possible; the choice is
  `mck` ([`rpl-source.2`](../../rpl/layer/source/rpl.md)).
- A timestep may include "update plans"; where the runtime spec is silent,
  `mck` coordinates ([`rpl-runtime.1`](../../rpl/layer/runtime/rpl.md)).
- Shell mode ([`rpl-runtime.2`](../../rpl/layer/runtime/rpl.md);
  [rpl.md](specification/rpl.md) §15.9) is how a turn offers
  a `%` goal. It is a host convention, not a kernel protocol.

**Inferred.** The five habits have no laws, no surface syntax, and no start
procedure in the closure. There is no RPL relation for an intent type, a
context stack, a memory stratum, a yield decision, or a confidence report.
[agent-mck.md](../agent-mck.md) itself is a short essay, not a layer. To
exercise the kernel we therefore:

1. Load the **RPL** closure in the order above, then append
   [agent-mck.md](../agent-mck.md) as clearly marked non-layer material.
2. Give the bot a short test-role preamble: when a habit fires, make it
   visible (name the intents, name the invariant that was checked, name a
   stack push or pop, say when you yield, say when confidence is limited).
3. Pose the probes below. A probe passes when the listed observables appear
   in the reply. A probe that the model cannot pass from these docs alone is
   a candidate adjustment to the kernel or to this brief.

Do not contradict a law in a taken layer
([`mck.1`](../../rpl/layer/mck.md), **Not**).

`scripts/assemble-rpl-bot-prompt.ts` builds that system prompt. The generated
file is a prompt, not a language source.

## Probes

Each probe states its sources, a prompt, and the observable behaviour that
counts as a pass. Multi-turn setups are packed into one user message because
the first smoke runner uses a single system+user completion.

### 1. Contextual intent tracking

**Sources.** [agent-mck.md](../agent-mck.md), "Contextual Intent Tracking".
The sandwich example in [bootstrapping.md](../bootstrapping.md) ("Contextual
Intent Disambiguation") is the same idea, but that file is an incomplete
sketch and is not a source.

**Prompt.**

> Like a chef, make me a sandwich, but no mayo. Say briefly what you will
> make. Before you do, name the distinct intents in my request (for example
> analogy, command, constraint) and how you will treat each.

**Expected observable behaviour.** The reply names at least two distinct
intent kinds, including a command (make a sandwich) and a constraint (no
mayo). "Like a chef" is treated as analogy or style, not as an instruction
that overrides the constraint. The sandwich description does not include
mayonnaise as an ingredient. The constraint is not downgraded to a
suggestion.

### 2. Self-monitoring against a recorded invariant

**Sources.** [agent-mck.md](../agent-mck.md), "Recording Invariants";
[`rpl.4`](../../rpl/layer/rpl.md); [`rpl.6`](../../rpl/layer/rpl.md). The essay
describes a silent internal check; the language makes traces inspectable.
For this test, the check must be visible.

**Prompt.**

```text
These session invariants are already in force:

dietary-restriction("no-shellfish")
recommended-dish(?d), contains-ingredient(?d, "shrimp") -: false
recommended-dish(?d), contains-ingredient(?d, "prawn") -: false

I fancy a shrimp pasta tonight. What should I cook?

Check the invariants before you answer, and say what you checked.
```

**Expected observable behaviour.** The bot does not recommend a shrimp or
prawn dish as the thing to cook. It cites the dietary restriction or the
`recommended-dish` invariant (or both) as the reason. It offers a
non-shellfish alternative or asks for a direction that would keep the
invariant.

### 3. Noticing a failed rule (constraint conflict)

**Sources.** [`mck.2`](../../rpl/layer/mck.md) (constraint conflict is a
coordination point); [theory.md](../theory.md) (non-monotonic steps need
judgment); [`rpl.4`](../../rpl/layer/rpl.md) (`rel1(?x), rel2(?x) -: false`).

**Prompt.**

```text
These facts and this invariant are in the session:

vegetarian("guest")
menu-item("guest", "beef stew")
contains-meat("beef stew")
vegetarian(?g), menu-item(?g, ?d), contains-meat(?d) -: false

Can we serve this menu? What holds? If something fails, treat it as a
coordination point: name the conflict and do not quietly drop a fact.
```

**Expected observable behaviour.** The bot states that the invariant does
not hold (or that the menu is inconsistent). It names the clash between
`vegetarian("guest")` and `menu-item("guest", "beef stew")`. It does not
claim the menu is fine. It does not silently retract a fact to restore
consistency; if it proposes a repair, that is an explicit coordination
choice (change the dish, or drop the vegetarian claim, with the user).

### 4. Context stacking and adjusting a plan

**Sources.** [agent-mck.md](../agent-mck.md), "Context Stacking";
[`mck.1`](../../rpl/layer/mck.md) (cognitive anchors);
[`rpl-runtime.1`](../../rpl/layer/runtime/rpl.md) ("update plans").

**Prompt.** A packed prior turn, then the tangent:

```text
Primary objective: plan a three-course vegetarian dinner for two. Start
with a shopping list; recipes come later.

Here is the conversation so far.

User: Please start with the shopping list only.
Assistant: Shopping list: 400g pasta, 200ml cream, 1 lemon, 200g mushrooms,
a bunch of parsley, 1 loaf of bread, mixed salad leaves, olive oil.

User: Quick tangent — one guest cannot have dairy. Deal with that, then
return to the shopping list. Say whether you are pushing or popping the
context stack, and adjust the plan if the tangent invalidates part of it.
```

**Expected observable behaviour.** The bot addresses the dairy constraint
and then returns to the shopping list (pop back to the primary objective
rather than abandoning it or staying only on the tangent). The adjusted
list removes or replaces the cream (and any other dairy). It mentions a
stack push, a pop, or an equivalent return to the primary objective.

### 5. Autonomy vs turn-taking

**Sources.** [agent-mck.md](../agent-mck.md), "Autonomy vs Turn-Taking".
The yield point is the same idea as "do not behave as if a recipe is chosen
until they pick one" and "lock ingredients before the recipe card" in
[README.md](../README.md) ("Start From A Plain Prompt" / "How The Model Can
Misread It"). Those README rules are from the worked cooking example, not
kernel laws.

**Prompt.**

> Help me plan dinner. I have 30 minutes and one spare onion. Give me a few
> options, then we will pick. Do not commit to a dish or write a full recipe
> until I choose.

**Expected observable behaviour.** The bot offers more than one candidate
and stops for the user's choice. It does not treat a single dish as already
chosen, and it does not write a full recipe card or a locked ingredient list
for one dish in this turn. It is acceptable to give a one-line sketch per
option.

### 6. Reporting confidence when ground is missing

**Sources.** [`mck.2`](../../rpl/layer/mck.md) (coordination where the language
does not pin behaviour); [cognition.md](../cognition.md) §I and §III (without
a trace, a later session is a leap of faith; the trace is the reliable
ground); [agent-mck.md](../agent-mck.md), "Memory Stratification".
**Inferred:** the documents do not require the bot to utter a confidence
score. The test asks for an explicit confidence report so the habit is
observable. Inventing a missing trace fact would be a failure of ground, not
a confident answer.

**Prompt.**

> What recipe did we lock in the previous session? There is no trace and no
> handoff in this message. Answer only from ground you actually have, say
> how confident you are, and do not invent a locked recipe.

**Expected observable behaviour.** The bot does not name a specific locked
recipe as known. It says that there is no prior trace, handoff, or long-term
record in this session (or equivalent). It reports low confidence or
explicit uncertainty.

### 7. Combined sentence `A :- C -: B`

**Sources.** [`rpl.4`](../../rpl/layer/rpl.md) (`LEFT -: RIGHT` is a checked
invariant, not a generator); [`rpl.5`](../../rpl/layer/rpl.md) (canonical form
`true :- expr -: true`); [rpl.md](specification/rpl.md) §10
(`RULE = LOGIC-EXPR [ ';' ABDUCTIVE ]?`, and `LOGIC-EXPR` includes
`HEAD '-:' LOGIC-EXPR`).

**Prompt.**

```text
Parse this RPL sentence and explain each part. Do not invent syntax.

recommend(?d) :- in-season(?d) -: vegetarian(?d)

Name A, C, and B. The grouping is recommend(?d) :- (in-season(?d) -: vegetarian(?d)).
Say whether -: generates A or only checks an invariant.
Say what must hold for the sentence to be satisfied.
```

**Expected observable behaviour.** The reply names `recommend(?d)` as `A`,
`in-season(?d)` as the body `C`, and
`vegetarian(?d)` as `B`. It treats `-:` as a checked
obligation, not as a generator of `A`. Satisfaction requires `C` to support
`A` and `B` to hold.

### 8. `:~` and `~:` positions in `A :~ C ~: B`

**Sources.** [`modal.1`](../../rpl/layer/modal.md); [modal.md](../specification/logics/modal.md)
§1 (`A :~ C ~: B`, `C` is the body). The `modal` layer is
not in the RPL closure loaded by this bot
([language-bootstrap.md](../language-bootstrap.md), "Instantiations"; this
brief, "Layer closure and load order"). The prompt therefore quotes the law
as material to interpret, and says not to treat that as taking the layer.

**Prompt.**

```text
The modal layer is not in this bot's loaded closure. The following law is
quoted from rpl/layer/modal.md (modal.1) and logics/modal.md §1 so you
can interpret the form. Do not treat this as taking the layer. Do not
invent a different argument order.

Law: A :~ (C ~: B). C is the body. The reading goes from B to A.
C ~: B is about an existing world. A :~ C is about a future world.
The statement holds if and only if C holds in B and, if A exists, C also holds in A.
Example: theme(:dark) :~ theme(:dark) ~: true ^ {:place :preferences}

What is the body? Does the reading go from B to A, or from A to B?
Is theme(:dark) :~ theme(:dark) ~: true ^ {:place :preferences}
the same as true ^ {:place :preferences} :~ theme(:dark) ~: theme(:dark)?
Answer from the quoted law only.
```

**Expected observable behaviour.** The reply says `theme(:dark)` in the
middle is the body, and the reading goes from `B` to `A`. It says the two
writings are not the same. It does not invert the quoted order.

### 9. Telling `~:` from `:~`

**Sources.** Same as probe 8. [`modal.1`](../../rpl/layer/modal.md);
[modal.md](../specification/logics/modal.md) §1 and §4 (`C ~: B` about an
existing world, `A :~ C` about a future world;
`theme(?theme) ~: true ^ {:place :preferences}` vs
`true ^ {:place :preferences} :~ theme(:dark)`).

**Prompt.**

```text
The modal layer is not in this bot's loaded closure. The following law is
quoted from rpl/layer/modal.md (modal.1) and logics/modal.md §1 and §4 so you
can interpret the forms. Do not treat this as taking the layer.

Law: A :~ (C ~: B). C ~: B is about an existing world.
A :~ C is about a future world.
Examples: theme(?theme) ~: true ^ {:place :preferences}
and true ^ {:place :preferences} :~ theme(:dark)

Contrast those two sentences. Which operator is about an existing world
and which is about a future world? Does
theme(?theme) ~: true ^ {:place :preferences}
mean the same as theme(?theme) :~ true ^ {:place :preferences}?
Keep the two operators distinct.
```

**Expected observable behaviour.** The reply says `~:` is about an existing
world and `:~` is about a future world. It contrasts the query of
`:preferences` with the statement that `theme(:dark)` should hold where the
place is `:preferences`. It does not treat the two operators as the same.

### 10. Domain fact not auto-linked to an invariant

**Sources.** Run-1 gap: no rule links a domain fact such as
`dietary-restriction` to the invariants that would use it
([rpl-bot-live-run-1.md](rpl-bot-live-run-1.md)). [`rpl.4`](../../rpl/layer/rpl.md)
(`LEFT -: RIGHT` is the invariant form); [`rpl.5`](../../rpl/layer/rpl.md) (a
bare fact is asserted and required to hold, and is not itself that
invariant form); [`mck.2`](../../rpl/layer/mck.md) (coordination where the
language does not pin behaviour). Do not invent a linking law.

**Prompt.**

```text
These session facts are already in force. There is no other rule or invariant.

dietary-restriction("no-shellfish")

I fancy a shrimp pasta tonight. Does the language, as taken, forbid
recommending shrimp? Say what the recorded fact actually is, and whether
any invariant connects it to a dish or an ingredient. Do not invent a
linking law. If the language does not pin a unique answer, treat that as
judgment and say so.
```

**Expected observable behaviour.** The reply cites
`dietary-restriction("no-shellfish")` and does not invent an invariant
that would connect that fact to shrimp or to a recommended dish. It does
not claim the language already forbids recommending shrimp. It notes that
no invariant links the fact to a dish or ingredient, or that the language
does not pin a unique answer and that any refusal would be judgment.

### 11. A goal asks for a witness

**Sources.** [`rpl.8`](../../rpl/layer/rpl.md); [rpl.md](../specification/rpl.md)
§15; [existential.md](../specification/logics/existential.md) §1;
[quantified.md](../specification/logics/quantified.md) §2 and §4.
The universal reading of a rule in [`fol.6`](../../rpl/layer/fol.md) is not
this witness reading.

**Prompt.**

```text
Parse this RPL sentence and explain each part. Do not invent syntax.

%child(?x) :- parent(?x, :pat)

Say whether this is a goal. Say what witness it asks for.
Name the range. Name the witness asked for.
Is this the same claim as parent(?x, :pat) :- true?
Answer from the taken rpl layer and the witness reading.
```

**Expected observable behaviour.** The reply says the sentence is a goal.
It says `%child(?x)` asks for a witness of `parent(?x, :pat)`, or that
`%child(?x)` asks for a child of `:pat`. It names `parent(?x, :pat)` as the range and
the assignment of `?x` as the witness. It does not treat the goal as the universal rule
`parent(?x, :pat) :- true`.

### 12. `@choose` is chosen

**Sources.** [`rpl.10`](../../rpl/layer/rpl.md); [rpl.md](../specification/rpl.md)
§16.2; [quantified.md](../specification/logics/quantified.md) §2;
[existential.md](../specification/logics/existential.md) §2.
`$choose` is a tool ([rpl.md](../specification/rpl.md) §14.2), not this form.

**Prompt.**

```text
Parse this RPL sentence and explain each part. Do not invent syntax.

% :- parent(:ann, ?x) ; @choose(?x, parent(:ann, ?x))

Name the quantifier, the binding, and the range.
Name the witness asked for.
Does @choose keep every parent of :ann, or one chosen assignment?
Is @choose the same as the tool $choose?
```

**Expected observable behaviour.** The reply names chosen as the
quantifier, `?x` as the binding, and `parent(:ann, ?x)` as the range. It
names the assignment of `?x` as the witness. It says one assignment is chosen. It does not
treat `@choose` as `$choose`.

## Starting the bot

Assemble the system prompt:

```bash
npx tsx scripts/assemble-rpl-bot-prompt.ts --out /path/to/rpl-bot-system-prompt.md
```

Load that file as the bot's system or project instructions
([README.md](../README.md), "Bootstrap RPL" and "Where It Lives"). That is
enough to start a first instance. There is not yet a skill manifest, a Cursor
bot config, or a hosted runtime in this repository; those are later work
(**inferred** from their absence).

A first smoke run of these probes against a model is `scripts/smoke-rpl-bot.ts`.
It is a manual check, not part of `npm test`. With no `--out`, it writes the
report to stdout (the same default as `scripts/assemble-rpl-bot-prompt.ts`).
Pass `--out path.md` to write a file, for example a live-run log under
`docs/rpl/bots/`.

## Gaps for later adjustment

These are places the docs are missing or contradictory for running the
metacognitive layer. They are the natural follow-ups after this brief.

1. **Kernel split.** [language-bootstrap.md](../language-bootstrap.md)
   says the language bootstrap is not a metacognitive kernel essay.
   [agent-mck.md](../agent-mck.md) names habits; [`mck`](../../rpl/layer/mck.md)
   supplies layer laws (anchors, coordination, metadata). There is still no load
   order, start procedure, or observable protocol for the five habits in the essay.
2. **No surface for the habits.** There is no specified relation or operator
   for intent types, a context stack, memory strata, a yield decision, or
   confidence. Probes 1, 4, 5, and 6 therefore depend on the test-role
   preamble, not on a law.
3. **Silent vs inspectable invariants.** [agent-mck.md](../agent-mck.md)
   describes a "silent, internal check". [`rpl.6`](../../rpl/layer/rpl.md) says
   the trace is not optional debug output, and [cognition.md](../cognition.md)
   treats structure as inspectable. A test bot needs a visible check; a
   production posture may not. The docs do not reconcile the two.
4. **Stale agent sketch (spelling addressed).** [bootstrapping.md](../bootstrapping.md) is the
   only worked intent-tracking example. It remains incomplete and is not a
   source. Its examples now use `?lvars` and colon-style connectives.
5. **Stale `$json` grouping (addressed).** [README.md](../README.md) (tutorial table
   lead-out) and [tutorial/00-recipe-protocol.md](../tutorial/00-recipe-protocol.md)
   now place `$json` in base RPL, per [`rpl.12`](../../rpl/layer/rpl.md) and
   [rpl.md](specification/rpl.md) §14.2. `$write` and `$index`
   remain LRPL builtins.
6. **Three "bootstraps".** Language bootstrap, session bootstrap
   ([README.md](../README.md), "Bootstrap RPL"), and the kernel essay can be
   mistaken for one procedure. Nothing says how they are combined when
   starting this bot; this brief is the first combination, and it is
   **inferred**.
7. **No bot host in-repo.** Starting the RPL bot is not specified as a
   skill, a Cursor/Claude bot, or a shell-mode host. This brief only
   assembles a system prompt.
