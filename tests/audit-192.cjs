const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {chromium}=require(process.env.VICTOR_PLAYWRIGHT||"C:/Users/hjchu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
(async()=>{const browser=await chromium.launch({channel:"chrome"});try{
  const root=path.resolve(__dirname,".."),p=await browser.newPage({serviceWorkers:"block"});
  await p.route("**/*",r=>{const u=new URL(r.request().url()),f=path.resolve(root,"."+(u.pathname==="/"?"/index.html":u.pathname));return u.origin==="http://localhost"&&f.startsWith(root+path.sep)&&fs.existsSync(f)?r.fulfill({path:f}):r.abort();});
  await p.goto("http://localhost");await p.waitForFunction(()=>typeof appStarted!=="undefined"&&appStarted);
  const result=await p.evaluate(()=>{
    const old=warehouses[0],place="QA창고",item=catalog[0];item.minimumByPlace={[old]:4};
    renameWarehouse(old,place);
    const ship=warehouses.find(w=>warehouseKind(w)==="함정");
    state.assetOps[ship].logs=[{id:"trip",date:"2026-11-30",startTime:"22:00",endTime:"01:00",departure:"A",arrival:"B",operator:"QA"}];
    state.assetOps[ship].maintenance=[{id:"service",date:"2026-12-01",parts:"필터"}];
    state.records=[{id:"rec",date:"2026-12-01",status:"done",flow:"출고",location:{type:"항포구",detail:"QA항"},equipmentItems:[{name:"QA",qty:3,returnedQty:1}]}];
    const read=(kind,id)=>{const [header,...rows]=csvRows(kind);return Object.fromEntries(header.map((k,i)=>[k,rows.find(r=>r.includes(id))[i]]));};
    const v=read("vessel","trip"),m=read("equipmentHistory","service"),r=read("records","rec");
    return [item.minimumByPlace[place],Object.hasOwn(item.minimumByPlace,old),v["도착일"],v["출항지"],v["입항지"],v["운전자/운항자"],m["부속품"],r["세부 위치"],r["반납"],r["미반납"]];
  });
  assert.deepEqual(result,[4,false,"2026-12-01","A","B","QA","필터","QA항",1,2]);console.log("PASS warehouse rename and CSV regression");
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
