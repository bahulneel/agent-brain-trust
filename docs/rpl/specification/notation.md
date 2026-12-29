# Notation

This document defines a notation for writing logic down.

## 1. Motivation

Notations for logic already exist. A new notation is warranted only if it serves goals those notations do not serve together.

### 1.1 Several logics at once

A document may use more than one logic. The notation gives every logic one uniform syntax for arrows, duals, direction, and associativity, so several logics can sit in the same document without each inventing its own writing rules.

### 1.2 Human and agent alike

The notation is written for a human reader and for an agent reader, with equal consideration. It is neither a purely machine format nor a presentation syntax meant only for people.

### 1.3 Formula-like writing, without a full expression notation

Glyphs and the name slots around an identifier give formula-like writing: a mark at the head of a name, a prime, a mark above or below. That expressiveness does not import a full mathematical expression grammar.

### 1.4 Datalog

The core the notation is meant to support is a small declarative core: facts, atoms, and rules. That core has no imperative control flow. Engineers already know it, and it is strongly represented in the text models are trained on. It is small enough to extend, and a plain rule in that core stays valid when a language adds to the notation.

### 1.5 Unicode, ASCII, and deterministic ASCII

The notation has both a Unicode form and an ASCII form. Having both is a goal of its own.

Deterministic ASCII is a further goal, and a strong one, especially for human-agent interaction. A human may read the Unicode presentation. Agents, diffs, terminals, and keyboards share one exact ASCII spelling. That spelling is lossless and one-to-one with the Unicode form in both directions: each Unicode form has exactly one ASCII transliteration, and each ASCII form that follows these conventions maps back to exactly one Unicode form. The human reading and the agent reading do not drift apart.

## 2. Identifiers, glyphs, and name slots

Grammars in this document use EBNF: `=` defines a name, `|` alternates, `*` repeats zero or more times, `?` repeats zero or one time, quoted literals are exact characters, and `[…]` is a character class. Set difference on a class removes the listed characters from it.

### 2.1 Identifiers

An identifier stem is a default identifier of [Unicode UAX #31](https://www.unicode.org/reports/tr31/), Unicode Identifiers and Syntax: `XID_Start` followed by zero or more `XID_Continue`. The profile used here adds hyphen-minus `-` to the continue set. `_` is in `XID_Continue`. It is not allowed in an identifier stem. An identifier stem must not end in `-`.

```
IDENTIFIER-STEM = XID_Start
                | XID_Start ( ( XID_Continue - '_' ) | '-' )* ( XID_Continue - '_' - '-' )
```

A predicate symbol is an identifier stem used as a relation label. A term is an identifier stem, or a parenthesised list of terms. Parentheses `(` and `)` group a term list; comma `,` separates terms in that list. An atom is a predicate symbol followed by `(` terms separated by `,` and closed by `)`, written `parent(a, b)`.

A keyword is written with a leading colon, for example `:name`.

### 2.2 Glyphs

`_` is the glyph signifier. It is not used on its own for a subscript or a superscript. The same character `_` also closes the positional separator `-_` and the named separator `-LOC_`.

A glyph is a key followed by `_`. The key is one or more lowercase ASCII letters. A longer key is used when a one-letter key would collide.

```
GLYPH-KEY = [a-z]+
GLYPH     = GLYPH-KEY '_'
```

A glyph may stand at the head of an identifier. An identifier may carry at most one head glyph.

`p_name`

A glyph may also stand in a name slot. Name slots are defined in the next section.

An identifier written with a prime uses the glyph `p_`. The same glyph may stand at the head: `p_name`. The glyph has no further built-in meaning.

### 2.3 Name slots

An identifier has six name slots, in clockwise order starting from the top right:

- `TR` — top right (superscript)
- `BR` — bottom right (subscript)
- `BTM` — directly below
- `BL` — bottom left
- `TL` — top left
- `TOP` — directly above

Two separators introduce a slot. They may be mixed.

The positional separator `-_` advances one step clockwise. If no slot has been given yet, `-_` sets `TR`. Otherwise it sets the next slot after the last slot named or advanced to. Empty slots are allowed. A positional separator after `TOP` is ill-formed.

The named separator `-LOC_` jumps to the named slot. `LOC` is `TR`, `BR`, `BTM`, `BL`, `TL`, or `TOP`. A named separator may jump to any slot that is not already filled.

A slot may be filled at most once.

Because an identifier stem cannot end in `-`, a named slot opens with `-` followed by `SLOT-LOC` followed by `_`. That pattern is distinct from continuing the stem.

Slot content is a sequence of slot pieces. A hyphen is not slot content. An empty slot has empty content. Scan slot content left to right: a maximal `[a-z]+` followed by `_` is one glyph; otherwise a maximal `[a-z0-9]+` is one slot atom.

```
SLOT-LOC         = 'TR' | 'BR' | 'BTM' | 'BL' | 'TL' | 'TOP'
SLOT-ATOM        = [a-z0-9]+
SLOT-PIECE       = GLYPH | SLOT-ATOM
SLOT-CONTENT     = SLOT-PIECE*
POSITIONAL-SLOT  = '-' '_' SLOT-CONTENT
NAMED-SLOT       = '-' SLOT-LOC '_' SLOT-CONTENT
IDENTIFIER       = GLYPH? IDENTIFIER-STEM ( POSITIONAL-SLOT | NAMED-SLOT )*
```

The prose rules above on slots are well-formedness constraints beyond what the `IDENTIFIER` production states on its own.

`name-_n` — `n` in `TR`

`name-_-_0` — `0` in `BR`

`name-_n-_0` — `n` in `TR`, `0` in `BR`

`name-_p_` — prime glyph `p_` in `TR`

`name-_p_p_` — double prime glyph `p_` twice in `TR`

`name-_p_p_-BR_0` — double prime in `TR`, `0` in `BR`

`name-_n-TL_b` — `n` in `TR`, `b` in `TL`

`name-BL_a-_b` — `a` in `BL`, then `-_` advances to `b` in `TL`

`name-TOP_hat_` — glyph `hat_` in `TOP`

`p_name` — head glyph `p_` on `name`

## 3. Arrows

### 3.1 An arrow

An arrow is a spaced binary infix operator. It is formed from a sigil and a colon `:`. In this section, `s` stands for any sigil character, not for the letter s alone. The colon is the arrowhead.

`:s` points left. The arrowhead is on the left.

`s:` points right. The arrowhead is on the right.

A sigil is one character. It is not whitespace, and it is not `:`.

Spaces are required around an arrow, so that `:s` does not collide with a keyword. Write `a :s b`, not `a :sb`.

### 3.2 Duals

Every arrow defined in a language that uses this notation must define its dual. The dual is the same sigil with the colon on the other side: the dual of `:s` is `s:`, and the dual of `s:` is `:s`.

### 3.3 Direction and orientation

The colon `:` is always the arrowhead. An arrow points away from its sigil.

The two sides of a dual pair are the consequence side and the constraint side. Those sides describe a metaphorical direction, not a literal one. Across dual pairs, the consequence side and the constraint side sit consistently on the same side. Which side is not chosen here. The consistency is the constraint.

### 3.4 Associativity

Any logic that extends this notation is right-associative among its arrow operators: a chain `a :s b :s c` reads as `a :s (b :s c)`. Unification order does not matter. Associativity does.

## 4. Metadata

Metadata exists in the notation. Spaced `^` accesses the full metadata of the preceding form. `^^` is a shortcut chosen by the language using the notation, and it must be a shortcut for one specific pattern of `^`. `^^` is recognised before `^`.

A glued `^` with no whitespace on either side, written `a^b`, is a meta tag. It is not metadata access.

The meaning of metadata belongs to the language using the notation.

## 5. Statements and scope

### 5.1 Statements

A single-line statement does not end with `.`.

If a line ends still needing its right-hand side — after an arrow, or after any other punctuation that splits the statement — the statement carries on. A multi-line statement ends with `.`. Each language using the notation must list which marks may continue a statement onto the next line.

A token `.` may also appear immediately between two digit sequences, or between delimiters that open and close a bracketed term. The closing `.` of a multi-line statement is the `.` that ends the statement after those continuations are complete: it is not immediately between two digit sequences, and it is not between an opening delimiter and its closing delimiter.

ASCII:

```
parent(a, b) :s
  parent(b, c).
```

Unicode:

```
parent(a, b) :s
  parent(b, c).
```

The Unicode block shows the Unicode form of the same statement. Where no separate glyph has been assigned, the spelling is the same.

### 5.2 Scope mark and headings

This notation imports two Markdown constructs. A heading is a line that starts a heading in Markdown source. The scope mark `--` is a Markdown horizontal rule written as two hyphen-minus characters.

Do not write `--` immediately followed by a heading. A heading already opens scope. A `--` immediately before it would be redundant. `--` returns to the parent scope only when that return is needed, and it does not start a new heading.

## 6. Unicode/ASCII compatibility and extending the notation

The notation is written in Unicode. The compatibility conventions in this section narrow the notation so that an ASCII transliteration of any form is always possible. A form that breaks a compatibility convention still parses under the rules above. Breaking a compatibility convention only means an ASCII transliteration of that form may not be possible.

Each non-ASCII form transliterates to exactly one ASCII spelling, and each ASCII form that follows these conventions maps back to exactly one Unicode form. A glyph transliterates to one or more lowercase ASCII letters followed by `_`: the ASCII glyph form is `[a-z]+_`.

A notation card sets a form's Unicode and ASCII forms. A notation card is a Markdown table with exactly the columns **Form**, **Unicode**, and **ASCII**. Each row names one form, gives its Unicode spelling, and gives its deterministic ASCII transliteration. A card normally follows immediately after the block that first mentions its form. A block is a Markdown block: a paragraph, code block, list, table, or similar. When several forms are introduced concurrently, one card with a row per form is placed after the last concurrent block that introduces something new.

A single-line example may be shown as a two-column table, ASCII on the left and Unicode on the right, with one row per statement. The Unicode cell shows the Unicode form of the statement in the ASCII cell.

A multi-line example is shown as two fenced code blocks, one labeled ASCII and one labeled Unicode, so that the line breaks are preserved.

Identifier stems are lowercase ASCII kebab-case: a lowercase ASCII letter, then lowercase ASCII letters, digits, and hyphens. An identifier stem must not end in `-`.

Any language built on this notation adds a new arrow, glyph, or other form by satisfying the rules in this document. The meaning of every form lives in that language, not here.