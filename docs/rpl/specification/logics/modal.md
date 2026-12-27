# Modal Logic

This logic governs **perspective**: a statement is evaluated in a **place**,
also called a **mode**. The overview and quick reference are in [logics.md §3](../logics.md#3-additional-logic-b-modal).

This logic introduces two operators on that place:

- **`~:`** (Necessity) — projecting and storing a proposition into a place.
- **`:~`** (Possibility) — a bidirectional witness bridge with a place.

Memory is already an ordered Log in existential logic (`true :% F`,
`false :% F`, [existential.md](existential.md)). A place is not that Log.

## 1. Syntax and Semantics

**Necessity, `A ~: B`.** Projects proposition **`A`** into place **`B`** and
stores it there. **`A`** is then **non-live** in base reality and held inside
**`B`**. **`A`** is true within the world-view of **`B`**.

**Possibility, `B :~ A`.** One declarative witness bridge with place **`B`**.

| Form | Unicode | ASCII |
| --- | --- | --- |
| `~:` | □ | `~:` |
| `:~` | ◇ | `:~` |

The relation has no fixed direction, in the same sense that **`:-`** has no
fixed head-to-body direction
([rpl.md §10](../rpl.md#10-rules-and-implication), inference modes). Place **`B`**
witnesses **`A`** in the base context.

**Places.**

- When **`B`** is a label or keyword, such as **`:preferences`**,
  **`:project`**, or **`:goals`**, **`B`** is a **known, named place**,
  reachable by that name.
- When **`B`** is a variable, such as **`?r`** or **`$r`**, **`B`** is an
  **anonymous place** held by that variable. **`(true ~: $r)`** seeds a fresh
  anonymous open-world place **`$r`**. Further propositions can be projected
  into **`$r`** without becoming live in base reality. **`$r`** can then be
  held as a plain scalar handle, for example **`$w = <$r, ?t>`**.

**Reading `B :~ A`.**

- When **`B`** is known, the bridge reads **`A`** out of place **`B`**,
  without making **`B`** live: **`:preferences :~ theme(?t)`**,
  **`:goals :~ milestone(?m)`**, **`?r :~ theme(?t)`**.
- When **`A`** is known, the bridge justifies place **`B`**:
  **`:project :~ deadline(:friday)`**.

## 2. Named places and an anonymous place

- **Necessity** (`theme(:dark) ~: :preferences`): stores the theme in the
  known place **`:preferences`**. The proposition is not live in base reality.
- **Necessity** (`deadline(:friday) ~: :project`): stores the deadline in
  **`:project`**.
- **Possibility** (`:preferences :~ theme(?t)`): reads a theme out of
  **`:preferences`**.
- **Possibility** (`:goals :~ milestone(?m)`): reads a milestone out of
  **`:goals`**.
- **Anonymous place** (`(true ~: $r)`): seeds **`$r`**. A later
  **`?r :~ theme(?t)`** reads from the place held by **`?r`**.

## 3. Reasoning: Contextual Integrity

Modal logic prevents "Flat Logic" errors (e.g., confusing a **User Goal** with a **Safety Requirement**) by using modes to explicitly define evaluation context. The model can now distinguish simulation truths from ground reality.
