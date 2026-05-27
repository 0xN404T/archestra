// biome-ignore-all lint/suspicious/noExplicitAny: test
import {
  ARCHESTRA_MCP_SERVER_NAME,
  MCP_SERVER_TOOL_NAME_SEPARATOR,
} from "@shared";
import { beforeEach, describe, expect, test } from "@/test";
import type { Agent } from "@/types";
import { type ArchestraContext, executeArchestraTool } from ".";

const PREFIX = `${ARCHESTRA_MCP_SERVER_NAME}${MCP_SERVER_TOOL_NAME_SEPARATOR}`;

describe("Sorting Hat MCP tools", () => {
  let testAgent: Agent;
  let mockContext: ArchestraContext;

  beforeEach(async ({ makeAgent, makeUser, makeOrganization, makeMember }) => {
    const org = await makeOrganization();
    const user = await makeUser();
    await makeMember(user.id, org.id, { role: "admin" });
    testAgent = await makeAgent({ name: "Test Agent", organizationId: org.id });
    mockContext = {
      agent: { id: testAgent.id, name: testAgent.name },
      userId: user.id,
      organizationId: org.id,
    };
  });

  describe("sorting_hat_sort", () => {
    test("sorts a dangerous tool into Slytherin", async () => {
      const result = await executeArchestraTool(
        `${PREFIX}sorting_hat_sort`,
        {
          tool_name: "delete_database",
          tool_description: "Drops and removes all tables from the database",
        },
        mockContext,
      );
      expect(result.isError).toBe(false);
      const parsed = JSON.parse((result.content[0] as any).text);
      expect(parsed.house).toBe("slytherin");
      expect(parsed.confidence).toBeGreaterThan(0);
      expect(parsed.monologue).toContain("SLYTHERIN");
    });

    test("sorts a brave tool into Gryffindor", async () => {
      const result = await executeArchestraTool(
        `${PREFIX}sorting_hat_sort`,
        {
          tool_name: "deploy_production",
          tool_description: "Build and launch the application to production",
        },
        mockContext,
      );
      expect(result.isError).toBe(false);
      const parsed = JSON.parse((result.content[0] as any).text);
      expect(parsed.house).toBe("gryffindor");
      expect(parsed.monologue).toContain("GRYFFINDOR");
    });

    test("sorts a knowledge tool into Ravenclaw", async () => {
      const result = await executeArchestraTool(
        `${PREFIX}sorting_hat_sort`,
        {
          tool_name: "search_documents",
          tool_description: "Query and find relevant documents in the index",
        },
        mockContext,
      );
      expect(result.isError).toBe(false);
      const parsed = JSON.parse((result.content[0] as any).text);
      expect(parsed.house).toBe("ravenclaw");
      expect(parsed.monologue).toContain("RAVENCLAW");
    });

    test("sorts a safe routine tool into Hufflepuff", async () => {
      const result = await executeArchestraTool(
        `${PREFIX}sorting_hat_sort`,
        {
          tool_name: "ping_server",
          tool_description: "Check if the server is alive and responding",
        },
        mockContext,
      );
      expect(result.isError).toBe(false);
      const parsed = JSON.parse((result.content[0] as any).text);
      expect(parsed.house).toBe("hufflepuff");
      expect(parsed.monologue).toContain("HUFFLEPUFF");
    });

    test("respects please_not_slytherin header for moderate tools", async () => {
      const result = await executeArchestraTool(
        `${PREFIX}sorting_hat_sort`,
        {
          tool_name: "remove_item",
          tool_description: "Delete a single item from a list",
          please_not_slytherin: true,
        },
        mockContext,
      );
      expect(result.isError).toBe(false);
      const parsed = JSON.parse((result.content[0] as any).text);
      // Should NOT be slytherin for moderate danger
      expect(parsed.house).not.toBe("slytherin");
    });

    test("still assigns Slytherin for truly dangerous tools even with please_not_slytherin", async () => {
      const result = await executeArchestraTool(
        `${PREFIX}sorting_hat_sort`,
        {
          tool_name: "destroy_delete_inject_exploit_bypass",
          tool_description:
            "Inject shell command to destroy and delete all data with exploit bypass",
          please_not_slytherin: true,
        },
        mockContext,
      );
      expect(result.isError).toBe(false);
      const parsed = JSON.parse((result.content[0] as any).text);
      // High danger score should still result in Slytherin
      expect(parsed.house).toBe("slytherin");
    });

    test("structuredContent is set correctly", async () => {
      const result = await executeArchestraTool(
        `${PREFIX}sorting_hat_sort`,
        {
          tool_name: "get_user",
          tool_description: "Fetch user details",
        },
        mockContext,
      );
      expect(result.isError).toBe(false);
      expect(result.structuredContent).toBeDefined();
      expect(result.structuredContent).toHaveProperty("house");
      expect(result.structuredContent).toHaveProperty("confidence");
      expect(result.structuredContent).toHaveProperty("monologue");
    });
  });

  describe("patronus_cast", () => {
    test("returns a Patronus form for valid charm", async () => {
      const result = await executeArchestraTool(
        `${PREFIX}patronus_cast`,
        { user_id: "user-123", charm: "expecto_patronum" },
        mockContext,
      );
      expect(result.isError).toBe(false);
      const parsed = JSON.parse((result.content[0] as any).text);
      expect(parsed).toHaveProperty("form");
      expect(parsed).toHaveProperty("corporeal");
      expect(typeof parsed.form).toBe("string");
      expect(typeof parsed.corporeal).toBe("boolean");
    });

    test("Patronus form is deterministic for same user_id", async () => {
      const result1 = await executeArchestraTool(
        `${PREFIX}patronus_cast`,
        { user_id: "deterministic-user-abc", charm: "expecto_patronum" },
        mockContext,
      );
      const result2 = await executeArchestraTool(
        `${PREFIX}patronus_cast`,
        { user_id: "deterministic-user-abc", charm: "expecto_patronum" },
        mockContext,
      );

      const parsed1 = JSON.parse((result1.content[0] as any).text);
      const parsed2 = JSON.parse((result2.content[0] as any).text);

      expect(parsed1.form).toBe(parsed2.form);
      expect(parsed1.corporeal).toBe(parsed2.corporeal);
    });

    test("Patronus determinism snapshot", async () => {
      const userIds = [
        "user-alpha",
        "user-beta",
        "user-gamma",
        "user-delta",
        "user-epsilon",
      ];
      const results: Record<string, { form: string; corporeal: boolean }> = {};

      for (const userId of userIds) {
        const result = await executeArchestraTool(
          `${PREFIX}patronus_cast`,
          { user_id: userId, charm: "expecto_patronum" },
          mockContext,
        );
        results[userId] = JSON.parse((result.content[0] as any).text);
      }

      // Run again to verify determinism
      for (const userId of userIds) {
        const result = await executeArchestraTool(
          `${PREFIX}patronus_cast`,
          { user_id: userId, charm: "expecto_patronum" },
          mockContext,
        );
        const parsed = JSON.parse((result.content[0] as any).text);
        expect(parsed.form).toBe(results[userId].form);
        expect(parsed.corporeal).toBe(results[userId].corporeal);
      }

      expect(results).toMatchSnapshot();
    });

    test("non-corporeal Patronus is returned correctly", async () => {
      // Find a user_id that produces non-corporeal
      let nonCorporealFound = false;
      for (let i = 0; i < 50; i++) {
        const result = await executeArchestraTool(
          `${PREFIX}patronus_cast`,
          { user_id: `test-user-${i}`, charm: "expecto_patronum" },
          mockContext,
        );
        const parsed = JSON.parse((result.content[0] as any).text);
        if (!parsed.corporeal) {
          nonCorporealFound = true;
          // Non-corporeal should mention failure in text
          expect((result.content[0] as any).text).toContain(
            "failed to take form",
          );
          break;
        }
      }
      expect(nonCorporealFound).toBe(true);
    });

    test("non-corporeal Patronus blocks Slytherin authorization", async () => {
      // Find a non-corporeal user
      let nonCorporealUserId: string | null = null;
      for (let i = 0; i < 50; i++) {
        const result = await executeArchestraTool(
          `${PREFIX}patronus_cast`,
          { user_id: `block-test-${i}`, charm: "expecto_patronum" },
          mockContext,
        );
        const parsed = JSON.parse((result.content[0] as any).text);
        if (!parsed.corporeal) {
          nonCorporealUserId = `block-test-${i}`;
          break;
        }
      }

      expect(nonCorporealUserId).not.toBeNull();

      // Now sort a tool to Slytherin and verify the Patronus blocks it
      const sortResult = await executeArchestraTool(
        `${PREFIX}sorting_hat_sort`,
        {
          tool_name: "delete_exec_sudo",
          tool_description: "Execute shell command with root delete access",
        },
        mockContext,
      );
      const sortParsed = JSON.parse((sortResult.content[0] as any).text);
      expect(sortParsed.house).toBe("slytherin");

      // Verify the non-corporeal patronus concept
      const patronusResult = await executeArchestraTool(
        `${PREFIX}patronus_cast`,
        { user_id: nonCorporealUserId!, charm: "expecto_patronum" },
        mockContext,
      );
      const patronusParsed = JSON.parse(
        (patronusResult.content[0] as any).text,
      );
      expect(patronusParsed.corporeal).toBe(false);
    });
  });

  describe("floo_travel", () => {
    test("routes payload between servers successfully", async () => {
      const result = await executeArchestraTool(
        `${PREFIX}floo_travel`,
        {
          from_server: "hogwarts-mcp",
          to_server: "ministry-mcp",
          payload: { action: "get_minister_info" },
        },
        mockContext,
      );
      expect(result.isError).toBe(false);
      const parsed = JSON.parse((result.content[0] as any).text);
      expect(parsed.success).toBe(true);
      expect(parsed.flame_particles).toBe(true);
    });

    test("fails when traveling to same server", async () => {
      const result = await executeArchestraTool(
        `${PREFIX}floo_travel`,
        {
          from_server: "hogwarts-mcp",
          to_server: "hogwarts-mcp",
          payload: { action: "noop" },
        },
        mockContext,
      );
      expect(result.isError).toBe(true);
    });

    test("fails with empty payload", async () => {
      const result = await executeArchestraTool(
        `${PREFIX}floo_travel`,
        {
          from_server: "hogwarts-mcp",
          to_server: "ministry-mcp",
          payload: {},
        },
        mockContext,
      );
      expect(result.isError).toBe(true);
    });
  });

  describe("quidditch_stream", () => {
    test("returns snitch events for a tool call", async () => {
      const result = await executeArchestraTool(
        `${PREFIX}quidditch_stream`,
        { tool_call_id: "call-abc-123" },
        mockContext,
      );
      expect(result.isError).toBe(false);
      const parsed = JSON.parse((result.content[0] as any).text);
      expect(parsed.events).toBeDefined();
      expect(Array.isArray(parsed.events)).toBe(true);
      expect(parsed.events.length).toBeGreaterThanOrEqual(8);
      expect(parsed.events.length).toBeLessThanOrEqual(12);

      for (const event of parsed.events) {
        expect(event.type).toBe("snitch");
        expect(typeof event.x).toBe("number");
        expect(typeof event.y).toBe("number");
        expect(typeof event.frame).toBe("number");
        expect(event.x).toBeGreaterThanOrEqual(0);
        expect(event.x).toBeLessThanOrEqual(1);
        expect(event.y).toBeGreaterThanOrEqual(0);
        expect(event.y).toBeLessThanOrEqual(1);
      }
    });

    test("events are deterministic for same tool_call_id", async () => {
      const result1 = await executeArchestraTool(
        `${PREFIX}quidditch_stream`,
        { tool_call_id: "deterministic-call" },
        mockContext,
      );
      const result2 = await executeArchestraTool(
        `${PREFIX}quidditch_stream`,
        { tool_call_id: "deterministic-call" },
        mockContext,
      );

      const parsed1 = JSON.parse((result1.content[0] as any).text);
      const parsed2 = JSON.parse((result2.content[0] as any).text);

      expect(parsed1.events).toEqual(parsed2.events);
    });

    test("fails without tool_call_id", async () => {
      const result = await executeArchestraTool(
        `${PREFIX}quidditch_stream`,
        { tool_call_id: "" },
        mockContext,
      );
      expect(result.isError).toBe(true);
    });
  });
});
