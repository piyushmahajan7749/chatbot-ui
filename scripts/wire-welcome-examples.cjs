// Run against the current welcome screen source. Default is read-only.
// Usage: node scripts/wire-welcome-examples.cjs path/to/research-landing.tsx [--write]
const fs = require("node:fs")
const sourceModule = "@/components/onboarding/welcome-examples/picker.mjs"
const name = (n) => n?.name?.name
const attr = (node, key) => node?.attributes?.find(a => name(a) === key)
function walk(node, fn) {
  if (!node || typeof node !== "object") return
  if (node.type) fn(node)
  for (const [k, v] of Object.entries(node)) {
    if (["loc", "tokens", "comments", "extra", "errors"].includes(k)) continue
    if (Array.isArray(v)) v.forEach(n => walk(n, fn)); else walk(v, fn)
  }
}
function transform(source, parse) {
  const ast = parse(source), targets = [], textareas = [], imports = ast.program.body.filter(n => n.type === "ImportDeclaration")
  let hasPicker = false
  walk(ast.program, n => {
    if (n.type === "JSXOpeningElement" && name(n) === "WelcomeResearchExamples") hasPicker = true
    if (n.type !== "JSXElement") return
    const op = n.openingElement
    if (attr(op, "aria-label")?.value?.value === "Suggested research questions" && attr(op, "role")?.value?.value === "group") targets.push(n)
    if (name(op) === "textarea" && attr(op, "id")?.value?.value === "research-question") textareas.push(op)
  })
  if (hasPicker && !targets.length && imports.some(n => n.source.value === sourceModule)) return source
  if (targets.length !== 1 || hasPicker) throw Error("Expected one legacy question group. No changes made.")
  const target = targets[0], op = target.openingElement
  if (!["div","section"].includes(name(op))) throw Error("Unexpected group element. No changes made.")
  let intro = null, hasButtons = false, hasForm = false, hasSideEffects = false
  walk(target, n => {
    if (n.type === "JSXOpeningElement") {
      if (!intro && name(n) === "p") intro = n
      if (name(n) === "button" && attr(n, "type")?.value?.value === "button") hasButtons = true
      if (["form","textarea","input"].includes(name(n)) || attr(n, "type")?.value?.value === "submit") hasForm = true
    }
    if (n.type === "Identifier" && /analytics|captureEvent|trackEvent/i.test(n.name)) hasSideEffects = true
  })
  if (!hasButtons || hasForm || hasSideEffects) throw Error("This group needs a manual review including its form/analytics bindings. No changes made.")
  const props = []
  const copyClass = (target, prop) => {
    const value = attr(target, "className")?.value
    if (value) props.push(prop + "=" + source.slice(value.start,value.end))
  }
  copyClass(op, "className"); copyClass(intro, "introClassName")
  const ta = textareas.length === 1 ? textareas[0] : null
  const value = attr(ta, "value")?.value?.expression
  const change = attr(ta, "onChange")?.value?.expression
  const call = change?.body
  if (value?.type === "Identifier" && change?.type === "ArrowFunctionExpression" && call?.type === "CallExpression" &&
      call.callee.type === "Identifier" && call.arguments.length === 1 && call.arguments[0]?.property?.name === "value" &&
      call.arguments[0]?.object?.object?.name === change.params[0]?.name && ["target","currentTarget"].includes(call.arguments[0]?.object?.property?.name)) {
    props.push("readQuestion={() => " + value.name + "}", "onSelect={" + call.callee.name + "}")
  }
  // Otherwise the picker dispatches a native bubbling input on the verified #research-question.
  const jsx = "<WelcomeResearchExamples" + (props.length ? "\n" + props.map(p => "  "+p).join("\n") : "") + "\n/>"
  let result = source.slice(0,target.start) + jsx + source.slice(target.end)
  const end = imports.at(-1)?.end ?? ast.program.directives?.at(-1)?.end ?? 0
  if (end > target.start) throw Error("Unusual module layout. No changes made.")
  result = result.slice(0,end) + '\nimport { WelcomeResearchExamples } from "' + sourceModule + '"\n' + result.slice(end)
  parse(result)
  return result
}
module.exports = { transform }
if (require.main === module) {
  const args=process.argv.slice(2), filename=args.find(a => !a.startsWith("--"))
  if (!filename || args.some(a=>a!==filename&&a!=="--write")) { console.error("Usage: node scripts/wire-welcome-examples.cjs <welcome-source.tsx> [--write]"); process.exit(2) }
  const parse = s => require("@babel/parser").parse(s,{sourceType:"module",plugins:["typescript","jsx"]})
  const before = fs.readFileSync(filename,"utf8"), after = transform(before,parse)
  if (before === after) console.log("Welcome question picker already wired.")
  else if (args.includes("--write")) { fs.writeFileSync(filename,after); console.log("Updated " + filename + ". Review legacy handlers and preserve any analytics callback before release.") }
  else console.log(after)
}
