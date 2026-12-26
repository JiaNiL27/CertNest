import { adminClient } from "../tests/helpers";
import { createUser, deleteUser, expect, pdfFile, signIn, test, type E2EUser } from "./fixtures";

// Runs against the second server in playwright.config.ts (AI_PROVIDER=off).
test.use({ baseURL: "http://localhost:3201" });

let user: E2EUser;
let certificateId: string;

test.beforeEach(async () => {
  user = await createUser("ai-off");
  const { data, error } = await adminClient()
    .from("certificates")
    .insert({ user_id: user.id, title: "E2E Plain Badge", issuer_name: "E2E Org" })
    .select("id")
    .single();
  if (error) throw error;
  certificateId = data.id;
});

test.afterEach(async () => {
  await deleteUser(user);
});

test("with AI off, no AI controls are shown", async ({ page }) => {
  await signIn(page, user);
  const main = page.locator("#main");
  const noAi = async () => {
    await expect(page.getByText(/\bAI\b/)).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Fill from file" })).toHaveCount(0);
  };

  for (const path of ["/certificates/new", `/certificates/${certificateId}/edit`]) {
    await page.goto(path);
    await expect(page.getByLabel("Badge title")).toBeVisible();
    await page.locator("#original").setInputFiles(pdfFile("chosen.pdf"));
    await expect(main.getByText("chosen.pdf")).toBeVisible();
    await noAi();
  }

  // Details page, with the share link on so every sharing option shows.
  await page.goto(`/certificates/${certificateId}`);
  await page.getByRole("button", { name: "Create public link" }).click();
  await expect(page.getByText("Link settings")).toBeVisible();
  await expect(page.getByRole("heading", { name: "LinkedIn post" })).toHaveCount(0);
  await expect(page.getByText("Write the post text with AI")).toHaveCount(0);
  await noAi();

  // Same panel in the library dialog.
  await page.goto("/certificates");
  await page.getByRole("button", { name: "E2E Plain Badge", exact: true }).click();
  await page.getByRole("button", { name: "Share Badge" }).click();
  await expect(page.getByText("Link settings")).toBeVisible();
  await noAi();
});

test("with AI off, AI requests are refused and use no quota", async ({ page }) => {
  await signIn(page, user);
  const responses = [
    await page.request.post("/api/ai/generate", {
      data: { certificateId, language: "en", tone: "professional" },
    }),
    await page.request.post("/api/ai/draft-fields", {
      data: { title: "T", issuer_name: "I", source_platform: "", want: ["description"] },
    }),
    await page.request.post("/api/ai/extract", { multipart: { file: pdfFile() } }),
  ];
  for (const res of responses) {
    expect(res.status(), res.url()).toBe(503);
    expect(await res.json()).toEqual({ error: "AI isn't available right now." });
  }

  const { count, error } = await adminClient()
    .from("ai_requests")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);
  expect(error).toBeNull();
  expect(count).toBe(0);
});
