# RPL glyph mapping

This file is a reference table. The section that defines a form sets its Unicode glyph and its ASCII form.

## Logic-pair connectives

| Glyph | ASCII | Defining location |
| --- | --- | --- |
| ← (U+2190 LEFTWARDS ARROW) | `:-` | [rpl.md §10](specification/rpl.md#10-rules-and-implication) |
| ⊨ (U+22A8 TRUE) | `-:` | [rpl.md §12.1](specification/rpl.md#121-constraint-syntax) |
| `:%` | `:%` | [existential.md §1](specification/logics/existential.md#1-the-four-operational-modes) |
| `%:` | `%:` | [existential.md §1](specification/logics/existential.md#1-the-four-operational-modes) |
| □ (U+25A1 WHITE SQUARE) | `~:` | [modal.md §1](specification/logics/modal.md#1-syntax-and-semantics) |
| ◇ (U+25C7 WHITE DIAMOND) | `:~` | [modal.md §1](specification/logics/modal.md#1-syntax-and-semantics) |
| `:@` | `:@` | [interpretive.md §1](specification/logics/interpretive.md#1-syntax-and-semantics) |
| `@:` | `@:` | [interpretive.md §1](specification/logics/interpretive.md#1-syntax-and-semantics) |
| none | `~` | [rpl.md §6](specification/rpl.md#6-in-place-matching) |
| none | `<=` / `>=` | [rpl.md §5.1](specification/rpl.md#51-comparison-and-arithmetic) |

## Term-language forms

| Glyph | ASCII | Defining location |
| --- | --- | --- |
| ⟪ … ⟫ (U+27EA MATHEMATICAL LEFT DOUBLE ANGLE BRACKET, U+27EB MATHEMATICAL RIGHT DOUBLE ANGLE BRACKET) | `<` … `>` | [rpl.md §4.1](specification/rpl.md#41-aggregates) |
| Δ (U+0394 GREEK CAPITAL LETTER DELTA) | `d_` | [rpl.md §5.8](specification/rpl.md#58-deltas) |
| ⊕ (U+2295 CIRCLED PLUS) | `++` | [rpl.md §5.8](specification/rpl.md#58-deltas) |
| · (U+00B7 MIDDLE DOT) | `&` | [rpl.md §5.9](specification/rpl.md#59-infix-combinator) |
| × (U+00D7 MULTIPLICATION SIGN) | `x` | [rpl.md §5.3](specification/rpl.md#53-set-operators) |
| ¬ | `A -: false` | [rpl.md §12.4](specification/rpl.md#124-trace-retraction) |
| none | `_p` | [notation.md §1.2](specification/notation.md#12-primes) |
