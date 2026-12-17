// Exercise both real submit handlers with a local transport, without contacting the API.
const fs = require("node:fs");
const assert = require("node:assert/strict");
const ts = require("typescript");
const opts = {target:ts.ScriptTarget.ES2022, module:ts.ModuleKind.CommonJS, jsx:ts.JsxEmit.ReactJSX};
const requests = [];
let cursor = 0;
const state = [];
const imports = {
  "react/jsx-runtime": require("react/jsx-runtime"),
  react: {useState(initial) {
    const i = cursor++;
    if (!(i in state)) state[i] = initial;
    return [state[i], value => {state[i] = value}];
  }},
  "@/lib/usage": {toolFetch: async (url, options, mode) => {
    requests.push([url, mode]);
    return {ok:false,json: async () => ({success:false})};
  }},
};
function load(file) {
  const js = ts.transpileModule(fs.readFileSync("src/" + file, "utf8"), {compilerOptions:opts}).outputText;
  const exports = {};
  new Function("exports", "require", js)(exports, key => imports[key] || {});
  return exports;
}
imports["./ip-formats"] = load("lib/ip-formats.ts");
imports["./lookup-target"] = load("lib/lookup-target.ts");
const lib = imports["@/lib/mail-domain"] = load("lib/mail-domain.ts");
for (const [input, expected] of [
  [" Example.ORG ", "example.org"], ["a+b@ExAmple.org", "example.org"],
  ["name@bücher.example", "xn--bcher-kva.example"], ["a@sub.example.org", "sub.example.org"],
  ["https://example.org/path?x=discard#section", "example.org"],
  ["a@example.org/path", null], ["a@@example.org", null], ["a@", null],
  ["a@example.org:443", null], ["@example.org", null], ["a@localhost", null],
  ["a@192.0.2.1", null], ["192.0.2.1", null], ["2001:db8::1", null],
  ["a@x.org,b@y.org", null], ["a@x.org\nb@y.org", null], ["https://a:b@example.org/", null],
]) assert.equal(lib.mailDomain(input), expected);
for (const route of ["eposta-guvenlik-kontrolu", "en/email-security"]) {
  state.length = 0;
  const Page = load("app/" + route + "/page.tsx").default;
  function find(node, type) {
    if (node?.type === type) return node.props;
    for (const child of [node?.props?.children].flat()) {
      if (!child?.props) continue;
      const found = find(child, type);
      if (found) return found;
    }
  }
  function field(type) { cursor = 0; return find(Page(), type); }
  function submit(value) {
    field("input").onChange({target:{value}});
    field("form").onSubmit({preventDefault(){}});
  }
  const n = requests.length;
  submit("a@@example.org");
  assert.equal(requests.length,n);
  submit("a+b@example.org");
  assert.equal(field("input").value,"example.org");
  assert.deepEqual(requests.slice(n),[["/api/email-security?domain=example.org","user"]]);
}
console.log("PASS domain parsing, local rejection and domain-only requests in both languages");
