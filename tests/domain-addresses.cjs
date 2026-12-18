const fs=require("node:fs"), assert=require("node:assert/strict"), ts=require("typescript");
const modules={"react/jsx-runtime":require("react/jsx-runtime")};
let cursor=0,states=[],requests=[],selected=[],response;
modules.react={useRef:()=>({current:null}),useEffect(){},useState(v){const i=cursor++;if(!(i in states)) states[i]=v;return [states[i],n=>states[i]=n]}};
modules["@/lib/usage"]={toolFetch:async (url,opts,mode)=>{requests.push([url,mode]);return {ok:true,json:async()=>response}}};
function load(path){
 const js=ts.transpileModule(fs.readFileSync("src/"+path,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText;
 const exp={}; new Function("exports","require",js)(exp,k=>{assert(k in modules);return modules[k]}); return exp;
}
modules["@/lib/ip-formats"]=modules["./ip-formats"]=load("lib/ip-formats.ts");
modules["@/lib/address-kind"]=load("lib/address-kind.ts");
const {readAddresses,default:Component}=load("components/DomainAddresses.tsx");
const valid={success:true,records:{A:["1.1.1.1","1.1.1.1","10.1.1.1"],AAAA:["2606:4700:4700::1111","2606:4700:4700:0:0:0:0:1111"]}};
assert.deepEqual(readAddresses(valid),{A:["1.1.1.1","10.1.1.1"],AAAA:["2606:4700:4700::1111"]});
for(const data of [null,{}, {success:false,records:valid.records},{success:true,records:{A:[]}}, {success:true,records:{A:["not.ip"],AAAA:[]}}, {success:true,records:{A:[],AAAA:["1.1.1.1"]}}])assert.equal(readAddresses(data),null);
assert.deepEqual(readAddresses({success:true,records:{A:[],AAAA:[]}}),{A:[],AAAA:[]});
function get(){
 cursor=0;const buttons=[];
 const tree=Component({host:"example.org",current:"1.1.1.1",busy:false,select:ip=>selected.push(ip)});
 function visit(n){if(!n)return;if(Array.isArray(n)){n.forEach(visit);return}if(n.type==="button")buttons.push(n.props);if(n.props)visit(n.props.children)}
 visit(tree);return buttons;
}
(async()=>{
 const button=get()[0];assert.equal(requests.length,0);
 response={success:false}; await button.onClick();
 assert.equal(states[1],"error");
 response=valid;await get()[0].onClick();
 assert.deepEqual(requests,[["/api/dns?host=example.org","user"],["/api/dns?host=example.org","user"]]);
 const results=get();assert.equal(results.length,3);
 assert.deepEqual(results.map(a=>a.disabled),[true,true,false]);
 results[2].onClick();assert.deepEqual(selected,valid.records.AAAA.slice(0,1));
 console.log("PASS manual DNS, retry, missing vs empty, deduplication, special ranges and IPv6 selection");
})().catch(()=>{console.error("FAIL domain record interaction");process.exitCode=1});
