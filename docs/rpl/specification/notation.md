# Notation

This document holds the rules of the notation used to write logic down. Those rules sit above RPL and above the logics. They do not say what RPL means, and they do not say what any one logic means.

The document has three parts. **Part 1** is the notation itself: the syntax in use. **Part 2** is the rules any new arrow or other notation must follow. **Part 3** is Unicode/ASCII compatibility. The notation is written in Unicode. The Unicode/ASCII compatibility conventions in Part 3 narrow the notation so that an ASCII transliteration of any form is always possible. A form that breaks a compatibility convention in Part 3 still parses under Part 1; breaking a compatibility convention only means an ASCII transliteration of that form may not be possible. A reader looking up how a current form is written should use Part 1. A reader adding a form should use Part 2. A reader looking up a Unicode form and its ASCII transliteration should use Part 3.

RPL, LRPL, and the additional logics refer here for the writing rules. Their own documents keep the meanings of the forms.

---

## Part 1. The notation

### 1.1 Identifiers

An identifier stem is a default identifier of [Unicode UAX #31](https://www.unicode.org/reports/tr31/), Unicode Identifiers and Syntax: `XID_Start` followed by zero or more `XID_Continue`. The profile used here adds hyphen-minus `-` to the continue set. `_` is in `XID_Continue`. It is not allowed in an identifier stem.

```
IDENTIFIER-STEM = XID_Start ( ( XID_Continue - '_' ) | '-' )*
```

A predicate symbol is a label. An atom is that predicate symbol applied to terms, written `parent(?x, ?y)`.

Keywords are written with a leading colon, for example `:tel`.

In Markdown source, an emphasised span marks a variable site and is normalised to kebab-case: `__first name__` becomes `?first-name`.

### 1.2 Primes

An identifier written `x'`, `x''` in mathematics is spelled `x_p`, `x_pp`, and so on, one `p` per prime. The optional prime suffix is `_` followed by one or more `p`:

```
PRIME      = '_' 'p'+
IDENTIFIER = IDENTIFIER-STEM PRIME?
```

The suffix is an identifier convention only. `?x` and `?x_p` are two different variables. The suffix has no further built-in meaning. There is no prime glyph, because `'` already delimits strings.

`?x_p` is one lvar. It is never `?x` followed by the named wildcard `_p`. `?_p` stays the unknown named `p`, and `_p` stays the wildcard named `p`. A form such as `?__` is ill-formed: `_` is not an `IDENTIFIER`.

### 1.3 Prefix

An identifier may carry a prefix written as one lowercase ASCII letter followed by `_`. The ASCII prefix form is `[a-z]_`. The prefix is matched before a prime suffix. Underscore is allowed only in a prime suffix or such a prefix.

### 1.4 Paired arrows in use

The paired arrows now in use are written in colon style. Each pair is one arrow with the colon first and one with the colon last:

```
:-   -:
:%   %:
:~   ~:
:@   @:
```

These replace the earlier arrows `<-` `->` `<%` `%>` `<~` `~>` `<@` `@>`. The earlier arrows collided with comparison: `a <-x` also reads as `a < -x`, and `<%done` also reads as `< %done`, because `%identifier` is a goal.

Spaces are required around all of these operators, because `:identifier` is a keyword: write `a :- b`, not `a :-b`.

Structural matching against patterns uses the plain `~` of `~ PATTERN`, not a colon-style arrow, and not bare `=`.

What each arrow means is stated in the document for that logic: `:-` and `-:` in [rpl.md](rpl.md), and the further pairs in [logics.md](logics.md).

### 1.6 Metadata access

Metadata exists in the notation. `^` and `^^` are how it is accessed. `^` always accesses the full metadata of the preceding form. `^^` is the using language's choice, but it must be a shortcut for one specific usage pattern of `^`. `^^` is recognised before `^`. Spaced `^` or `^^` is metadata. A glued `^` with no whitespace on either side, `rel^label` or `column^label`, is a meta tag, not that access.

The exact interpretation of metadata is up to the language using the notation. RPL's interpretation is [rpl.md §11](rpl.md#11-metadata). As an illustration only, RPL chooses bindings: `x ^^ ?b` is shorthand for `x ^ ~ {:bindings ?b}`.

### 1.7 Multi-line statements

If a line ends still needing its right-hand side — after an arrow, a conjunction, `;`, or any other punctuation that splits clauses — the statement carries on. A multi-line statement ends with `.`. A single-line statement does not take one. This applies to rules, goals, and trace entries, including a statement spread over lines by brackets.

`.` is already used inside lists, sets, and maps, where it separates a head from a tail, and in decimals. The closing `.` of a multi-line statement is told apart by position. A cons `.` stands inside `[` `]`, `#{` `}`, or `{` `}`. A decimal `.` stands between the digits of a number. The closing `.` stands after the statement is complete, outside those brackets, and it is not followed by a digit.

| ASCII | Unicode |
| --- | --- |
| <code>counted(?n, ?next) :-<br>  ?n = 3,<br>  ?next = ?n + 1.</code> | <code>counted(?n, ?next) ←<br>  ?n = 3,<br>  ?next = ?n + 1.</code> |

### 1.8 Scope mark and headings

Do not write `--` immediately followed by a heading. A heading already opens scope. A `--` immediately before it would be redundant. `--` returns to the parent scope only when that return is needed, and it does not start a new heading.

The rest of Markdown scope is [rpl.md §17.5](rpl.md#175-scope-and---).

### 1.9 Implicit `true`

Assuming `true` when either side of a paired connective is omitted is a feature of the arrows. It only matters when reasoning in a logic, and exists so that what would otherwise be a gap has a definite meaning, avoiding three interpretations for every sentence.

`:- expr -:` is a conceptual reading of `expr -: true`. `:% A` reads as `true :% A`. A bare ephemeral `F %: false` expands to `true :% F %: false`: the omitted side is immediately `true`, and the false side makes the ephemeral non-persistent.

This reading is placed here as a writing rule of the current arrows. Whether it is instead a rule that any new paired arrow must follow is left open.

### 1.10 Head and tail

The current documents use the words head and tail for the two sides of a written arrow. They do not use those words in one way. This section records the uses as found. It does not choose among them.

As found before this separation, [logics.md §1.1](logics.md#11-the-canonical-form) wrote `true :- expr` as the head and `expr -: true` as the tail. On that writing, the left-hand operand of `:-` is the head, and the right-hand operand of `-:` is the tail. logics.md §1.2 and §1.3 kept that writing: `:-` as the head, and `-:` as the tail.

As found before this separation, rpl.md §5.1 said that every paired connective is spelled with the colon and the sigil of its logic, and that the head side is `:x` and the tail side is `x:`. On that writing, `:-`, `:%`, `:~`, and `:@` are head-side arrows, and `-:`, `%:`, `~:`, and `@:` are tail-side arrows.

[rpl.md §10](rpl.md#10-rules-and-implication) writes `HEAD :- BODY`. [fol.6](../../../rpl/layer/fol.md) uses the same order. [rpl.4](../../../rpl/layer/rpl.md) writes `LEFT -: RIGHT` and `… -: TAIL`.

The grammar in [rpl.md §10](rpl.md#10-rules-and-implication) and in the [Appendix](rpl.md#appendix-formal-grammar) names the right-hand operand of the further arrows as `HEAD`:

```
LOGIC-EXPR  = HEAD
            | ':%' HEAD | '%:' HEAD | ':~' HEAD | '~:' HEAD | ':@' HEAD | '@:' HEAD
            | LOGIC-EXPR ':%' HEAD
            | LOGIC-EXPR '%:' HEAD
            | LOGIC-EXPR ':~' HEAD
            | LOGIC-EXPR '~:' HEAD
            | LOGIC-EXPR ':@' HEAD
            | LOGIC-EXPR '@:' HEAD
HEAD        = BODY | '(' EXPR ')' [ METADATA-ATTACH ]*
```

So `LOGIC-EXPR ':~' HEAD` and `LOGIC-EXPR '~:' HEAD` name the right-hand operand `HEAD`. The same productions name the right-hand operand of `:%`, `%:`, `:@`, and `@:` as `HEAD`. That is not the same assignment as logics.md §1.1, which calls the left side of `:-` the head.

This naming is placed here as a reading of the current arrows. Whether it is instead a rule for extending the notation is left open.

### 1.11 Quantified forms

A **binder** is the triple (quantifier, binding, range). A quantified form writes that binder.

A **binding** is the syntax: the lvars a quantifier binds, written as one tuple. `some(?x, ?y, parent(?x, ?y))` has one binding of several lvars.

The **range** is what the binding ranges over.

An **assignment** of a binding gives each of its lvars a value.

The **domain** of a binder is the set of assignments of its binding under which its range holds against the current graph.

A range holds under an assignment when the current graph answers the range's query under that assignment.

The quantifier is **some**, **chosen**, or **all**.

```
some(binding, range)
```

```
chosen(binding, range)
```

```
all(binding, range)
```

What each writing means is stated in [quantified.md](logics/quantified.md) and, for a witness, in [existential.md](logics/existential.md). The current RPL meanings of goals and abductives stay in [rpl.md §15](rpl.md#15-goals) and [rpl.md §16](rpl.md#16-activation--abductives).

---

## Part 2. Rules for extending the notation

### 2.1 Mirroring

Every arrow must have a dual. Mirroring is that requirement. The dual of a colon-style arrow is the same sigil with the colon on the other side: the dual of `:x` is `x:`, and the dual of `x:` is `:x`. The colon `:` is always the arrowhead, and arrows point away from the body.

The pairs now in use are `:-` with `-:`, `:%` with `%:`, `:~` with `~:`, and `:@` with `@:`. Plain `~` is pattern matching. It is not one arrow of a dual pair.

A new paired arrow is spelled in the same colon style, so that it does not collide with comparison.

### 2.2 Consistent side of a dual pair

Mirroring says that every arrow must have a dual. This rule says which arrow of a dual pair is used for which.

The two sides of a dual pair are the consequence side and the constraint side. The consequence side and the constraint side describe a metaphorical direction, not a literal one. The consequence sits consistently on one side for each arrow of a dual pair. Which side is arbitrary, but it must be consistent, and this is the measure of consistency between arrows.

The side has not been chosen. This document does not pick one.

### 2.3 A new form

A new arrow, glyph, identifier form, or other writing rule belongs in Part 1 once it is in use, and it must satisfy Part 2. A meaning of that form belongs in the logic that introduces it, not here.

### 2.4 Right associativity

Any logic that extends the notation is right-associative. A chain groups from the right.

```
A :~ (C ~: B)
```

```
A :- (C -: B)
```

The grouping is the rule.

### 2.5 A quantified form

A new quantified form writes a binder. The binder, the binding, the assignment, and the range are the names in Part 1 §1.11.

---

## Part 3. Unicode/ASCII compatibility

The notation is written in Unicode. The Unicode/ASCII compatibility conventions in this section narrow the notation so that an ASCII transliteration of any form is always possible. A form that breaks a compatibility convention in Part 3 still parses under Part 1. Breaking a compatibility convention only means an ASCII transliteration of that form may not be possible.

Each non-ASCII form transliterates to exactly one ASCII spelling. A prefix glyph transliterates to a single lowercase ASCII letter followed by `_`: the ASCII prefix form is `[a-z]_`. The defining section's notation card sets that form's Unicode and ASCII forms. A notation card is a Markdown table with exactly the columns Form, Unicode, and ASCII, and one row per form. A card normally follows immediately after the block that first mentions its form. A block is a Markdown block: a paragraph, code block, list, table, or similar. When several forms are introduced concurrently, one card with a row per form is placed after the last concurrent block that introduces something new. Examples are shown as a two-column table, ASCII on the left and Unicode on the right, with one row per statement. The Unicode cell shows the Unicode form of the statement in the ASCII cell. A reference table may collect them: [glyphs.md](../glyphs.md).

| Form | Unicode | ASCII |
| --- | --- | --- |
| form | glyph | ascii |

Identifier stems are lowercase ASCII kebab-case: a lowercase ASCII letter, then lowercase ASCII letters, digits, and hyphens.

---

## Related documents

- [rpl.md](rpl.md) — base normative specification of RPL.
- [lrpl.md](lrpl.md) — lazy extension delta.
- [logics.md](logics.md) — linear, modal, and interpretive logics; quantified forms; existential logic.
- [../glyphs.md](../glyphs.md) — presentation glyphs; ASCII remains canonical.
- [../README.md](../README.md) — RPL entry point.
