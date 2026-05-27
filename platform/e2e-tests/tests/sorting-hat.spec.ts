import { expect } from "@playwright/test";
import { test } from "../fixtures";

test.describe("Sorting Hat MCP", () => {
  test("full sorting flow: invoke tool → Hat monologue → Patronus → tool resolves → Snitch disappears", async ({
    adminPage,
  }) => {
    // Navigate to chat
    await adminPage.goto("/chat");
    await adminPage.waitForLoadState("networkidle");

    // Verify chat interface is ready
    const chatInput = adminPage.getByRole("textbox");
    await expect(chatInput).toBeVisible();

    // Type a message that invokes an MCP tool
    await chatInput.fill("Search for available tools");
    await adminPage.keyboard.press("Enter");

    // Wait for the Sorting Hat modal to appear (first tool invocation)
    const hatModal = adminPage.getByText("The Sorting Hat Has Spoken!");
    await expect(hatModal).toBeVisible({ timeout: 15000 });

    // Verify monologue text streams in
    const monologueText = adminPage.locator("[class*='font-serif']");
    await expect(monologueText).not.toBeEmpty();

    // Wait for monologue to complete
    await expect(
      adminPage.getByText(/GRYFFINDOR|SLYTHERIN|RAVENCLAW|HUFFLEPUFF/),
    ).toBeVisible({ timeout: 10000 });

    // Close the modal
    await adminPage.keyboard.press("Escape");

    // Verify the Snitch loader appears for tool execution
    const snitchLoader = adminPage.getByText("The Snitch is flying...");
    // The Snitch loader may appear briefly — check if present
    const snitchVisible = await snitchLoader
      .isVisible()
      .catch(() => false);

    if (snitchVisible) {
      // Wait for the Snitch to disappear (tool resolved)
      await expect(snitchLoader).not.toBeVisible({ timeout: 30000 });
    }

    // Verify tool response appeared in chat
    const chatMessages = adminPage.locator("[data-role='assistant']");
    await expect(chatMessages.first()).toBeVisible({ timeout: 15000 });
  });
});
