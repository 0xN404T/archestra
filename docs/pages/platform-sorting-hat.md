# Sorting your MCP tools

The Sorting Hat is a whimsical MCP feature that categorizes your tools into Hogwarts houses based on their risk profile and behavior. It adds a layer of personality and security awareness to tool invocation.

## Overview

When an agent invokes a tool for the first time, the Sorting Hat analyzes the tool's name and description, then assigns it to one of four Hogwarts houses. Each house represents a different risk category:

- 🦁 **Gryffindor** — Brave, creative tools (deploy, build, create, launch)
- 🐍 **Slytherin** — Dangerous, destructive tools (delete, destroy, exec, inject)
- 🦅 **Ravenclaw** — Knowledge and learning tools (search, query, list, analyze)
- 🦡 **Hufflepuff** — Safe, routine tools (ping, check, status — the default)

## The Rhyming Sorting Hat Prompt

The Sorting Hat speaks in rhyming verse when assigning houses. Each house has its own monologue that references the tool being sorted, delivered in the Hat's characteristic voice.

### Example Monologues

**Gryffindor:**
> Oh, you dare invoke "deploy_production"? How bold!
> The bravest tools are never bought or sold.
> With courage fierce and lion-hearted flame,
> I place you where the bold ones play the game.
> GRYFFINDOR!

**Slytherin:**
> Ah, "delete_database"... a tool of cunning design,
> Where power lurks behind each twisted line.
> Ambition drips like venom from this call,
> Great things await — though some may fear the fall.
> SLYTHERIN!

## House Assignment Logic

The Sorting Tool uses keyword analysis to determine risk profiles:

| House      | Trigger Keywords                                          | Score Weight |
|------------|----------------------------------------------------------|-------------|
| Slytherin  | delete, destroy, drop, exec, shell, inject, exploit...   | 3x          |
| Gryffindor | create, deploy, launch, build, ship, migrate, push...    | 2x          |
| Ravenclaw  | search, query, read, list, get, find, analyze...         | 2x          |
| Hufflepuff | *(default — safe/routine tools)*                         | 1x base     |

### `please_not_slytherin` Header

Users can set the `please_not_slytherin: true` flag to request the Hat avoid Slytherin. However, truly dangerous tools (confidence > 0.7) will still be assigned to Slytherin regardless.

## Patronus Authorization

The Patronus charm (`expecto_patronum`) provides an additional authorization layer:

1. **Cast**: A user casts `expecto_patronum` with their user ID
2. **Form**: The Patronus form is deterministically derived from a hash of the user ID
3. **Corporeal check**: ~85% of Patronus casts are fully corporeal
4. **Authorization gate**: Non-corporeal Patronus **blocks access to Slytherin-classified tools**

### Patronus Forms

Available Patronus forms include: otter, stag, doe, phoenix, wolf, hare, cat, dolphin, eagle, serpent, fox, badger, swan, lynx, hawk, rabbit, weasel, horse, dog, boar.

The same user ID always produces the same Patronus form — it's deterministic.

## Floo Travel

Routes tool calls between MCP servers via the Floo Network. Requires both source and destination servers and a non-empty payload. Returns flame particle effects on success.

## Quidditch Stream

Provides Snitch-shaped progress events for long-running tool calls. Returns an array of golden Snitch positions (x, y coordinates and frame numbers) representing execution progress — 8 to 12 events per tool call.

## Frontend Components

- **Sorting Hat Modal** — Appears on first tool invocation with streaming monologue
- **Patronus Picker** — User settings component with canvas animation
- **Snitch Loader** — Golden Snitch animation replacing the default spinner
- **Forbidden Forest Theme** — Extra-dark mode with green accents

## API Reference

### `sorting_hat_sort`

**Input:**
- `tool_name` (string) — Name of the tool to sort
- `tool_description` (string) — What the tool does
- `please_not_slytherin` (boolean, optional) — Request non-Slytherin house

**Output:**
- `house` — One of: gryffindor, slytherin, ravenclaw, hufflepuff
- `confidence` — 0 to 1 score
- `monologue` — The Hat's rhyming verse

### `patronus_cast`

**Input:**
- `user_id` (string) — User to derive Patronus from
- `charm` (literal "expecto_patronum")

**Output:**
- `form` — Animal Patronus form
- `corporeal` — Whether fully corporeal

### `floo_travel`

**Input:**
- `from_server` (string) — Source server
- `to_server` (string) — Destination server
- `payload` (object) — Tool call payload

**Output:**
- `success` (boolean)
- `flame_particles` (true)

### `quidditch_stream`

**Input:**
- `tool_call_id` (string) — Tool call to track

**Output:**
- `events` — Array of `{type: "snitch", x, y, frame}`
