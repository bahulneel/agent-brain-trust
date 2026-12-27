# RPL glyph mapping

Presentation glyphs for the logic-pair connectives. They are typographic only. ASCII remains the canonical spelling in source and in these docs, unless a later document says otherwise ([notation.md Part 3](specification/notation.md#part-3-unicodeascii-compatibility)).

Term-language spellings in [rpl.md §4.1](specification/rpl.md#41-aggregates), [§5.3](specification/rpl.md#53-set-operators), [§5.8](specification/rpl.md#58-deltas), and [§5.9](specification/rpl.md#59-infix-combinator) have ASCII parallels in [Term-language parallels](#term-language-parallels). Those forms are not logic-pair connectives. They do not change the rule that a logic pair takes a glyph only when a close standard operator exists ([notation.md Part 3](specification/notation.md#part-3-unicodeascii-compatibility)).

**Sources.** Operator meanings are taken from the documents under `docs/rpl/`. Bahul's glyph rule, from the 10–11 Nov 2026 (Europe/London) conversation: only the logic pairs get glyphs, and each uses the nearest equivalent standard logic operator; the pattern operator `~` and the comparisons `<=` / `>=` stay as they are.

**Claim labels.** `(doc)` is from those files. `(Bahul)` is that rule. `(inference)` is a proposed correspondence or a judgement that no close standard operator exists.

An RPL sentence may combine head, body, and constraint in one form, for example `A :- B -: C` (`doc`: `docs/rpl/specification/rpl.md` §10 grammar; the canonical standalone form is `true :- expr -: true` in `rpl/layer/rpl.md` rpl.5). With these glyphs that reads `A ← B ⊨ C`.

Surface forms for the modal pair follow `rpl/layer/modal.md` modal.1 and `docs/rpl/specification/logics.md` §3.1: necessity `A ~: B` projects and stores `A` into place `B`; possibility `B :~ A` is the bidirectional witness bridge with place `B`.

## Table

| ASCII | Logic pair? | Meaning | Glyph | Standard operator | Reason |
| --- | --- | --- | --- | --- | --- |
| `:-` | yes, with `-:` | Horn implication: the head holds when the body holds (`doc`: `rpl/layer/fol.md` fol.6; `docs/rpl/specification/rpl.md` §5.1, §10) | ← U+2190 LEFTWARDS ARROW | converse implication, `BODY → HEAD` written head-first | `(doc)` fol.6 FOL reading is ∀x⃗ (BODY(x⃗) → HEAD(x⃗)). `(inference)` the operator that sits in the surface order `HEAD :- BODY` is ←, which is also the usual typographic form of Prolog `:-`. |
| `-:` | yes, with `:-` | Invariant / constraint: under the left-hand conditions, the right-hand side must hold; checked, not used to generate heads (`doc`: `rpl/layer/rpl.md` rpl.4; `docs/rpl/specification/rpl.md` §5.1, §12) | ⊨ U+22A8 TRUE (double turnstile) | semantic entailment | `(doc)` rpl.4 already writes the FOL reading as an obligation `LEFT ⊨ RIGHT`. `(inference)` that is a closer standard operator than →, which would look like generative implication and blur the distinction rpl.4 draws. |
| `:%` | yes, with `%:` | Existential head — **Log**: `true :% A` (assert) and `false :% A` (retract) (`doc`: `rpl/layer/existential.md` existential.1; `docs/rpl/specification/logics.md` §2) | none | — | `(doc)` the FOL reading is "Not Horn. An additional logic over `rpl` sentences," not a quantifier. `(inference)` no single standard logic operator covers `true :% A` and `false :% A`. ∃ would contradict that reading. |
| `%:` | yes, with `:%` | Existential tail — **Impulse** (`A %: false`, transient until quiescence), **Consistency** (`true %: A`), **Eventually** (`A %: true`, liveness) (`doc`: same as `:%`) | none | — | `(inference)` LTL/modal G/□ and F/◇ only match consistency and eventually, and □/◇ are already the natural glyphs for the modal pair. The pair as a whole has no close standard operator, so none is proposed. |
| `~:` | yes, with `:~` | Modal necessity: `A ~: B` projects and stores A into place B (`doc`: `rpl/layer/modal.md` modal.1; `docs/rpl/specification/logics.md` §3; `docs/rpl/specification/rpl.md` §5.1) | □ U+25A1 WHITE SQUARE | necessity | `(doc)` the spec names `~:` necessity. `(inference)` □ is the standard necessity operator. Caveat: textbook □ is unary; RPL's operator is binary (project into a place). |
| `:~` | yes, with `~:` | Modal possibility: `B :~ A` is the bidirectional witness bridge with place B (`doc`: same as `~:`; surface form as in logics.md §3.1 and modal.1) | ◇ U+25C7 WHITE DIAMOND | possibility | `(doc)` the spec names `:~` possibility. `(inference)` ◇ is the standard possibility operator, with the same unary-vs-binary caveat as □. |
| `:@` | yes, with `@:` | Interpretive define: on the assertion side, define a language from a specification (`doc`: `rpl/layer/interpretive.md` interpretive.1; `docs/rpl/specification/logics.md` §4; `docs/rpl/specification/rpl.md` §5.1) | none | — | `(doc)` the FOL reading is "A translation into the `rpl` theory, not a FOL quantifier." `(inference)` there is no close standard *logic* connective for "define a language." Denotational brackets ⟦⟧ are not a logic operator and would not map cleanly onto this infix pair, so none is invented. |
| `@:` | yes, with `:@` | Interpretive interpret: on the goal side, request the interpretation of a statement in a named language; it holds when that interpretation unifies with the expected RPL reading (`doc`: same as `:@`) | none | — | same reason as `:@`. |
| `~` | no | In-place structural matching, `~ PATTERN` (`doc`: `docs/rpl/specification/rpl.md` §5.1, §6) | none; stay ASCII | — | `(Bahul)` keep the pattern operator as it is. |
| `<=` / `>=` | no | Numeric comparison only; `<=` is never implication (`doc`: `docs/rpl/specification/rpl.md` §5.1; fol.6) | none; stay ASCII | — | `(Bahul)` keep the comparisons as they are. |

Spaces remain required around the colon-style connectives, because `:name` is a keyword ([notation.md §1.4](specification/notation.md#14-paired-arrows-in-use)).

## Term-language parallels

ASCII stays the canonical source spelling. The glyph is the presentation form of the same operator or bracket.

| ASCII | Glyph | Meaning | Reason |
| --- | --- | --- | --- |
| `<` … `>` | ⟪ … ⟫ (U+27EA MATHEMATICAL LEFT DOUBLE ANGLE BRACKET, U+27EB MATHEMATICAL RIGHT DOUBLE ANGLE BRACKET) | Aggregate value: a slot list, distinct from `(...)`, `[...]`, `#{...}`, and `{...}` (`doc`: `docs/rpl/specification/rpl.md` §4.1) | `(doc)` §4.1. `(inference)` the double angle brackets are brackets, not a logic connective. Infix `<` and `>` stay comparison; `<=` / `>=` stay ASCII, as in the table above. |
| `d_` | Δ (U+0394 GREEK CAPITAL LETTER DELTA) | Delta prefix. A delta is an impulse, not a trace. Forming `d_width` binds the lexical SSA variable to the delta fact `F` in `$_d_width :% F %: false`, which expands to `true :% $_d_width :% F %: false`. The impulse is traced and evaporates from active state at quiescence (`doc`: `docs/rpl/specification/rpl.md` §5.8; `docs/rpl/specification/notation.md` §1.9, `docs/rpl/specification/logics.md` §2) | `(doc)` §5.8 uses the impulse tail already defined for `%:`. Δ is the standard mathematical mark for a change. The prefix spelling is `docs/rpl/specification/notation.md` §1.3. Primes are a naming convention, spelled `_p`, and have no glyph (`doc`: `docs/rpl/specification/notation.md` §1.2). |
| `++` | ⊕ (U+2295 CIRCLED PLUS) | Delta application: consume the bound SSA delta variable, or the convenience delta operand, and yield the updated value (`doc`: §5.8) | `(doc)` §5.8. `(inference)` ⊕ is the usual sign for combining a value with a change. It is not `union`. ∪ (U+222A) is not adopted as a spelling of `union`; ASCII `union` stays. |
| `&` | · (U+00B7 MIDDLE DOT) | Infix combinator, the splice metaphor between two operands (`doc`: §5.9) | `(doc)` §5.9. The combinator supersedes `.` in the term language. `.` remains collection cons (`doc`: §8). `&` here is not rest and not `#&` (`doc`: §5.7, §5.9, §8). |
| `x` | × (U+00D7 MULTIPLICATION SIGN) | Cross product of two sets (`doc`: §5.3) | `(doc)` §5.3 defines `x` beside `union`, `intersect`, and `difference`. × is the standard sign for that product. |

## Chosen glyphs

Bahul may override any of these.

- `:-` is ← (U+2190); `-:` is ⊨ (U+22A8, already used in rpl.4). `A :- B -: C` reads `A ← B ⊨ C`.
- `~:` is □ (U+25A1); `:~` is ◇ (U+25C7), used as binary operators. Textbook □ and ◇ are unary; RPL's operators are binary (project into a place, or witness a place). That arity difference is noted, not treated as a reason to pick different characters.
- `:%`/`%:` and `:@`/`@:` have no glyph, because no close standard operator exists.
- `~`, `<=`, and `>=` stay ASCII, as instructed.
- `¬` is not a presentation glyph for an ASCII connective. It is source-level sugar for `A -: false` (`doc`: `docs/rpl/specification/rpl.md` §12.4). The ASCII form remains `A -: false`.
- `<` … `>` is ⟪ … ⟫ (U+27EA, U+27EB); `d_` is Δ (U+0394); `++` is ⊕ (U+2295); `&` as the infix combinator is · (U+00B7); `x` as cross product is × (U+00D7). Details and the non-clashes with comparison, rest, `#&`, and `union` are in the term-language table.
- Primes are a naming convention, spelled `_p`, and have no glyph ([notation.md §1.2](specification/notation.md#12-primes); [notation.md Part 3](specification/notation.md#part-3-unicodeascii-compatibility)).

Reasons for each choice are in the table. Alternatives considered and not taken: ⇐ (U+21D0) for `:-`; → or ⊢ (U+22A2) for `-:`; typographic variants such as ◻ (U+25FB) or ◊ (U+25CA) for the modal pair.
