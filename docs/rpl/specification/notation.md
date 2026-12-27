# Notation

This document holds the rules of the notation used to write logic down. Those rules sit above RPL and above the logics. They do not say what RPL means, and they do not say what any one logic means.

The document has three parts. **Part 1** is the notation itself: the syntax in use. **Part 2** is the rules any new arrow or other notation must follow. **Part 3** is Unicode/ASCII compatibility. The notation is written in Unicode. The Unicode/ASCII compatibility conventions in Part 3 keep an ASCII transliteration of a form possible. A form that breaks a compatibility convention in Part 3 still parses under Part 1; breaking a compatibility convention only means an ASCII transliteration of that form may not be possible. A reader looking up how a current form is written should use Part 1. A reader adding a form should use Part 2. A reader looking up a Unicode form and its ASCII transliteration should use Part 3.

RPL, LRPL, and the additional logics refer here for the writing rules. Their own documents keep the meanings of the forms.

---

## Part 1. The notation

### 1.1 Identifiers

An identifier stem is a default identifier of [Unicode UAX #31](https://www.unicode.org/reports/tr31/), Unicode Identifiers and Syntax: `XID_Start` followed by zero or more `XID_Continue`. The profile used here adds hyphen-minus `-` to the continue set. `_` is in `XID_Continue`. It is not allowed in an identifier stem. The only underscore allowed in an identifier is the prime suffix in §1.2, except for the delta prefix in §1.3.

```
IDENTIFIER-STEM = XID_Start ( ( XID_Continue - '_' ) | '-' )*
```

A predicate symbol is a label. An atom is that predicate symbol applied to terms, written `parent(?x, ?y)`.

Keywords are written with a leading colon, for example `:tel`.

### 1.2 Primes

An identifier written `x'`, `x''` in mathematics is spelled `x_p`, `x_pp`, and so on, one `p` per prime. The optional prime suffix is `_` followed by one or more `p`:

```
PRIME      = '_' 'p'+
IDENTIFIER = IDENTIFIER-STEM PRIME?
```

The suffix is an identifier convention only. `?x` and `?x_p` are two different variables. The suffix has no further built-in meaning. There is no prime glyph, because `'` already delimits strings.

`?x_p` is one lvar. It is never `?x` followed by the named wildcard `_p`. `?_p` stays the unknown named `p`, and `_p` stays the wildcard named `p`. A form such as `?__` is ill-formed: `_` is not an `IDENTIFIER`, and a prime suffix is `_` followed by one or more `p`.

The only underscore allowed in an identifier is that prime suffix, except for the delta prefix in §1.3.

### 1.3 The delta prefix

ASCII `d_` or the glyph `Δ` marks the delta of the following identifier. `d_width` and `Δwidth` are the delta of `width`. `d_box-width` is the delta of `box-width`. The identifier after the prefix is unchanged. ASCII writes `d`, then `_`, then the identifier, as one token with no whitespace. The glyph form is `Δ` followed by the identifier, with no underscore.

```
DELTA-IDENTIFIER = 'd' '_' IDENTIFIER
```

`d_p` could be read as the delta of `p` or as `d` prime. `d_` always means delta: delta is the likelier meaning, and `DELTA-IDENTIFIER` comes first and wins. Reading left to right, the `d_` prefix is matched first and settles the token as a `DELTA-IDENTIFIER`, so the trailing `p` is never considered as a prime. `d_p` is the delta of `p`, never `d` prime, and `$_d_p` is the SSA variable named for the delta of `p`. The identifier `d` on its own therefore cannot be primed as a bare identifier or after `$_`. `?d_p` is still an ordinary variable, because an lvar never contains a `DELTA-IDENTIFIER`. `d_x_p` is the delta of `x_p`. `done`, `draft`, and similar tokens are ordinary identifiers everywhere.

What a delta means, and how `++` applies one, is [rpl.md §5.8](rpl.md#58-deltas).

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

### 1.6 Metadata attach

Metadata exists in the notation. `^` and `^^` are how it is accessed. `^` always accesses the full metadata of the preceding form. `^^` is the using language's choice, but it must be a shortcut for one specific usage pattern of `^`. `^^` is recognised before `^`. Spaced `^` or `^^` is metadata. A glued `^` with no whitespace, `rel^label` or `column^label`, is a meta tag, not that access.

The exact interpretation of metadata is up to the language using the notation. RPL's interpretation is [rpl.md §11](rpl.md#11-metadata). As an illustration only, RPL chooses bindings: `x ^^ ?b` is shorthand for `x ^ ~ {:bindings ?b}`.

### 1.7 Multi-line statements

If a line ends still needing its right-hand side — after an arrow, a conjunction, `;`, or any other punctuation that splits clauses — the statement carries on. A multi-line statement ends with `.`. A single-line statement does not take one. This applies to rules, goals, and trace entries, including a statement spread over lines by brackets.

`.` is already used inside lists, sets, and maps, where it separates a head from a tail, and in decimals. The closing `.` of a multi-line statement is told apart by position. A cons `.` stands inside `[` `]`, `#{` `}`, or `{` `}`. A decimal `.` stands between the digits of a number. The closing `.` stands after the statement is complete, outside those brackets, and it is not followed by a digit.

```rpl
counted(?n, ?next) :-
  ?n = 3,
  ?next = ?n + 1.
```

A single-line statement does not end with `.`.

### 1.8 Scope mark and headings

Do not write `--` immediately followed by a heading. A heading already opens scope. A `--` immediately before it would be redundant. `--` returns to the parent scope only when that return is needed, and it does not start a new heading.

The rest of Markdown scope is [rpl.md §17.5](rpl.md#175-scope-and---).

### 1.9 Implicit `true`

Assuming `true` when either side of a paired connective is omitted is a feature of the arrows. It only matters when reasoning in a logic, and exists so that what would otherwise be a gap has a definite meaning, avoiding three interpretations for every sentence.

`:- expr -:` is a conceptual reading of `expr -: true`. `:% A` reads as `true :% A`. A bare impulse `F %: false` expands to `true :% F %: false`: the omitted side is immediately `true`, and the false side makes the impulse non-persistent. Forming a delta binds that omitted side to a lexically scoped SSA variable and takes the delta fact as `F`: `$_d_width :% F %: false` expands to `true :% $_d_width :% F %: false`. `F` may be `(d_width = 3)`.

This reading is placed here as a writing rule of the current arrows. Whether it is instead a rule that any new paired arrow must follow is left open.

### 1.10 Head and tail

The current documents use the words head and tail for the two sides of a written arrow. They do not use those words in one way. This section records the uses as found. It does not choose among them.

As found before this separation, [logics.md §1.1](logics.md#11-the-canonical-form) wrote `true :- expr` as the head and `expr -: true` as the tail. On that writing, the left-hand operand of `:-` is the head, and the right-hand operand of `-:` is the tail. logics.md §1.2 and §1.3 kept that assignment: `:-` as the head, looking backward, and `-:` as the tail, looking forward.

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

---

## Part 2. Rules for extending the notation

### 2.1 Mirroring

Every arrow must have a dual. Mirroring is that requirement. The dual of a colon-style arrow is the same sigil with the colon on the other side: the dual of `:x` is `x:`, and the dual of `x:` is `:x`.

The pairs now in use are `:-` with `-:`, `:%` with `%:`, `:~` with `~:`, and `:@` with `@:`. Plain `~` is pattern matching. It is not one arrow of a dual pair.

A new paired arrow is spelled in the same colon style, so that it does not collide with comparison.

### 2.2 Consistent side of a dual pair

Mirroring says that every arrow must have a dual. This rule says which arrow of a dual pair is used for which.

Read by evaluation order, the future tense sits consistently on one side for each arrow of a dual pair. Which side is arbitrary, but it must be consistent, and this is the measure of consistency between arrows.

The side has not been chosen. This document does not pick one.

### 2.3 A new form

A new arrow, glyph, identifier form, or other writing rule belongs in Part 1 once it is in use, and it must satisfy Part 2. A meaning of that form belongs in the logic that introduces it, not here.

---

## Part 3. Unicode/ASCII compatibility

The notation is written in Unicode. The Unicode/ASCII compatibility conventions in this section keep an ASCII transliteration of a form possible. A form that breaks a compatibility convention in Part 3 still parses under Part 1. Breaking a compatibility convention only means an ASCII transliteration of that form may not be possible.

Identifiers are conventionally lowercase ASCII kebab-case: a lowercase ASCII letter, then lowercase ASCII letters, digits, and hyphens.

In Markdown source, an emphasised span marks a variable site and is normalised to kebab-case: `__first name__` becomes `?first-name`.

Each glyph used corresponds to one ASCII spelling. The delta prefix may be written `Δ`. `Δ` corresponds to `d_`. `Δwidth` is the same form as `d_width`. The glyph form is `Δ` followed by the identifier, with no underscore.

Presentation glyphs for the logic-pair connectives are listed in [glyphs.md](../glyphs.md). A logic pair takes a glyph only when a close standard operator exists.

These forms have no glyph and are written in their ASCII spelling: the pattern operator `~`, the comparisons `<=` and `>=`, and primes. Primes are spelled `_p`, because `'` already delimits strings.

---

## Related documents

- [rpl.md](rpl.md) — base normative specification of RPL.
- [lrpl.md](lrpl.md) — lazy extension delta.
- [logics.md](logics.md) — existential, modal, and interpretive logics.
- [../glyphs.md](../glyphs.md) — presentation glyphs; ASCII remains canonical.
- [../README.md](../README.md) — RPL entry point.
