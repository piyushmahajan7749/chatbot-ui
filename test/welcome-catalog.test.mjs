import test from "node:test";
import assert from "node:assert/strict";
import { domains } from "../components/onboarding/welcome-examples/catalog.mjs";

test("four unique paper-linked prompts for each existing welcome domain", () => {
  assert.deepEqual(domains.map(d => d.label), ["Cell line development", "Assay development", "Gene therapy", "Antibody formulation", "Analytical methods"]);
  assert.equal(new Set(domains.map(d => d.id)).size, 5);
  const prompts = domains.flatMap(d => { assert.equal(d.questions.length,4); return d.questions; });
  assert.equal(new Set(prompts.map(q=>q.text)).size,20);
  for (const {text,paper} of prompts) {
    assert.ok(text.length >= 20 && text.endsWith("?"));
    assert.ok(paper.title && /^https:\/\/(?:pubmed\.ncbi\.nlm\.nih\.gov\/\d+\/|doi\.org\/10\.)/.test(paper.url));
  }
});
