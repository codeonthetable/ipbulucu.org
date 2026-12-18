const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
const events=[],state=[];
let index=0;
const imports={
  'react/jsx-runtime':require('react/jsx-runtime'),
  react:{useState(initial){const n=index++;if(!(n in state))state[n]=initial;return [state[n],v=>state[n]=v]}},
  '@/lib/usage':{usageEvent:(name,fields)=>events.push([name,fields])}
};
function load(path){
  const js=ts.transpileModule(fs.readFileSync('src/'+path,'utf8'),{compilerOptions:{
    target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
  const exports={};
  new Function('exports','require',js)(exports,k=>{assert(k in imports);return imports[k]});
  return exports;
}
imports['./ip-formats']=load('lib/ip-formats.ts');
const {addressKind}=imports['@/lib/address-kind']=load('lib/address-kind.ts');
const cases={
  private:['10.1.2.3','192.168.0.5','172.16.0.1','172.31.255.255'],
  other:['172.15.255.255','172.32.0.0','100.63.255.255','100.128.0.0','2001:4860::1','fec0::1','3fff:1000::'],
  shared:['100.64.0.0','100.127.255.255'], unspecified:['::','0.0.0.0'],
  example:['192.0.2.77',' 198.51.100.22 ','203.0.113.9','2001:db8::1','3fff:fff::1'],
  loopback:['127.1.2.3','::1'], mapped:['::ffff:192.0.2.5'],
  uniqueLocal:['fc00::1','FD12::1'],linkLocal:['fe80::1','febf::1','169.254.1.1'],
  multicast:['ff02::1','224.1.2.3'],
  invalid:['256.99.1.2','https://example.org','192.168.1.10/24','::1::1','12:33:44','01.2.3.4','', 'a'.repeat(100)]};
for(const [kind,values] of Object.entries(cases))for(const value of values)assert.equal(addressKind(value),kind);
const component=load('components/AddressKind.tsx').default;
function get(tag){
  index=0;
  function visit(node){if(!node?.props)return;if(node.type===tag)return node.props;
    for(const child of [node.props.children].flat()){const result=visit(child);if(result)return result}}
  return visit(component());
}
assert.equal(get('input').name,undefined);
for(const [i,value] of ['192.168.1.34','bad','2001:4860::1'].entries()){
  get('input').onChange({target:{value}});
  assert.equal(state[1],null);
  get('form').onSubmit({preventDefault(){}});
  assert.deepEqual(events[i],['address_check',{language:'tr',outcome:['classified','invalid','unclassified'][i]}]);
  assert.equal(get('input')['aria-invalid'],i===1);
}
console.log('PASS',Object.values(cases).flat().length,'address cases and 3 local form submits. Fixed event labels only.');
