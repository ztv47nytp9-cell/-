const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {chromium}=require(process.env.VICTOR_PLAYWRIGHT||"C:/Users/hjchu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
(async()=>{const browser=await chromium.launch({channel:"chrome"});try{
  const root=path.resolve(__dirname,".."),p=await browser.newPage({serviceWorkers:"block"});
  await p.route("**/*",r=>{const u=new URL(r.request().url()),f=path.resolve(root,"."+(u.pathname==="/"?"/index.html":u.pathname));return u.origin==="http://localhost"&&f.startsWith(root+path.sep)&&fs.existsSync(f)?r.fulfill({path:f}):r.abort();});
  await p.goto("http://localhost");await p.waitForFunction(()=>typeof appStarted!=="undefined"&&appStarted);
  await p.setViewportSize({width:390,height:844});
  await p.evaluate(()=>{page="warehouse";selectedWarehouse=warehouses.find(w=>warehouseKind(w)==="차량");render();document.querySelector("#addOpLog").click()});
  const memo=p.locator("#opLogMemo");
  assert.equal(await memo.isVisible(),true);
  assert.equal(await memo.evaluate(e=>!!e.closest("details")),false);
  await p.locator("#opLogDistance").fill("10");
  await memo.fill("시험 주행\n현장 확인");
  await p.locator("#saveOpLog").click();
  await p.waitForFunction(()=>state.assetOps[selectedWarehouse].logs.some(l=>l.memo==="시험 주행\n현장 확인"));
  console.log("PASS visible multiline driving memo saved without opening details");
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
