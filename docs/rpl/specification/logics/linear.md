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

The current graph is the one graph unification is working on. A graph is a value. The database of graphs is all graphs that have been talked about so far.

Because **`A`** and **`B`** query only the current graph, **`A`** says whether **`C`** holds or does not hold, and **`B`** says whether that holding is persistent or ephemeral.

## 2. Linear resources and persistent resources

Linear logic, in Girard's sense, distinguishes a resource that is consumed by use from a resource that remains available. A linear resource is used once. A persistent resource, written `!` in that logic, may be used without being consumed. Consumption is the using up of a linear resource.

The notation here has no `!`, and no separate mark for consumption. Persistence and ephemerality are said by **`B`**. Consumption is the reading of **`B`** as **`false`**.

```
C %: true
```

**`C`** is persistent. The holding remains available. This is the persistent resource.

```
true %: C
```

The right of **`%:`** is **`B`**. **`B`** says persistent or ephemeral. The formula is the body, in the middle. The persistent holding of a formula is the form above, with **`true`** on the right.

```
C %: false
```

**`C`** is ephemeral. The holding is a linear resource: it is consumed, and it does not remain in active state.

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

**`C`** holds and is ephemeral. A bare **`C %: false`** expands to this form by implicit **`true`** ([notation.md §1.9](../notation.md#19-implicit-true)). That section is a writing rule. The meaning of the false side is the ephemeral holding in this document.

```
false :% C %: true
```

**`C`** does not hold, and that not-holding is persistent.

## 3. Trace entries

A [canonical trace entry](../rpl.md#123-trace-format) (`op SEP meta SEP sentence`) is written **`op ^ meta :% sentence`** when this logic is in use, with empty **`meta`** elided, using `^` metadata ([rpl.md §11](../rpl.md#11-metadata)).

```
true ^ meta :% F
```

**`F`** holds. With **`B`** omitted as **`true`**, the holding is persistent.

```
false ^ meta :% F
```

**`F`** does not hold. A retraction **`F -: false`** is written this way.

## 4. Ephemeral holdings and deltas

```
true :% sibling(:ann, :bob) %: false
```

**`sibling(:ann, :bob)`** holds and is ephemeral. The holding is traced, and it is consumed rather than kept as a persistent resource.

A delta is that ephemeral holding with the left position redirected to a lexical SSA variable ([rpl.md §5.8](../rpl.md#58-deltas)).

```
$_d_width :% (d_width = 3) %: false
```

The SSA variable **`$_d_width`** is bound to the delta fact **`(d_width = 3)`**. The form expands to:

```
true :% $_d_width :% (d_width = 3) %: false
```

**`++`** consumes that bound SSA variable and yields the updated value. The delta fact is a linear resource: **`++`** uses it once.

## 5. What this logic is for

Use this logic when a formula must be said to hold or not hold in the current graph, and when that holding must be kept or consumed. A persistent holding stays available. An ephemeral holding is used and does not remain.
