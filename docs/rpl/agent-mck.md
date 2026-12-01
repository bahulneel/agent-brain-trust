# RPL as a Kernel for Metacognition

The normative **language layer** for cognitive anchors and coordination points
is [`mck`](../../rpl/layer/mck.md) (`layer.mck`). This essay describes habits
and posture around that layer; it is not a substitute for the layer laws.

## The Invisible Architecture
The evolution of the Relational Prompt Language (RPL) marks a transition from a user-facing prompting tool to an internalised system layer for agentic integrity. In this paradigm, the end user remains entirely unaware of RPL’s existence. They do not need to learn its syntax or "harden" their natural language inputs. Instead, RPL serves as the agent's invisible "nervous system" or "metacognitive kernel" that governs how it processes information, manages state, and regulates its own reasoning.
By moving the "hardening" stance from the prompt to the agent, we shift the burden of reliability from the human operator to the system architecture. The agent is no longer just completing text; it is operating within a stable, principled cognitive framework that remains persistent across every turn of the dialogue.
## Core Cognitive Foundations
The metacognitive kernel is built upon a standard set of prebuilt RPL foundations. These are not instructions in the traditional sense but rather "cognitive habits" that the agent adopts during the bootstrap process.

**McK principle (metadata).** Only tell the agent what it **cannot work out for
itself**. The **metadata space** is the agent’s ([rpl.md §11](specification/rpl.md#11-metadata)):
authors attach `^` / `^^` where needed; **`:can`** and **`:pred`** need their
**purpose stated** in the program (queries/constraints, signpost strings), while
**`:config`** and **`:result`** need not— the agent infers them from patterns and
usage. That contrast is the principle itself: do not pre-fill slots the agent can
derive. This extends the cognitive-habits stance above and aligns with
prose-first authoring: harden relations only where drift appears
([cognition.md § IV](cognition.md#iv-prose-first-authoring-materializing-latent-logic)).

 * **Autonomy vs Turn-Taking:** The agent possesses an internal logic to decide when to iterate through sub-tasks autonomously and when to yield for user validation.
 * **Contextual Intent Tracking:** The agent deconstructs user input into distinct relational intents (instruction, query, constraint, analogy, command, or suggestion). This prevents the agent from misinterpreting a "constraint" as a "suggestion" or an "analogy" as an "instruction."
 * **Context Stacking:** Instead of a linear history, the agent maintains a priority hierarchy. It can push tangents onto a stack and "pop" back to the primary objective once the detour is resolved.
 * **Recording Invariants:** These are the "laws of physics" for the session. The agent performs a silent, internal check against these principles before every output to ensure it hasn't drifted from its foundational constraints.
 * **Memory Stratification:** A clear distinction between volatile short-term state and persistent long-term recall, allowing the agent to manage its "peripheral vision" effectively.
## The Semantic Interpretation of State
The value of RPL in this context is not the syntax itself, but the interpretation the model attributes to it. When the agent internalises an RPL structure, it is not merely pattern-matching; it is simulating a structural logic.
A "Context Stack" is not just a list of text to the model; it is interpreted as a spatial map of the conversation. An "Invariant" is not a suggestion but a hard boundary of its operational world. This "Invisible Reliability" results in an agent that appears naturally more competent, stable, and principled to the common user.
