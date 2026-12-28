# Relational Prompt Language (RPL) - Formal Specification

## 1. Overview

This document is the **normative** specification of the Relational Prompt
Language (RPL): syntax, semantics, runtime operating model, and grammar.

- **Motivation** (problem framing and how to read RPL in prose) —
  [motivation.md](../motivation.md).
- **Theory** (Bloom, CALM, monotonicity, formal vs mck layer) —
  [theory.md](../theory.md).
- **Vision** (central ideas, trace, lazy extension summary, design principles) —
  [vision.md](../vision.md).
- **LRPL** (lazy extension delta) — [lrpl.md](lrpl.md).
- **Notation** (how logic is written down, independent of what RPL or any one logic means) —
  [notation.md](notation.md).
- **Additional logics** — Optional operators for linear, modal, and interpretive readings are specified in [logics.md](logics.md), [linear.md](logics/linear.md), [modal.md](logics/modal.md), and [interpretive.md](logics/interpretive.md). Quantified logics, including existential logic, are specified in [quantified.md](logics/quantified.md) and [existential.md](logics/existential.md). Goals and abductives in this document keep their present writings; those documents say how they map.
  This document does not restate the optional arrow syntax; core-conformant RPL is
  exactly what is specified here and in LRPL where you adopt it.

Three namespaces partition the language when you use explicit syntax:

| ASCII | Unicode |
| --- | --- |
| `rel(?a, ?b)      -- relation: a fact to be established or queried` | `rel(?a, ?b)      -- relation: a fact to be established or queried` |
| `%goal(?a)        -- goal: something to solve for` | `%goal(?a)        -- goal: something to solve for` |
| `$tool(?a, ?b)    -- tool: an external capability` | `$tool(?a, ?b)    -- tool: an external capability` |

Semantics build in order below; the **Appendix** collects the full formal grammar
for reference.

---

## 2. Constants

The basic data types are **constants**. All EDN constant types are valid everywhere
a constant appears: **symbols**, **keywords**, **strings**, **numbers**,
**booleans** (`true` / `false`), and **nil**. Data structures follow EDN reading
rules. For **strings**, RPL accepts both the usual EDN double-quoted form and an
equivalent **single-quoted** form (Appendix); both denote the same constant.

**Strings** — A string may be written with **double quotes** (`"…"`) or
**single quotes** (`'…'`). The two forms are **interchangeable** and denote the
same constant. **Readability comes first**: choose the delimiter (and layout) that
makes the surrounding expression easiest to scan—e.g. single quotes when the text
contains double quotes, or the opposite when it helps nesting and punctuation read
clearly.

**String templates** — `{?x}` inside a quoted string (either delimiter) uses the
**value** reading of `?x` (§3): it constructs the string (if `?x` is bound) or
participates in matching (if `?x` is unbound). A string template containing `{?x}`
holds a variable, so it is not strictly a constant. **Regex** patterns (below) are for
partial matching with named captures.

**Regex** — written `/.../`; the regex body is delimited by slashes.

**`nil`** — **`nil`** means **no value**, or that the value is **absent**. It is
a constant. It does not mean **unknown**, and it does not mean that a value has
not arrived yet. That reading belongs to an unknown, **`?_`** or **`?_name`**
(§3). **`nil`** is not a stand-in for an unknown, and an unknown is not written
**`nil`**.

---

## 3. Variables

An **lvar** (logical variable) is `?` followed by a **name**. A leading **`?_`**
is an unknown, not an lvar:

```
NAME-STEM  = [a-z] [ a-z0-9\- ]*
PRIME      = '_' 'p'+
NAME       = NAME-STEM PRIME?
LVAR       = '?' NAME | '_'
WILDCARD   = '_' NAME
UNKNOWN    = '?' '_' | '?' '_' NAME
DELTA-NAME = 'd' '_' NAME
SSA-VAR    = '$' '_' | '$' '_' NAME | '$' '_' DELTA-NAME
```

**Lexer.** These forms are recognised by longest match, in this order:

1. **`?_`** immediately followed by a `NAME` is a **named unknown** (`?_call`).
2. **`?_`** not followed by a `NAME` is an **anonymous unknown**.
3. **`?`** immediately followed by a `NAME` is an ordinary lvar (`?call`, `?x_p`).
4. **`$_`** immediately followed by a `DELTA-NAME` is a **named SSA variable** (`$_d_width`).
5. **`$_`** immediately followed by a `NAME` is a **named SSA variable** (`$_theme`).
6. **`$_`** not followed by a `NAME` or a `DELTA-NAME` is an **anonymous SSA variable**.
7. **`$`** immediately followed by a `NAME` is an async var (`$width`), or a tool when `(` follows.
8. **`d`** `_` `NAME` is one **`DELTA-NAME`** (`d_width`, `d_p`, `d_x_p`). Longest match takes that token, never `d` followed by the named wildcard `_width`. The reading of **`d_p`** is [§5.8](#58-deltas).
9. **`_`** immediately followed by a `NAME` is a **named wildcard** (`_call`).
10. **`_`** alone is the **anonymous wildcard**.

**`?_call`** is one token. It is not the lvar **`?`** beside **`_call`**, and it
is not **`?_`** beside the name **`call`**. **`?call`** is an lvar. **`_call`**
is a wildcard. The reading of **`?x_p`**, **`?_p`**, and **`_p`** is [notation.md §1.2](notation.md#12-primes).

**Primes.** The spelling of a prime, and the reading of `?x` beside `?x_p`, are [notation.md §1.2](notation.md#12-primes).

**Delta prefix and primes.** The reading of `d_p`, and the rule that `d_` always means delta, are [§5.8](#58-deltas).

**Anonymous wildcard `_`** — matches any value. Each occurrence is independent.
Two **`_`** in the same literal do not co-refer, and **`_`** binds nothing.

**Named wildcard `_name`** — literal-scoped: one comma-separated body part
(Appendix `LITERAL`). The value itself is not needed and
is not exposed. Every occurrence of the same **`_name`** in the **same literal**
co-refers: those occurrences unify with each other. A different literal starts
the name again. **`_name`** is not an lvar and not **`_`**.

| ASCII | Unicode |
| --- | --- |
| `foo(?bar, _, _baz, _baz)     -- the two _baz co-refer; each _ is independent` | `foo(?bar, _, _baz, _baz)     -- the two _baz co-refer; each _ is independent` |

The earlier reading of **`_name`** as a placeholder for material filled in later
is replaced by this wildcard. A single occurrence still matches without exposing
the value.

**Unknowns `?_` and `?_name`** — an unknown is a **value**: there is no value
yet. It uses **`?`** because an unknown still unifies. **`nil`** does not
(§2).

- **`?_`** — anonymous unknown. Each occurrence is independent and does not
  co-refer.
- **`?_name`** — named unknown. The name is for **local** unification. Every
  occurrence of the same **`?_name`** in the same **graph** co-refers, outside
  a rubric or a warrant. A graph is a value, and there are many of them
  (§12.5).

Unknowns are written as values: in facts and assertions, in rule heads, and in
partial knowledge. A rule body stays in ordinary form, with **`_`**, **`_name`**,
or an lvar such as **`?x`**. The body does not switch to unknown syntax.
A rubric is a held value, not a rule body, so unknowns may be written in it
([lrpl.md §3](lrpl.md)). Inside a rubric, in a memo or a warrant, `?_name` is
local to that rubric. In a warrant's binding map, it is local to that warrant.
Across those boundaries, only `^:given` makes two unknowns the same.

Two uses:

1. A rule may fire while knowledge is incomplete.
2. A fact may fill only part of a relation’s domain.

**Propagation.** Which facts a production may use depends on the unknown in the
fact, not on rewriting the body.

- A fact that contains **`?_`** may satisfy a rule body **only when that slot is
  not projected into the derived head**. **`?_`** does not propagate into a
  derived head.
- A fact that contains **`?_name`** may propagate into a derived head. The name
  keeps the co-reference.

| ASCII | Unicode |
| --- | --- |
| `held(moby-dick, ?_)                 -- anonymous unknown in a fact` | `held(moby-dick, ?_)                 -- anonymous unknown in a fact` |
| `held(moby-dick, ?_shelf)            -- named unknown; co-refers in this graph` | `held(moby-dick, ?_shelf)            -- named unknown; co-refers in this graph` |
| `catalogued(?title) :- held(?title, _)` | `catalogued(?title) ← held(?title, _)` |

**`held(moby-dick, ?_)`** can support **`catalogued(moby-dick)`**, because the
unknown slot is not projected into the head. It cannot support a head that
projects that slot. **`held(moby-dick, ?_shelf)`** can propagate **`?_shelf`**
into a derived head.

**Nested rules.** The same projection rule applies across a nested rule
(§10). An outer head cannot project an anonymous **`?_`** left open by an
inner rule or by a fact. Only **`?_name`** propagates into an outer or derived
head, and the co-reference is preserved.

**Global identity.** A **`?_name`** is local to its graph. Merging graphs, or
expanding a rule, can capture that local name. **`?_`** has no local name.
Global identity uses metadata **`^:given`** (§11). The local name stays for
local unification. **`^:given`** states what the unknown depends on, and that
dependence is the identity across a merge or an expansion. The same annotation
gives an anonymous **`?_`** a global identity.

**`:given` does not accumulate.** Other metadata keys union a set of values
(§11), except **`:memo`** ([lrpl.md §3](lrpl.md)) and **`:warrant`**
([lrpl.md §4](lrpl.md)). **`:given`** identifies one unknown’s dependence. Two **`:given`**
values on the same unknown must unify. Conflicting dependences fail
unification or merge. They are not unioned into a set of incompatible
dependences. A local **`?_name`** with no **`^:given`** is alpha-renamed
across a graph merge and across a rule expansion, so the local name cannot
capture.

| ASCII | Unicode |
| --- | --- |
| `?_z ^:given ?x` | `?_z ^:given ?x` |
| `?_z ^:given <?x, ?y>` | `?_z ^:given ⟪?x, ?y⟫` |
| `quote(q1, ?_author ^:given <q1, :author>)` | `quote(q1, ?_author ^:given ⟪q1, :author⟫)` |

**Method rule.** A nested method may add partial knowledge and record the
dependence of the unknown it leaves open (§10, §16.6):

| ASCII | Unicode |
| --- | --- |
| `hold(?title, ?shelf, ?_call) :- (shelve(?title, ?shelf, ?_call) :- locate(?title, ?shelf), ?_call ^:given <?title, ?shelf>)` | `hold(?title, ?shelf, ?_call) ← (shelve(?title, ?shelf, ?_call) ← locate(?title, ?shelf), ?_call ^:given ⟪?title, ?shelf⟫)` |

**`?_call`** is the call number not yet known. It depends on the title and the
shelf, bundled as one scalar. The parentheses are the nested-rule form of §10.

**`^:given`** attaches to the unknown. In **`?_author ^:given <q1, :author>`**
the attachment is part of that argument. The comma inside **`<` … `>`** separates
aggregate slots (§4.1). The comma between **`q1`** and the unknown separates
arguments. Neither comma is body conjunction, and **`^`** stays on the unknown
(§5.6).

**Bindings** — An lvar may stand for any **expression** the grammar allows at the
binding site (§9, Appendix `ARG`): constants, collections, aggregates (§4.1),
variables, `_`, nested atoms such as `inner(?x)` inside
`outer(inner(?x), ?y)`, and so on. An atom nested inside another atom's
argument goes beyond plain Datalog, which has no such form.

**How a reference is read** — The same stored binding supports two different
**claims** at an occurrence:

- **`?x`** — The occurrence **means** the **value** of the expression bound to
  `?x`. Unification here is **by value**: constraints **propagate** with that
  binding (ranges, data, relational **extensions** where defined, etc.).
- **`#?x`** — The occurrence **means** the **syntax** of that expression: the
  **form** that would sit in this position if the bound expression were written
  there literally. Unification here is **by form**. Where **several** bindings are
  admissible for `?x`, the surrounding sentence may be read as **several**
  expressions—one per choice—with this site replaced by each binding’s
  expression shape; with **one** admissible binding, it is that single shape.
  (This is what other parts of the spec call **expansion**; §5.7 gives notation,
  precedence with `|…|`, and shape constraints.)
- **`#"…"`** — The occurrence **means** the **syntax** of the **RPL statement**
  obtained by reading the string as source (including **`{?x}`** templates in the
  string, §2). (§5.7.)
- **`#&`** — The occurrence **means** the **syntax** of an entire **gathered**
  collection bound to an lvar in one step. The usual pattern is **`#&`** followed
  by a collection whose **head** gathers with **`&`** (§8), e.g. **`#&[& ?x]`**
  splices every gathered binding of `?x` together at this site as one composite
  form, rather than iterating the surrounding sentence once per binding as
  **`#?x`** does. (§5.7 gives notation and shape constraints.)

**Disambiguating `#`** — What follows **`#`** determines the construct:
**`?`** or an lvar starts **lvar expansion** (`#?x`); **`"`** or **`'`** starts
**string unquote** (`#"…"`, §5.7); **`&`** starts **collection
splice** (`#&`); **`{`** starts a **set** (`#{…}`); a **name** in a
**label** is **`NS#NAME`** (§9); in LRPL, **`$<`** after **`#`** expands a lazy
expression (`#$<expr>`, [lrpl.md](lrpl.md)).

Together, this is **declarative**: it states what the sentence **asserts** about
values and forms, not how an engine **schedules** work.

**Factoring an argument** — To name a subexpression with an lvar, match it in the
head and pin its shape with a **constraint** (§12):

| ASCII | Unicode |
| --- | --- |
| `outer(?r, ?y) :- ... -: (?r -: inner(?x))` | `outer(?r, ?y) ← ... ⊨ (?r ⊨ inner(?x))` |

That is equivalent (up to unification) to `outer(inner(?x), ?y)` for the same
body.

**Predicate symbol** — The **predicate symbol** of an atom must be a **label** (a
declared relation name). An lvar **must not** appear as a predicate symbol:
`?q(?a)` is **ill-formed** and has no reading in RPL: following an lvar with
`( … )` does not form an atom, because the predicate symbol must be syntactically a label.
To abstract over an inner goal, bind an **argument** lvar to the subexpression
(as above), or use a named relation and implication.

**SSA variables `$_`, `$_name`, and `$_` followed by a delta name.** An SSA variable is bound once and is
never mutated in place. **`$_`** is anonymous. **`$_name`** is named.
**`$_d_width`** is one token. It is not an async var, a wildcard, or an
unknown. SSA guards against imperative drift: a second binding of the
same SSA variable in the same scope is ill-formed.

Lexical scope follows the sentence. Inside a rule, **`$_`**, **`$_name`**, and
**`$_d_width`** are scoped to that rule. At the head of a standalone statement, they bind to
the enclosing **`#`** / **`--`** lexical block
([rpl-source.3](../../rpl/layer/source/rpl.md), §17.5). A delta binds a
lexical SSA variable to the delta fact (§5.8).

Lvars are introduced before **async vars** (`$x`, §13), **SSA variables**,
and **in-place patterns** (`~ PATTERN`, §6).

**Inferred (`?`) and deduced (`$`)** — An **`?x`** occurrence is **inferred**: it
must be **bound from existing facts** before the surrounding relation can be read
as ground. A **`$x`** occurrence is **deduced**: evaluation of the rule body (or
tool) **produces** the value at that site. Where `?x` is input-shaped, `$x` is
output-shaped. This is separate from the **async timestep** reading of `$x` (§13):
async vars **also** deduce their values, but arrive on a **later timestep**.

| ASCII | Unicode |
| --- | --- |
| `item-kind(?k)      -- ?k must already be known; matches against the store` | `item-kind(?k)      -- ?k must already be known; matches against the store` |
| `item-kind($k)      -- $k is produced when this relation is satisfied` | `item-kind($k)      -- $k is produced when this relation is satisfied` |

---

## 4. Collections

Collections are **lists**, **sets**, and **maps**. A **collection** is either a
list, set, or map. An **aggregate** (§4.1) is a value form beside those three,
not a collection. An **element** of a collection is a **variable** (§3), a
**constant** (§2), a nested collection, or an aggregate (§4.1). An **atom** (`name(?...)`) is
**not** a collection element — collection syntax only allows the **element**
forms above (§4, Appendix). A nested atom that is valid as another
relation’s **argument** (§3) is still not a collection element or an aggregate
slot: it may not appear inside `[` … `]`, `#` `{` … `}`, or `<` … `>` (§4.1). When you need to **gather** multiple answers of a relation into a **list or
set** value, that pattern is expressed via a rule **head** with destructuring
(defined below). That placement is a **technical requirement** for this specific
construct—because collections may only contain data-shaped elements, not
atoms—not a general rule that “all heads must aggregate” or that every
program must use heads that way.

**List** — `[` … `]` with a **list expression**: elements; `.` separates a
first element from the rest; `& VAR` captures remaining entries (full
destructuring in §8).

**Set** — `#` `{` … `}` with a **set expression**: same structure as list
expressions (see §8). **Set instance semantics** (when a set is matched against
another value) are in §7.

**Map** — `{` … `}` with comma-separated **entries**; each entry is two
**elements** (key and value). `.` and `&` for destructuring are in §8.

Without `.` or `&`, collections act as **pattern forms** (used with `~` in §6
and with equality in §5):

| ASCII | Unicode |
| --- | --- |
| `[?f ?s]              -- tuple: exactly these elements, fixed size` | `[?f ?s]              -- tuple: exactly these elements, fixed size` |
| `#{?f ?s}             -- instances: see §7` | `#{?f ?s}             -- instances: see §7` |
| `{?k ?v}              -- properties: this key maps to this value` | `{?k ?v}              -- properties: this key maps to this value` |

`...` denotes elision in examples and is not part of the language syntax.

### 4.1 Aggregates

An **aggregate** is a value written `⟪` … `⟫`, ASCII `<` … `>`. It is not a
list (`[` … `]`), a set (`#{` … `}`), a map (`{` … `}`), or a parenthesised
expression (`(` … `)`). Slots are separated by **commas**. Spaces around a slot
do not change the reading. `<>` (glyph `⟪⟫`) is the empty aggregate.

| Form | Unicode | ASCII |
| --- | --- | --- |
| `<` … `>` | ⟪ … ⟫ | `<` … `>` |

| ASCII | Unicode |
| --- | --- |
| `<width, height>          -- two slots` | `⟪width, height⟫          -- two slots` |
| `<?x, ?y>                 -- two slots whose elements are lvars` | `⟪?x, ?y⟫                 -- two slots whose elements are lvars` |
| `<?arm, _>                -- first slot binds; second is discarded` | `⟪?arm, _⟫                -- first slot binds; second is discarded` |
| `<>                       -- empty` | `⟪⟫                       -- empty` |

A slot is an **element**: a variable, a constant, a collection, or an aggregate.
An atom is not a slot, for the same reason it is not a collection
element.

**Vector-like and map-like.** The same container is read one way or the other
according to the operation.

- **Vector-like** operations are positional and component-wise. Matching (§6),
  equality, and `++` with an aggregate on the right (§5.8) align slots by
  position. Both sides must have the same number of slots.
- **Map-like** operations are keyed and allow **partial knowledge**. `++` with
  a named delta updates one labeled slot and leaves every other slot as it
  stands, ground or not (§5.8).

A slot written as a **name** is labeled by that name. Any other element is a
positional value and has no label. `<width, height>` has labels `width` and
`height`. `<?x, ?y>` is positional only.

**Patterns.** `~` matches an aggregate (§6).

| ASCII | Unicode |
| --- | --- |
| `?point ~ <?x, ?y>        -- lvar form: each slot binds` | `?point ~ ⟪?x, ?y⟫        -- lvar form: each slot binds` |
| `?point ~ <?arm, _>       -- value form: bind the first slot, discard the second` | `?point ~ ⟪?arm, _⟫       -- value form: bind the first slot, discard the second` |

`?point ~ PATTERN` is the same reading as `?point = ~ PATTERN`. In the value
form the left-hand side is the value being matched; slots on the right may mix
lvars with `_`.

**Not comparison.** Between two operands, `<` and `>` are comparison (§5.1):
`?x < ?y`. A `<` that **starts** an operand and is closed by a matching `>` is
an aggregate. `<=` and `>=` are unchanged and are never brackets.

**Not an LRPL lazy expression.** [lrpl.md](lrpl.md) §2 spells a lazy expression
as `$<` EXPR `>`. A bare matched pair `<` … `>` is an **aggregate**. Inside an
aggregate the comma **separates slots**; it is not conjunction, so `<?x, ?y>`
is two slots. The glyph form is only an aggregate. `#$<expr>` is LRPL expansion
of a lazy expression (§3, §5.7), not an aggregate.

**Types.** `<` … `>` is the structural container only. An aggregate type
defines its own invariants and operator laws in its own rules. Base RPL does
not. A warrant is specified in LRPL ([lrpl.md §4](lrpl.md)), not as an
aggregate type of base RPL.

**A special kind of scalar.** An aggregate is a **special kind of scalar**. A
scalar is one value used as a unit. Because the aggregate is a scalar, it may
stand anywhere a scalar is expected: a term argument, an aggregate slot, or a
metadata value such as **`^:given <?x, ?y>`** (§3, §11). The parts stay bundled
as that one value.

What makes the scalar special is the assumption that a scalar can be derived
from it, or collapsed from it, later. When that scalar is actually demanded,
the aggregate may turn out not to be a valid scalar. The demand is the
collapse in §5.8: matching, equality, cardinality, or a constraint that
grounds. A lazy **`++`** may leave the aggregate uncollapsed until then.
Failure is checked when the scalar is demanded, not at the earlier update.
A failed collapse is a constraint failure and is reported as
**`%fail(?reason, ?explanation)`** (§5.8, §18.6).

An atom is not an aggregate slot. **`AGG-SLOT`** is an **`ELEMENT`**
(Appendix). A slot holds a variable, a constant, a collection, or an aggregate.

---

## 5. Operators

### 5.1 Comparison and Arithmetic

| ASCII | Unicode |
| --- | --- |
| `?x = ?y          equality` | `?x = ?y          equality` |
| `?x != ?y         not equal` | `?x != ?y         not equal` |
| `?x < ?y          less than` | `?x < ?y          less than` |
| `?x > ?y          greater than` | `?x > ?y          greater than` |
| `?x <= ?y         less than or equal` | `?x <= ?y         less than or equal` |
| `?x >= ?y         greater than or equal` | `?x >= ?y         greater than or equal` |
| `?x + ?y          addition` | `?x + ?y          addition` |
| `?x - ?y          subtraction` | `?x - ?y          subtraction` |
| `?x * ?y          multiplication` | `?x * ?y          multiplication` |
| `?x / ?y          division` | `?x / ?y          division` |

**`<=` here is comparison only** (e.g. `?x <= ?y`). It is never implication.

**`<` and `>`** between operands are comparison (`?x < ?y`). The same characters
are aggregate brackets when `<` starts an operand and a matching `>` closes it
(§4.1). That split is the same kind of clash the colon connectives avoid:
`<%done` reads as `< %done`, because `%name` is a goal (§15).

**Paired connectives** — The arrows now in use, their colon spelling, the spaces around them, and the earlier arrows they replace, are [notation.md §1.4](notation.md#14-paired-arrows-in-use). Which side is called the head and which the tail is [notation.md §1.10](notation.md#110-head-and-tail). That every arrow has a dual is [notation.md §2.1](notation.md#21-mirroring).

```
:-   rule implication (A :- C)             §10
-:   constraint (C -: B)                   §12
:%   holds / not holds (`true :% C`, `false :% C`)  logics/linear.md
%:   persistent / ephemeral (`C %: true`, `C %: false`)  logics/linear.md
:~   future world                          logics/modal.md
~:   existing world                        logics/modal.md
:@   interpretive define (language)        logics/interpretive.md
@:   interpretive interpret (statement)    logics/interpretive.md
```

Structural **matching** against patterns uses the `~ PATTERN` variable form (§6),
not bare `=`. The plain `~` of that form is [notation.md §1.4](notation.md#14-paired-arrows-in-use).

### 5.2 Cardinality

| ASCII | Unicode |
| --- | --- |
| `\|rel(?x, ?y)\|       number of distinct tuples (atom written in place)` | `\|rel(?x, ?y)\|       number of distinct tuples (atom written in place)` |
| `\|?list\|             length when the operand is a list (value reading of ?list, §3)` | `\|?list\|             length when the operand is a list (value reading of ?list, §3)` |
| `\|#?t\|              tuple count when the operand is the syntax reading of ?t (§3); precedence §5.7` | `\|#?t\|              tuple count when the operand is the syntax reading of ?t (§3); precedence §5.7` |

The `|…|` operand may be an atom in place, a list lvar under the **value**
reading, or **`#?t`** when the operand position must be the **syntax** reading of `?t`
(§3).

### 5.3 Set Operators

| ASCII | Unicode |
| --- | --- |
| `?a union ?b              all elements in ?a or ?b` | `?a union ?b              all elements in ?a or ?b` |
| `?a intersect ?b          elements in both` | `?a intersect ?b          elements in both` |
| `?a difference ?b         elements in ?a not in ?b` | `?a difference ?b         elements in ?a not in ?b` |
| `?x in ?collection        membership test` | `?x in ?collection        membership test` |
| `?x not in ?collection    non-membership test` | `?x not in ?collection    non-membership test` |
| `?a x ?b                  cross product` | `?a × ?b                  cross product` |

| Form | Unicode | ASCII |
| --- | --- | --- |
| `x` | × | `x` |

**Cross product** — `?a x ?b` (glyph `×`) is the set of two-element lists
`[?u ?v]` such that `?u in ?a` and `?v in ?b`. Both operands are sets. A
non-set operand is **ill-formed**. The result is a set of lists, not an
aggregate (§4.1): order inside each list is left operand then right operand,
and order among the pairs is not significant. Either operand empty yields the
empty set.

| ASCII | Unicode |
| --- | --- |
| `#{1 2} x #{10 20}        -- #{[1 10] [1 20] [2 10] [2 20]}` | `#{1 2} × #{10 20}        -- #{[1 10] [1 20] [2 10] [2 20]}` |

**Precedence inside this section** — `x` binds tighter than `intersect`, which
binds tighter than `union` and `difference`, which bind tighter than `in` and
`not in` (§5.6). These four combining operators are **left-associative**.
`?x in ?a union ?b` is `?x in (?a union ?b)`. `?a union ?b x ?c` is
`?a union (?b x ?c)`.

### 5.4 Temporal Operators

Time values are opaque unless a temporal operator is applied. Durations are
quoted strings, e.g. `"48h"` or `'48h'`, `"30min"` / `'30min'`, `"7d"` / `'7d'`.
`now` is a built-in reference.

| ASCII | Unicode |
| --- | --- |
| `?t before ?ref` | `?t before ?ref` |
| `?t after ?ref` | `?t after ?ref` |
| `?t within ?n of ?ref` | `?t within ?n of ?ref` |
| `?t between ?a and ?b` | `?t between ?a and ?b` |

### 5.5 Logical Operators

| ASCII | Unicode |
| --- | --- |
| `A , B            conjunction` | `A , B            conjunction` |
| `A \| B            disjunction` | `A \| B            disjunction` |
| `not A            negation by absence (failure to prove)` | `not A            negation by absence (failure to prove)` |
| `A -: false               retraction (sugar for A -: false, §12.4)` | `A ⊨ false               retraction (sugar for A ⊨ false, §12.4)` |
| `(A)              grouping` | `(A)              grouping` |

### 5.6 Operator Precedence

From highest to lowest:

```
1.  Arithmetic           * /
2.  Arithmetic           + -
3.  Infix combinator     &                         (§5.9)
4.  Delta application    ++                        (§5.8)
5.  Comparison           = != < > <= >= ~
6.  Expansion            #LVAR, #"…", #'…', #&     (§5.7)
7.  Cardinality          |expr|
8.  Set                  x                         (§5.3)
9.  Set                  intersect
10. Set                  union  difference
11. Set membership       in  not in
12. Temporal             before after within between
13. Logical              not  ¬
14. Logical              , (conjunction)
15. Logical              | (disjunction)
16. Metadata             ^  ^^
17. Paired               :-  :%  %:  :~  ~:  :@  @:  -:
```

**`^` vs `%:`** — Precedence ranks **`^`** above **`:-`** / **`:%`** / **`%:`** / **`:~`** /
**`~:`** / **`:@`** / **`@:`** / **`-:`**, so **`op ^ meta :% sentence`**
needs no extra parentheses around the metadata attachment. Parenthesize an ephemeral
holding when metadata must attach to that holding rather than to **`false`**:

| ASCII | Unicode |
| --- | --- |
| `(rel(?a, ?b) %: false) ^:pred #"rel(?a,?b)" ^:lang :sketch-dsl :- …` | `(rel(?a, ?b) %: false) ^:pred #"rel(?a,?b)" ^:lang :sketch-dsl ← …` |

**Right-associativity.** All paired logic arrows (**`:-`/`-:`**, **`:%`/`%:`**,
**`:~`/`~:`**, **`:@`/`@:`**) are **right-associative**
([notation.md §2.4](notation.md#24-right-associativity)). **`A :- C -: B`**
groups as **`A :- (C -: B)`**. **`true :% C %: true`** groups as
**`true :% (C %: true)`**. A chain that mixes arrows groups to the right:
**`A :% C -: B`** is **`A :% (C -: B)`**, and **`A :% C :- B`** is
**`A :% (C :- B)`**.

**`&`**, **`++`**, **`x`**, **`intersect`**, **`union`**, and **`difference`**
are **left-associative** as well. **`A & B & C`** is **`(A & B) & C`**.
**`++`** is one operator, the two plus signs with no space between them.
**`?a + + ?b`** is not **`++`**.

**`++` and the bound SSA variable** — **`A ++ $_d_name`** consumes the SSA
variable bound to the delta fact (§5.8). An aggregate of those variables,
**`A ++ <$_d_width, $_d_height>`**, is the vector-like form.

**`++` and inline `=`** — The convenience form **`A ++ d_name = expr`** is
distinct from **`A ++ $_d_name`**. In **`A ++ d_name = expr`** the **`=`** is
the delta binding inside the right operand (§5.8), not comparison. The
application consumes that binding. **`?next = A ++ d_name = expr`** is
**`?next = (A ++ d_name = expr)`**. Comparing the updated aggregate with a
value that must not be read as the binding takes parentheses:
**`(A ++ d_name) = expr`**.

**Unknown and `^:given`.** **`?_name ^:given`** *scalar* is one attachment.
The scalar may be an aggregate, **`<?x, ?y>`**. Inside an atom, the comma
between arguments separates terms, not conjunction, so
**`quote(q1, ?_author ^:given <q1, :author>)`** keeps **`^:given`** on
**`?_author`**. The comma inside the aggregate separates slots (§4.1).

**`,` and metadata.** A body comma separates literals. Metadata attaches to
the literal or group immediately before it:

| ASCII | Unicode |
| --- | --- |
| `a, b ^:given ?x          -- attaches to b: a, (b ^:given ?x)` | `a, b ^:given ?x          -- attaches to b: a, (b ^:given ?x)` |
| `(a, b) ^:given ?x        -- attaches to the group and distributes (§11)` | `(a, b) ^:given ?x        -- attaches to the group and distributes (§11)` |
| `a, b ^^ {?b "v"}         -- attaches to b` | `a, b ^^ {?b "v"}         -- attaches to b` |
| `(a, b) ^^ {?a "u"}       -- attaches to the group` | `(a, b) ^^ {?a "u"}       -- attaches to the group` |

**`^^`** is lexed before **`^`**. A glued tag **`rel^label`** has no space
around **`^`** and is not this attachment (§11).

Use parentheses to override.

### 5.7 Expansion and collection splice

**Expansion (`#?x`)** — **`#`** immediately before an **lvar** is the **expansion**
form (nonterminal `EXPANSION` in the Appendix). Its **meaning** is the **syntax**
reading of that lvar’s binding (§3): one binding at a time; where several bindings
are admissible, the surrounding sentence may be read as several sentences, one
per binding (§3).

**String unquote (`#"…"`)** — **`#`** immediately before a **string**
(including a **`{?x}`** template, §2) is still **expansion** (`EXPANSION` in the
Appendix): the string’s text is read as **RPL syntax** and stands for that
**statement** at the occurrence. Building statements from generated or templated
text uses this form; asserting them to permanent history uses **`:%`** on the
unquoted form, e.g. **`:% #"…"`** ([linear.md](logics/linear.md)).

**Collection splice (`#&`)** — **`#&`** is the **splice** form (nonterminal
`SPLICE` in the Appendix). It pairs **`#`** with the **`&`** **rest** marker used
in collection patterns and head gathering (§7, §8). Its **meaning** is the
**syntax** reading of a **whole gathered collection** at once: typically
**`#&[` … `&` lvar `]`** or **`#&`#{` … `&` lvar `}`** where the inner
collection’s head has gathered every answer of the relation into **`?x`** (or
another lvar). Every gathered element is spliced in together as one composite form
at the splice site—for example **`#&[& ?reader]`** after a rule whose head is
**`[& ?reader]`** (§8).

**Where allowed** — `EXPANSION` and `SPLICE` appear in the same grammar positions
(Appendix `LITERAL`, `OPERAND`).

**Not confused with** — The character immediately after **`#`** distinguishes
these forms from **`#{…}`** sets, **`file#name`** labels, and LRPL **`#$<expr>`**
(§3). Infix **`&`** (§5.9) is not **`#&`**: splice is **`#`** glued to **`&`**,
then a collection; the combinator has an operand on each side and no **`#`**.

**Shape** — If a position’s grammar requires a fixed syntactic role and the
expanded or unquoted expression is not of an allowed shape, the sentence is
**ill-formed** or the case is **implementation-defined**.

**Syntax-level abstraction** — Because `#` splices the **syntax** reading of an
lvar, you can abstract over forms that would otherwise be fixed at authoring time:
an expression bound to `?x` can be reinserted as syntax and become the operand of
another operator. That yields **higher-order relations** (relations parameterised
over syntactic structure) without a separate macro system. For example, counting
tuples for whatever expression `?x` denotes uses `|…|` (§5.2) on the expanded
syntax:

| ASCII | Unicode |
| --- | --- |
| `length(?x, $l) :- $l = \|#?x\|` | `length(?x, $l) ← $l = \|#?x\|` |

`?x` is typically bound to an atom or collection term; `#?x` supplies that
expression inside `|…|` (§3). This is ordinary RPL composition — **not** an LRPL
feature or a reserved built-in name; any author may define such a relation.

| ASCII | Unicode |
| --- | --- |
| `#?t ^:scope $s     -- ^ on the atom under the syntax reading of ?t (§11)` | `#?t ^:scope $s     -- ^ on the atom under the syntax reading of ?t (§11)` |
| `$l = \|#?t\|` | `$l = \|#?t\|` |

**Precedence** — `#` before an lvar binds tighter than `|…|`: in `|#?t|`, the
operand is **`#?t`**, not `|#` applied to `?t`.

**Predicate symbol** — **`#?x`** does not produce a well-formed **predicate symbol**; atoms
stay **`label(?…)`** (§3, §9).

### 5.8 Deltas

A **delta** is an **ephemeral holding**, not a trace. The prefix **`d_`**
marks one. A bare ephemeral holding **`F %: false`** expands by implicit **`true`**
([notation.md §1.9](notation.md#19-implicit-true)) to **`true :% (F %: false)`**. Forming a delta
binds a lexically scoped SSA variable (§3) to the delta fact **`F`**:

| Form | Unicode | ASCII |
| --- | --- | --- |
| `d_` | Δ | `d_` |

| ASCII | Unicode |
| --- | --- |
| `$_d_width :% (F %: false)` | `$_Δwidth :% (F %: false)` |

which expands to **`true :% ($_d_width :% (F %: false))`**. **`F`** is the delta
fact, for example **`(d_width = 3)`**. The ephemeral holding is traced as an event and is
**non-persistent**: it evaporates from active state at quiescence. A delta is
not Eventually (`F %: true`).

**`++`** (glyph **`⊕`**) consumes that bound SSA delta variable and yields the
updated value. **`++`** is not **`union`** (§5.3). ∪ is not a spelling of
**`union`** or of **`++`**.

| Form | Unicode | ASCII |
| --- | --- | --- |
| `++` | ⊕ | `++` |

| ASCII | Unicode |
| --- | --- |
| <code>counted(?n, ?next) :-<br>  ?n = 3,<br>  $_d_count :% ((d_count = 4) %: false),<br>  ?next = ?n ++ $_d_count.</code> | <code>counted(?n, ?next) ←<br>  ?n = 3,<br>  $_Δcount :% ((Δcount = 4) %: false),<br>  ?next = ?n ⊕ $_Δcount.</code> |

The glyph form of the same application is **`?n ⊕ $_d_count`**. When the left
operand is **not** an aggregate, the result is the update itself.
**`?n ++ $_d_count`**, with **`$_d_count`** bound to **`(d_count = 4)`**, yields
**`4`**. There are no slots, and there is no invariant left for later.

**Prefix.** ASCII `d_` or the glyph `Δ` marks the delta of the following identifier. `d_` is the ASCII form of `Δ` under [notation.md](notation.md#13-prefix)'s prefix convention. `d_width` and `Δwidth` are the delta of `width`. `d_box-width` is the delta of `box-width`. The identifier after the prefix is unchanged. ASCII writes `d`, then `_`, then the identifier, as one token with no whitespace. The glyph form is `Δ` followed by the identifier, with no underscore.

```
DELTA-IDENTIFIER = 'd' '_' IDENTIFIER
```

`d_p` could be read as the delta of `p` or as `d` prime. `d_` always means delta: delta is the likelier meaning, and `DELTA-IDENTIFIER` comes first and wins. Reading left to right, the `d_` prefix is matched first and settles the token as a `DELTA-IDENTIFIER`, so the trailing `p` is never considered as a prime. `d_p` is the delta of `p`, never `d` prime, and `$_d_p` is the SSA variable named for the delta of `p`. The identifier `d` on its own therefore cannot be primed as a bare identifier or after `$_`. `?d_p` is still an ordinary variable, because an lvar never contains a `DELTA-IDENTIFIER`. `d_x_p` is the delta of `x_p`. `done`, `draft`, and similar tokens are ordinary identifiers everywhere.

**Delta position** is a literal **`DELTA-NAME`** **`=`** operand, the convenience
right operand of **`++`** written as **`DELTA-NAME`** or
**`DELTA-NAME '=' OPERAND`**, and a slot of an aggregate in that convenience
position. A literal written **`d_width = 3`** is the delta fact of **`width`**.

A bound SSA delta variable is not itself a **`DELTA-NAME`**. **`++`** consumes
**`$_d_width`** after that variable has been bound to the delta fact.

**On aggregates, `++` is lazy.** It updates the slot or slots and does not
re-solve a type’s invariants at the application. **Collapse** is the later
reading that demands the aggregate as a value: matching (§6), equality,
cardinality (§5.2), or a constraint that grounds (§12.2). At collapse the
updated slots are the value. Invariants of an aggregate **type** are checked
then, and only if that type has stated them (§4.1). Base RPL adds none.
Collapse does not retract the slot update. A failed collapse — the demanded
scalar is not valid, or a type invariant fails at collapse — is a constraint
failure and is reported as **`%fail(?reason, ?explanation)`** (§15.7, §18.6).

**Vector-like.** An aggregate on the right updates by position. A bound SSA
delta variable contributes the update bound to that delta. Any other element
is the update value.

| ASCII | Unicode |
| --- | --- |
| <code>resized(?box, ?next) :-<br>  ?box = &lt;width, height&gt;,<br>  $_d_width :% ((d_width = 3) %: false),<br>  $_d_height :% ((d_height = 4) %: false),<br>  ?next = ?box ++ &lt;$_d_width, $_d_height&gt;.</code> | <code>resized(?box, ?next) ←<br>  ?box = ⟪width, height⟫,<br>  $_Δwidth :% ((Δwidth = 3) %: false),<br>  $_Δheight :% ((Δheight = 4) %: false),<br>  ?next = ?box ⊕ ⟪$_Δwidth, $_Δheight⟫.</code> |

The positional form **`?box ++ <3, 4>`** is the same update with the values
written in the aggregate.

The two aggregates must have the same length. Where both sides are labeled, the
right-hand label (the name under the prefix of the bound delta, when the
component is an SSA delta variable) must be the left-hand label in that
position. A length mismatch or a label mismatch is **ill-formed**.

**Map-like.** A single named delta updates one slot. Other slots stay as they
are, including slots with no value yet (partial knowledge). The bound form
binds the SSA variable to the delta fact, then **`++`** consumes that
variable. The name under the prefix of that delta selects the labeled slot.

| ASCII | Unicode |
| --- | --- |
| <code>widened(?box, ?next) :-<br>  ?box = &lt;width, height&gt;,<br>  $_d_width :% (d_width = 3) %: false,<br>  ?next = ?box ++ $_d_width.</code> | <code>widened(?box, ?next) ←<br>  ?box = ⟪width, height⟫,<br>  $_Δwidth :% (Δwidth = 3) %: false,<br>  ?next = ?box ⊕ $_Δwidth.</code> |
| <code>stepped(?box, ?step, ?next) :-<br>  ?box = &lt;width, height&gt;,<br>  $_d_width :% (d_width = ?step) %: false,<br>  ?next = ?box ++ $_d_width.</code> | <code>stepped(?box, ?step, ?next) ←<br>  ?box = ⟪width, height⟫,<br>  $_Δwidth :% (Δwidth = ?step) %: false,<br>  ?next = ?box ⊕ $_Δwidth.</code> |

**Convenience form.** **`A ++ d_name = expr`** binds and applies the delta in
one right operand, without writing the SSA variable in the sentence. That form
is distinct from the bound SSA form above: **`++`** still yields the updated
value, and the **`=`** is the delta binding (§5.6), not comparison.

| ASCII | Unicode |
| --- | --- |
| <code>widened-inline(?box, ?next) :-<br>  ?box = &lt;width, height&gt;,<br>  ?next = ?box ++ d_width = 3.</code> | <code>widened-inline(?box, ?next) ←<br>  ?box = ⟪width, height⟫,<br>  ?next = ?box ⊕ Δwidth = 3.</code> |

A name that labels no slot is **ill-formed**. **`++`** does not add a slot.
A positional aggregate (`<?w, ?h>`, no labels) has nothing for a named delta
to select; that application is **ill-formed**. Use a positional delta aggregate
instead.

**Sentence shape.** **`A`**, **`C`**, and **`B`** stay the sentence of §10. The
application may sit in **`C`**, and a match on the updated aggregate may sit
in **`B`**:

| ASCII | Unicode |
| --- | --- |
| <code>measured(?box, ?next) :-<br>  ?box = &lt;width, height&gt;,<br>  $_d_width :% ((d_width = 1) %: false),<br>  ?next = ?box ++ $_d_width -:<br>    ?next ~ &lt;?w, _&gt;, ?w = 1.</code> | <code>measured(?box, ?next) ←<br>  ?box = ⟪width, height⟫,<br>  $_Δwidth :% ((Δwidth = 1) %: false),<br>  ?next = ?box ⊕ $_Δwidth ⊨<br>    ?next ~ ⟪?w, _⟫, ?w = 1.</code> |

`,` binds tighter than `:-` and `-:` (§5.6). The match in **`B`** collapses
**`?next`**. `?w` is the updated first slot.

An unapplied delta stays the ephemeral SSA holding **`$_d_width :% (F %: false)`**. That
ephemeral holding is traced and evaporates from active state at quiescence (§12.6).

### 5.9 Infix combinator

**`&`** (glyph **`·`**) is an infix combinator. **`A & B`** is one composite
form whose parts are **A** and then **B**. It continues the splice metaphor of
**`#&`** (§5.7): several forms become one form at one site. It **supersedes
`.`** for that combination in the term language. **`.`** remains cons **inside**
a list, set, or map (§8) and is not an operator between operands.
**`?a . ?b`** is not a term; write **`?a & ?b`**.

| Form | Unicode | ASCII |
| --- | --- | --- |
| `&` | · | `&` |

| ASCII | Unicode |
| --- | --- |
| `?page = ?head & ?body` | `?page = ?head · ?body` |
| `[?a] & [?b]                  -- two lists, one composite` | `[?a] · [?b]                  -- two lists, one composite` |

**`&`** does not iterate one binding at a time (that is **`#?x`**) and it does
not capture a remainder (that is rest, §8).

**Not `#&`, and not rest.** The three uses of **`&`** occupy different
positions:

| Spelling | Position | Reading |
| --- | --- | --- |
| `#&` | `#` glued to `&`, then a collection | collection splice (§5.7) |
| `& VAR` | inside a list, set, or map expression | rest (§8) |
| `A & B` | between two operands, outside that rest production | this combinator |

**`#&[& ?x]`** is a splice of a collection whose inner **`&`** is rest. Neither
**`&`** is the combinator. **`[?a & ?b]`** is rest. **`[?a] & [?b]`** is the
combinator.

---

## 6. In-place Matching

`~ PATTERN` is a **VAR** form: it stands for a variable wherever a variable is
allowed and performs **structural matching** at that position. `PATTERN` may be a
map, list, set, aggregate, string, or regex (§4, §4.1, §2).

**`OPERAND ~ PATTERN`** is the same reading as **`OPERAND = ~ PATTERN`**. The
infix form binds like **`=`** (§5.6). Aggregates use it in lvar form
(`?point ~ <?x, ?y>`) and in value form (`?point ~ <?arm, _>`), glyph brackets
included (§4.1).

Matching is written with equality to an lvar or by placing `~ PATTERN` in an
argument position:

| ASCII | Unicode |
| --- | --- |
| `?x = ~ "foo {?bar}"         -- string pattern; ?bar binds suffix ('foo {?bar}' equivalent)` | `?x = ~ "foo {?bar}"         -- string pattern; ?bar binds suffix ('foo {?bar}' equivalent)` |
| `?x = ~ {:key ?val}          -- map pattern; ?val binds value` | `?x = ~ {:key ?val}          -- map pattern; ?val binds value` |
| `?x = ~ /(?P<a>\w+)/         -- regex; named capture ?a binds` | `?x = ~ /(?P<a>\w+)/         -- regex; named capture ?a binds` |
| `rel(~ "foo {?bar}")         -- in-place match in arg position` | `rel(~ "foo {?bar}")         -- in-place match in arg position` |
| `?point ~ <?x, ?y>           -- aggregate, lvar form (§4.1)` | `?point ~ ⟪?x, ?y⟫           -- aggregate, lvar form (§4.1)` |
| `?point ~ <?arm, _>          -- aggregate, value form; _ discards one slot` | `?point ~ ⟪?arm, _⟫          -- aggregate, value form; _ discards one slot` |

For regex patterns, named captures bind directly to lvars. Unnamed groups are
discards.

**Metadata** — `literal ^ ~ {:doc ?x}` uses the same `~ PATTERN` mechanism on the
preceding form’s metadata (§11). Map **keys** in that position are **constants** (§11
**Constant keys**).

**Sets** — unification involving a set and a non-set pattern distributes into
**instances**; unifying with a set pattern treats the set as one value (§7).

---

## 7. Set Instance Semantics

The behaviour of a **set** depends on the **pattern** it is unified against:

- If the pattern is a set (`#{...}`), the set unifies as a **single value**.
- If the pattern is **not** a set (e.g. `?x`), each element of the set is an
  **independent instance** — the pattern matches each element separately.

| ASCII | Unicode |
| --- | --- |
| `#{1 2 3} = ~ ?x             -- instances: ?x = 1, ?x = 2, ?x = 3` | `#{1 2 3} = ~ ?x             -- instances: ?x = 1, ?x = 2, ?x = 3` |
| `#{1 2 3} = ~ #{& ?vals}     -- collection: ?vals binds the whole set` | `#{1 2 3} = ~ #{& ?vals}     -- collection: ?vals binds the whole set` |

This applies for both **assertion** and **matching**. A ground set asserts
multiple instances; a set of patterns matches multiple instances.

For **sets of sets**, behaviour is **recursive**. Each inner set is an instance;
matching that instance against a non-set pattern distributes again:

| ASCII | Unicode |
| --- | --- |
| `#{#{1 2} #{3 4}} = ~ ?x     -- ?x = #{1 2}, ?x = #{3 4}  (two instances)` | `#{#{1 2} #{3 4}} = ~ ?x     -- ?x = #{1 2}, ?x = #{3 4}  (two instances)` |
| <code>?x = ~ ?y                   -- ?y = 1, ?y = 2  (from #{1 2})<br>                             -- ?y = 3, ?y = 4  (from #{3 4})</code> | <code>?x = ~ ?y                   -- ?y = 1, ?y = 2  (from #{1 2})<br>                             -- ?y = 3, ?y = 4  (from #{3 4})</code> |

**Maps and lists** are **structural** — they unify as a single value regardless
of the outer pattern shape:

| ASCII | Unicode |
| --- | --- |
| `{:key ?val}                  -- single value: key maps to value` | `{:key ?val}                  -- single value: key maps to value` |
| `[?a ?b]                      -- single value: positional tuple` | `[?a ?b]                      -- single value: positional tuple` |

So `{:bindings {?g "clarity"}}` applies directly for metadata and traces — a map
is one value; a set wrapper is only needed to assert several values each matching
the same pattern.

---

## 8. Collection Destructuring

`.` separates a single entry (**cons**); `&` captures all remaining entries
(**rest**). Both operators are **uniform** across lists, sets, and maps.
Infix **`&`** between operands is the combinator (§5.9), not this rest marker,
and **`.`** is not that combinator. **`#&`** remains collection splice (§5.7).

| ASCII | Unicode |
| --- | --- |
| `[?f . ?s & ?r]           -- list: first, second, rest` | `[?f . ?s & ?r]           -- list: first, second, rest` |
| `#{?f . ?s & ?r}          -- set: one element, another, rest` | `#{?f . ?s & ?r}          -- set: one element, another, rest` |
| `{?k ?v & ?r}             -- map: first key-value pair, rest` | `{?k ?v & ?r}             -- map: first key-value pair, rest` |

Without `.` or `&`, pattern forms are as in §4:

| ASCII | Unicode |
| --- | --- |
| `[?a ?b ?c]               -- tuple: exactly three elements` | `[?a ?b ?c]               -- tuple: exactly three elements` |
| `#{?a ?b}                 -- instances (§7)` | `#{?a ?b}                 -- instances (§7)` |
| `{:name ?n, :age ?a}      -- properties` | `{:name ?n, :age ?a}      -- properties` |

**Gathering a relation into a collection** — Collections (§4) cannot
embed atoms. **If** you need to collect every answer of a
relation into a list or set **value**, do it in the **head** of an implication
that uses destructuring (`&`), not by “inlining” the relation inside `[` … `]`
or `#` `{` … `}` in the body. This is a **grammar-level** requirement for that
pattern, **not** a stylistic mandate for every rule head:

| ASCII | Unicode |
| --- | --- |
| `goal-options([& ?v]) :- valid-editing-goal(?v)` | `goal-options([& ?v]) ← valid-editing-goal(?v)` |
| `active-ids(#{& ?id}) :- user(?id, ?status), ?status = "active"` | `active-ids(#{& ?id}) ← user(?id, ?status), ?status = "active"` |

---

## 9. Relations

An **atom** is a predicate symbol applied to terms:

```
ATOM  = LABEL [ '^' NAME ]? '(' [ ARG [ ',' ARG ]* ]? ')'
LABEL = NAME | NS '#' NAME
```

The optional glued **`^` NAME** is a meta tag, **`parent^up`**. There is no
whitespace around that **`^`**. It is not spaced metadata attachment (§11).
A **relation** is the set of tuples, or a declared relation; the syntactic
expression is the atom.

Each **term** in an argument position may be any **expression** permitted by `ARG` in the Appendix —
typically a variable, constant, collection, `_`, or a nested atom.
An atom nested inside another atom's argument, `outer(inner(?x), ?y)`, goes
beyond plain Datalog, which has no such form.
An argument may also be a glued tag, **`column^label`**, or a variable with
metadata, **`?_author ^:given <q1, :author>`** (§3, §11).

**Argument roles** — Use **`?name`** for positions that must **match** what is
already known (**inferred**, §3). Use **`$name`** for positions the relation or
tool **produces** (**deduced**, §3). The same relation label may appear with
either shape; the sigil states the data flow at that site.

**Naming** — relation names are declarative; they name facts, not actions:

| ASCII | Unicode |
| --- | --- |
| `name(?first, ?last)          -- correct` | `name(?first, ?last)          -- correct` |
| `editing-goal(?g)             -- correct` | `editing-goal(?g)             -- correct` |
| `collect-name(?first, ?last)  -- incorrect: imperative` | `collect-name(?first, ?last)  -- incorrect: imperative` |

Names, primes, and keywords are written as in [notation.md §1.1](notation.md#11-identifiers) and [§1.2](notation.md#12-primes).

**Namespaces** — names may be scoped with `#` (full convention in §17.7).

**Composition** — Prefer **nested** subexpressions and **argument** lvars with
constraints (§3): e.g. `outer(inner(?x), ?y)` or `outer(?r, ?y)` with
`?r -: inner(?x)`. Parameterise over **expressions in argument positions**, not over
the predicate symbol.

---

## 10. Rules and Implication

A base-logic statement is written with the positions **`A`**, **`C`**, and **`B`**. A **sentence** may be:

- an expression (the body **`C`** only),
- `A :- (C -: B)`,
- optionally followed by `;` **abductives** (§16). `@choose` and `@each` are quantified forms ([quantified.md](logics/quantified.md)). `@when`, `@distinct`, and `@for` compose with a quantified form. A constraint **`-:`** is the right of the chain, and after an abductive it is written `-:` **TAIL** (§12).

Which written side is called the head and which the tail is left open ([notation.md §1.10](notation.md#110-head-and-tail)).

| Form | Unicode | ASCII |
| --- | --- | --- |
| `:-` | ← | `:-` |

**Multi-line statements.** A multi-line statement ends with `.`. The writing rule is [notation.md §1.7](notation.md#17-multi-line-statements).

```
RULE        = LOGIC-EXPR [ ';' ABDUCTIVE ]?
            | LOGIC-EXPR ';' ABDUCTIVE '-:' TAIL
NESTED-RULE = HEAD ':-' '(' RULE ')'
EXPR        = LOGIC-EXPR
LOGIC-EXPR  = HEAD
            | '-:' LOGIC-EXPR
            | HEAD '-:' LOGIC-EXPR
            | ':-' LOGIC-EXPR
            | HEAD ':-' LOGIC-EXPR
            | ':%' LOGIC-EXPR | '%:' LOGIC-EXPR | ':~' LOGIC-EXPR | '~:' LOGIC-EXPR | ':@' LOGIC-EXPR | '@:' LOGIC-EXPR
            | HEAD ':%' LOGIC-EXPR
            | HEAD '%:' LOGIC-EXPR
            | HEAD ':~' LOGIC-EXPR
            | HEAD '~:' LOGIC-EXPR
            | HEAD ':@' LOGIC-EXPR
            | HEAD '@:' LOGIC-EXPR
HEAD        = BODY | '(' EXPR ')' [ METADATA-ATTACH ]*
TAIL        = BODY | '(' TAIL ')' | '(' EXPR '-:' TAIL ')'
BODY        = LITERAL | LITERAL ',' BODY | '(' BODY ')' [ METADATA-ATTACH ]?
-- '^^' is recognised before '^'. Spaced attachment is METADATA-ATTACH.
-- Glued rel^label is part of ATOM, not METADATA-ATTACH (§11).
```

### Unification in the base logic

The base logic is `:-` and `-:`. The statement is written with three positions. **`C`** is the body, in the middle.

```
A :- (C -: B)
```

**`C`** queries the current graph.

**`B`** unifies against **`C`**.

**`A`** unifies against **`B`** and **`C`**.

That unification is the meaning of the base logic. **`HEAD`**, **`BODY`**, and **`TAIL`** are names in the grammar.

The current graph is the one graph unification is working on. A graph is a value. The database of graphs is all graphs that have been talked about so far.

**Position shape** — **`HEAD`** is a **`BODY`** or a parenthesized **`EXPR`**. An atom alone (`rel(?x)`)
can stand in **`A`**; a bare lvar alone (`?x`) is a value with no standalone rule
meaning until composed in a larger statement. Validity is determined by how the
**whole** sentence is queried, not by restricting **`A`** to atom, goal, or tool
call forms.

**Safety by default** — Variables that appear in **`A`** should also appear
in **`C`**, so conclusions are tied to support in the same rule. The rule
applies to variables **`A`** **concludes**, not variables **`A`** **binds**
(e.g. in **`?reader = #"…" :- …`**, **`?reader`** is a binding in **`A`**, so the
safety rule does not apply to it; **`{?var}`** slots in that template are
supported by the same **`C`**). When
a concluding variable in **`A`** cannot appear in **`C`**, record **provenance** in
metadata (§11) instead of leaving unexplained gaps (e.g. `:file`, `:heading`,
`:doc`).

**Conjunction** is `,`; **disjunction** is `|`; parentheses group. A **literal**
is an atom or a negated atom, and in RPL also the other body parts listed
below. A **clause** is a whole rule or fact. A literal may be an atom
optionally annotated with **`METADATA-ATTACH`** (§11), a
**`VAR '=' OPERAND`** with the same optional annotations, or a
**`DELTA-NAME '=' OPERAND`** (§5.8). Equality is a built-in atom.
**`VAR '=' OPERAND`** covers equality
such as **`?x = ?y`**, **`$focus = "unknown"`**, **`$w = <$r, ?t>`**, and
**`$l = |#?x|`**. The async bind sugar **`LVAR '=' ASYNC-ATOM`** (§13.3) is
that same literal: an **`ASYNC-ATOM`** is a **`TOOL`** or an **`ASYNC-VAR`**,
and both are an **`OPERAND`**. A comparison between operands is also a
literal, such as **`?level < 40`**, **`?x != ?y`**, **`?x > ?y`**,
**`?x <= ?y`**, and **`?x >= ?y`** (§5.1). Goals, tools, variables, constants, expansions,
splices, aggregates, and a parenthesised expression are RPL extensions beyond
Datalog and remain accepted as literals (Appendix **`LITERAL`**,
**`'(' EXPR ')'`**). **`^^`** is recognised before
**`^`**.

**Double implication** — `HEAD :- (HEAD :- BODY)` is **allowed**. It can express
**nested** or **method-shaped** decompositions (sometimes compared to HTN). That
shape is **one permitted idiom**, not **the** runtime model: nothing requires
hierarchical task networks, and planning stays agent-chosen (§18.3, §16.6).

**Grouping and metadata** — In `( BODY )` followed by **`METADATA-ATTACH`**,
the **meaning** is metadata access on the grouped body (§11). Without the
parentheses, the attachment stays on the preceding literal (§5.6).

**Typical `A`** — **`A`** is often a **relation** (§9), a **goal** (%…, §15), or
a **tool** call (`$…`, §14), but any expression above may appear. Async vars `$x`
without parentheses are values, not tool calls (§13).

### Inference modes

**Deductive** inference is **top-down**: from what is asserted toward what must
hold. **Inductive** inference is **bottom-up**: from evidence toward conclusions.
**Abductive** inference explores **branching worlds**: alternative bindings or
cases that could explain the body.

By default, inference in a program is treated as **inductive**. A **goal** (`%…`,
§15) shifts the surrounding work toward **deductive** reading (witness-seeking from
a stated **`A`**). **Linear** operators (`:%`, `%:`, [linear.md](logics/linear.md)):
**`A`** and **`B`** query the current graph; **`A`** can only say versions of holds or not holds, and **`B`** says persistent or ephemeral. A
single expression may mix all three readings at once.

The arrows in rules and additional logics can be read as modelling these modes, but
that reading is **not** an execution order: the **agent** may evaluate in any order
or strategy, provided the **result** matches what strict adherence to those models
would yield. In particular, **`:-`** does **not** mandate a fixed direction from
**`A`** to **`B`** or from **`B`** to **`A`**.

---

## 11. Metadata

**Metadata space** belongs to the **agent**. Programs attach metadata with `^` and
`^^`; the agent **owns** the meta map, may add keys the program never mentions, and
**infers** contents such as `:result`, `:can`, and `:config` from usage rather than
requiring authors to pre-populate them ([`mck.3`](../../rpl/layer/mck.md);
[agent-mck.md](../agent-mck.md)).

**Lexer.** Spaced attachment and a glued meta tag are written as in [notation.md §1.6](notation.md#16-metadata-access). **`^^`** is recognised before **`^`**.

**`METADATA-ATTACH`** covers the forms of this section:

```
^^ VAR
^^ LVAR VAR
^^ BINDING-MAP
^^ ~ PATTERN
^ VAR
^ METADATA-MAP
^ ~ PATTERN
^ KEYWORD ( ELEMENT | EXPANSION | BINDING-MAP )
^ NAME ( ELEMENT | EXPANSION )
```

**`^:given`** is the keyword form with a **`SCALAR`**. A **`SCALAR`** is an
**`ELEMENT`**.

In **`literal ^ VAR`** and **`literal ^^ VAR`**, the **meaning** is access to
**metadata** on the immediately preceding form, or to the **`bindings`**
sub-map of that metadata when using **`^^`**. The operand is a **VAR** (§3, §6):
an lvar, async var, `~ PATTERN`, or other permitted form.

**Full map and patterns** — bind or match the whole metadata map:

| ASCII | Unicode |
| --- | --- |
| `literal ^ ?meta              -- entire metadata map -> ?meta` | `literal ^ ?meta              -- entire metadata map -> ?meta` |
| `literal ^ ~ {:doc ?x}        -- match :doc, bind ?x` | `literal ^ ~ {:doc ?x}        -- match :doc, bind ?x` |
| `literal ^ ~ {:key ?v, ...}   -- destructure several fields` | `literal ^ ~ {:key ?v, ...}   -- destructure several fields` |

The full EDN constant set is valid as map keys inside `~ PATTERN` **on metadata**
(see **constant keys** below).

| ASCII | Unicode |
| --- | --- |
| `literal ^ ~ {:status ?s}     -- keyword key` | `literal ^ ~ {:status ?s}     -- keyword key` |
| `literal ^ ~ {foo ?v}         -- symbol key` | `literal ^ ~ {foo ?v}         -- symbol key` |
| `literal ^ ~ {"key" ?v}       -- string key` | `literal ^ ~ {"key" ?v}       -- string key` |

**Constant keys (metadata maps)** — In a **metadata** map attached **directly**
to a literal with **`^`** — `literal ^ {…}` and `literal ^ ~ {…}` — **every map
key must be a constant** (`KEYWORD`, `STRING`, `SYMBOL`, `NUMBER`, `BOOLEAN`,
or `NIL`). An **lvar** or **avar** **must not** appear in **key** position.
The outer key of **`^:bindings {…}`** and of **`^ ~ {:bindings {…}}`** is the
constant **`:bindings`**. The map under **`:bindings`** is a **`BINDING-MAP`**,
so its keys may be lvars. This constant-key restriction does not apply to
`~ PATTERN` on an lvar that already holds a map (§6), and not to a
**`BINDING-MAP`**.

**Binding maps** — **`^^ {…}`** and **`^^ ~ {…}`** are a **`BINDING-MAP`**.
A key may be an lvar or a constant. Trace maps such as
**`{?g "publish", ?d "draft-0"}`** are binding maps (§12.3). **`$json`**
serialises those lvar keys (`rpl.12`). A **`^`** metadata map stays
constant-key only.

**Variable keys** — To match or enumerate by a **dynamic** key, **bind** the whole
metadata or bindings map, then match it as an ordinary value:

| ASCII | Unicode |
| --- | --- |
| `expr ^^ ?b, ?b ~ [?key, ?value]` | `expr ^^ ?b, ?b ~ [?key, ?value]` |

(Or use multiset / rest forms as needed; `~` on `?b` follows §4 / §6.)

**Single metadata key** — these are **alternative spellings** with the **same
reading** (one field of metadata). None is the mandated normal form; rewrites
below are only for clarity.

- **Keyword key** — `^:KEY VAR` (e.g. `^:scope ?s`, `^:result ?r`).
- **Symbol key** — `^` *name* `VAR` with no colon: *name* is a bare **symbol** (same
  role as a map key in `^ ~ {name ?v}`), e.g. `^doc ?x`, `^draft-id ?d`.

| ASCII | Unicode |
| --- | --- |
| `literal ^:scope ?s     -- same reading as: literal ^ ~ {:scope ?s}` | `literal ^:scope ?s     -- same reading as: literal ^ ~ {:scope ?s}` |
| `literal ^doc ?x        -- same reading as: literal ^ ~ {doc ?x}` | `literal ^doc ?x        -- same reading as: literal ^ ~ {doc ?x}` |

**Bindings (`:bindings`)** — Values live under the **`:bindings`** entry in
metadata (often written as its own map). These surface forms are **equivalent
readings**; pick any. **No** required expansion of `^^` into `^:bindings` or into
`^ ~ {:bindings …}` — each is an acceptable **terminal** form.

- **`^^ ~ {…}`** — pattern over the binding map. Keys may be lvars or constants.
  Values are `VAR`s.
- **`^^ {…}`** — written binding map (typical in **traces**, §12). Keys may be
  lvars or constants.
- **`^:bindings {…}`** — explicit keyword key on the outer metadata map.
- **Single binding slot** — `^^` *lvar* `VAR`: the **lvar** is the map key and
  *VAR* is the value, same reading as `^^ ~ {lvar VAR}` (e.g. `^^ ?a ?a`,
  `^^ ?draft-id ?draft-id`).

| ASCII | Unicode |
| --- | --- |
| `literal ^^ ~ {?a ?b, ?c ?d}` | `literal ^^ ~ {?a ?b, ?c ?d}` |
| `literal ^:bindings {?a ?b, ?c ?d}` | `literal ^:bindings {?a ?b, ?c ?d}` |
| `literal ^ ~ {:bindings {?a ?b, ?c ?d}}` | `literal ^ ~ {:bindings {?a ?b, ?c ?d}}` |

The three lines above are the same meaning (illustrative equivalence).

| ASCII | Unicode |
| --- | --- |
| `literal ^^ {?a "val1", ?c "val2"}           -- ground bindings` | `literal ^^ {?a "val1", ?c "val2"}           -- ground bindings` |
| `literal ^:bindings {?a "val1", ?c "val2"}  -- same reading` | `literal ^:bindings {?a "val1", ?c "val2"}  -- same reading` |
| `^^ ?a ?a` | `^^ ?a ?a` |
| `^^ ~ {?a ?a}` | `^^ ~ {?a ?a}` |

Same reading (single-slot binding pattern).

### Meta tags on relation references {#meta-tags-on-relation-references}

Writing `rel^label` (or `column^label` when naming an argument position) refers
to an instance of a relation that carries the meta tag `label`. The **`^`** is
glued: no whitespace on either side. **`parent^up(?x, ?y)`** is a tagged
relation. **`parent(?x, ?y) ^:doc ?d`** is spaced metadata attachment. The two
forms are distinct. The purpose is to
tell apart several uses of the same relation in one rule. Once a fact instance is
bound to a tag in a rule, that same instance cannot bind to another tag in the same
rule, so differently tagged uses are always distinct facts.

| ASCII | Unicode |
| --- | --- |
| `grandparent(?x, ?z) :- parent^up(?x, ?y), parent^down(?y, ?z)` | `grandparent(?x, ?z) ← parent^up(?x, ?y), parent^down(?y, ?z)` |

The same reading applies when a heading or prose materialises tagged atoms.

The same **bindings** shapes attach when a **goal head** lists capture arguments
on the body (§15.1).

**`:given`** — **`^:given`** takes any scalar, including an aggregate. It is
the dependence of the unknown it annotates (§3). Unlike the union rule below,
**`:given`** does not accumulate a set. One unknown has one dependence.
Conflicting **`:given`** values fail unification or merge. A **`?_name`**
without **`^:given`** alpha-renames across a graph merge and across a rule
expansion. **`:scope`** is written scope tracking and is not this key.

**Binding metadata semantics** — Binding is **unify** and **union**: bound values
for a key **accumulate as a set**, except **`:given`**, **`:memo`**, and
**`:warrant`**. Within one world, new bindings **unify** with
existing members; across worlds (abductive branches, etc.) the
results **union**. Metadata is never **set** in the destructive sense (replacing a
single value). Asserting a key again **adds** another member—e.g. **`:pred`** may
be recorded for one relation and asserted again for another without overwriting
the first. **`:memo`** does not accumulate as a set of alternatives across
traces. A separate trace never adds an alternative to an earlier memo. It adds
a constraint ([lrpl.md §3](lrpl.md)). **`:warrant`** does not accumulate: a
repeated **`:warrant`** on one entry does not add a second warrant
([lrpl.md §4](lrpl.md)).

**Distribution** — `^` on a grouped body distributes only to literals whose vars
appear in the pattern (examples use `->` as “same programme, rewritten for
display”, not as a required step). Without parentheses, the attachment stays
on the preceding literal: `a, b ^:given ?x` is `a, (b ^:given ?x)` (§5.6).

| ASCII | Unicode |
| --- | --- |
| `(?a, ?b) ^ ~ {foo ?a}               ->  ?a ^ ~ {foo ?a}, ?b` | `(?a, ?b) ^ ~ {foo ?a}               ->  ?a ^ ~ {foo ?a}, ?b` |
| `(?a, ?b, ?c) ^ ~ {foo ?a, bar ?c}   ->  (?a, ?c) ^ ~ {foo ?a, bar ?c}, ?b` | `(?a, ?b, ?c) ^ ~ {foo ?a, bar ?c}   ->  (?a, ?c) ^ ~ {foo ?a, bar ?c}, ?b` |

**Provenance** — typical metadata keys:

```
:file      "editing-session.md"
:heading   "Section 2.1"
:relation  editing-goal(?g)
:user      "alice"
:doc       "user selected editing goal during collaborative edit"
```

**Reserved keys** — These keys have normative meaning; other keys may still be
used when the agent can infer intent from patterns (e.g. `:config` matched with
`-: ^:config ~ {:env ?e, :region ?r}` need not be reserved):

| Key | Role |
|-----|------|
| `:memo` | Constraint memo on an lvar: a rubric or a set of rubrics, written by evaluation ([lrpl.md §3](lrpl.md)) |
| `:warrant` | Warrant on a trace: `<MEMO, BINDING-MAP>`. A repeated `:warrant` on one entry does not accumulate ([lrpl.md §4](lrpl.md)) |
| `:bindings` | Ground or pattern capture map (this section) |
| `:result` | Primary tool-result slot (`$tool ^:result ?r`, §14) |
| `:pred` | Predicate **signpost** — long form only: `^:pred #"rel(?x,?y)"` (no `'` shorthand). Stores a real value but **no direct interpretation** as truth: `rel(?x,?y)` alone is never ground; what holds is that the **expression exists**, signposting that `rel` is a relation with those arguments. May be asserted again for other relations. On `true` (and similar assertion heads), `:pred` differs between worlds only **after** branching (abduction, modal, etc.); a `:pred` recorded mid-interpretation is **schema-scoped** to that branch. |
| `:lang` | Language of an interpretation for this world ([interpretive.md](logics/interpretive.md)); ties assertion to interpretive context. |
| `:can` | **Capabilities** the agent may exercise. **Never set by a program.** Queried in the body (`head :- body, ^:can :notify`) or as a constraint (`head :- body -: ^:can :notify`). Once the agent knows what `:can` means, it **infers** contents from usage; authors do not populate it. Distinct from any separate `can(...)` relation used under `-:`. |
| `:given` | Dependence of an unknown (§3): what the unknown is conditioned on. The value is any scalar, including an aggregate that bundles several conditioning values. `?_z ^:given ?x`, `?_z ^:given <?x, ?y>`. Establishes global identity across graph merges and rule expansions. An anonymous `?_` gains that identity from the same annotation. |
| `:scope` | Written scope tracking. Reserved for that use. Authors do not set `:scope` to give an unknown a global identity; that identity is `:given`. |

**Context-sensitive defaults**:

| ASCII | Unicode |
| --- | --- |
| `relation ^ ~ {doc ?x}      -- :doc is the primary key` | `relation ^ ~ {doc ?x}      -- :doc is the primary key` |
| `$tool ^ ~ {result ?x}      -- :result is the primary key` | `$tool ^ ~ {result ?x}      -- :result is the primary key` |
| `%goal ^ true \| false        -- truth value, not a map` | `%goal ^ true \| false        -- truth value, not a map` |

---

## 12. Constraints and Tracing

### 12.1 Constraint Syntax

`-:` expresses an **invariant**. In `A :- (C -: B)`, **`B`** must hold.
Unification of that statement is [§10](#unification-in-the-base-logic).

| Form | Unicode | ASCII |
| --- | --- | --- |
| `-:` | ⊨ | `-:` |

Examples:

| ASCII | Unicode |
| --- | --- |
| `edit-brief(?d, ?g), editing-goal(?g) -: valid-editing-goal(?g)` | `edit-brief(?d, ?g), editing-goal(?g) ⊨ valid-editing-goal(?g)` |
| `edit-brief(?d, ?g), editing-goal(?g), valid-editing-goal(?g) -: true` | `edit-brief(?d, ?g), editing-goal(?g), valid-editing-goal(?g) ⊨ true` |
| `edit-brief(?d, ?g), editing-goal(?g), valid-editing-goal(?g)` | `edit-brief(?d, ?g), editing-goal(?g), valid-editing-goal(?g)` |

Exclusion invariant:

| ASCII | Unicode |
| --- | --- |
| `rel1(?x, ?y), rel2(?y) -: false` | `rel1(?x, ?y), rel2(?y) ⊨ false` |

Conditional invariant via metadata matching:

| ASCII | Unicode |
| --- | --- |
| `edit-brief(?d, ?g, ?notes) ^ ~ {:g "publish"} -: valid-editing-goal(?g), ?notes != ""` | `edit-brief(?d, ?g, ?notes) ^ ~ {:g "publish"} ⊨ valid-editing-goal(?g), ?notes != ""` |

### 12.2 Constraint Grounding

Every statement modifies memory. That includes a statement that updates a
rule in a world by adding metadata to it. There is no distinction between
open traces and other traces.

A trace is a format, and it is memory. Being ground is not a condition of
being a trace. Being ground says how settled a statement is, not whether it
is remembered. Settled means every variable is bound. A constraint is a
trace from the moment it is introduced. Every trace holds from introduction
onward.

```
Ungrounded (free variables)    live check — re-evaluated during quiescence
                               as new bindings touch its variables
Fully grounded (no free vars)  settled
```

An ungrounded constraint is an ongoing obligation. Each time quiescence produces
new bindings that touch the constraint’s variables, the constraint is
re-evaluated. Re-evaluation does not by itself write a new trace. A new trace
is written when a constraint is added, narrowed, or retracted. When every
variable is bound, the constraint is settled. A constraint that never grounds
remains a live check for the lifetime of the program.

Settled does not mean final. Retracting a fact re-checks every constraint that
relied on it.

### 12.3 Trace Format

A trace is a format, and it is memory. What is not a trace is not remembered.
Memory is the aggregate of all traces so far. A later trace adds to earlier
ones and does not replace them. A trace can be thought of as a form of chain
of thought. Being ground is not a condition of being a trace. Goal, warrant,
and memo entries with open variables are traces. Each trace carries the binding
context in scope, using **`^^`** and a **`BINDING-MAP`** (§11). Lvar keys in
that map are legal:

| ASCII | Unicode |
| --- | --- |
| `editing-goal(?g) ^^ {?g "publish", ?d "draft-0"} -: true` | `editing-goal(?g) ^^ {?g "publish", ?d "draft-0"} ⊨ true` |
| `%needs-edit ^^ {?d "draft-0", mode "line-edit"} -: true` | `%needs-edit ^^ {?d "draft-0", mode "line-edit"} ⊨ true` |
| `%needs-discovery ^ false` | `%needs-discovery ^ false` |

To relate trace keys to lvars (e.g. `?g` / `?d`), bind the map and match it (§6):

| ASCII | Unicode |
| --- | --- |
| `editing-goal(?g) ^^ ?b, ?b ~ {g ?g, d ?d} -: true` | `editing-goal(?g) ^^ ?b, ?b ~ {g ?g, d ?d} ⊨ true` |

The **Log** is the ordered **history of state** (**memory**). It is a store
that contains only traces. Ordering in that trace log is **significant**.
Each trace holds from introduction onward. A later trace adds to earlier ones
and does not replace them. **To log** a sentence is to write its trace.

A trace entry is a statement, so a multi-line trace entry follows [notation.md §1.7](notation.md#17-multi-line-statements).

**Canonical trace / log entry:**

```
op SEP meta SEP sentence
```

**`SEP`** is a field separator (not an RPL token) separating the three fields of a trace entry.

**`op`** is **`true`** (asserting the sentence holds) or **`false`** (asserting
the sentence is no longer true / retracted). **`meta`** carries
provenance/metadata ([§11](#11-metadata)). **`sentence`** is any RPL sentence.

Most additional-logic operators apply to sentences inside the logic rather than
the log envelope, so a single canonical trace format keeps logs consistent
regardless of which additional logics are in play
([linear.md](logics/linear.md)).

The canonical entry is the trace format, for open and ground sentences alike.
A trace maps to that entry:

```
S ^^ M -: true   →   true SEP M SEP S
S ^^ M -: false  →   false SEP M SEP S
```

### 12.4 Trace Retraction

Retract by asserting the same constraint with `-: false`:

| ASCII | Unicode |
| --- | --- |
| `editing-goal(?g) ^^ {?g "publish", ?d "draft-0"} -: false` | `editing-goal(?g) ^^ {?g "publish", ?d "draft-0"} ⊨ false` |

**`^^ {…}`** is a **`BINDING-MAP`** (§11): lvar keys are legal, as in
**`{?g "publish", ?d "draft-0"}`**. A **`^ {…}`** metadata map still requires
constant keys.

`¬A` is sugar for `A -: false` (`¬A` ≡ `A -: false`). A change of location is
an ephemeral holding; the previous location is retracted:

| Form | Unicode | ASCII |
| --- | --- | --- |
| `¬` | ¬ | `A -: false` |

| ASCII | Unicode |
| --- | --- |
| <code>relocated(?who, ?to) :-<br>  at(?who, ?from),<br>  true :% (move(?who, ?to) %: false),<br>  at(?who, ?from) -: false,<br>  at(?who, ?to).</code> | <code>relocated(?who, ?to) ←<br>  at(?who, ?from),<br>  true :% (move(?who, ?to) %: false),<br>  at(?who, ?from) ⊨ false,<br>  at(?who, ?to).</code> |

**`true :% (move(?who, ?to) %: false)`** is the ephemeral holding. It is traced
as an event and evaporates from active state at quiescence. **`¬at(?who, ?from)`**
is the retraction.

`¬` is explicit negation: a stated retraction, recorded in the trace log. `not`
(§5.5) is negation by absence (failure to prove).

### 12.5 Traces as Relations

Traces are queryable as ordinary relations. A future protocol can reason over
prior traces without separate persistence machinery.

A **later stratum** — the next **turn**, **session**, or **document handoff** —
does **not** restart from an empty store. It treats the **prior trace** (the Log of [§12.3](#123-trace-format)) as
memory: the aggregate of all traces so far. Those remembered statements remain
relations the new stratum may extend or retract under the rules above
([vision.md](../vision.md#the-trace), [cognition.md](../cognition.md)).

**Graph.** A **graph** is a value, and there are many of them. The database
of graphs is all graphs that have been talked about so far. The current graph
is the one graph unification is working on. The same **`?_name`** co-refers
inside one graph, outside a rubric or a warrant (§3). A graph is not Markdown
heading scope (§17.5), and it is not **`:scope`**.
**`:scope`** is written scope tracking
(§11). Heading scope decides which prose and rules belong to a section.
**`:scope`** records a written scope value. Neither one is a graph.

### 12.6 Deltas and the trace

A **log** is a store that contains only traces. The Log of §12.3 is that
store. **To log** a sentence is to write its trace.

A delta is an ephemeral holding, not a trace (§5.8, [logics.md §2](logics.md)). Forming
the delta binds the lexical SSA variable to the delta fact **`F`** in
**`$_d_width :% (F %: false)`**, which expands to
**`true :% ($_d_width :% (F %: false))`**. That ephemeral holding is logged as an event and
evaporates from active state at quiescence. **`++`** consumes that bound SSA
delta variable and yields the updated value. A constraint on that value is a
trace from the moment it is introduced, whether or not it is ground. When it
grounds, it is settled. An unapplied delta stays that ephemeral SSA holding.

---

## 13. Async Variables

An **async var** `$x` is a **deduced** position (§3, §9): its value is
**produced** by evaluation, not matched from prior facts. It also resolves
**asynchronously** — from user input, a tool result, or an external event. Unlike
an lvar `?x` (**inferred**, bound in the current deductive step), `$x`
**suspends** until a value is supplied.

| ASCII | Unicode |
| --- | --- |
| `$x           -- async var: value arrives asynchronously` | `$x           -- async var: value arrives asynchronously` |
| `$tool(...)   -- async tool call: result arrives asynchronously` | `$tool(...)   -- async tool call: result arrives asynchronously` |

**`$name`** without parentheses is a bare avar. **`$name(...)`** invokes a **tool**
(§14). Both share `$` and the same lifecycle; `(...)` disambiguates.
**`$_`**, **`$_name`**, and **`$_d_width`** are SSA variables (§3), not avars. Longest match
reads **`$_d_width`** and **`$_name`** before **`$name`**.

Prose emphasis `__word__` desugars to `$word` when the agent decides the value
must be collected externally (§17.2).

### 13.1 Avar Lifecycle

An avar is a **temporal connective** — it bridges **timesteps** in the operating
model (§18). States:

```
created     avar appears unbound during quiescence or plan progression
dispatched  the agent fires the corresponding async operation (step 8)
pending     between timesteps, awaiting external resolution
resolved    value arrives and is asserted into the store (step 1)
novel       delta computed; the resolved value triggers a new cycle (step 2)
consumed    participates in quiescence and planning (steps 3–7)
```

### 13.2 Temporal Semantics

Within a timestep, **lvars** unify deductively to fixpoint. **Avars** mark where
derivation needs external input:

```
?x      deductive: within the current timestep
$x      async: resolved at a future timestep
```

When several avars dispatch, **abductives** (§16) can sequence them; otherwise the
agent orders dispatch by capability and context.

### 13.3 Resolution as Grounded Constraint

When an avar resolves, **async novelty** (phase 1 of §18) is a trace (§12.2).
The resolved value is ground. Example with `^^` (§11):

| ASCII | Unicode |
| --- | --- |
| `$query-db("select * from issues where state = 'open'") ^ ~ {:result "[{id: 1}]"} ^^ {?query "select * from issues where state = 'open'"} -: true` | `$query-db("select * from issues where state = 'open'") ^ ~ {:result "[{id: 1}]"} ^^ {?query "select * from issues where state = 'open'"} ⊨ true` |

Bare avar:

| ASCII | Unicode |
| --- | --- |
| `$answer ^ ~ {:result "I'm fine, thanks"} -: true` | `$answer ^ ~ {:result "I'm fine, thanks"} ⊨ true` |

Values are ground; no free variables. Those traces are the trace log for async
history; retract with `-: false` (§12.4).

**Relational abstraction** — match tool results with **lvars** in metadata, not
`$` in the result position:

| ASCII | Unicode |
| --- | --- |
| `ask(?prompt, ?answer) :- $ask(?prompt) ^ ~ {:result ?answer}` | `ask(?prompt, ?answer) ← $ask(?prompt) ^ ~ {:result ?answer}` |
| `%greet :- ask("How are you?", ?answer)` | `%greet ← ask("How are you?", ?answer)` |

The tool is implementation detail; the relation is the interface.

**Async bind sugar** — In a **literal** whose form is **only** an **equality**
between an **lvar** and an **async relation** (a **tool** call `$…` or a bare
**avar** `$x`, §13–§14), the surface form:

| ASCII | Unicode |
| --- | --- |
| `?var = ASYNC_RELATION` | `?var = ASYNC_RELATION` |

is **sugar** for:

| ASCII | Unicode |
| --- | --- |
| `ASYNC_RELATION ^:result ?var` | `ASYNC_RELATION ^:result ?var` |

That is the same metadata reading as `ASYNC_RELATION ^ ~ {:result ?var}` (§11).
**`ASYNC_RELATION`** stands for any such tool call or avar on the right-hand side of `=`
(including nested grouping if the grammar permits).

---

## 14. Tools

Tools are **external capabilities**. They use the same implication and heading
patterns as relations and goals (§17).

### 14.1 Tool Call Syntax

A tool call is an **avar** (§13). Dispatch is phase 8; the result arrives as a
grounded constraint in a later phase 1 (§13.3).

| ASCII | Unicode |
| --- | --- |
| `$tool(?args)                               -- result discarded` | `$tool(?args)                               -- result discarded` |
| `$tool(?args) ^ ~ {:result ?r}             -- result bound to ?r (lvar)` | `$tool(?args) ^ ~ {:result ?r}             -- result bound to ?r (lvar)` |
| `$tool(?args) ^ ~ {:status ?s, :body ?b}   -- destructure via metadata` | `$tool(?args) ^ ~ {:status ?s, :body ?b}   -- destructure via metadata` |

`^` follows §11. Results bind to **lvars**; the **avar** is the call itself.

### 14.2 Built-in Tools

**`$ask`** — open-ended user input:

| ASCII | Unicode |
| --- | --- |
| `$ask(?prompt) ^ ~ {:result ?answer}` | `$ask(?prompt) ^ ~ {:result ?answer}` |

**`$choose`** — closed choice from a list of options:

| ASCII | Unicode |
| --- | --- |
| `$choose(?desc, ?options) ^ ~ {:result ?choice}` | `$choose(?desc, ?options) ^ ~ {:result ?choice}` |

Wrap in relations for goals:

| ASCII | Unicode |
| --- | --- |
| `$ask(?prompt, ?answer) :- $ask(?prompt) ^ ~ {:result ?answer}` | `$ask(?prompt, ?answer) ← $ask(?prompt) ^ ~ {:result ?answer}` |
| `$choose(?desc, ?options, ?choice) :- $choose(?desc, ?options) ^ ~ {:result ?choice}` | `$choose(?desc, ?options, ?choice) ← $choose(?desc, ?options) ^ ~ {:result ?choice}` |

**If** a tool such as `$choose` needs a **list value** built from every answer
of another relation, build that list via a separate rule **head** (§8)—because
the list in the body cannot embed the atom:

| ASCII | Unicode |
| --- | --- |
| `goal-options([& ?v]) :- valid-editing-goal(?v)` | `goal-options([& ?v]) ← valid-editing-goal(?v)` |
| `editing-goal(?g) :- goal-options(?options), choose("Select editing goal", ?options, ?g)` | `editing-goal(?g) ← goal-options(?options), choose("Select editing goal", ?options, ?g)` |

**`$json`** — **built-in** observability tool: writes the **raw binding** of an
lvar to the **chat** (user-visible transcript), not to an external HTTP API.

| ASCII | Unicode |
| --- | --- |
| `$json(?x)` | `$json(?x)` |

- **Argument** — exactly one **lvar** `?x`. The call **dispatches** only when `?x`
  is **bound** (or becomes bound before phase 8 in the same timestep, per
  ordinary tool scheduling in §18).
- **Chat effect** — the runtime appends one or more **newline-terminated** JSON
  values to the chat stream (**NDJSON**): each line is the JSON encoding of one
  possible **binding instance** of the **value reading** (§3) of `?x` at dispatch
  time.
- **Line payload (normative)** — each line is the bound **value** itself (not a
  wrapper object). Maps, lists, strings, numbers, booleans, and `null` map to
  JSON as usual; values with no JSON representation are encoded by a host-defined,
  stable convention (e.g. string fallback) and **must** be documented by the
  implementation.
- **Multiple instances** — when set-style or disjunctive semantics yields **more
  than one** ground binding for `?x` that is in play for this dispatch, the
  runtime **must** emit **one NDJSON line per** such binding instance, in
  deterministic order if the implementation enumerates multiple.

**Trace** — Like other tool calls, resolution is a trace (§13.3).
The **chat** carries the NDJSON payload; the trace records completion, e.g.:

| ASCII | Unicode |
| --- | --- |
| `$json(?x) ^ ~ {:tool :json} -: true` | `$json(?x) ^ ~ {:tool :json} ⊨ true` |

**Example (goal body)** — emit the captured binding after a choice is fixed:

| ASCII | Unicode |
| --- | --- |
| `% :- pending-choice(?value) ^^ {choice ?x}, $json(?x)` | `% ← pending-choice(?value) ^^ {choice ?x}, $json(?x)` |

Here `^^ {choice ?x}` (§11) attaches the symbol key `choice` to `?x` on that literal;
`$json(?x)` then prints the binding of `?x` to chat when the goal is pursued.

#### 14.2.1 User contract examples (closed pure-RPL programs)

These examples are intentionally written as **USER / AGENT scripts** because
`$json` is a user-facing contract in shell-style operation (§15.8), not an
internal-only debug stream.

**A. Value of a single binding**

USER:
| ASCII | Unicode |
| --- | --- |
| `user('foo')` | `user('foo')` |
| `% :- user(?u), $json(?u)` | `% ← user(?u), $json(?u)` |

AGENT:
```ndjson
"foo"
```

**B. Binding map via `^^ ?b`**

USER:
| ASCII | Unicode |
| --- | --- |
| `user('foo')` | `user('foo')` |
| `% :- user(?u) ^^ ?b, $json(?b)` | `% ← user(?u) ^^ ?b, $json(?b)` |

AGENT:
```ndjson
{"?u":"foo"}
```

**C. Multiple value instances**

USER:
| ASCII | Unicode |
| --- | --- |
| `user('foo')` | `user('foo')` |
| `user('bar')` | `user('bar')` |
| `% :- user(?u), $json(?u)` | `% ← user(?u), $json(?u)` |

AGENT:
```ndjson
"foo"
"bar"
```

**D. Multiple binding-map instances**

USER:
| ASCII | Unicode |
| --- | --- |
| `user('foo')` | `user('foo')` |
| `user('bar')` | `user('bar')` |
| `% :- user(?u) ^^ ?b, $json(?b)` | `% ← user(?u) ^^ ?b, $json(?b)` |

AGENT:
```ndjson
{"?u":"foo"}
{"?u":"bar"}
```

**E. Metadata projection (single instance)**

USER:
| ASCII | Unicode |
| --- | --- |
| `user('foo')` | `user('foo')` |
| `% :- user(?u) ^ ?m, $json(?m)` | `% ← user(?u) ^ ?m, $json(?m)` |

AGENT:
```ndjson
{":bindings":[{"?u":"foo"}]}
```

**F. Metadata projection (multiple instances)**

USER:
| ASCII | Unicode |
| --- | --- |
| `user('foo')` | `user('foo')` |
| `user('bar')` | `user('bar')` |
| `% :- user(?u) ^ ?m, $json(?m)` | `% ← user(?u) ^ ?m, $json(?m)` |

AGENT:
```ndjson
{":bindings":[{"?u":"foo"},{"?u":"bar"}]}
```

Completion trace (illustrative):
| ASCII | Unicode |
| --- | --- |
| `$json(?x) ^ ~ {:tool :json} -: true` | `$json(?x) ^ ~ {:tool :json} ⊨ true` |

### 14.3 Tool Headings

```markdown
# Database Query - $query-db(?query)

Use the read-only replica. Warn the user if the result exceeds 100 rows.
```

---

## 15. Goals

A **goal** is a rule whose head is in the **`%`** namespace. Goals drive execution.
A logged goal with a body asserts the rule. It does not claim that the head
has been answered.

### 15.1 Goal Syntax

| ASCII | Unicode |
| --- | --- |
| `% :- body                     -- root goal, anonymous` | `% ← body                     -- root goal, anonymous` |
| `%name :- body                 -- named goal` | `%name ← body                 -- named goal` |
| `%name(?a, ?b) :- body         -- named goal with capture args` | `%name(?a, ?b) ← body         -- named goal with capture args` |

A goal is the **some** writing of a quantified logic, and existential logic reads it as existence ([quantified.md](logics/quantified.md), [existential.md](logics/existential.md)). The writings in this section keep their present forms.

Capture args attach **bindings** on the grouped body (§11): **bare** argument
names as keys, **lvars** as values. Any of the §11 **bindings** spellings is fine,
e.g.:

| ASCII | Unicode |
| --- | --- |
| `%name(?a, ?b) :- body` | `%name(?a, ?b) ← body` |

Same reading, e.g.:

| ASCII | Unicode |
| --- | --- |
| `%name :- (body) ^^ ~ {?a ?a, ?b ?b}` | `%name ← (body) ^^ ~ {?a ?a, ?b ?b}` |
| `%name :- (body) ^:bindings {?a ?a, ?b ?b}` | `%name ← (body) ^:bindings {?a ?a, ?b ?b}` |
| `%name :- (body) ^ ~ {:bindings {?a ?a, ?b ?b}}` | `%name ← (body) ^ ~ {:bindings {?a ?a, ?b ?b}}` |

### 15.2 Root Goal

The unnamed **`%`** is the root goal — first candidate when present. Multiple `%`
rules **disjoin**:

| ASCII | Unicode |
| --- | --- |
| `% :- %needs-discovery \| %needs-edit` | `% ← %needs-discovery \| %needs-edit` |

### 15.3 Named Goals and Agent Choice

If there is no root `%`, the agent chooses among named goals — context, user, or
ease of satisfaction.

### 15.4 Mutual Exclusion

Exclusive strategies may use **constraints** (§12):

| ASCII | Unicode |
| --- | --- |
| `% :- %needs-discovery -: !%` | `% ← %needs-discovery ⊨ !%` |
| `% :- %needs-edit -: !%` | `% ← %needs-edit ⊨ !%` |

Alternatively **`@when`** on the activation (§16.1).

### 15.5 Goal Truth and Negation

| ASCII | Unicode |
| --- | --- |
| `%goal ^ true     -- trace: goal satisfied` | `%goal ^ true     -- trace: goal satisfied` |
| `%goal ^ false    -- trace: goal not satisfied` | `%goal ^ false    -- trace: goal not satisfied` |
| `!%goal           -- sugar for %goal ^ false` | `!%goal           -- sugar for %goal ^ false` |

### 15.6 Stopping Condition

When a goal is satisfied, the agent offers to continue; the **user** decides
termination (§18.5).

### 15.7 `%fail` (reserved built-in goal)

`%fail(?reason, ?explanation)` is a reserved built-in goal for consistent
failure reporting.

- `?reason` is a concise, human-friendly failure reason.
- `?explanation` is a logical stack-trace / derivation-context explanation.

Hosts must preserve this argument meaning when they emit or process
`%fail(?reason, ?explanation)`.

Authors may also write `%fail(?reason, ?explanation)` statements explicitly to
model domain-specific failure modes. Author-authored
`%fail(?reason, ?explanation)` usage is optional and never required for a
program to be valid.

### 15.8 Goal Headings

```markdown
# Needs Edit - %needs-edit(?d) :- edit-brief(?d, ?g), ?g != "unknown"

Produce one revision pass for __d__ and summarize changes.
On completion suggest trying %needs-discovery only if context is still missing.
```

### 15.9 RPL shell mode (user message convention)

Some hosts treat a **final statement** on the user message as a **one-shot query**
against the current programme. This section normatively defines that **RPL shell
mode** for conforming assistants.

**Trigger** — The assistant enters **RPL shell mode** for **this reply only**
when the user’s message **ends with** a **statement** whose **first
non-whitespace character** is **`%`**. That statement is the **query**,
parsed as RPL. A goal may span lines, and a multi-line statement ends with
**`.`** ([notation.md §1.7](notation.md#17-multi-line-statements)). **All preceding** lines are **context** (prose, prior facts,
protocol document) unless the host specifies otherwise. Leading whitespace on the
query statement is stripped before parsing.

**Parse** — The query statement **must** be a **goal** form (§15.1): root `% :- …`,
named `%name :- …`, or `%name(?a, …) :- …` with optional capture arguments. The
assistant **evaluates** that goal against the active store, rules, and tools as
usual for the timestep model (§18).

**Response contract** — For the **assistant-authored** visible text of this
turn (excluding tool-injected chat, §13.3, §14.2):

1. **Goal with capture arguments** — If the goal head declares **one or more**
   capture **lvars** in parentheses (§15.1), e.g. `%report(?x, ?y) :- …`:
   output **only** what those arguments denote — the **values** or **minimal
   structured result** (ground bindings, compact serialisation). **No** preamble,
   apology, or tutorial unless the query itself requires prose.

2. **No substantive result to print** — If the goal head has **no** capture
   arguments that require a user-visible value **and** there would otherwise be
   **no** substantive assistant text (no values under (1), and no separate
   requirement to narrate): reply with exactly **`true`** (ASCII, lowercase) if
   the goal is **satisfied**, or a **single concise reason** if it is
   **unsatisfied** (e.g. missing fact, failed unification, constraint violation).

3. **Tool output** — Effects that **append** to the chat (e.g. **`$json`**, §14.2)
   are **not** assistant-authored prose. They **may** be the only structured
   output. If (1) does not apply and tools produced no chat payload, apply (2).

4. **Failure reporting** — If evaluation surfaces a runtime failure mode (§18.6),
   the assistant should return `%fail(?reason, ?explanation)` (or the captured
   `%fail(?reason, ?explanation)` args if present) as the canonical failure
   report for this turn.

Shell mode **temporarily** relaxes the usual “offer to continue” phrasing (§15.6)
for **this** turn: the reply is **terse** by contract unless the query demands
otherwise.

---

## 16. Activation — Abductives

The activation **`;`** runs **before** the body. If it holds, bindings
flow into the body. If not, the rule is **ineligible** — not blocked, not waiting.

`@choose` and `@each` are quantified forms ([quantified.md](logics/quantified.md)). `@when` is a condition, `@distinct` is a constraint across groups, and `@for` is stepped iteration. Those three compose with a quantified form. The writings in this section keep their present forms.

```
rule:
  name: ...
  kind: rel | goal | tool
  args: [?a, ...]
  when: ...     -- the ; activation
  body: ...    -- the expr
```

### 16.1 @when

```
; @when(tail)
```

Activated when `tail` holds; bindings flow into the body.

**Mutual exclusion** — e.g.:

| ASCII | Unicode |
| --- | --- |
| `% :- %needs-discovery ; @when(!%)` | `% ← %needs-discovery ; @when(!%)` |
| `% :- %needs-edit ; @when(!%)` | `% ← %needs-edit ; @when(!%)` |

### 16.2 @choose

```
; @choose(binding, tail)
```

Activated; **one** binding satisfying `tail` is selected.

### 16.3 @distinct

```
; @distinct(binding, tail)
```

`binding` values must be **distinct** across unification groups.

### 16.4 @each

```
; @each(binding)
```

```
; @each(binding, items)
```

Force iteration over **all** bindings of items. When `items` is omitted, the binding ranges over the bindings already in hand.

### 16.5 @for

```
; @for(binding, tail, step)
```

Iterate via a step relation (init / condition / step analogy).

### 16.6 Decomposition patterns (HTN-shaped expressivity)

RPL **can** express structures that look like **hierarchical task decomposition**
(double implication, `@when`, several rules sharing a goal head). That is
**expressivity**—a **permitted** way to write protocols—not the **definition**
of how planning ought to work internally. The **model** is: goals exist,
abductives qualify rules, the agent updates plans however it chooses (§18.3).
HTN is a **familiar analogy**, not a **required** semantics.

Example of what the surface language allows:

| ASCII | Unicode |
| --- | --- |
| `%task(?a) :- (method-one(?a) :- tail-one(?a)) ; @when(!%task, precondition-one(?a))` | `%task(?a) ← (method-one(?a) ← tail-one(?a)) ; @when(!%task, precondition-one(?a))` |
| `%task(?a) :- (method-two(?a) :- tail-two(?a)) ; @when(!%task, precondition-two(?a))` | `%task(?a) ← (method-two(?a) ← tail-two(?a)) ; @when(!%task, precondition-two(?a))` |

The shared goal head is **some**. Each `@when` is a condition that composes with that form ([quantified.md](logics/quantified.md)).

---

## 17. Source Format

RPL is written in **Markdown**. Every heading that carries a **signature** in one
of the three namespaces is an RPL definition. A section **may** define a relation if its heading is a noun or noun phrase, and its body refers to _lvars_; otherwise it provides contextual information about the domain, or about a sub-domain if it has sections of its own.

**Materialising prose** — Implementations may treat **free text** as latent RPL
until it is **first read**: on that encounter, the agent (or tooling) **projects**
headings, emphasis, structure, and narrative into the rule forms this spec
describes (§17.2–17.4). That can run as a **one-off** normalisation pass or **on
the fly** as the document is traversed. It follows that prose-only sources remain
**valid** under an enabling reading when they are **unambiguous** enough to map
cleanly; explicit relational syntax is recommended when authors want portable,
reviewable precision.

### 17.1 Heading Forms

A heading containing ` - ` (space, hyphen, space) always implies a rule of some kind.

Tagged relation references in materialised source (`rel^label`, `column^label`) are
specified in [§11](#meta-tags-on-relation-references).

**Head-only:**

| ASCII | Unicode |
| --- | --- |
| `# Human Title - rel(?arg1, ?arg2)` | `# Human Title - rel(?arg1, ?arg2)` |
| `# Human Title - %goal(?arg1)` | `# Human Title - %goal(?arg1)` |
| `# Human Title - $tool(?arg1)` | `# Human Title - $tool(?arg1)` |

**Partial tail:**

| ASCII | Unicode |
| --- | --- |
| `# Human Title - rel(?arg1) :- body-rel(?arg1), ...` | `# Human Title - rel(?arg1) ← body-rel(?arg1), ...` |
| `# Human Title - %goal(?arg1) :- rel(?arg1), ...` | `# Human Title - %goal(?arg1) ← rel(?arg1), ...` |

The heading starts the rule; the body **conjoins**:

```
head :- <heading-tail>, <body-tail>
```

### 17.2 Body Prose

Prose is **LLM instruction** and, after materialisation (§17 opening), part of
the **rule**: the narrative guides the agent; emphasised spans become variable
sites. **Where** prose contains:

| ASCII | Unicode |
| --- | --- |
| `__word__` | `__word__` |
| `__multi word__` | `__multi word__` |

each span marks a variable, normalized to kebab-case as in [notation.md §1.1](notation.md#11-identifiers) (`__first name__` →
`?first-name`). The agent uses full context to decide how to unify or collect.
`rpl.check` may reject uninterpretable sections.

In a **goal** heading, emphasis is **advisory** (presentation / heuristics).

### 17.3 Fenced RPL Blocks

A fenced block tagged `rpl` conjoins expressions onto the rule tail in document
order. Scoped to the **current heading** and **child** headings — not siblings or
parents.

### 17.4 Full Rule Tail Order

```
<heading tail> , <prose unification terms> , <fenced block expressions>
```

### 17.5 Scope and `--`

Heading **level** sets scope. A heading opens its own lexical block.
**`--`** returns to the **parent** scope only when that return is needed, and
it does not start a new heading. The rule that **`--`** is never written immediately followed by a heading is [notation.md §1.8](notation.md#18-scope-mark-and-headings). This authoring scope is not a
**graph** (§12.5) and not **`:scope`** (§11).

A standalone **`$_`** or **`$_name`** binds to the enclosing **`#`** /
**`--`** lexical block (§3).

```markdown
# Scope 1

$_theme :% theme(:dark) %: false

## Scope 1.1

## Scope 1.2

--

Content here is at scope 1.

## Scope 1.3
```

**`$_theme`** above is scoped to **`# Scope 1`**. The **`--`** returns the
following content to that parent scope. **`## Scope 1.3`** opens its own
scope; a **`--`** immediately before it would be redundant ([notation.md §1.8](notation.md#18-scope-mark-and-headings)).

### 17.6 Naming Conventions

As in §9: declarative relation names. The writing of names, primes, keywords, and the anonymous `_` is [notation.md §1.1](notation.md#11-identifiers) and [§1.2](notation.md#12-primes). `?` marks a variable.

### 17.7 Namespaces

| ASCII | Unicode |
| --- | --- |
| `file.md#rel          -- relation from another file` | `file.md#rel          -- relation from another file` |
| `%file.md#goal        -- goal from another file` | `%file.md#goal        -- goal from another file` |
| `$tool#action         -- tool subcommand` | `$tool#action         -- tool subcommand` |
| `$sql-select#table    -- tool with named query target` | `$sql-select#table    -- tool with named query target` |

### 17.8 Practice

A **practice** is a Markdown RPL source file (§17) whose goal is to
extend the program with its own names and rules. The file is the namespace;
its names are cited as `file.md#name` (§17.7), for example `robot.md#at`.

---

## 18. Runtime — Operating Model

Each **timestep** runs eight **phases**. Where behaviour is unspecified, the agent
judges ([design principles in vision.md](../vision.md#design-principles)).

```
Timestep:
  1. Assert new avars
  2. Assert input novelty
  3. Quiesce relations
  4. Activate goals
  5. Update plans
  6. Progress plan, asserting novelty
  7. Quiesce relations
  8. Dispatch asyncs
```

### 18.1 Two Layers

```
Formal layer     rules, constraints, abductives, quiescence, dispatch
McK layer        cognitive anchors; coordination at non-monotonic steps
```

The **monotonic core** — fact accumulation, relational derivation, trace growth —
yields the **same conclusions** from the **same facts**, regardless of evaluation
order. **Non-monotonic** steps — retractions, forced choices, conflict resolution,
schema change, and related commitments — are **coordination points** governed by the
[`mck`](../../rpl/layer/mck.md) layer ([theory.md](../theory.md#bloom-calm-and-monotonicity-rpl) for
Bloom/CALM background; normative split in
[theory.md § Layers](../theory.md#layers-formal-and-mck)).

With **LRPL**, additional coordination points include **lazy expression
entry** and **rubric retraction**
([lrpl.md](lrpl.md), [theory.md § Monotonic and non-monotonic points (LRPL)](../theory.md#monotonic-and-non-monotonic-points-lrpl)).

### 18.2 Binding Store

The store maps **lvars** to **values** or **`#{values}`**. Singleton and set are
equivalent where applicable. The store accumulates for the run.

### 18.3 Timestep Phases

**1. Assert new avars** — Resolved async values (tools, `$ask` / `$choose` / `$json`, events)
enter as ground facts.

**2. Assert input novelty** — **Data novelty** (new facts) and **schema novelty**
(user-added or modified RPL). Non-monotonic changes are at agent discretion.

**3. Quiesce relations** — Derive to fixpoint. **Ungrounded constraints** (§12.2)
are checked.

**4. Activate goals** — Evaluate **`;`** activations (§16). Root **`%`** first if
present (§15.2).

**5. Update plans** — Agent-chosen; goals imply **some** planning activity.
Patterns that resemble hierarchical decomposition (§16.6) are **expressible**, not
**prescribed**—no required HTN or fixed planning algorithm.

**6. Progress plan** — New facts become novelty for the next quiescence.

**7. Quiesce relations** — Again; constraints may settle (§12.2).

**8. Dispatch asyncs** — Unresolved **avars**; **abductives** may sequence (§16).

### 18.4 Goal Resolution

1. Root `%` if present.
2. Else choose named goals.
3. Evaluate **`;`** per candidate.
4. Eligible rules: **syntactic order**.
5. Unbound args → async (`$ask`, `$choose`, `$x`).
6. Satisfied goal → offer continue.
7. User chooses next action or stop.

### 18.5 Convergence

Agent stops derivation within a timestep when unproductive; **user** drives
cross-timestep termination (§15.6).

### 18.6 Failure Modes

```
No rule is eligible              Emit %fail(?reason, ?explanation); ask user
Circular dependency              Emit %fail(?reason, ?explanation); user may override
Activation never holds           Rule ineligible for this run
Constraint violated              Emit %fail(?reason, ?explanation); user decides
Aggregate collapse failed        Emit %fail(?reason, ?explanation); user decides
User declines arg                Emit %fail(?reason, ?explanation); check continuable
```

For surfaced runtime failures, hosts should report using `%fail(?reason,
?explanation)` (§15.7) instead of ad-hoc failure prose.

---

## 19. Example — Collaborative Editing Session

```markdown
% :- %needs-discovery(?d) | %needs-edit(?d)

# Needs Discovery - %needs-discovery(?d) :- edit-brief(?d, $focus), $focus = "unknown", draft(?d)

Ask one follow-up question to identify missing context for __d__.
Then suggest `%needs-edit`.

# Needs Edit - %needs-edit(?d) :- edit-brief(?d, $focus), $focus != "unknown", draft(?d)

Produce one revision pass for __d__ and summarize the edits.

# Edit Brief - edit-brief(?d, ?focus) :- draft(?d), focus(?focus)

## Draft - draft(?draft-id)

Confirm the document identifier to edit.

## Focus - focus($focus)

Ask the user for one focus value from __valid-focus__.
```

| ASCII | Unicode |
| --- | --- |
| `valid-focus("unknown")` | `valid-focus("unknown")` |
| `valid-focus("clarity")` | `valid-focus("clarity")` |
| `valid-focus("structure")` | `valid-focus("structure")` |
| `valid-focus("tone")` | `valid-focus("tone")` |

Key structural points:

- **`draft(?d)` provides `?d`** — the draft id must come from somewhere;
  `draft` confirms the active document context.

- **Nesting** — `draft` and `focus` under `# Edit Brief` share scope so
  `focus($focus)` links to the same editing context for `?d`.

- **Avars in heads** — `focus($focus)` signals async collection from the user;
  goal bodies use `edit-brief(?d, $focus)`.

- **`$focus = "unknown"`** — post-condition after `$focus` resolves.

Trace sketch:

| ASCII | Unicode |
| --- | --- |
| <code>(edit-brief(?d, ?focus) :-<br>  (draft(?draft-id) :- ...) ^^ {?draft-id "doc-42"},<br>  (focus($focus) :- ...) ^^ {?focus "unknown"}<br>) ^^ {?d "doc-42", ?focus "unknown"} -: true.</code> | <code>(edit-brief(?d, ?focus) ←<br>  (draft(?draft-id) ← ...) ^^ {?draft-id "doc-42"},<br>  (focus($focus) ← ...) ^^ {?focus "unknown"}<br>) ^^ {?d "doc-42", ?focus "unknown"} ⊨ true.</code> |
| `%needs-discovery ^^ {?d "doc-42"} -: true` | `%needs-discovery ^^ {?d "doc-42"} ⊨ true` |
| <code>(edit-brief(?d, ?focus) :-<br>  (draft(?draft-id) :- ...) ^^ {?draft-id "doc-42"},<br>  (focus($focus) :- ...) ^^ {?focus "clarity"}<br>) ^^ {?d "doc-42", ?focus "clarity"} -: true.</code> | <code>(edit-brief(?d, ?focus) ←<br>  (draft(?draft-id) ← ...) ^^ {?draft-id "doc-42"},<br>  (focus($focus) ← ...) ^^ {?focus "clarity"}<br>) ^^ {?d "doc-42", ?focus "clarity"} ⊨ true.</code> |
| `%needs-edit ^^ {?d "doc-42"} -: true` | `%needs-edit ^^ {?d "doc-42"} ⊨ true` |

Keys `d`, `focus`, `draft-id` in these maps are **constant** symbols (§11), not lvars.

---

## Appendix. Formal Grammar

Complete syntax (semantics in preceding sections).

```
SENTENCE        = RULE | EXPR | NESTED-RULE
-- A multi-line SENTENCE ends with '.'. A single-line SENTENCE does not.
-- That closing '.' is notation.md §1.7. It is not the cons '.' inside LIST, SET, or MAP (§8),
-- and not the '.' inside NUMBER (§2).

RULE            = LOGIC-EXPR [ ';' ABDUCTIVE ]?
                | LOGIC-EXPR ';' ABDUCTIVE '-:' TAIL
NESTED-RULE     = HEAD ':-' '(' RULE ')'
EXPR            = LOGIC-EXPR
LOGIC-EXPR      = HEAD
                | '-:' LOGIC-EXPR
                | HEAD '-:' LOGIC-EXPR
                | ':-' LOGIC-EXPR
                | HEAD ':-' LOGIC-EXPR
                | ':%' LOGIC-EXPR | '%:' LOGIC-EXPR | ':~' LOGIC-EXPR | '~:' LOGIC-EXPR | ':@' LOGIC-EXPR | '@:' LOGIC-EXPR
                | HEAD ':%' LOGIC-EXPR
                | HEAD '%:' LOGIC-EXPR
                | HEAD ':~' LOGIC-EXPR
                | HEAD '~:' LOGIC-EXPR
                | HEAD ':@' LOGIC-EXPR
                | HEAD '@:' LOGIC-EXPR

ABDUCTIVE       = WHEN-ACT
                | CHOOSE-ACT
                | DISTINCT-ACT
                | EACH-ACT
                | FOR-ACT
                | ABDUCTIVE ',' ABDUCTIVE

WHEN-ACT        = '@when' '(' BODY ')'
CHOOSE-ACT      = '@choose' '(' BINDING ',' BODY ')'
DISTINCT-ACT    = '@distinct' '(' BINDING ',' BODY ')'
EACH-ACT        = '@each' '(' BINDING ')'
                | '@each' '(' BINDING ',' BODY ')'
FOR-ACT         = '@for' '(' BINDING ',' BODY ',' STEP ')'
-- CHOOSE-ACT and EACH-ACT are quantified forms (logics/quantified.md).
-- WHEN-ACT, DISTINCT-ACT, and FOR-ACT compose with a quantified form.

TAIL            = BODY | '(' TAIL ')' | '(' EXPR '-:' TAIL ')'
HEAD            = BODY | '(' EXPR ')' [ METADATA-ATTACH ]*
BODY            = LITERAL
                | LITERAL ',' BODY
                | '(' BODY ')' [ METADATA-ATTACH ]?
LITERAL         = ATOM [ METADATA-ATTACH ]*
                | GOAL [ METADATA-ATTACH ]*
                | TOOL [ METADATA-ATTACH ]*
                | VAR [ METADATA-ATTACH ]*
                | CONSTANT [ METADATA-ATTACH ]*
                | EXPANSION [ METADATA-ATTACH ]*
                | SPLICE [ METADATA-ATTACH ]*
                | AGGREGATE [ METADATA-ATTACH ]*
                | '(' EXPR ')' [ METADATA-ATTACH ]*
                | VAR '=' OPERAND [ METADATA-ATTACH ]*
                | DELTA-NAME '=' OPERAND [ METADATA-ATTACH ]*
                | OPERAND '!=' OPERAND [ METADATA-ATTACH ]*
                | OPERAND '<' OPERAND [ METADATA-ATTACH ]*
                | OPERAND '>' OPERAND [ METADATA-ATTACH ]*
                | OPERAND '<=' OPERAND [ METADATA-ATTACH ]*
                | OPERAND '>=' OPERAND [ METADATA-ATTACH ]*
-- VAR '=' OPERAND covers ?x = ?y, $focus = "unknown", $w = <$r, ?t>,
-- and $l = |#?x|. Equality is a built-in atom. LVAR '=' ASYNC-ATOM is the
-- same literal: ASYNC-ATOM is TOOL or ASYNC-VAR, and both are OPERAND (§13.3).
-- A '<' between operands is comparison (§5.1), including ?level < 40.
-- A '<' that starts an operand and is closed by '>' is AGGREGATE.
-- GOAL, TOOL, VAR, CONSTANT, EXPANSION, SPLICE, AGGREGATE, and '(' EXPR ')'
-- remain accepted as literals. They are RPL extensions beyond Datalog.
METADATA-ATTACH = '^^' VAR
                | '^^' LVAR VAR
                | '^^' BINDING-MAP
                | '^^' '~' PATTERN
                | '^' VAR
                | '^' METADATA-MAP
                | '^' '~' PATTERN
                | '^' KEYWORD ( ELEMENT | EXPANSION | BINDING-MAP )
                | '^' NAME ( ELEMENT | EXPANSION )
-- Lexer: '^^' before '^'. METADATA-ATTACH is spaced attachment.
-- '^' KEYWORD ELEMENT includes '^:given' SCALAR on an unknown (§3, §11).
-- '^' KEYWORD BINDING-MAP covers '^:bindings' {…}.
-- Glued rel^label is ATOM, not METADATA-ATTACH.
ATOM            = LABEL [ '^' NAME ]? '(' [ ARG [ ',' ARG ]* ]? ')'
-- ATOM is a predicate symbol applied to terms (§9).
-- An atom nested inside another atom's argument goes beyond plain Datalog.
ASYNC-ATOM      = TOOL | ASYNC-VAR
BINDING         = LITERAL | LITERAL ',' BINDING
STEP            = LITERAL | LITERAL ',' STEP

EXPANSION       = '#' LVAR | '#' STRING
SPLICE          = '#' '&' COLLECTION
OPERAND         = ATOM | TOOL | VAR | CONSTANT | COLLECTION | AGGREGATE
                | EXPANSION | SPLICE | '|' OPERAND '|'
                | '(' OPERAND ')'
-- '|' OPERAND '|' is cardinality (§5.2), including |#?x|.
-- TOOL is an OPERAND so LVAR '=' ASYNC-ATOM fits VAR '=' OPERAND.
-- SSA-VAR is a VAR, hence an OPERAND and an AGG-SLOT, including as the
-- right operand of ++ after that variable is bound to a delta fact (§5.8).

VAR             = LVAR | ASYNC-VAR | SSA-VAR | WILDCARD | UNKNOWN | '~' PATTERN
UNKNOWN         = '?' '_' | '?' '_' NAME
WILDCARD        = '_' NAME
SSA-VAR         = '$' '_' | '$' '_' NAME | '$' '_' DELTA-NAME
-- UNKNOWN is recognised before LVAR, and WILDCARD before a bare '_'.
-- '?_' NAME is one named unknown. '?_' alone is an anonymous unknown.
-- '$_' NAME and '$_' DELTA-NAME are named SSA variables. '$_' alone is an anonymous SSA variable.
-- SSA-VAR is recognised before ASYNC-VAR.
-- DELTA-NAME is recognised by longest match before WILDCARD: 'd_width' is one
-- DELTA-NAME, never 'd' followed by the named wildcard '_width'.
-- '?x_p' is one LVAR, never '?x' followed by the named wildcard '_p' (notation.md §1.2).
-- DELTA-NAME comes first and wins over NAME: 'd_p' is the delta of 'p' (§5.8).
-- '?_p' is the unknown named 'p'. '_p' is the wildcard named 'p'.
-- '_' NAME is a named wildcard. '_' alone is the anonymous wildcard (LVAR).
PATTERN         = MAP | LIST | SET | AGGREGATE | STRING | REGEX

ELEMENT         = VAR | CONSTANT | COLLECTION | AGGREGATE
SCALAR          = CONSTANT | AGGREGATE | VAR
-- An aggregate is a special kind of scalar (§4.1). :given takes a SCALAR (§11).
COLLECTION      = LIST | SET | MAP

AGGREGATE       = '<' [ AGG-SLOT [ ',' AGG-SLOT ]* ]? '>'
AGG-SLOT        = ELEMENT
-- Glyph brackets ⟪ ⟫ are the same production (§4.1).
-- Commas inside AGGREGATE separate slots; they are not conjunction.
-- A '<' between operands is comparison (§5.1), not AGGREGATE.
-- A bare '<' ... '>' is an aggregate. LRPL lazy form is '$<' EXPR '>'
-- (lrpl.md §2). '#$' '<' EXPR '>' is that expansion, not an aggregate.

DELTA-NAME      = 'd' '_' NAME
-- One token, no whitespace. Glyph Δ NAME is the same prefix, with no underscore (notation.md Part 3).
-- DELTA-NAME comes first and wins over NAME. 'd_p' is the delta of 'p', never 'd' prime (§5.8).
-- 'd_x_p' is the delta of 'x_p'. 'done' and 'draft' are ordinary names.
-- DELTA-NAME may appear as a convenience right operand of ++, as
-- DELTA-NAME '=' OPERAND, as a slot of an aggregate in that convenience
-- position, and as the DELTA-NAME '=' OPERAND literal above.
-- The bound form of ++ takes an SSA-VAR that was bound to the delta fact.

LIST            = '[' LIST-EXPR ']'
LIST-EXPR       = ELEMENT [ ELEMENT ]*
                | ELEMENT '.' LIST-EXPR
                | ELEMENT '&' VAR

SET             = '#' '{' SET-EXPR '}'
SET-EXPR        = ELEMENT [ ELEMENT ]*
                | ELEMENT '.' SET-EXPR
                | ELEMENT '&' VAR

MAP             = '{' MAP-EXPR '}'
MAP-EXPR        = MAP-ENTRY [ ',' MAP-ENTRY ]*
                | MAP-ENTRY '.' MAP-EXPR
                | MAP-ENTRY '&' VAR
MAP-ENTRY       = ELEMENT ELEMENT

METADATA-MAP    = '{' [ METADATA-ENTRY [ ',' METADATA-ENTRY ]* ]? '}'
METADATA-ENTRY  = METADATA-KEY ELEMENT
                | ':bindings' BINDING-MAP
                | ':warrant' WARRANT
METADATA-KEY    = CONSTANT
-- METADATA-MAP is the map form in literal ^ {…} and literal ^ ~ {…} (§11).
-- '{}' is an empty metadata map, including the meta field of a trace entry.
-- Keys must be METADATA-KEY (constant only). The value under :bindings is a
-- BINDING-MAP, not a nested METADATA-MAP.
-- WARRANT is defined in lrpl.md. Base RPL does not define WARRANT.

BINDING-MAP     = '{' [ BINDING-ENTRY [ ',' BINDING-ENTRY ]* ]? '}'
BINDING-ENTRY   = BINDING-KEY ELEMENT
                | BINDING-KEY VAR METADATA-ATTACH
BINDING-KEY     = LVAR | CONSTANT
-- BINDING-MAP is the map form in literal ^^ {…} and literal ^^ ~ {…} (§11, §12.3).
-- Lvar keys are legal here, including trace maps {?g "publish", ?d "draft-0"}.
-- '{}' is an empty binding map.
-- VAR METADATA-ATTACH is the same form as the ARG alternative that admits
-- ?_author ^:given <q1, :author>, and it admits ?_room ^:given <:book, "d4", :room>.

CONSTANT        = STRING | NUMBER | KEYWORD | BOOLEAN | NIL | SYMBOL
BOOLEAN         = 'true' | 'false'
NIL             = 'nil'
SYMBOL          = NAME
STRING          = DQ-STRING | SQ-STRING
DQ-STRING       = '"' DQ-PART* '"'
DQ-PART         = DQ-TEXT | '{' LVAR '}'
DQ-TEXT         = [^"{]+
SQ-STRING       = '\'' SQ-PART* '\''
SQ-PART         = SQ-TEXT | '{' LVAR '}'
SQ-TEXT         = [^'{]+
NUMBER          = [0-9]+ [ '.' [0-9]+ ]?
KEYWORD         = ':' NAME

REGEX           = '/' REGEX-BODY '/'
REGEX-BODY      = [^/]+

LVAR            = '?' NAME | '_'
ASYNC-VAR       = '$' NAME
-- '$' '_' is SSA-VAR, not ASYNC-VAR.
NAME-STEM       = [a-z] [ a-z0-9\- ]*
PRIME           = '_' 'p'+
NAME            = NAME-STEM PRIME?

LABEL           = NAME | NS '#' NAME
NS              = NAME | NAME '#' NS

-- Glued '^' NAME on ATOM is a meta tag (parent^up). No whitespace. Not METADATA-ATTACH.
GOAL            = '%' LABEL? [ '(' [ ARG [ ',' ARG ]* ]? ')' ]?
TOOL            = '$' LABEL '(' [ ARG [ ',' ARG ]* ]? ')'

ARG             = VAR | CONSTANT | COLLECTION | AGGREGATE | '_' | ATOM
                | NAME '^' NAME
                | VAR [ METADATA-ATTACH ]?
-- NAME '^' NAME is column^label, an argument-position tag (§11).
-- VAR METADATA-ATTACH covers ?_author ^:given <q1, :author>.
-- A comma inside a SCALAR aggregate separates slots; the comma between
-- arguments separates terms.
```

**Cardinality** — The expression between `|` and `|` in §5.2 is an `OPERAND`
when it is a surface atom, a bare lvar (value reading), **`#?x`**, or
**`#&`** at a collection splice site (syntax reading, §3; precedence §5.7).

**Paired logic arrows** — **`:-`/`-:`**, **`:%`/`%:`**, **`:~`/`~:`**, and
**`:@`/`@:`** are **right-associative** ([§5.6](#56-operator-precedence),
[notation.md §2.4](notation.md#24-right-associativity)).
**`A :- C -: B`** groups as **`A :- (C -: B)`**; **`true :% C %: true`** groups
as **`true :% (C %: true)`**; **`A :% C -: B`** groups as **`A :% (C -: B)`**; **`A :% C :- B`** groups as
**`A :% (C :- B)`**.
**`:-`**, **`-:`**, **`:%`/`%:`**, **`:~`/`~:`**, and **`:@`/`@:`** are
right-recursive **`LOGIC-EXPR`** alternatives above ([linear.md](logics/linear.md), [modal.md](logics/modal.md), [interpretive.md](logics/interpretive.md)).
A quantified form attaches after that expression with **`;`** ([quantified.md](logics/quantified.md), [notation.md §1.11](notation.md#111-quantified-forms)).

**Namespaces** — `$name` without `(` `)` is an async var; `$name(` … `)` is a tool
call. **`HEAD`** is a **`BODY`** or a parenthesized **`EXPR`** (§10); relation and goal forms are §9 and §15.

**Reserved goal label** — `%fail` is a reserved built-in goal label. The fixed
form is `%fail(?reason, ?explanation)` (§15.7).

**Retraction sugar** — `¬A` is sugar for `A -: false` (§12.4).

**Aggregates, deltas, combinator, cross product** — `AGGREGATE` is the value
form of §4.1. **`++`** (glyph `⊕`) consumes a bound `SSA-VAR`, or in the
convenience form a `DELTA-NAME`, `DELTA-NAME '=' OPERAND`, or an aggregate of
updates (§5.8), and yields the updated value. A delta binds the SSA variable
**`$_`** DELTA-NAME to the delta fact **`F`** in **`$_d_width :% (F %: false)`**. In
**`A ++ DELTA-NAME = OPERAND`** the **`=`** belongs to that
right operand. **`&`** between operands is the infix combinator (glyph `·`,
§5.9), not `SPLICE` and not rest **`& VAR`** inside `LIST-EXPR`, `SET-EXPR`, or
`MAP-EXPR`. **`x`** (glyph `×`) is cross product (§5.3). Precedence and
associativity are §5.6. Infix **`OPERAND ~ PATTERN`** is the same reading as
**`OPERAND = ~ PATTERN`** (§6).

**Wildcards and unknowns** — **`_`** and **`_name`** (`WILDCARD`) are
literal-scoped wildcards: co-reference of `_name` is one comma-separated body
part (`LITERAL`). **`?_`** and **`?_name`** (`UNKNOWN`) are unknown
values (§3). Longest match distinguishes **`?_name`**, **`?_`**, **`?name`**,
**`_name`**, and **`_`**. **`?x_p`** is one lvar, never **`?x`** followed by
**`_p`**. **`$_name`**, **`$_d_width`**, and **`$_`** (`SSA-VAR`) are lexical
SSA variables, recognised before **`$name`**. **`d_width`** is one `DELTA-NAME`,
recognised before the named wildcard **`_width`**. `DELTA-NAME` comes first and
wins over `NAME`, so **`d_p`** is the delta of **`p`**. **`^^`** is recognised
before **`^`**.
**`METADATA-ATTACH`** covers spaced **`^`** and **`^^`** forms, including
**`^:given`**. Glued **`rel^label`** and **`column^label`** are separate.
**`:given`** is not **`:scope`** (§11). **`nil`** is absent value, not an
unknown (§2). **`^^ {…}`** is a **`BINDING-MAP`**; **`^ {…}`** is a
constant-key **`METADATA-MAP`**.
