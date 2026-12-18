import fs from "node:fs";
import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";

// Run after npm run build with the same PHP_WASM_MODULES as php-contract.mjs.
const modules = process.env.PHP_WASM_MODULES;
if (!modules) throw new Error("Set PHP_WASM_MODULES to the PHP.wasm test installation");
const { PHP } = await import(pathToFileURL(path.resolve(modules, "@php-wasm/universal/index.js")));
const { loadNodeRuntime } = await import(pathToFileURL(path.resolve(modules, "@php-wasm/node/index.js")));
const php = new PHP(await loadNodeRuntime("8.3",{emscriptenOptions:{processId:1}}));
try {
 php.mkdir("/www");php.mkdir("/www/api");
 let html=fs.readFileSync("out/index.html","utf8");
 assert.equal(html.split('data-ipb-initial="">…</strong>').length,2);
 php.writeFile("/www/index.html",html);
 for(const file of ["common.php","usage.php","home.php"]) php.writeFile("/www/api/"+file,fs.readFileSync("server_api/"+file));
 async function check(path, remote, expected, proxy=false) {
   const result=await php.run({scriptPath:"/www/api/home.php",relativeUri:path,method:"GET",env:{IPBULUCU_TRUST_PROXY_HEADERS:proxy?"1":"0"},$_SERVER:{DOCUMENT_ROOT:"/www",SCRIPT_FILENAME:"/www/api/home.php",REQUEST_URI:path,REMOTE_ADDR:remote,HTTP_X_REAL_IP:"1.1.1.1"}});
   assert.equal(result.errors,"");assert.equal(result.exitCode,0);
   assert.match(result.headers["cache-control"].join(","),/private, no-store/);
   if(path==="/api/home.php" || path==="/en/ip-tracker/" || path==="/en/../"){assert.equal(result.httpStatusCode,404);return}
   assert.equal(result.httpStatusCode,200);assert.equal(result.text,html.replace('data-ipb-initial="">…</strong>','data-ipb-initial="">'+(expected || '…')+'</strong>'));
 }
 await check("/","8.8.8.8","8.8.8.8");
 await check("/","2606:4700:4700::1111","2606:4700:4700::1111");
 await check("/","127.0.0.1","");
 await check("/","127.0.0.1","1.1.1.1",true);
 await check("/?ip=example.org","8.8.8.8","");
 await check("/api/home.php","8.8.8.8","");
 await check("/en/ip-tracker/","8.8.8.8","");
 await check("/en/../","8.8.8.8","");
 for(const route of ["en","ip-sorgulama"]){
   php.mkdir("/www/"+route);
   html=fs.readFileSync("out/"+route+"/index.html","utf8");
   assert.equal(html.split('data-ipb-initial="">…</strong>').length,2);
   php.writeFile("/www/"+route+"/index.html",html);
   await check("/"+route+"/","8.8.8.8","8.8.8.8");
   await check("/"+route+"/","2606:4700:4700::1111","2606:4700:4700::1111");
   await check("/"+route+"/?ip=example.org","8.8.8.8","");
   await check("/"+route+"/","127.0.0.1","");
 }
 console.log("16 PHP checks passed: per-request IPv4 and IPv6, proxy policy, query isolation, direct handler access and no-store.");
} finally {php.exit();}
