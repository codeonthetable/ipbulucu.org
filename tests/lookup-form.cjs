const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict');
const opts={target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX};
const transpile=path=>ts.transpileModule(fs.readFileSync('src/'+path,'utf8'),{compilerOptions:opts}).outputText;
const requests=[],states=[],events=[];
let lang='tr', home=false, manualOnly=false;
let idx=0, effect;
const modules={
 'react/jsx-runtime':require('react/jsx-runtime'),
 react:{useState(initial){let i=idx++;if(!(i in states)) states[i]=initial;return [states[i],v=>states[i]=v]},useEffect(fn){effect=fn},useRef(current){return {current}}},
 '@/lib/usage':{usageEvent:(...args)=>events.push(args),toolFetch:async(input,opts,interaction)=>{requests.push([input,interaction]);return {ok:false,json:async()=>({})}}}
};
function load(path){const exports={};new Function('exports','require',transpile(path))(exports,k=>modules[k]||{});return exports}
modules['@/lib/ip-formats']=modules['./ip-formats']=load('lib/ip-formats.ts');
modules['@/lib/lookup-target']=load('lib/lookup-target.ts');
modules['@/lib/address-kind']=load('lib/address-kind.ts');
const Lookup=load('components/PublicIpLookup.tsx').default;
function target(name, href){
 idx=0;
 function walk(node){if(node?.type===name && (!href || node.props.href===href))return node.props;for(const child of [node?.props?.children].flat())if(child?.props){let x=walk(child);if(x)return x}}
 return walk(Lookup({lang,manualOnly,searchFirst:!home,acceptUrl:true,primaryHeading:home,domainLookup:!manualOnly && !home}));
}
function submit(value){target('input').onChange({target:{value}});target('form').onSubmit({preventDefault(){}})}
submit('https://example.org/path?key=discard#fragment');
assert.deepEqual(requests,[['/api/ip?format=json&ip=example.org','user']]);
assert.equal(target('input').value,'example.org');
submit('https://a@example.org/');
assert.deepEqual(events.splice(0), [['lookup_rejected',{tool_name:'ip',language:'tr',interaction:'user',outcome:'invalid_input'}]]);
assert.equal(requests.length,1);
global.window={location:{search:'?ip='+encodeURIComponent('https://example.com:8080/test?a=b')}};
effect();
assert.deepEqual(requests[1],['/api/ip?format=json&ip=example.com','auto']);
target('form').children.at(-1).props.onClick();
assert.deepEqual(requests[2],['/api/ip?format=json','user']);

assert.equal(target('input')['aria-invalid'], undefined);
home=true;
states.length=0;
submit('https://www.example.org/path?q=discard#section');
assert.deepEqual(requests[3],['/api/ip?format=json&ip=www.example.org','user']);
submit('ftp://example.org/');
assert.equal(requests.length,4);
assert.equal(target('input')['aria-invalid'],true);
assert.equal(target('input')['aria-describedby'],'lookup-error lookup-hint');
target('input').onChange({target:{value:'example.org'}});
assert.equal(target('input')['aria-invalid'],undefined);
target('a','/ip-sorgulama/').onClick();
assert.deepEqual(events,[['lookup_rejected',{tool_name:'ip',language:'tr',interaction:'user',outcome:'invalid_input'}],['tool_open',{tool_name:'ip',language:'tr',entry_point:'home_lookup'}]]);
assert.equal(requests.length,4);
target('button').onClick();
assert.deepEqual(requests[4],['/api/ip?format=json','user']);
console.log('PASS offline lookup, invalid input, own address and fixed navigation telemetry');

home=false;
manualOnly=true;
states.length=0;
target('input');
effect();
assert.equal(requests.length,5,'guide must ignore prefilled URLs');
assert.equal(target('input').value,'');
submit('@example');
assert.equal(requests.length,5);
submit('https://example.org/private-path?code=discard#fragment');
assert.deepEqual(requests[5],['/api/ip?format=json&ip=example.org','user']);
assert.equal(requests.length,6);
console.log('PASS no automatic guide lookup and no URL path or query in user lookup');

manualOnly=false;
states.length=0;
for(const value of ['192.168.1.34','http://10.0.0.1/secret', '::1','fc00::1','100.64.0.1','127.0.0.1']){
  submit(value);
  assert.equal(requests.length,6);
  assert.deepEqual(events.at(-1),['lookup_guidance',{language:'tr',entry_point:'lookup'}]);
}
console.log('PASS 6 local/special addresses handled before API, fixed labels only');

const {matchAddress}=load('components/AddressMatch.tsx');
assert.equal(matchAddress('2001:db8::1','2001:0DB8:0:0:0:0:0:1'),'same');
assert.equal(matchAddress('192.0.2.2',' 192.0.2.2 '),'same');
assert.equal(matchAddress('192.0.2.2','192.0.2.3'),'different');
assert.equal(matchAddress('192.0.2.2','::1'),'family');
assert.equal(matchAddress('192.0.2.2','192.0.2.2:1234'),'invalid');
assert.equal(matchAddress('','192.0.2.2'),'missing');
assert.equal(requests.length,6);
assert.equal(events.some(e=>JSON.stringify(e).includes('192.0.2.')),false);
console.log('PASS local comparison, no lookup or event, IPv6 equivalence and family mismatch');

home=true;
states.length=0;
global.window={location:{search:''}};
target('input');
effect();
const lookupButton=()=>target('form').children.find(node=>node?.type==='button').props;
assert.equal(lookupButton().disabled,true);
target('input').onChange({target:{value:'example.org'}});
assert.equal(lookupButton().disabled,false);
assert.equal(lookupButton().children[1],'Sorgula');
const beforeSubmit=requests.length;
target('form').onSubmit({preventDefault(){}});
assert.equal(lookupButton().disabled,true);
assert.deepEqual(requests.at(-1),['/api/ip?format=json&ip=example.org','user']);
target('form').onSubmit({preventDefault(){}});
assert.equal(requests.length,beforeSubmit+1);
console.log('PASS Turkish home accepts a manual lookup during connection detection and prevents duplicate submits');

home=false;
states.length=0;
events.length=0;
const count=requests.length;
submit('IP adresi: 192.0.2.1');
assert.equal(requests.length,count);
assert.equal(target('input')['aria-invalid'],true);
const correction=target('bdi');
assert.equal(correction.children,'192.0.2.1');
const alert = LookupAlert();
function LookupAlert() {
 idx=0;
 function walk(n){if(n?.props?.id==='lookup-error')return n.props;for(const child of [n?.props?.children].flat())if(child?.props){const found=walk(child);if(found)return found;}}
 return walk(Lookup({lang,primaryHeading:home,searchFirst:!home,acceptUrl:true,domainLookup:!home}));
}
alert.children.find(n=>n?.type==='button').props.onClick();
assert.equal(target('input').value,'192.0.2.1');
assert.equal(target('input')['aria-invalid'],undefined);
assert.equal(requests.length,count);
assert.deepEqual(events.map(e=>e[0]),['lookup_rejected','lookup_corrected']);
submit(target('input').value);
assert.equal(requests.length,count);
assert.equal(events.at(-1)[0],'lookup_guidance');
assert.ok(!JSON.stringify(events).includes('192.0.2.1'));
console.log('PASS private correction requires confirmation and uses fixed telemetry');

home=true;
for (lang of ['en','tr']) {
 states.length=0;
 events.length=0;
 target('input');
 effect();
 const initialCount=requests.length;
 target('input').onChange({target:{value:'example.org'}});
 assert.equal(lookupButton().disabled,false,lang+' must not wait for the background check');
 submit('example.org');
 submit('example.org');
 assert.equal(requests.length,initialCount+1);
 submit('example.net');
 assert.equal(requests.length,initialCount+2);
 submit(lang==='tr'?'IP adresi: 192.0.2.3':'IP address: 192.0.2.3');
 assert.equal(target('bdi').children,'192.0.2.3');
 assert.equal(requests.length,initialCount+2);
 const alert=LookupAlert();
 assert.match(alert.children[0].props.children,lang==='en'?/label/:/Etiket/);
 alert.children.find(n=>n?.type==='button').props.onClick();
 assert.equal(target('input').value,'192.0.2.3');
 assert.equal(requests.length,initialCount+2);
 assert.deepEqual(events.map(e=>[e[0],e[1].language]),[['lookup_rejected',lang],['lookup_corrected',lang]]);
 submit('IP: 192.0.2.1, 192.0.2.2');
 assert.equal(target('bdi'),undefined);
 assert.equal(requests.length,initialCount+2);
 assert(!JSON.stringify(events).includes('192.0.'));
}
console.log('PASS both home lookups supersede pending checks and handle labelled addresses privately');

const cityPage=fs.readFileSync('src/app/sehir/[slug]/page.tsx','utf8');
assert.match(cityPage,/<PublicIpLookup\s+acceptUrl\s/);
states.length=0;
events.length=0;
function cityControl(type){
 idx=0;
 function visit(node){
  if(node?.type===type)return node.props;
  for(const child of [node?.props?.children].flat())if(child?.props){const found=visit(child);if(found)return found}
 }
 return visit(Lookup({acceptUrl:true}));
}
global.window={location:{search:''}};
cityControl('form');
const start=requests.length;
effect();
assert.deepEqual(requests[start],['/api/ip?format=json','auto']);
for(const x of ['https://example.com/hidden?key=discard#fragment','https://a@invalid.example/path','unrelated text']){
 cityControl('input').onChange({target:{value:x}});
 cityControl('form').onSubmit({preventDefault(){}});
}
assert.deepEqual(requests.slice(start+1),[['/api/ip?format=json&ip=example.com','user']]);
assert.equal(cityControl('input')['aria-invalid'],true);
assert(!JSON.stringify(events).includes('discard'));
console.log('PASS city form preserves own IP, strips URL details and blocks credentials and prose');
