import { expect, test } from "@playwright/test"

// Set WELCOME_URL to the app welcome route on staging or a local app server.
// No test submits the design form or consumes a design credit.
const url = process.env.WELCOME_URL || "http://localhost:3000/"
const labels = ["Cell line development", "Assay development", "Gene therapy", "Antibody formulation", "Analytical methods"]

test.beforeEach(async ({ page }) => { await page.goto(url) })

for (const label of labels) {
  test(label + " exposes four sourced questions and wraps on the fifth click", async ({ page }) => {
    const group = page.getByRole("group", { name: "Suggested research questions" })
    const button = group.getByRole("button", { name: label, exact: true })
    const field = page.locator("#research-question")
    const seen: string[] = []
    for (let i = 0; i < 5; i++) {
      if (i === 0) { await button.focus(); await button.press("Enter") }
      else await button.click()
      await expect(group.getByRole("status")).toContainText(`Question ${(i % 4) + 1} of 4`)
      await expect(group.getByRole("link")).toHaveAttribute("href", /^https:\/\/(pubmed\.ncbi\.nlm\.nih\.gov\/\d+\/|doi\.org\/.+)/)
      seen.push(await field.inputValue())
    }
    expect(new Set(seen.slice(0, 4)).size).toBe(4)
    expect(seen[4]).toBe(seen[0])
  })
}
test("retains position across domains and protects an edited draft", async ({ page }) => {
  const group = page.getByRole("group", { name: "Suggested research questions" })
  const a = group.getByRole("button", { name: labels[0], exact: true })
  const b = group.getByRole("button", { name: labels[1], exact: true })
  const field = page.locator("#research-question")
  await a.click(); await b.click(); await a.click()
  await expect(group.getByRole("status")).toContainText("Question 2 of 4")
  const draft = (await field.inputValue()) + " Does the difference persist in a second clone?"
  await field.fill(draft)
  await b.click()
  await expect(field).toHaveValue(draft)
  const replacement = await group.locator("q").innerText()
  await group.getByRole("button", { name: "Keep my question" }).click()
  await expect(field).toHaveValue(draft)
  await expect(b).toBeFocused()
  await b.click()
  await group.getByRole("button", { name: "Replace question" }).click()
  await expect(field).toHaveValue(replacement)
  await expect(group.getByRole("status")).toContainText("Assay development · Question 2 of 4")
  expect(await field.evaluate(el => new FormData(el.closest("form")!).get("question"))).toBe(replacement)
})
