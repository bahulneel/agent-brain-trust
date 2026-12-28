# Modal Logic

This logic is about worlds. A world is a graph. A place is a graph. The overview and quick reference are in [logics.md §3](../logics.md#3-additional-logic-b-modal).

The arrows are **`:~`** and **`~:`**.

| Form | Unicode | ASCII |
| --- | --- | --- |
| `:~` | ◇ | `:~` |
| `~:` | □ | `~:` |

## 1. Shape and reading

The statement is written with three positions. **`C`** is the body, in the middle.

```
A :~ C ~: B
```

The reading goes from **`B`** to **`A`**.

```
C ~: B
```

**`C ~: B`** is about an existing world.

```
A :~ C
```

**`A :~ C`** is about a future world. The whole statement is about the future of an existing world.

The statement holds if and only if **`C`** holds in **`B`** and, if **`A`** exists, **`C`** also holds in **`A`**. **`A`** is the future of **`B`**.

The default interpretation, and the simplest form, is:

```
A = B ∪ C
```

**`A`** is **`B`** with **`C`** added.

**`A`**, **`C`** and **`B`** are each a conjunction: one on either side and one in the middle.

That form is called a **CNF formula**, after its name in conjunctive normal form, shortened to **formula**:

```
P__0, ..., P__n
```

Any capital letter and any subscript length can be used, such as `Q__0, ..., Q__m`. Both names are kept. **Formula** on its own means a CNF formula. When any other kind of formula is meant, that is said explicitly.

The grouping is right-associative ([notation.md Part 2](../notation.md#part-2-rules-for-extending-the-notation)):

```
A :~ (C ~: B)
```

## 2. Worlds, graphs, true and false

Where statements go is a graph. A graph is a value, and there are many of them. The database of graphs is all graphs that have been talked about so far. A graph may represent a place, a world, a time step or another graph. The known worlds are the world graphs in that database.

Worlds are containers, not statements of truth. A world is a graph.

```
true
```

**`true`** is all worlds.

```
false
```

**`false`** is no worlds.

Writing out the implicit **`true`** does not change the meaning ([notation.md §1.9](../notation.md#19-implicit-true)).

The current graph is the one graph unification is working on. When the database of graphs holds many graphs, the current graph is still that one graph. The modal arrows range over graphs. That ranging is like map and reduce over graphs, and it is not literally map and reduce.

## 3. Places

A place is a graph. The place is written in metadata. **`:place`** is a placeholder key, not a chosen name.

```
true ^ {:place :preferences} :~ theme(:dark)
```

For all worlds where the place is **`:preferences`**, **`theme(:dark)`** should now hold.

```
true ^ {:place :preferences} :~ ¬theme(:dark)
```

For all worlds where the place is **`:preferences`**, **`theme(:dark)`** should no longer hold. This is deletion. **`¬`** is retraction ([rpl.md §12.4](../rpl.md#124-trace-retraction)).

```
theme(?theme) ~: true ^ {:place :preferences}
```

This queries **`:preferences`** for a theme. The verb is query, because the form unifies and nothing is extracted.

## 4. Assert

```
true :~ true ~: theme(:dark) ^ {:place :preferences}
```

**`C`** is **`true`**. **`B`** is **`theme(:dark) ^ {:place :preferences}`**, which means specific worlds at a specific place. The **`true`** positions are connective tissue that pass holds up the chain. The statement says **`theme(:dark)`** must hold at **`:preferences`**, and it fails if it does not.

```
true ~: B
```

This works like asserting **`B`**.

```
true ~: false
```

This always fails.

## 5. The hint

```
A :~ true
```

This is the hint. It means **`A`** may be true at some point; I'm warning you now. It is vacuous and useful, the logical equivalent of a comment. Because it is still a statement, it is like commented-out code rather than a prose comment. It is useful for examples, and for usage and behaviour. Any statement, traces included, can be wrapped in braces and hinted:

```
{
  sibling(:ann, :bob) :- parent(:ann, :pat),
  parent(:bob, :pat)
} :~ true .
```

## 6. What each part unifies against

**`A`**, **`B`** and **`C`** are all formulae. In

```
A :~ C ~: B
```

**`B`** unifies against the contents and warrants of all known worlds, taken together. Those known worlds are the world graphs in the database of graphs.

**`C`** unifies only against the contents of the worlds **`B`** matched.

**`A`** unifies against the contents and warrants that **`B`** and **`C`** matched, together with what **`C`** produces.

Anything in **`A`** that is still unmatched after that is a new caveat.
