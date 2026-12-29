// Exercise the actual location page props with in-memory transport and synthetic data.
const assert = require("node:assert/strict");
const ts = require("typescript");
const fs = require("node:fs");
const calls = [], state = [];
let index = 0;
let reply;
const modules = {
  "react/jsx-runtime": require("react/jsx-runtime"),
  react: {
    useState(initial) {
      const i = index++;
      if (!(i in state)) state[i] = initial;
      return [state[i], value => state[i] = value];
    },
    useRef: current => ({current}), useEffect() {}
  },
  "@/lib/schemas": { generateBreadcrumbSchema: () => ({}), generateFaqSchema: () => ({}) },
  "@/lib/usage": { usageEvent() {}, toolFetch: async (url, options, reason) => {
    calls.push([url, reason]);
    return {ok: true, json: async () => reply};
  }},
  "./DomainAddresses": {default: "dns-list"},
  "./IpMap": {default: "lookup-map"}
};
function load(path) {
  const code = ts.transpileModule(fs.readFileSync("src/" + path, "utf8"), {
    compilerOptions: {target:ts.ScriptTarget.ES2022, module:ts.ModuleKind.CommonJS, jsx:ts.JsxEmit.ReactJSX}
  }).outputText;
  const exports = {};
  new Function("exports", "require", code)(exports, name => modules[name] || {});
  return exports;
}
modules["@/lib/ip-formats"] = modules["./ip-formats"] = load("lib/ip-formats.ts");
modules["@/lib/address-kind"] = load("lib/address-kind.ts");
modules["@/lib/lookup-target"] = load("lib/lookup-target.ts");
const Lookup = (modules["@/components/PublicIpLookup"] = load("components/PublicIpLookup.tsx")).default;
modules["@/lib/seo-data"] = load("lib/seo-data.ts");
const page = load("app/ip-den-adres-bulma/page.tsx").default();
const props = page.props.children.find(child => child.type === Lookup).props;
function get(type) {
  index = 0;
  function walk(el) {
    if (el.type === type) return el.props;
    for (const child of [el.props.children].flat()) {
      if (!child?.props) continue;
      const found = walk(child);
      if (found) return found;
    }
  }
  return walk(Lookup(props));
}
function submit(value) {
  get("input").onChange({target:{value}});
  get("form").onSubmit({preventDefault(){}});
}
const done = () => new Promise(resolve => setImmediate(resolve));
(async () => {
  assert.equal(props.searchFirst, true);
  for (const value of ["192.168.1.1", "fc00::1", "100.64.0.2"]) {
    submit(value);
    assert.equal(calls.length, 0);
    assert.equal(get("a").href, "/ip-tespit-etme/#adres-turu");
    assert.equal(get("lookup-map"), undefined);
  }
  reply = {ip:"1.1.1.1", geoStatus:"available", latitude:40, longitude:33};
  submit("https://example.org/path?test=discard");
  await done();
  assert.deepEqual(calls, [["/api/ip?format=json&ip=example.org", "user"]]);
  assert.equal(get("dns-list").host, "example.org");
  assert.equal(get("a").href, "#ip-harita");
  assert.equal(get("lookup-map").lat, 40);
  reply = {ip:"2606:4700:4700::1111", geoStatus:"available", latitude:41, longitude:29};
  get("dns-list").select(reply.ip);
  await done();
  assert.equal(get("lookup-map").lat,41);
  assert.equal(get("dns-list").current,reply.ip);
  reply = {ip:"1.1.1.1",geoStatus:"unavailable"};
  submit(reply.ip);
  await done();
  assert.equal(get("lookup-map").lat,null);
  assert.notEqual(get("a")?.href, "#ip-harita");
  assert.equal(get("dns-list"), undefined);
  console.log("PASS location page local rejection, domain normalization, map jump, IPv6 selection, missing coordinates");
})().catch(e=>{console.error(e);process.exitCode=1});
