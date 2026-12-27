# RPL/n — Formal Specification

RPL/n is two separate, orthogonal languages used together. Nucleus is
for execution. RPL is for belief. Neither encodes the other.

This document defines only that pairing. Base definitions are as
specified in [rpl.md](rpl.md). Lazy evaluation, memos, warrants, and
related properties of traces are as specified in [lrpl.md](lrpl.md).
This document uses warrants as lrpl.md defines them. It does not
restate that delta.

Nucleus is described at
[https://github.com/michaelwhitford/nucleus](https://github.com/michaelwhitford/nucleus)
(README, EBNF, COMPILER, LAMBDA-COMPILER).

---

## 1. Overview

Nucleus is an execution language for modelling cognition.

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

RPL is text-driven, so memory exists only at rest, as written traces
([rpl.md §12](rpl.md#12-constraints-and-tracing)). A world is therefore
always all the traces whose warrants are mutually compatible.

Because memory is text at rest, where a trace is written matters. A
trace written in a chat is local to that chat. It can be duplicated, or
written directly to a file, so that it applies there too. A trace
carries provenance metadata, including `:file` and `:user`
([rpl.md §11](rpl.md#11-metadata), [rpl.md §12.3](rpl.md#123-trace-format)).

A chat, and a file, is a sequence of statements. Prose in that sequence
is ignored as RPL. To say something in RPL in that chat or file, a
statement is appended to the end. That chat or file's memory at rest is
its statements in order, and writing there is appending. A statement is
as [rpl.md §10](rpl.md#10-rules-and-implication): a multi-line
statement ends with `.`, and a single-line statement does not. A trace
entry is a statement, and ordering in the log is significant
([rpl.md §12.3](rpl.md#123-trace-format)). In RPL shell mode, a chat
message that ends with a goal treats the preceding lines as context
([rpl.md §15.9](rpl.md#159-rpl-shell-mode-user-message-convention)).

A Markdown document is parsed as a whole
([rpl.md §17](rpl.md#17-source-format)). Heading scope, a signature on
a heading, body prose, a fenced `rpl` block, and materialised prose
are that reading. The sequence of statements does not replace it.

A warrant is not a world. A warrant is the constraint on which worlds a
trace applies in. A trace applies in a world when that world logically
entails the trace's warrant ([lrpl.md §4](lrpl.md#4-warrants)). A trace
with no warrant applies in every world. A goal that makes no assumptions
needs no warrant, and applies to any world. Facts produced while
evaluating a goal share the warrant of the goal trace that produced
them.

Updating a warrant is writing new traces, which gives a new world at
rest. Choosing a binding forks the world
([lrpl.md §4](lrpl.md#4-warrants)).

A world can match any subgraph of the belief graph: the traces of that
subgraph whose warrants are mutually compatible. A modal world, a time
frame, and plain `now` are all worlds.

A world is built by narrowing, step by step, in RPL's own logic or in
plain text. Narrowing adds constraints to the warrants a world must be
compatible with. Plain text is for a world that is hard to describe in
logic and easy to describe in English. The agent's understanding is at
work in that step. A plain-text step is a step of the same kind as a
step in logic.

Choosing the world outside the query also helps reduce the many logics
to first-order or second-order logic.

A modal place is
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
queries. `where` in `on: { where: [W...] }` stands for a query. It is
not a literal key. Each key of `on` is a query. Its value is the list
of worlds that query must hold in.

```
join(select, on: { q1: [W1, W2], q2: [W3] })
```

`diff` is one query against exactly two worlds and gives three sets:
answers only in `in-src`, answers only in `in-dst`, and answers in both.

---

## 4. Answers

RPL thinks in bindings, not values. An answer is a set of bindings for
the `select` lvars.

A result coming back from Nucleus is matched with lvars in metadata,
as in Relational abstraction
([rpl.md §13.3](rpl.md#133-resolution-as-grounded-constraint)).

---

## 5. The hook from RPL into Nucleus

The hook from RPL into Nucleus is one closed general form:

```
async(label, binding: {lvars: val}, world)
```

Nucleus defines a multimethod. This form dispatches on `label` to an
explicit method for that label, with a default method for labels it
does not know. The method for a label has the explicit form
`rpl[label](world, ...lvars)`. The form RPL depends on stays closed
and can always fall back. The set of methods stays open.

Dispatch sites compose over several sources.

An async relation is [rpl.md §13](rpl.md#13-async-variables). Resolution
of an async var is a trace ([rpl.md §13.3](rpl.md#133-resolution-as-grounded-constraint)).

---

## 6. Sources

A source is a fact like any other. Acquiring one is an action of the
agent, recorded as a trace, so it takes part in reasoning
([rpl.md §12](rpl.md#12-constraints-and-tracing)).

Acquiring a source is temporal and conflicts between sources are
modal, so the sources active at a point are also a world. Two sources
that disagree are a matter of which world applies.

Provenance in a fact's metadata records what the fact is contingent
on ([rpl.md §11](rpl.md#11-metadata)).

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

moisture(?bed, ?level) :- $read-moisture(?bed) ^ :result ?level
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
in memory. `$read-moisture(?bed)` is the async relation that hands the
work to Nucleus ([rpl.md §13](rpl.md#13-async-variables),
[rpl.md §13.3](rpl.md#133-resolution-as-grounded-constraint)).

The goal makes no assumptions, so it needs no warrant and applies to
any world. The user facts keep an empty `{}` and apply in every world.
At rest, the world is all the traces so far whose warrants are mutually
compatible.

The hook is `async(label, binding: {lvars: val}, world)`. The third
argument is a world. The example stops at that argument. The result as
a trace, and the query form that follows, both need that world written
as a value.

---

## 9. Related documents

- [rpl.md](rpl.md) — base normative specification
- [lrpl.md](lrpl.md) — lazy extension; warrants, memos, and other
  properties of traces
- [logics.md](logics.md) — additional logics, including modal places
- [Nucleus](https://github.com/michaelwhitford/nucleus) — execution
  language
