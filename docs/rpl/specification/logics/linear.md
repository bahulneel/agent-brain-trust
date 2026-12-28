# Linear Logic

This logic is about whether a formula holds in the current graph, and whether that holding is persistent or ephemeral. The overview and quick reference are in [logics.md §2](../logics.md#2-additional-logic-a-linear).

The arrows are **`:%`** and **`%:`**.

| Form | Unicode | ASCII |
| --- | --- | --- |
| `:%` | `:%` | `:%` |
| `%:` | `%:` | `%:` |

## 1. Shape and unification

The statement is written with three positions. **`C`** is the body, in the middle.

```
A :% (C %: B)
```

**`C`** does not participate in unification.

**`A`** queries the current graph.

**`B`** queries the current graph.

The current graph is the one graph unification is working on. When the database of graphs holds many graphs, unification still works on that one current graph. A graph is a value. The database of graphs is all graphs that have been talked about so far.

**`A`** says whether **`C`** holds or does not hold. **`true`** in **`A`** queries the current graph and says **`C`** holds there. **`false`** in **`A`** queries the current graph and says **`C`** does not hold there. **`C`** is the body that query is about. **`C`** is not itself unified.

**`B`** says whether that holding is persistent or ephemeral.

## 2. Linear resources and persistent resources

Linear logic, in Girard's sense, distinguishes a resource that is consumed by use from a resource that remains available. Those words are readings of **`B`**. A linear resource is the ephemeral holding. A persistent resource is the persistent holding. Girard's logic writes `!` for a persistent resource. Consumption is the using up of a linear resource.

The notation here has no `!`, and no separate mark for consumption.

```
C %: true
```

**`C`** is persistent. The holding remains available. This is the persistent resource.

```
true %: C
```

**`A`** is omitted and reads as **`true`**. The body **`C`** is omitted and reads as **`true`**. The right of **`%:`** is **`B`**, and here **`B`** is the formula **`C`**.

```
C %: false
```

**`C`** is ephemeral. Consumption is the Girard reading of that ephemeral holding. The holding is a linear resource: it is consumed, and it does not remain in active state.

```
true :% C
```

**`C`** holds.

```
false :% C
```

**`C`** does not hold.

```
true :% C %: true
```

**`C`** holds and is persistent.

```
true :% C %: false
```

**`C`** holds and is ephemeral. A bare **`C %: false`** expands to this form by implicit **`true`** ([notation.md §1.9](../notation.md#19-implicit-true)).

```
false :% C %: true
```

**`C`** does not hold, and that not-holding is persistent.

## 3. Trace entries

A [canonical trace entry](../rpl.md#123-trace-format) (`op SEP meta SEP sentence`) is written **`op ^ meta :% sentence`** when this logic is in use, with empty **`meta`** elided, using `^` metadata ([rpl.md §11](../rpl.md#11-metadata)).

```
true ^ meta :% F
```

**`F`** holds.

```
false ^ meta :% F
```

**`F`** does not hold. A retraction **`F -: false`** is written this way.

## 4. Ephemeral holdings and deltas

```
true :% sibling(:ann, :bob) %: false
```

**`sibling(:ann, :bob)`** holds and is ephemeral. The holding is traced, and it is consumed rather than kept as a persistent resource.

A delta is that ephemeral holding with **`A`** written as a lexical SSA variable ([rpl.md §5.8](../rpl.md#58-deltas)).

```
$_d_width :% ((d_width = 3) %: false)
```

**`A`** is **`$_d_width`**. **`C`** is **`(d_width = 3)`**. **`B`** is **`false`**. The SSA variable is bound to that delta fact. The form expands to:

```
true :% ($_d_width :% ((d_width = 3) %: false))
```

The inner statement is a linear statement. It holds by the same three positions: its **`C`** does not unify, and its **`A`** and **`B`** query the current graph.

**`++`** consumes that bound SSA variable and yields the updated value.

## 5. What this logic is for

Use this logic when a formula must be said to hold or not hold in the current graph, and when that holding must be kept or consumed.
