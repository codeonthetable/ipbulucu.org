const ts = require("typescript");
const fs = require("node:fs");
const assert = require("node:assert/strict");
function load(file, dependencies = {}) {
  const mod = {};
  const js = ts.transpileModule(fs.readFileSync("src/lib/" + file + ".ts", "utf8"), {
    compilerOptions: {target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS}
  });
  new Function("exports","require",js.outputText)(mod, key => dependencies[key]);
  return mod;
}
const {readDeviceRows: parse} = load("ipconfig", {"./ip-formats": load("ip-formats")});
const ip = "192.0.2.1", router = "192.0.2.99";
const tr = "  IPv4 Adresi. . . . . : " + ip + "(Tercih Edilen)";
const en = "IPv4 Address. . : " + ip + " (Preferred)";
const gw = "Varsayılan Ağ Geçidi . : " + router;
const result = {kind:"identified",device:ip,gateway:router};
assert.deepEqual(parse(["Host Name. . : sample",tr,"Alt Ağ Maskesi . : 255.255.255.0",gw].join("\r\n")), result);
assert.deepEqual(parse(gw+"\n"+tr), result);
assert.deepEqual(parse(en+"\nDefault Gateway . : fe80::1%6\n  "+router), result);
assert.deepEqual(parse(en+"\nDNS Servers : "+router), {...result,gateway:undefined});
assert.equal(parse(gw).kind, "gateway_only");
for (const bad of ["",ip, "IPv6 Address: 2001:db8::1","IPv4 Address: 0.0.0.0", "IPv4 Adresi : 300.2.3.4", "IPv4 Address: "+ip+" garbage", "DNS Servers : "+ip, "IPv4 Address: 224.0.0.1"]) assert.equal(parse(bad).kind, "missing");
for (const bad of [tr+"\n"+en,tr+"\n\n"+gw,tr+"\nEthernet adapter Ethernet:\n"+gw,gw+"\n"+gw]) assert.equal(parse(bad).kind, "multiple");
assert.equal(parse(tr+" ".repeat(16384)).kind, "too_long");
const ui = fs.readFileSync("src/components/DeviceRowsCheck.tsx","utf8");
assert.doesNotMatch(ui,/fetch\(|localStorage|sessionStorage|navigator\.|URLSearchParams|<form/);
assert.match(ui,/input\.current\.value = "";/);
assert.match(ui,/usageEvent\("ipconfig_result", \{language:"tr", outcome:rows.kind\}\)/);
console.log("PASS ipconfig TR/EN, multiple adapters, invalid inputs, no storage and fixed labels");
