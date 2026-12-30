# Principles

In *Design, Composition, and Performance*, Rich Hickey compares software work to musical performance: musicians do not invent harmony or instruments from scratch on stage; they prepare shared materials ahead of time so they can improvise cleanly in the moment. Anyone working on a codebase is a performer in that sense, and these principles are the prepared material we all work from.

They are written as general rules for every reader. Principles are meant to guide you toward better code, not to restrict the code you can build — they inform judgement without replacing it.

## P1. General

### P1.1 Postel's Law

Jon Postel wrote in RFC 760 and RFC 793: be conservative in what you do, and liberal in what you accept from others.

Being liberal does not mean silently accepting malformed or undefined input, nor quietly dropping fields you do not recognise. Emit strictly conforming data, accept valid variations that honour the contract, and surface or reject anything that violates it.

### P1.2 You Aren't Gonna Need It (YAGNI)

You Aren't Gonna Need It (from Extreme Programming): do not build capability, abstraction, or generality until it is actually needed.

This is not an excuse to skip clean structure or ignore known requirements. It means avoiding speculative hooks, flags, and frameworks built only for hypothetical future use cases.

### P1.3 Hyrum's Law

Hyrum Wright observed that, with enough users, every observable behaviour of a system will be depended on by someone, whatever the contract promises.

Treat observable details — ordering, timing, error shapes, side effects — as part of the real surface area callers may rely on. Before changing behaviour that looks internal, check what depends on it rather than assuming the documented contract is the only thing callers use.

### P1.4 Principle of Least Astonishment (Least Surprise)

A component, interface, or change should behave the way an informed reader or caller would reasonably expect, without hidden side effects or unexpected consequences.

This is not an argument against unfamiliar abstractions when a problem genuinely calls for them. It means making behaviour consistent, predictable, and honest about its effects so callers and maintainers are not blindsided by what happens behind the scenes.

## P2. SOLID

### P2.1 Single Responsibility Principle

A module, class, or function should have one reason to change (Robert C. Martin).

"One reason to change" does not mean "does only one tiny thing" or splitting code into trivial one-line files. It means keeping distinct concerns — such as storage, translation, domain rules, and presentation — separated so a change in one concern does not force edits in another.

### P2.2 Open–Closed Principle

Software entities should be open for extension, but closed for modification (Bertrand Meyer).

This does not mean existing code may never be edited or refactored. It means designing extension points — registered types, handlers, or data-driven rules — so adding a new case does not require repeatedly modifying working core dispatch logic.

### P2.3 Liskov Substitution Principle

Any subtype or implementation must be usable wherever its base type or interface is expected without breaking the caller's assumptions (Barbara Liskov).

Honouring a type signature is not enough: a substitute must also preserve the base contract's invariants, preconditions, postconditions, and error behaviour so callers never need to check which concrete subtype they were given.

### P2.4 Interface Segregation Principle

No caller should be forced to depend on methods or fields it does not use (Robert C. Martin).

Prefer small, role-specific interfaces over wide, general-purpose ones. Passing a component only the narrow slice of capability it actually needs keeps dependencies honest and makes callers easier to test and evolve.

### P2.5 Dependency Inversion Principle

High-level policy should not depend on low-level detail; both should depend on abstractions (Robert C. Martin).

Core domain logic should talk to small, stable interfaces rather than directly to concrete databases, networks, or frameworks. The outer host supplies the concrete implementation, so infrastructure can change without rewriting domain logic.

## P3. Exceptions and resource management (borrowed from C++ and Java)

### P3.1 Exception safety

When an operation throws or fails, leave the system in a valid, consistent state (David Abrahams).

At minimum, preserve invariants and leak nothing (the basic guarantee). Where practical, make state changes all-or-nothing so a failed operation leaves state as it was before (the strong guarantee), and keep cleanup and rollback paths unable to throw (the no-throw guarantee). Validate and prepare data before mutating shared state.

### P3.2 Exception neutrality

Let exceptions propagate unchanged unless the current layer can genuinely recover from them or translate them into a more meaningful domain error (Herb Sutter).

Catching an exception only to swallow it, log and continue, or substitute an unrelated fallback hides failures from the caller that actually knows how to handle them. Only catch where you can truly handle or meaningfully translate the failure.

### P3.3 Resource Acquisition Is Initialization (RAII)

Resource Acquisition Is Initialization (Bjarne Stroustrup): if you hold an instance, it already holds the resources it requires, and when that instance's lifetime ends, those resources are released with it.

Avoid two-phase construction where an object can exist in a half-ready state waiting for a separate `init()` or `open()` call — if acquiring a resource fails, no invalid instance should be created. Likewise, tie every acquired resource (connections, subscriptions, timers, file handles, locks) to the lifetime of its owning object or scope (via destructors, `try-with-resources`, `using`, or `try`/`finally`) so cleanup happens deterministically on every exit path, including exceptions.

## P4. Values (Rich Hickey, *The Value of Values*)

### P4.1 Prefer values to places

A value is an immutable fact. A place is a location whose contents change over time.

Prefer passing, returning, and storing immutable values over mutating shared places in memory. Local mutation inside a small, unshared scope is fine when it clarifies or speeds up building a value; the hazard is exposing mutable places across boundaries.

### P4.2 Respect time

A fact is true at a point in time, not timelessly. Model change as a succession of immutable values rather than overwriting what was true before.

Respecting time is an attitude to facts, not a blanket demand for explicit timestamps: a Clojure atom, for example, models time through ordered transitions from one immutable value to the next without storing a timestamp.

### P4.3 Values are shared freely

Because an immutable value cannot change, any number of readers can hold and inspect it concurrently without locks, defensive copies, or coordination.

This is about aliasing and concurrency safety, not access control: sharing a value freely in memory never overrides who is permitted to see private data.

### P4.4 Values are language-agnostic

Plain values — numbers, strings, maps, sets, and lists — mean the same thing across languages, processes, and runtimes.

Representing data as plain values rather than language-specific class instances lets information cross process, storage, and network boundaries cleanly without coupling every consumer to one runtime's types.

### P4.5 Identity is separate from state

An identity persists while the state associated with it changes over time.

Do not conflate a thing's stable identifier with the mutable snapshot of its current attributes. Treating identity as a stable reference to a succession of immutable states makes history, comparison, and concurrency straightforward.

## P5. Design and composition (Rich Hickey, *Design, Composition, and Performance*)

### P5.1 Design takes things apart so they reassemble cleanly

Design is separating a problem into independent parts with clear boundaries so they can be put back together without hidden ties between them.

Splitting code into smaller files is not design if the pieces remain tightly coupled. Good separation means each part can be understood, tested, and recombined without reaching into another part's internals.

### P5.2 Improvisation is dynamic composition of prepared materials

Good improvisation combines well-prepared building blocks in new ways rather than inventing ad-hoc solutions from scratch on the spot.

When a new requirement arrives, reach first for existing domain primitives and composable operations rather than hand-crafting one-off glue that bypasses them.

### P5.3 Specificity reduces the performer's latitude

The more specific a component or rule is to one narrow situation, the fewer ways it can be combined with others.

Prefer general, composable mechanisms over narrowly tailored ones. Tight specificity locks future work into duplicating logic every time a slightly different case appears.

### P5.4 Creative work is mostly preparation

Most of the work of building something good happens before the final step, in preparing clear abstractions, models, and building blocks.

Invest up front in clean data models, clear boundaries, and reusable primitives; the final feature work then becomes small, clear, and reliable.

## P6. Structure and Interpretation of Computer Programs (SICP; Harold Abelson and Gerald Jay Sussman, with Julie Sussman)

### P6.1 Programs are written for people to read

A program is written for people to read, and only incidentally for machines to execute.

When choosing between a clever shortcut and code whose intent is obvious on a first read, choose clarity. Code is read far more often than it is written.

### P6.2 Primitives, combination and abstraction

A well-designed language or library provides clear primitive elements, regular means of combining them, and means of abstracting combinations into named building blocks.

When designing a subsystem, check all three: are the primitives small and clear, do they combine uniformly, and can common combinations be named and reused as first-class pieces?

### P6.3 Closure

A means of combining things should produce results that can themselves be combined by the same means.

Here "closure" means algebraic closure, not lexical closures in a programming language. For example, combining two expressions yields an expression that can itself be combined again, allowing arbitrary nesting without special cases.

### P6.4 Stratified design

Build complex systems as a series of layers, each expressed in the vocabulary of the layer below it.

Each layer should make sense on its own terms without reaching down past the layer immediately beneath it. That keeps changes local and lets higher layers stay concise and domain-focused.

### P6.5 Abstraction barriers

An abstraction barrier separates what a component does from how it is implemented, letting each side of the boundary work and evolve without knowing the other side's internal representation.

Translate between internal and external representations at the boundary rather than letting one component's private data format leak into its neighbours.

### P6.6 Linguistic abstraction

When a domain grows rich enough, build a small, focused language on top of the host language so domain rules can be expressed directly in domain terms.

This does not mean inventing a new parser or syntax. A coherent set of domain verbs, types, and combinators embedded in the host language lets domain code read like the problem itself.

### P6.7 Name general patterns

When a pattern recurs, give it a clear name and make it reusable rather than repeating its structure by hand.

Wait until a pattern is genuinely understood before naming it; a good name captures the shared mechanism so readers recognise it immediately instead of re-reading boilerplate.

### P6.8 Wishful thinking

Design a layer as if the clean operations you wish existed below it were already built, then implement those operations to meet that interface.

This is top-down interface design, not ignoring hard problems. Writing the caller first reveals the cleanest shape for the underlying operations before implementation details distort it.

### P6.9 Additive, data-directed design

Add new kinds of data or behaviour by registering data and handlers rather than editing central branching logic that knows about every kind.

When every new type requires editing switch statements scattered across the codebase, adding features becomes fragile. Dispatching on registered metadata keeps extensions local and additive.

### P6.10 Streams model change as sequences of values

Model evolving state or ongoing activity as an ordered sequence of immutable values rather than as an opaque mutable object.

Viewing change as a sequence of events, transactions, or snapshots lets you transform, replay, filter, and inspect behaviour over time using ordinary sequence operations.

### P6.11 Constraint propagation

Express relationships between values declaratively so that changes propagate through the relationship rather than being hand-wired in one direction.

Instead of manually pushing updates from every write site to every dependent place, state the relationship once and let the system maintain consistency as inputs change.

### P6.12 Say what is true, not how to compute it

Prefer declarative statements of what holds over step-by-step prescriptions of how to compute it.

A declaration states the desired fact or relationship; the runtime decides how and when to execute it. Keeping declaration separate from execution strategy lets the execution improve without rewriting the domain rules.

## P7. Design in Practice (DiP; Rich Hickey)

### P7.1 Understand the problem before proposing solutions

Describe the problem, diagnose its root causes, and delimit its scope before choosing a direction or designing an implementation.

Jumping straight to a fix treats symptoms and hides mismatched assumptions. Separating problem discovery from solution design prevents building the wrong thing well.

### P7.2 Define criteria without a solution in mind

Derive the criteria for a good decision from the problem, its constraints, and its users — not from a favourite solution you already want to justify.

Criteria written around a preconceived approach merely restate that approach and blind you to better alternatives. Good criteria let genuinely different approaches be compared fairly.

### P7.3 Compare real alternatives with explicit trade-offs

Evaluate multiple distinct candidate approaches against the same criteria rather than defending a single proposal in isolation.

Every real design choice has trade-offs; there are no free lunches. Making each option's strengths, weaknesses, and failure modes explicit turns design from persuasion into judgement.

### P7.4 Design is recursive and iterative

A design effort often uncovers deeper sub-problems that require their own design pass before the parent problem can be settled.

Treat design as an evolving workbench rather than a one-shot waterfall: when a sub-problem is resolved, feed its outcome back as new context for the parent design until what remains can be built cleanly.

## P8. Theory of Constraints (ToC) and Option Thinking (Eliyahu M. Goldratt; Chris Matts and Olav Maassen)

### P8.1 Focus on the system constraint

A system's overall throughput is governed by its constraint — its primary bottleneck (Eliyahu M. Goldratt, *The Goal*).

Local optimisations away from the constraint add work-in-progress and complexity without improving the system as a whole. Identify the constraint, exploit it, subordinate other work to it, elevate it when needed, and repeat when the constraint moves.

### P8.2 Question hidden assumptions to resolve conflicts

When two requirements appear to be in direct conflict, surface the hidden assumptions holding the conflict in place rather than settling for a weak compromise (Eliyahu M. Goldratt, Evaporating Cloud).

Many apparent either-or trade-offs exist only because of an unexamined assumption. Challenging and breaking a false assumption often reveals a clean solution that satisfies both needs.

### P8.3 Options have value

An option gives you the right, but not the obligation, to take a decision later (Chris Matts and Olav Maassen, Real Options).

While uncertainty is high, preserving good options lets you learn more before committing. Paying a small cost to keep a valuable option open is often far cheaper than undoing a premature commitment.

### P8.4 Options expire

Every option has a deadline — a last responsible moment — after which failing to decide becomes a decision by default (Chris Matts and Olav Maassen, Real Options).

Deferring a decision is only useful when you know when the option expires. Waiting past that point does not keep flexibility; it forfeits the choice and forces you into whatever remains.

### P8.5 Never commit early unless you know why

Defer irreversible commitments until the last responsible moment unless committing early unlocks concrete information or eliminates a real risk (Chris Matts and Olav Maassen, Real Options).

This applies to irreversible or costly decisions, not to trivial reversible ones. Make reversible choices quickly so work keeps moving, and reserve deliberate option-holding for commitments that are hard to unwind.

## P9. Engineering discipline

### P9.1 One source of truth

Every fact has one authoritative source. Derived or ephemeral copies — such as caches, indexes, or computed views — are fine as long as they are always derived from and subordinate to that source.

The failure mode is storing a second independent copy that can be updated separately and drift out of sync with the original. Whenever a value can be derived reliably from the authoritative source, derive it rather than duplicating authority.

### P9.2 Never trust what you do not own

A node, service, or component decides identity, authority, and validity only from proof it can verify itself, never from unverified claims coming from a peer, process, or environment it does not own.

Ownership is the real trust boundary, whether the topology is client-server or peer-to-peer: any environment you do not control can fabricate or alter what it sends. Checks performed outside your own boundary are for user experience, not security; always verify claims independently on your side.

### P9.3 Private until shared

Data belongs to its owner and stays private by default until its owner explicitly shares it.

Default-private means access must be granted explicitly rather than revoked after the fact. Public or shared views should only expose data that has crossed an explicit sharing boundary.

### P9.4 Nothing fails silently

When an operation fails, is refused, or drops data, surface or record it where it can be seen.

A silent fallback is also a failure to report: substituting a default value or quietly ignoring a rejected write hides that the proper path already failed and turns a clear fault into mysterious downstream behaviour.

### P9.5 Make it work, then make it right, then make it fast

Get the simplest working form first, then refine its structure and clarity, and only then optimise for speed — strictly in that order.

"Make it work" is a starting step, not the finish line: do not leave rough prototypes unrefined, and do not add premature complexity for performance before the simple design is working and clean.

### P9.6 Every special case is a potential design flaw

Treat every special case — outside a degenerate case such as an empty list or a single item — as a signal that the underlying abstraction or general rule is incomplete.

When something does not fit the general rule, first ask how the model or rule can be refined so it covers both cases naturally rather than bolting on a separate path. Only keep a special case when the domain itself genuinely demands one, and make the reason explicit.

### P9.7 Competing principles point to a design flaw

When following one principle seems to force you to break another, treat the collision as a signal of a flaw in the current design rather than simply picking one principle to discard.

Genuine trade-offs do exist, but most apparent conflicts between principles come from a hidden assumption or an awkward boundary in the design. Before compromising a principle, step back and ask what design change would satisfy both.

## P10. Stewardship and consent

### P10.1 A project holds collective intent

A codebase is not blank clay; it embodies the accumulated intent, trade-offs, and judgements of the people who made and maintain it.

Before replacing or refactoring unfamiliar code, understand why it was written that way. Treating existing structure as accidental noise erases hard-won context and reintroduces problems that were already solved.

### P10.2 Consent is given for the achievement of goals, not the execution of actions

Consent authorises working toward an agreed goal rather than prescribing every individual action — and, like rights, your consent extends freely up to the boundary where it would violate another consent or produce unexpected consequences for whoever granted it.

The purpose of modelling consent is least surprise: granting consent toward one goal should never quietly bring along unrelated changes, altered contracts, or overridden intent. Breaking an agreed goal into sub-goals stays within the consent you already hold, whereas pursuing a side goal that crosses into another consent requires fresh consent first.

### P10.3 Consent can be lost or removed

Consent persists while the goal, standing direction, and context under which it was given remain intact. It is lost when the goal is achieved or the context materially changes, and it can be removed at any time if withdrawn.

Standing consent for an ongoing direction lasts until revoked or superseded, whereas goal-scoped consent ends once that goal is complete. If new facts overturn the assumptions behind an earlier approval — or if consent is withdrawn — it ends immediately and cannot be stretched to cover new work.

### P10.4 Your change may require consent

Whether a change needs new consent depends on how it relates to the project's collective intent and to the goals already agreed:

1. **Maintenance within existing intent.** Fixing a fault or restoring what the project already intends requires no new consent.
2. **An unagreed preference or conflicting goal.** Changing the codebase against its collective intent, or imposing a preference nobody has agreed, requires consent before the change.
3. **An indicated direction.** Where the owner has indicated a goal or standing direction, consent is implicit within those bounds, and the owner is notified after the change.
