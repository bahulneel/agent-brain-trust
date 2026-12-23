# RPL/n — Formal Specification

RPL/n is two separate, orthogonal languages used together. Nucleus is
for execution. RPL is for belief. Neither encodes the other.

This document defines only that pairing. Base definitions are as
specified in [rpl.md](rpl.md). Lazy evaluation, memos, warrants, and
related properties of traces are as specified in [lrpl.md](lrpl.md).
This document does not restate them.

Nucleus is described at
[https://github.com/michaelwhitford/nucleus](https://github.com/michaelwhitford/nucleus)
(README, EBNF, COMPILER, LAMBDA-COMPILER). Nucleus is AGPL. This
repository is MIT. This document describes the pairing and links to
Nucleus. It does not incorporate Nucleus text.

---

## 1. Overview

Nucleus is an execution language for modelling cognition. It is not a
checker.

RPL is the belief language. Atoms, predicate symbols, terms, literals,
clauses, and constants are as in [rpl.md §9](rpl.md#9-relations) and
[rpl.md §10](rpl.md#10-rules-and-implication).

The two languages meet in two places only, and only what crosses there
has to be compatible:

1. RPL is Nucleus's knowledge base. Nucleus queries it.
2. RPL's async relations are where Nucleus surfaces from RPL's side
   ([rpl.md §13](rpl.md#13-async-variables)).

A symbol that appears in both languages does not matter unless it
crosses at one of those two places.

---

## 2. Worlds

Nucleus sees belief through contextual queries. Each query runs against
one or more worlds.

A world can match any subgraph of the belief graph. A modal world, a
time frame, and plain `now` are all worlds.

A world is built by narrowing, step by step, in RPL's own logic or in
plain text. Plain text is for a world that is hard to describe in logic
and easy to describe in English. The agent's understanding is at work
in that step. A plain-text step is a step of the same kind as a step
in logic.

Because the world is chosen outside the query, the query itself needs
only first-order or second-order logic.

A warrant is the constraint on which worlds a trace applies in
([lrpl.md §4](lrpl.md#4-warrants)). A modal place is
[logics.md §3](logics.md#3-additional-logic-b-modal). `now` as a time
reference is [rpl.md §5.4](rpl.md#54-temporal-operators).

---

## 3. Query forms

The query forms are exactly these:

```
query(select, where, in: [W...])
join(select, on: { where: [W...] })
diff(select, where, in-src, in-dst)
```

`select` comes first in every form and is the lvars that act as the
head. `where` is the query. `in` is the world or worlds.

In `query`, several worlds mean union: an answer that holds in any of
them.

In `join`, each query is paired with a list of worlds and must hold in
all of them, and the `select` lvars are the joint head of all the
queries.

`diff` is one query against exactly two worlds and gives three sets:
answers only in `in-src`, answers only in `in-dst`, and answers in both.

---

## 4. Answers

RPL thinks in bindings, not values. An answer is a set of bindings for
the `select` lvars.

RPL/n fixes no result format. It relies on RPL's existing loose
treatment of results ([rpl.md §15.9](rpl.md#159-rpl-shell-mode-user-message-convention)).

---

## 5. The hook from RPL into Nucleus

The hook from RPL into Nucleus is one closed general form:

```
async(label, binding: {lvars: val}, world)
```

Nucleus defines a multimethod. This form dispatches on `label` to an
explicit method for that label, with a default method for labels it
does not know. The form RPL depends on stays closed and can always
fall back. The set of methods stays open.

Dispatch sites compose over several sources.

An async relation is [rpl.md §13](rpl.md#13-async-variables). Resolution
of an async var is a trace ([rpl.md §13.3](rpl.md#133-resolution-as-grounded-constraint)).

---

## 6. Sources

A source is a fact like any other. Acquiring one is an action of the
agent, recorded as a trace, so it takes part in reasoning
([rpl.md §12](rpl.md#12-constraints-and-tracing)).

The sources active at a point are therefore also a world. Two sources
that disagree are a matter of which world applies.

Facts from a conversation may be contingent on sources, and sources on
conversation facts, in any combination.

---

## 7. Actions and traces

Any action Nucleus takes becomes belief once it is recorded as a trace
([rpl.md §12](rpl.md#12-constraints-and-tracing)). The trace is not a
special async mechanism. Async is one use of it.

---

## 8. Worked example

The dialogue below is a simulated trace. In this example `;` stands in
for SEP ([rpl.md §12.3](rpl.md#123-trace-format)) and is not the
activation token of [rpl.md §16](rpl.md#16-activation--abductives).
The same traces may be written in the sentence form of
[rpl.md §12.3](rpl.md#123-trace-format).

User (rules):

```rpl
needs-water(?bed) :-
  bed(?bed),
  moisture(?bed, ?level),
  ?level < 30.
```

User (facts):

```rpl
bed("north")
bed("south")
```

User: Which beds need water?

The request creates a goal.

System:

```
true;{};%which-beds(?bed) :- needs-water(?bed)
```

The same goal as a sentence trace:

```
%which-beds(?bed) :- needs-water(?bed) -: true
```

`needs-water(?bed)` needs `moisture(?bed, ?level)`. No moisture fact is
in memory. Moisture is a deduced position, so the async relation is
`moisture(?bed, $level)` ([rpl.md §13](rpl.md#13-async-variables)).
That async relation hands the work to Nucleus.

The hook is `async(label, binding: {lvars: val}, world)`. The third
argument is a world. The example stops at that argument. The result as
a trace, and the query form that follows, both need a written world.

---

## 9. Related documents

- [rpl.md](rpl.md) — base normative specification
- [lrpl.md](lrpl.md) — lazy extension; warrants, memos, and other
  properties of traces
- [logics.md](logics.md) — additional logics, including modal places
- [Nucleus](https://github.com/michaelwhitford/nucleus) — execution
  language (AGPL)
