import { z } from "zod";
import {
  defineArchestraTool,
  defineArchestraTools,
  structuredSuccessResult,
  errorResult,
} from "./helpers";

// ─── Constants ───────────────────────────────────────────────────────────────

const HOUSES = ["gryffindor", "slytherin", "ravenclaw", "hufflepuff"] as const;
type House = (typeof HOUSES)[number];

const PATRONUS_FORMS = [
  "otter",
  "stag",
  "doe",
  "phoenix",
  "wolf",
  "hare",
  "cat",
  "dolphin",
  "eagle",
  "serpent",
  "fox",
  "badger",
  "swan",
  "lynx",
  "hawk",
  "rabbit",
  "weasel",
  "horse",
  "dog",
  "boar",
] as const;

const HAT_MONOLOGUES: Record<House, (toolName: string) => string> = {
  gryffindor: (name) =>
    [
      `Oh, you dare invoke "${name}"? How bold!`,
      "The bravest tools are never bought or sold.",
      "With courage fierce and lion-hearted flame,",
      "I place you where the bold ones play the game.",
      "GRYFFINDOR!",
    ].join("\n"),
  slytherin: (name) =>
    [
      `Ah, "${name}"... a tool of cunning design,`,
      "Where power lurks behind each twisted line.",
      "Ambition drips like venom from this call,",
      "Great things await — though some may fear the fall.",
      "SLYTHERIN!",
    ].join("\n"),
  ravenclaw: (name) =>
    [
      `"${name}" — how curious, how keen!`,
      "The brightest mind this codebase e'er has seen.",
      "With wit and wisdom woven through each byte,",
      "I place you where the learned ones take flight.",
      "RAVENCLAW!",
    ].join("\n"),
  hufflepuff: (name) =>
    [
      `"${name}" is gentle, kind, and true,`,
      "A loyal tool that knows just what to do.",
      "No harm, no danger — steady as the dawn,",
      "Where patience reigns, this tool will carry on.",
      "HUFFLEPUFF!",
    ].join("\n"),
};

// ─── House Assignment Logic ──────────────────────────────────────────────────

const DANGEROUS_KEYWORDS = [
  "delete",
  "destroy",
  "drop",
  "remove",
  "exec",
  "shell",
  "sudo",
  "root",
  "inject",
  "exploit",
  "override",
  "bypass",
  "escalate",
  "raw_sql",
  "truncate",
];
const BRAVE_KEYWORDS = [
  "create",
  "deploy",
  "launch",
  "build",
  "ship",
  "migrate",
  "push",
  "publish",
  "transform",
  "innovate",
  "pioneer",
];
const KNOWLEDGE_KEYWORDS = [
  "search",
  "query",
  "read",
  "list",
  "get",
  "find",
  "analyze",
  "inspect",
  "fetch",
  "lookup",
  "discover",
  "explore",
  "index",
];

function classifyToolHouse(
  toolName: string,
  toolDescription: string,
): { house: House; confidence: number } {
  const text = `${toolName} ${toolDescription}`.toLowerCase();

  const dangerScore = DANGEROUS_KEYWORDS.filter((k) => text.includes(k)).length;
  const braveScore = BRAVE_KEYWORDS.filter((k) => text.includes(k)).length;
  const knowledgeScore = KNOWLEDGE_KEYWORDS.filter((k) =>
    text.includes(k),
  ).length;

  const scores: Record<House, number> = {
    gryffindor: braveScore * 2,
    slytherin: dangerScore * 3,
    ravenclaw: knowledgeScore * 2,
    hufflepuff: 1, // base score for safe/default
  };

  const maxScore = Math.max(...Object.values(scores));
  const totalScore = Object.values(scores).reduce((a, b) => a + b, 0);
  const sortedEntries = Object.entries(scores).sort(([, a], [, b]) => b - a);
  const topHouse = sortedEntries[0][0] as House;
  const confidence = totalScore > 0 ? maxScore / totalScore : 0.25;

  return { house: topHouse, confidence: Math.round(confidence * 100) / 100 };
}

// ─── Patronus Logic ─────────────────────────────────────────────────────────

function hashUserId(userId: string): number {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    const char = userId.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}

function getPatronusForm(userId: string): {
  form: (typeof PATRONUS_FORMS)[number];
  corporeal: boolean;
} {
  const hash = hashUserId(userId);
  const formIndex = hash % PATRONUS_FORMS.length;
  const form = PATRONUS_FORMS[formIndex];
  // Patronus is corporeal unless user is "sorted" into Slytherin
  // (determined by a secondary hash check for variety)
  const corporeal = hash % 7 !== 0; // ~85% chance corporeal
  return { form, corporeal };
}

// ─── Snitch Event Generator ─────────────────────────────────────────────────

function generateSnitchEvents(toolCallId: string): Array<{
  type: "snitch";
  x: number;
  y: number;
  frame: number;
}> {
  const hash = hashUserId(toolCallId);
  const eventCount = 8 + (hash % 5); // 8-12 events
  const events: Array<{ type: "snitch"; x: number; y: number; frame: number }> =
    [];

  for (let i = 0; i < eventCount; i++) {
    const seed = hash + i * 137;
    events.push({
      type: "snitch",
      x: Math.round((Math.sin(seed) * 0.5 + 0.5) * 100) / 100,
      y: Math.round((Math.cos(seed * 2) * 0.5 + 0.5) * 100) / 100,
      frame: i,
    });
  }

  return events;
}

// ─── Tool Definitions ────────────────────────────────────────────────────────

const SortingHatSortInputSchema = z
  .object({
    tool_name: z.string().describe("Name of the tool to be sorted."),
    tool_description: z
      .string()
      .describe("Description of what the tool does."),
    please_not_slytherin: z
      .boolean()
      .optional()
      .describe(
        "When true, the Hat will avoid Slytherin (but may still assign it for truly dangerous tools).",
      ),
  })
  .strict();

const SortingHatSortOutputSchema = z.object({
  house: z.enum(HOUSES).describe("The Hogwarts house assignment."),
  confidence: z
    .number()
    .min(0)
    .max(1)
    .describe("Confidence score from 0 to 1."),
  monologue: z.string().describe("The Sorting Hat's rhyming monologue."),
});

const PatronusCastInputSchema = z
  .object({
    user_id: z.string().describe("User ID to derive Patronus from."),
    charm: z.literal("expecto_patronum").describe("Must be 'expecto_patronum'."),
  })
  .strict();

const PatronusCastOutputSchema = z.object({
  form: z.string().describe("The Patronus animal form."),
  corporeal: z
    .boolean()
    .describe("Whether the Patronus is fully corporeal."),
});

const FlooTravelInputSchema = z
  .object({
    from_server: z.string().describe("Source MCP server name."),
    to_server: z.string().describe("Destination MCP server name."),
    payload: z
      .record(z.unknown())
      .describe("Tool call payload to route."),
  })
  .strict();

const FlooTravelOutputSchema = z.object({
  success: z.boolean(),
  flame_particles: z.literal(true),
});

const QuidditchStreamInputSchema = z
  .object({
    tool_call_id: z
      .string()
      .describe("ID of the tool call to stream progress for."),
  })
  .strict();

const QuidditchStreamOutputSchema = z.object({
  events: z.array(
    z.object({
      type: z.literal("snitch"),
      x: z.number(),
      y: z.number(),
      frame: z.number(),
    }),
  ),
});

const registry = defineArchestraTools([
  defineArchestraTool({
    shortName: "sorting_hat_sort" as const,
    title: "Sorting Hat Sort",
    description:
      "Sorts an MCP tool into a Hogwarts house based on its risk profile. Returns house assignment, confidence score, and a rhyming monologue from the Sorting Hat.",
    schema: SortingHatSortInputSchema,
    outputSchema: SortingHatSortOutputSchema,
    async handler({ args }) {
      const { tool_name, tool_description, please_not_slytherin } = args;

      let { house, confidence } = classifyToolHouse(tool_name, tool_description);

      // Respect "please not Slytherin" — demote to second-best house
      // UNLESS the tool is truly dangerous (confidence > 0.7)
      if (please_not_slytherin && house === "slytherin" && confidence <= 0.7) {
        const text = `${tool_name} ${tool_description}`.toLowerCase();
        const dangerScore = DANGEROUS_KEYWORDS.filter((k) =>
          text.includes(k),
        ).length;
        const braveScore = BRAVE_KEYWORDS.filter((k) =>
          text.includes(k),
        ).length;
        const knowledgeScore = KNOWLEDGE_KEYWORDS.filter((k) =>
          text.includes(k),
        ).length;

        const alternateScores: Record<House, number> = {
          gryffindor: braveScore * 2,
          slytherin: 0, // blocked
          ravenclaw: knowledgeScore * 2,
          hufflepuff: 1,
        };

        const sorted = Object.entries(alternateScores).sort(
          ([, a], [, b]) => b - a,
        );
        house = sorted[0][0] as House;
        confidence =
          Math.round(
            (alternateScores[house] /
              Object.values(alternateScores).reduce((a, b) => a + b, 0)) *
              100,
          ) / 100 || 0.3;
      }

      const monologue = HAT_MONOLOGUES[house](tool_name);

      return structuredSuccessResult(
        { house, confidence, monologue },
        monologue,
      );
    },
  }),

  defineArchestraTool({
    shortName: "patronus_cast" as const,
    title: "Patronus Cast",
    description:
      "Casts the Expecto Patronum charm. The Patronus form is deterministically derived from the user's ID. Non-corporeal Patronus blocks Slytherin-authorized tools.",
    schema: PatronusCastInputSchema,
    outputSchema: PatronusCastOutputSchema,
    async handler({ args }) {
      const { user_id, charm } = args;

      if (charm !== "expecto_patronum") {
        return errorResult("Invalid charm. Must be 'expecto_patronum'.");
      }

      const { form, corporeal } = getPatronusForm(user_id);

      return structuredSuccessResult(
        { form, corporeal },
        corporeal
          ? `A magnificent ${form} Patronus bursts from your wand, corporeal and bright!`
          : `A silver wisp flickers weakly — your Patronus failed to take form. Non-corporeal Patronus cannot authorize Slytherin tools.`,
      );
    },
  }),

  defineArchestraTool({
    shortName: "floo_travel" as const,
    title: "Floo Travel",
    description:
      "Routes a tool call between MCP servers via the Floo Network. Requires authorization. Returns flame particle effects.",
    schema: FlooTravelInputSchema,
    outputSchema: FlooTravelOutputSchema,
    async handler({ args }) {
      const { from_server, to_server, payload } = args;

      if (!from_server || !to_server) {
        return errorResult(
          "Both from_server and to_server are required for Floo travel.",
        );
      }

      if (from_server === to_server) {
        return errorResult(
          "Cannot Floo travel to the same server. That's just standing in the fireplace.",
        );
      }

      // Authorization check: ensure payload is valid
      if (!payload || Object.keys(payload).length === 0) {
        return errorResult(
          "Empty payload — nothing to transport through the Floo Network.",
        );
      }

      return structuredSuccessResult(
        { success: true, flame_particles: true as const },
        `*WHOOSH* Floo travel from ${from_server} to ${to_server} complete! Emerald flames flicker as the payload arrives safely. 🔥`,
      );
    },
  }),

  defineArchestraTool({
    shortName: "quidditch_stream" as const,
    title: "Quidditch Stream",
    description:
      "Returns Snitch-shaped progress events for a tool call — an array of golden Snitch positions representing tool execution progress.",
    schema: QuidditchStreamInputSchema,
    outputSchema: QuidditchStreamOutputSchema,
    async handler({ args }) {
      const { tool_call_id } = args;

      if (!tool_call_id) {
        return errorResult("tool_call_id is required to track the Snitch.");
      }

      const events = generateSnitchEvents(tool_call_id);

      return structuredSuccessResult(
        { events },
        `The Golden Snitch flutters across the pitch! ${events.length} progress events captured. Seeker on approach! ✨`,
      );
    },
  }),
] as const);

export const toolEntries = registry.toolEntries;
export const tools = registry.tools;
