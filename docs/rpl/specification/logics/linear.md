# Linear Logic

This logic is linear logic. The overview and quick reference are in [logics.md §2](../logics.md#2-additional-logic-a-linear).

The arrows are **`:%`** and **`%:`**.

| Form | Unicode | ASCII |
| --- | --- | --- |
| `:%` | `:%` | `:%` |
| `%:` | `%:` | `%:` |

## 1. Shape and unification

The statement is written with three positions.

```
A :% (C %: B)
```

**`C`** must not participate in unification.

**`A`** queries the current graph.

**`B`** queries the current graph.

The current graph is the one graph unification is working on. A graph is a value. The database of graphs is all graphs that have been talked about so far.

**`A`** can only say versions of holds or not holds.

**`B`** can only say persistent or ephemeral.

```
true :% C
```

**`C`** holds.

```
false :% C
```

**`C`** does not hold.

```
C %: true
```

The holding is persistent.

```
C %: false
```

The holding is ephemeral.

Consumption is the reading of **`B`** as **`false`**.
