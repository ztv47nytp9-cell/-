let state = loadState();
let page = "home";
let selectedWarehouse = null;
let draftItems = [];
let draftEquipmentItems = [];
let editingId = null;
let registerMode = "normal";
let registerFlow = "출고";
let warehouseTab = "material";
let warehouseViewMode = "warehouses";
let allResourceQuery = "";
let allResourceCategory = "all";
let allResourceWarehouse = "all";
let historyFilter = "all";
let historyDateFilter = "all";
let historyFlowFilter = "all";
let historyCustomFrom = "";
let historyCustomTo = "";
let historySearchQuery = "";
let historyFiltersOpen = false;
let homeActivityTab = "history";
let editingMemoId = null;
let restoringNavigation = false;
let globalSearchQuery = "";
let globalSearchLimit=8;
let maintenanceDraftParts = [];
let sharedSnapshot = null;
let materialSortMode = "name";
let equipmentSortMode = "name";
let resourceSelectionMode = false;
let selectedResources = new Set();
let techniqueQuery = "";
let modalConfirmResolver = null;
let menuHistoryOpen = false;
let cloudShareNotice = null;
const recentShareChecks=new Map();
let cloudShareCheckInFlight = false;
let cloudDashboardRequestId = 0;
let entryModalRevision = 0;
let entryReturnFocus = null;
let scrollRestoreFrame = 0;
const pagePositions = new Map();
const navigationPositions = new Map();
let navigationDepth = 0;
let approvedBackTarget = null;
let lastCloudShareCheckAt = 0;
let lockedMenuScrollY = 0;
let scrollLockReasons = new Set();
let lockedTouchY = 0;
let pageTouchY = 0;
let menuCloseTimer = null;
let appInfoCloseTimer = null;
const REGISTER_DRAFT_KEY = "victor_register_draft_0_19_0j";
const REGISTER_OLDER_DRAFT_KEY = REGISTER_DRAFT_KEY+"_older";
const CLOUD_SHARE_CONFIG_KEY = "victor_cloud_share_config_0_19_0m";
const CLOUD_SHARE_META_KEY = "victor_cloud_share_meta_0_19_0m";
const CLOUD_APPLY_SAFETY_KEY = "victor_cloud_apply_safety_0_19_0m";
const CLOUD_UPLOAD_PIN_HASH_KEY = "victor_cloud_upload_pin_hash_0_19_0m";
const THEME_MODE_KEY = "victor_theme_mode_0_19_0m";
const DEVICE_ID_KEY = "victor_device_id_0_19_0m";
const DEFAULT_CLOUD_SHARE_CONFIG = {
  url:"https://vzwzkeqxkqlrctylspxz.supabase.co",
  key:"sb_publishable_8X3VXnF63hNSUzYf14lDfg_IBj-PD72",
  siteId:"victor-main",
  title:"Victor 자원현황"
};
let registerDraftTimer = null;
let registerFormDraft = null;
let pendingRegisterDraft = null;
let themeRefreshTimer = null;
let lastInputFocusAt = 0;
const stockEditReasons = ["실사 결과 반영","입력 오류 정정","폐기","파손","장부 대조 정정","기타"];
const LOCATION_TYPES = ["항포구","해상","선박명","기타 위치"];
const RESPONSE_TECH_ITEMS = [
  {id:"flooded-vessel",title:"침수선박",tags:["침수","기관실","빌지","선박"],summary:"선박 내부로 해수가 유입되어 연료·윤활유·빌지수가 외부로 나올 가능성이 있는 상황",check:["선명·위치·침수 구역","연료탱크·윤활유·빌지 상태","배수 작업 여부와 배출수 색상","방제자원 접근 가능 여부"],initial:["현장 안전 확보와 관계기관 상황 공유","오염 가능 배출구·배수 방향 확인","필요 시 오일펜스·흡착재 준비","배수 전후 사진과 배출수 상태 기록"],evidence:["선박 외관, 침수부, 배출구, 수면 유막","배수 시작·종료 시각","조치 전후 비교 사진"],resources:["오일펜스","유흡착재","폐흡착재 임시보관 용기","기름채취병"],report:["상황 발생 위치와 시간","배수 여부","오염 발견 여부","사용 자재와 회수량"],memo:"직원 검토용 초안입니다. 실제 문구는 내부 지침 기준으로 다듬어야 합니다."},
  {id:"sunken-vessel",title:"침몰선박",tags:["침몰","잔존유","인양","장기관리"],summary:"선박이 수면 아래로 침몰해 잔존유 유출 가능성과 장기 감시가 필요한 상황",check:["침몰 위치·수심·선종","잔존 연료 추정량","유출 흔적과 확산 방향","인양·봉쇄 가능성"],initial:["초기 유막 확인과 확산 방향 기록","필요 시 주변 해역 방제자원 배치 검토","잔존유 제거 또는 인양 관련 협의사항 기록","반복 순찰·관찰 지점 설정"],evidence:["위치도, 유막 범위, 항공/해상 사진","주변 양식장·민감해역 여부","일자별 유출 변화"],resources:["오일펜스","유흡착재","방제정","드론/촬영 장비","기름채취병"],report:["침몰선박 기본정보","유출 여부와 확산 범위","관계기관 협의사항","향후 감시 계획"],memo:"장기화될 수 있으므로 시간대별 기록 구조가 중요합니다."},
  {id:"bilge-discharge",title:"빌지 배출 의심",tags:["빌지","배출","기관실","유성혼합물"],summary:"선박에서 빌지 또는 유성혼합물이 바다로 배출된 것으로 의심되는 상황",check:["배출 위치와 배출구","배출수 색상·냄새·유막","기관실 빌지 상태","선박 작업·운항 이력"],initial:["배출 중이면 즉시 중단 요청","수면 유막과 배출구 사진 확보","필요 시 시료 채취와 흡착 조치","선장·기관장 진술 및 작업내용 기록"],evidence:["배출구 근접 사진","수면 유막 사진","기관실 빌지 상태","시료 채취 위치"],resources:["기름채취병","유흡착재","폐기물 봉투/용기","기록 양식"],report:["배출 추정 시각","배출량 추정 근거","조치내용","시료·사진 확보 여부"],memo:"증거 확보 흐름을 명확히 만드는 게 핵심입니다."},
  {id:"smoke-soot",title:"매연·검댕",tags:["매연","검댕","대기오염","선박"],summary:"선박에서 과다 매연, 검댕, 그을음 등이 발생해 민원 또는 오염 우려가 있는 상황",check:["발생 선박과 위치","발생 시간·지속시간","연기 색상과 방향","주변 민원·피해 여부"],initial:["사진·영상으로 발생 상태 기록","선박 작업상태와 연료 사용 여부 확인","반복 발생 여부 확인","필요 시 관계부서 공유"],evidence:["동영상, 연기 색상, 시간 표시 사진","민원 내용","선박 작업상황"],resources:["촬영 장비","민원 기록","선박 확인 자료"],report:["발생 시간대","연기 형태","선박 확인 결과","후속 조치 필요 여부"],memo:"해양오염과 대기·기관 점검 영역이 겹칠 수 있어 분류 기준 검토가 필요합니다."},
  {id:"paint",title:"페인트·도장작업",tags:["페인트","도장","분진","폐도료"],summary:"선박 도장작업 중 페인트, 분진, 폐도료가 해상으로 유입될 우려가 있는 상황",check:["작업 위치와 작업 방식","비산·낙하 방지 조치","폐도료·폐자재 보관상태","해상 유입 흔적"],initial:["작업 중 오염 가능성 확인","방지막·받침 등 예방조치 여부 기록","해상 유입 시 확산 방지와 회수 검토","폐기물 보관·처리 흐름 확인"],evidence:["작업 전경, 방지막, 해상 낙하물","폐도료 보관상태","작업자 진술"],resources:["뜰채/회수도구","폐기물 봉투/용기","흡착재","촬영 장비"],report:["작업 내용","유입 여부","회수량","재발 방지 조치"],memo:"현장 작업 관리 기준을 직원 의견으로 보강하면 좋습니다."},
  {id:"waste",title:"폐기물 투기·유출",tags:["폐기물","투기","부유물","폐흡착재"],summary:"폐기물, 폐흡착재, 작업 부산물 등이 해상 또는 항포구에 유입된 상황",check:["폐기물 종류와 양","발생원 추정","해상 유입 여부","회수·보관 가능 여부"],initial:["확산 전 사진·위치 기록","안전하게 회수 가능한지 판단","회수 후 임시보관과 처리 경로 확인","발생원 조사 필요사항 정리"],evidence:["폐기물 형태, 위치, 수량","라벨·표식·선박명 등 단서","회수 전후 사진"],resources:["수거망","폐기물 봉투/용기","장갑","집게","차량"],report:["폐기물 종류","회수량","처리 경로","발생원 확인 여부"],memo:"처리 경로와 보관 장소까지 한 화면에 넣을지 검토 필요합니다."},
  {id:"oil-sheen",title:"유막·기름 유출",tags:["유막","기름","유출","방제"],summary:"수면에 유막 또는 기름 흔적이 확인되어 확산 방지와 원인 확인이 필요한 상황",check:["유막 범위와 색상","조류·풍향·확산 방향","주변 선박·시설","시료 채취 필요 여부"],initial:["유막 범위 사진과 위치 기록","확산 가능성이 크면 오일펜스·흡착재 검토","원인 선박·시설 확인","회수량과 사용 자재 기록"],evidence:["전체 범위 사진, 근접 사진","위치·시간·기상","시료 채취 정보"],resources:["오일펜스","유흡착재","방제정","기름채취병","폐기물 용기"],report:["유출 추정 원인","확산 범위","방제 조치","회수량"],memo:"현재 앱의 자재·장비 사용기록과 가장 잘 연결되는 상황입니다."}
];

const view = document.getElementById("view");

function esc(s){
  return String(s ?? "").replace(/[&<>"']/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]));
}

function fmtDate(s){
  if(!s) return "";
  const [y,m,d] = s.split("-");
  return `${y}.${m}.${d}`;
}

function dateMs(value){
  if(!value) return 0;
  const text=String(value);
  const parsed=/^\d{4}-\d{2}-\d{2}$/.test(text) ? new Date(`${text}T23:59:59+09:00`) : new Date(text);
  const time=parsed.getTime();
  return Number.isFinite(time) ? time : 0;
}

function koreaDateParts(value){
  const date=new Date(value);
  if(Number.isNaN(date.getTime())) return null;
  const parts=Object.fromEntries(new Intl.DateTimeFormat("ko-KR",{
    timeZone:"Asia/Seoul",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"
  }).formatToParts(date).map(part=>[part.type,part.value]));
  return parts;
}

function monthStartISO(){
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-01`;
}

function yesterdayISO(){
  const d = new Date();
  d.setDate(d.getDate()-1);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

function qtyText(q,u){
  return `${Number(q).toLocaleString("ko-KR",{maximumSignificantDigits:16})} ${u}`;
}

function materialQtyText(q,u,item){
  const base=qtyText(q,u),n=Number(q||0);
  return u==="L" && isDispersant(item) && n>0 && n%18===0 ? `${n.toLocaleString("ko-KR",{maximumFractionDigits:1})}L · ${n/18}캔` : base;
}

function readThemeMode(){
  try{return localStorage.getItem(THEME_MODE_KEY) || "light";}catch(_){return "light";}
}

function isNightTime(){
  const hour = new Date().getHours();
  return hour >= 18 || hour < 6;
}

function resolveThemeMode(mode=readThemeMode()){
  if(mode === "dark") return "dark";
  if(mode === "system") return window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ? "dark" : "light";
  if(mode === "auto") return isNightTime() ? "dark" : "light";
  return "light";
}

function applyThemeMode(mode=readThemeMode()){
  const resolved = resolveThemeMode(mode);
  document.documentElement.dataset.theme = resolved;
  document.documentElement.dataset.themeMode = mode;
  const chromeColor=getComputedStyle(document.documentElement).getPropertyValue("--light").trim();
  document.getElementById("themeColorMeta")?.setAttribute("content",chromeColor||(resolved==="dark"?"#14202E":"#F3F5F8"));
  document.getElementById("appleStatusBarMeta")?.setAttribute("content", resolved === "dark" ? "black" : "default");
}

function saveThemeMode(mode){
  try{localStorage.setItem(THEME_MODE_KEY,mode);}catch(_){}
  applyThemeMode(mode);
  const labels={light:"밝게",dark:"어둡게",system:"기기 설정",auto:"야간 자동"};
  showFeedback("success",`화면 설정: ${labels[mode] || "밝게"}`);
}

function startThemeWatcher(){
  clearInterval(themeRefreshTimer);
  themeRefreshTimer = setInterval(()=>applyThemeMode(), 5 * 60 * 1000);
  window.matchMedia?.("(prefers-color-scheme: dark)")?.addEventListener?.("change",()=>applyThemeMode());
}

function isMeaningfulRegisterDraft(draft){
  if(!draft) return false;
  if((draft.items || []).length || (draft.equipmentItems || []).length) return true;
  if(String(draft.memo || "").trim()) return true;
  if(String(draft.locationDetail || "").trim()) return true;
  if(String(draft.title || "").trim()) return true;
  return false;
}
function reconcileWarehouseDraft(draft){
  if(!draft||typeof draft!=="object")return draft;
  const since=Date.parse(draft.savedAt||""),seen=new Set(Array.isArray(draft.warehouseNameEvents)?draft.warehouseNameEvents:[]);
  if(!Number.isFinite(since))return draft;
  const events=Object.values(state.warehouseInfos||{}).flatMap(info=>Array.isArray(info?.nameHistory)?info.nameHistory:[])
    .filter(row=>row&&row.before&&row.after&&Number.isFinite(Date.parse(row.at)))
    .sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
  let next=draft;
  for(const event of events){
    const id=event.id||`${event.at}|${event.before}|${event.after}`;
    if(seen.has(id)||Date.parse(event.at)<since)continue;
    if(next===draft)next=JSON.parse(JSON.stringify(draft));
    const replace=row=>{if(row)for(const key of ["warehouse","targetWarehouse","place","fromPlace","toPlace"])if(row[key]===event.before)row[key]=event.after;};
    replace(next);(next.items||[]).forEach(replace);(next.equipmentItems||[]).forEach(replace);seen.add(id);
  }
  if(next!==draft)next.warehouseNameEvents=[...seen];
  return next;
}
function readRegisterDraft(){try{const draft=reconcileWarehouseDraft(JSON.parse(localStorage.getItem(REGISTER_DRAFT_KEY)||"null"));return shouldOfferRegisterDraft(draft)?draft:null;}catch(_){return null;}}
function shouldOfferRegisterDraft(draft){
  if(!isMeaningfulRegisterDraft(draft)) return false;
  const saved=dateMs(draft.savedAt);
  return !saved || Date.now() - saved < 24 * 60 * 60 * 1000;
}
function readOlderRegisterDraft(){
  try{
    const read=key=>{try{return JSON.parse(localStorage.getItem(key)||"null");}catch(_){return null;}},current=read(REGISTER_DRAFT_KEY),older=read(REGISTER_OLDER_DRAFT_KEY);
    return [current,older].map(reconcileWarehouseDraft).filter(draft=>isMeaningfulRegisterDraft(draft)&&!shouldOfferRegisterDraft(draft)).sort((a,b)=>dateMs(b.savedAt)-dateMs(a.savedAt))[0]||null;
  }catch(_){return null;}
}
function retainExpiredRegisterDraft(){
  try{
    const raw=localStorage.getItem(REGISTER_DRAFT_KEY);let draft;try{draft=JSON.parse(raw||"null");}catch(_){return true;}
    if(isMeaningfulRegisterDraft(draft)&&!shouldOfferRegisterDraft(draft))localStorage.setItem(REGISTER_OLDER_DRAFT_KEY,raw);
    return true;
  }catch(_){showFeedback("error","이전 작성 기록을 보관하지 못했습니다 · 입력을 유지하고 저장공간을 확인해주세요");return false;}
}
function olderRegisterDraftHtml(){
  const saved=readOlderRegisterDraft();if(!saved)return "";
  return `<details class="resource-management older-draft"><summary>이전 작성 기록</summary><div class="row-sub">${esc(fmtDateTime(saved.savedAt))} · ${esc(saved.title||"제목 없음")} · 최근 이전 기록 1개 보관</div><div class="btn-row"><button class="btn secondary compact" id="recoverOlderDraft" type="button">불러오기</button><button class="btn gray compact" id="discardOlderDraft" type="button">이전 기록 삭제</button></div></details>`;
}
async function recoverOlderRegisterDraft(){return runWorkflow("older-draft",async()=>{
  const saved=readOlderRegisterDraft();if(!saved)return false;
  const inputs=page==="register"?document.getElementById("recTitle"):null;
  if(inputs){captureRegisterDraft();if(isMeaningfulRegisterDraft(registerFormDraft)&&!await askConfirm("작성 내용 바꾸기","현재 입력 대신 이전 작성 기록을 불러올까요?","불러오기"))return false;}
  const missing=(saved.items||[]).some(item=>!itemOf(item.name)||!warehouses.includes(itemWarehouse(item,saved.warehouse)))||(saved.equipmentItems||[]).some(item=>!state.equipment.some(gear=>gear.id===item.id));
  if(missing){showFeedback("warning","이전 기록의 품목·보관장소가 변경되었습니다 · 현재 목록을 복원한 뒤 불러와주세요");return false;}
  applyRegisterDraft(JSON.parse(JSON.stringify(saved)));renderRegister();setHead();showFeedback("info","이전 작성 기록 불러옴 · 날짜·수량을 확인해주세요");return true;
});}
async function discardOlderRegisterDraft(){
  const saved=readOlderRegisterDraft();if(!saved||!await askConfirm("이전 작성 기록 삭제","이전 미완성 입력만 삭제합니다. 저장된 사건·이력은 유지됩니다.","삭제",true))return;
  if(JSON.stringify(readOlderRegisterDraft())!==JSON.stringify(saved)){showFeedback("warning","이전 기록이 바뀌었습니다 · 다시 확인해주세요");return;}
  try{localStorage.removeItem(REGISTER_OLDER_DRAFT_KEY);const raw=JSON.parse(localStorage.getItem(REGISTER_DRAFT_KEY)||"null");if(raw&&!shouldOfferRegisterDraft(raw))localStorage.removeItem(REGISTER_DRAFT_KEY);renderRegister();}catch(_){showFeedback("error","이전 기록을 삭제하지 못했습니다");}
}
function clearRegisterDraft(){clearTimeout(registerDraftTimer);if(!retainExpiredRegisterDraft())return;registerFormDraft=null;pendingRegisterDraft=null;try{localStorage.removeItem(REGISTER_DRAFT_KEY);}catch(_){}}
function captureRegisterDraft(){
  if(page!=="register")return;
  if(!retainExpiredRegisterDraft())return;
  const value=id=>document.getElementById(id)?.value||"";
  registerFormDraft={mode:registerMode,flow:registerFlow,type:value("recType"),manualBase:!!document.getElementById("recWarehouse")?.dataset?.manualPlace,warehouse:value("recWarehouse"),targetWarehouse:value("recTargetWarehouse"),date:value("recDate"),time:value("recTime"),title:value("recTitle"),locationType:value("recLocationType"),locationDetail:value("recLocationDetail"),memo:value("recMemo"),items:draftItems.map(item=>({...item})),equipmentItems:draftEquipmentItems.map(item=>({...item})),savedAt:new Date().toISOString()};
  if(!isMeaningfulRegisterDraft(registerFormDraft)){try{localStorage.removeItem(REGISTER_DRAFT_KEY);}catch(_){};registerFormDraft=null;return;}
  try{localStorage.setItem(REGISTER_DRAFT_KEY,JSON.stringify(registerFormDraft));}catch(error){console.warn("[Victor] 작성 중 기록 저장 실패",error);}
}
function scheduleRegisterDraft(){clearTimeout(registerDraftTimer);registerDraftTimer=setTimeout(captureRegisterDraft,700);}

function integerUnit(unit){ return ["개","대","세트"].includes(unit); }
function isDispersant(item){ return String(item?.cat || "").includes("유처리제") || String(item?.name || "").includes("유처리제"); }

function collapsedGroups(){state.ui=state.ui||{};state.ui.collapsedGroups=state.ui.collapsedGroups||{};return state.ui.collapsedGroups;}
function groupKey(scope,name){return `${scope}:${name}`;}
const searchGroupOverrides=new Map();
function groupedSection(scope,name,count,content,forceOpen=false){const collapsed=forceOpen?Boolean(searchGroupOverrides.get(groupKey(scope,name))):Boolean(collapsedGroups()[groupKey(scope,name)]),id=`group-${encodeURIComponent(groupKey(scope,name))}`;return `<section class="group-section ${collapsed?"collapsed":""}"><button class="group-heading ${scope==="history"?"history-group-heading":""}" data-search-group="${forceOpen}" data-group-toggle="${esc(groupKey(scope,name))}" aria-expanded="${!collapsed}" aria-controls="${esc(id)}" type="button"><span>${esc(name)} <small>${count}</small></span><span aria-hidden="true">${collapsed?"›":"⌄"}</span></button><div class="group-content" id="${esc(id)}">${content}</div></section>`;}
function bindGroupedSections(rerender){
  view.querySelectorAll("[data-group-toggle]").forEach(button=>button.addEventListener("click",()=>{
    const key=button.dataset.groupToggle,id=button.getAttribute("aria-controls"),oldHeight=document.getElementById(id)?.getBoundingClientRect().height||0;
    const next=button.getAttribute("aria-expanded")==="true";if(button.dataset.searchGroup==="true")searchGroupOverrides.set(key,next);else{collapsedGroups()[key]=next;save();}rerender();
    const content=document.getElementById(id);if(!content||motionReduced()||!content.animate)return;
    const collapsed=next;content.inert=collapsed;content.style.display="block";content.style.overflow="hidden";
    const height=collapsed?oldHeight:content.scrollHeight;
    const animation=content.animate(collapsed?[{height:`${height}px`,opacity:1},{height:"0px",opacity:0}]:[{height:"0px",opacity:.5},{height:`${height}px`,opacity:1}],{duration:180,easing:"cubic-bezier(.22,1,.36,1)"});
    const finish=()=>{content.style.display="";content.style.overflow="";};animation.finished.then(finish,finish);
  }));
  view.querySelectorAll("[data-groups-all]").forEach(button=>button.addEventListener("click",event=>{const keys=[...view.querySelectorAll("[data-group-toggle]")].map(toggle=>toggle.dataset.groupToggle),collapse=event.currentTarget.dataset.groupsAll==="collapse";keys.forEach(key=>{collapsedGroups()[key]=collapse;searchGroupOverrides.set(key,collapse);});save();rerender();}));
}
function groupToolbar(sortMode,scope){return `<div class="group-toolbar"><label>정렬<select data-group-sort="${scope}"><option value="name" ${sortMode==="name"?"selected":""}>이름순</option><option value="qty" ${sortMode==="qty"?"selected":""}>${(scope==="materials"||scope==="warehouse-material")?"단위별 수량순":"수량순"}</option><option value="recent" ${sortMode==="recent"?"selected":""}>최근 수정순</option></select></label><button class="btn gray compact" data-groups-all="expand" type="button">전체 펼치기</button><button class="btn gray compact" data-groups-all="collapse" type="button">전체 접기</button></div>`;}
function isTodayChanged(item){const raw=String(item.updatedAt||item.updated||"");if(/^\d{4}-\d{2}-\d{2}$/.test(raw))return raw===todayISO();const d=new Date(raw);return Number.isFinite(d.getTime())&&d.toDateString()===new Date().toDateString();}
function listedGearQty(item){return item.qty==null||String(item.qty).trim()===""||!Number.isFinite(Number(item.qty))?null:Number(item.qty);}
function gearQtyLabel(item){const qty=listedGearQty(item);return qty===null?"수량 미확인":qty+"대";}

function currentNavigationState(extra={}){
  const nav={page};
  if(page==="history"&&pendingFormRecordId)nav.recordId=pendingFormRecordId;
  else if(page==="history"&&history.state?.page===page&&history.state.recordId)nav.recordId=history.state.recordId;
  if(page==="equipmentDetail"&&view.dataset.equipmentId)nav.equipmentId=view.dataset.equipmentId;
  if(page==="warehouse"){
    nav.view=warehouseViewMode;
    if(selectedWarehouse){nav.warehouse=selectedWarehouse;nav.tab=warehouseTab;}
  }
  if(page==="register"){nav.mode=registerMode;nav.flow=registerFlow;}
  if(page==="memo"&&editingMemoId)nav.memoId=editingMemoId;
  return {...nav,...extra};
}

function showSnack(msg,type="info"){
  const s = document.getElementById("snackbar");
  if(!s) return;
  s.setAttribute("role",type==="error"?"alert":"status");
  s.setAttribute("aria-live",type==="error"?"assertive":"polite");
  s.textContent = msg;
  s.classList.remove("success","warning","error","info","undo");
  s.classList.add("show",type);
  clearTimeout(window.__snackTimer);
  window.__snackTimer = setTimeout(() => s.classList.remove("show"), 1800);
}

function restoreAppStateSnapshot(snapshot){
  state=restoreObjectInPlace(state,JSON.parse(snapshot));
  refreshGlobals(state);
}

function saveStateTransaction(beforeState,errorMessage="저장에 실패했습니다. 변경을 취소했어요. 저장공간을 확인해주세요",options={}){
  try{
    if(save(options)===false)throw new Error("저장 실패");
    return true;
  }catch(error){
    try{
      restoreAppStateSnapshot(beforeState);
    }catch(rollbackError){
      console.error("[Victor] 저장 실패 후 상태 복원 실패",rollbackError);
    }
    console.error("[Victor] 상태 저장 트랜잭션 실패",error);
    showFeedback("error",error.message?.includes("다른 창")?error.message:errorMessage);
    return false;
  }
}

function showUndoSnack(msg,stateSnapshot,onRestored,recordId=""){
  const expectedState=JSON.stringify(state);
  const snackbar=document.getElementById("snackbar"); if(!snackbar) return;
  snackbar.setAttribute("role","status");snackbar.setAttribute("aria-live","polite");
  snackbar.classList.remove("success","warning","error","info"); snackbar.classList.add("show","info","undo");
  snackbar.innerHTML=`<span>${esc(msg)}</span><button id="undoSnack" type="button">실행 취소</button>`;
  if(recordId){const link=document.createElement("button");link.type="button";link.textContent="기록 보기";link.onclick=()=>{snackbar.classList.remove("show");openDetail(recordId);};snackbar.append(link);}
  clearTimeout(window.__snackTimer);
  document.getElementById("undoSnack")?.addEventListener("click",()=>{
    if(JSON.stringify(state)!==expectedState||localStorage.getItem(KEY)!==lastDiskStateRaw){showFeedback("warning","이후 작업이 있어 바로 되돌릴 수 없습니다 · 이력에서 확인해주세요");return;}
    const beforeUndo=JSON.stringify(state);
    try{state=normalize(JSON.parse(stateSnapshot));}catch(error){showFeedback("error","되돌릴 자료를 읽지 못했습니다");return;}
    if(!saveStateTransaction(beforeUndo,"되돌리기 저장에 실패했습니다. 현재 자료는 그대로 유지됩니다"))return;
    snackbar.classList.remove("show"); snackbar.textContent=""; if(onRestored) onRestored(); showFeedback("success","방금 작업을 되돌렸습니다");
  });
  window.__snackTimer=setTimeout(()=>{snackbar.classList.remove("show"); snackbar.textContent="";},8000);
}

function showFeedback(type,msg){
  showSnack(msg,type);
}

function backupLabel(){
  if(!state.lastBackup) return "데이터 백업 · 아직 없음";
  const date = new Date(state.lastBackup);
  if(Number.isNaN(date.getTime())) return "데이터 백업";
  return `데이터 백업 · ${date.getMonth()+1}.${date.getDate()}`;
}

function updateBackupLabel(){
  const button = document.getElementById("backupBtn");
  if(button) button.textContent = backupLabel();
}

function scrollToTop(){
  cancelAnimationFrame(scrollRestoreFrame);scrollRestoreFrame=0;
  try{ window.scrollTo({top:0,left:0,behavior:"instant"}); }catch(e){ try{ window.scrollTo(0,0); }catch(_){} }
}

function updateBottomNav(){
  const more=document.getElementById("moreBtn");if(more)more.hidden=page!=="home";
  const activePage=page==="equipmentDetail"?"warehouse":page;
  document.querySelectorAll(".nav").forEach(button=>{const active=button.dataset.page===activePage;button.classList.toggle("active",active);if(active)button.setAttribute("aria-current","page");else button.removeAttribute("aria-current");});
}
let pageChangeAnimation=null;
let menuDismissAnimation=null;
function cancelMenuDismissal(){
  if(!menuDismissAnimation)return;
  menuDismissAnimation.cancel();
  if(pageChangeAnimation===menuDismissAnimation)pageChangeAnimation=null;
  menuDismissAnimation=null;
  view.style.transform="";view.classList.remove("dragging");
}
function animatePageChange(previous,next,{direction="forward",detail=false}={}){
  cancelMenuDismissal();
  pageChangeAnimation?.cancel();pageChangeAnimation=null;
  surfaceAnimations.get(view)?.cancel();
  view.style.transform="";view.classList.remove("dragging");
  if((previous===next&&!detail)||motionReduced()||typeof view.animate!=="function")return;
  const menu=next==="menu",tab=direction==="tab";
  const transform=menu?"translateY(20px)":`translateX(${direction==="back"?-12:12}px)`;
  // A transformed ancestor temporarily anchors fixed controls to the content.
  const fadeOnly=tab||(!menu&&view.querySelector("#saveRecord,.back,.sticky-action"));
  const frames=fadeOnly?[{opacity:.88},{opacity:1}]:[{opacity:.88,transform},{opacity:1,transform:"none"}];
  pageChangeAnimation=view.animate(frames,{duration:menu?210:tab?135:175,easing:"cubic-bezier(.2,.75,.25,1)"});
}

function pushNavigationState(nav){
  if(restoringNavigation) return;
  if(!nav.returnTo&&nav.page!=="home"){
    const previous=navigationPositions.get(history.state?.depth)||history.state;
    if(previous?.victor){const target={...previous};delete target.returnTo;nav={...nav,returnTo:target};}
  }
  try{navigationDepth=Number(history.state?.depth||0)+1;const entry={victor:true,...nav,depth:navigationDepth};window.history.pushState(entry, "");for(const depth of navigationPositions.keys())if(depth>=navigationDepth)navigationPositions.delete(depth);navigationPositions.set(navigationDepth,entry);}catch(e){}
}

function replaceNavigationState(nav){
  if(restoringNavigation) return;
  if(!nav.returnTo&&(nav.warehouse||nav.recordId||nav.equipmentId)&&history.state?.returnTo&&nav.page===history.state.page)nav={...nav,returnTo:history.state.returnTo};
  try{navigationDepth=Number(history.state?.depth||navigationDepth||0);const entry={victor:true,...nav,depth:navigationDepth};window.history.replaceState(entry, "");navigationPositions.set(navigationDepth,entry);}catch(e){}
}


function goBackInApp(fallback="home"){
  captureRegisterDraft();
  return protectNavigation(()=>{
    const current=history.state,target=current?.returnTo;
    if(target?.victor&&Number.isFinite(target.depth)&&target.depth<Number(current?.depth||0)){
      if(target.depth===current.depth-1){approvedBackTarget={depth:target.depth,page:target.page,fromDepth:current.depth};history.back();return;}
      const depth=current.depth,restored=restoreNavigation(target,{direction:"back"})||target;
      navigationDepth=depth;
      replaceNavigationState({...restored,depth});
      return;
    }
    setPage(fallback,{skipGuard:true});
  });
}

function setPage(next, options={}){
  captureMemoDraft();
  if(!options.skipGuard&&(next!==page||pendingFormDirty())){captureRegisterDraft();if(pendingFormDirty()||(page==="register"&&isMeaningfulRegisterDraft(registerFormDraft)))return protectNavigation(()=>setPage(next,{...options,skipGuard:true}));}
  pendingFormBaseline="";pendingFormRecordId="";
  const previousPage=page;
  rememberListPosition();
  if(options.resume&&previousPage!==next&&next!=="register"&&pagePositions.has(next)){
    const saved=pagePositions.get(next);
    // Reopen the storage tab at the top while keeping its last selected view/warehouse.
    const resumeState=next==="warehouse"?{...saved,scrollY:0}:saved;
    const restored={...(restoreNavigation(resumeState,{direction:"tab"})||resumeState)};
    if(!restored.warehouse&&!restored.recordId&&!restored.equipmentId&&!restored.memoId&&!["menu","technique"].includes(next))delete restored.returnTo;
    pushNavigationState(restored);return;
  }
  page = next;
  selectedWarehouse = null;
  editingId = null;
  if(next !== "register") registerMode = "normal";
  if(next === "warehouse") warehouseViewMode = "warehouses";
  if(next !== "memo") editingMemoId = null;
  updateBottomNav();
  render();
  animatePageChange(previousPage,next,{direction:options.resume?"tab":"forward"});
  scrollToTop();
  if(options.push !== false) pushNavigationState({page:next});
}

function setHead(){
  const more=document.getElementById("moreBtn");if(more)more.hidden=page!=="home";
  const h = document.getElementById("headTitle");
  const date = new Date().toLocaleDateString("ko-KR",{year:"numeric",month:"2-digit",day:"2-digit",weekday:"short"});
  if(page === "home") h.innerHTML = `<div class="logo-block"><div class="logo-main">VICTOR</div><div class="logo-sub">Marine Pollution Response</div><div class="logo-ko">방제자원 관리 시스템</div></div>`;
  if(page === "warehouse") h.innerHTML = `<div class="page-title">보관</div><div class="date">전체 보관 장소 ${warehouses.length}개</div>`;
  if(page === "register") h.innerHTML = `<div class="page-title">${registerMode === "quick" ? "긴급기록" : "등록"}</div><div class="date">${registerMode === "quick" ? "현장 사용량 임시 저장" : "평상시 출고·입고 기록"}</div>`;
  if(page === "history") h.innerHTML = `<div class="page-title">이력</div><div class="date">출고·입고·긴급기록</div>`;
  if(page === "memo") h.innerHTML = `<div class="page-title">메모</div><div class="date">일자별 메모 관리</div>`;
  if(page === "technique") h.innerHTML = `<div class="page-title">방제기술</div><div class="date">상황별 조치요령 초안</div>`;
  if(page === "menu") h.innerHTML = '<div class="page-title">메뉴</div>';
}
function render(){
  setHead();
  if(page === "home") renderHome();
  if(page === "warehouse") renderWarehouse();
  if(page === "register") renderRegister();
  if(page === "history") renderHistory();
  if(page === "memo") renderMemo();
  if(page === "technique") renderTechniqueInfo();
  if(page === "menu") renderMenuPage();
  scheduleInputVisibility();
}

function lowStockCount(){
  return catalog.filter(item=>materialShortages(item).length).length;
}

function getRecent(n=3){
  return [...state.records].sort(compareRecordTime).slice(0,n);
}

function recordRow(r){
  const cls = r.status === "pending" ? "red" : (r.type === "사고" ? "blue" : (String(r.type||"").includes("지급") ? "green" : "orange"));
  const statusText = r.stockReview&&r.status==="pending" ? "재고 확인 필요" : r.status === "pending" ? "진행중" : (r.type||"유형 미기록");
  const count=(r.items||[]).length+(r.equipmentItems||[]).length;
  const place=r.location?.detail || recordWarehouseText(r);
  return `<button class="list-row" data-detail="${r.id}" type="button">
    <div>
      <div><span class="badge ${cls}">${esc(statusText)}</span>${count?` <span class="mini-chip">${count}건</span>`:""}</div>
      <div class="row-title" style="margin-top:7px">${esc(r.title)}</div>
      <div class="row-sub">${fmtDate(r.date)} · ${esc(place)} · ${esc(summarizeItems(r.items,r.equipmentItems,r.flow))}</div>
    </div>
    <div class="chev">›</div>
  </button>`;
}

function pendingRecords(){
  return state.records.filter(r => r.status === "pending"&&!r.stockReview);
}

function doneRecords(){
  return state.records.filter(r => r.status !== "pending");
}


function totalByMatcher(matcher){
  return warehouses.reduce((sum,w) => {
    const bucket = state.stock[w] || {};
    return sum + catalog.filter(i => matcher(i)).reduce((a,i) => a + Number(bucket[i.name] || 0), 0);
  }, 0);
}

function totalStorageSummary(){
  const absorbent = totalByMatcher(i => i.unit==="kg"&&(i.cat.includes("유흡착재") || i.name.includes("흡착재") || i.name.includes("부착재")));
  const boom = totalByMatcher(i => i.unit==="m"&&(i.cat.includes("오일펜스") || i.name.includes("오일펜스")));
  const dispersant = totalByMatcher(i => i.unit==="L"&&(i.name.includes("유처리제") || i.cat.includes("유처리제")));
  return {absorbent, boom, dispersant};
}

function resourceOverview(){
  const materialKinds = catalog.filter(item=>warehouses.some(w=>Number(state.stock[w]?.[item.name]||0)>0)).length;
  const equipmentCount = (state.equipment||[]).reduce((sum,item)=>sum+Number(item.qty||0),0);
  const emptyWarehouses = warehouses.filter(name=>{
    const summary=warehouseSummary(name);
    return summary.materialCount===0 && summary.equipmentCount===0;
  }).length;
  return {warehouses:warehouses.length,materialKinds,equipmentCount,emptyWarehouses};
}

function summaryMetricHtml(quantity,unit){
  const number=Number(quantity||0),equivalent=unit==="L"&&number>0&&number%18===0?`${(number/18).toLocaleString("ko-KR")}캔`:"";
  return `<span class="summary-primary">${number.toLocaleString("ko-KR",{maximumSignificantDigits:16})}<span class="summary-unit">${esc(unit)}</span></span>${equivalent?`<span class="summary-equivalent">${equivalent}</span>`:""}`;
}
function storageSummaryCard(clickable=false){
  const s = totalStorageSummary();
  const o = resourceOverview();
  const tag = clickable ? "button" : "div";
  return `<${tag} class="summary-card${clickable ? " summary-link" : ""}" ${clickable ? 'id="homeStorageSummary" type="button"' : ""}>
    <div class="section-head mini-head"><div class="section-title">전체 보관량</div>${clickable?`<span class="mini-link">전체 보기 ›</span>`:""}</div>
    <div class="summary-grid">
      <div class="summary-pill"><div class="summary-label">흡착재</div><div class="summary-value">${summaryMetricHtml(s.absorbent,"kg")}</div></div>
      <div class="summary-pill"><div class="summary-label">오일펜스</div><div class="summary-value">${summaryMetricHtml(s.boom,"m")}</div></div>
      <div class="summary-pill"><div class="summary-label">유처리제</div><div class="summary-value">${summaryMetricHtml(s.dispersant,"L")}</div></div>
    </div>
    <div class="summary-subline summary-overview"><span>보관 ${o.warehouses}곳</span><span>자재 ${o.materialKinds}종</span><span>장비 ${o.equipmentCount}대</span>${o.emptyWarehouses?`<span>빈 곳 ${o.emptyWarehouses}</span>`:""}</div>
  </${tag}>`;
}

function ensureWarehouse(name,{persist=true}={}){
  name = String(name || "").trim();
  if(!safeInventoryKey(name)) return false;
  if(!state.warehouses.includes(name)){
    state.warehouses.push(name);
    state.stock[name] = {};
    state.catalog.forEach(i => state.stock[name][i.name] = 0);
    state.warehouseInfos[name] = {memo:"", updated:""};
    refreshGlobals(state);
    if(persist)save();
  }
  return true;
}

function ensureCatalogItem(item,{persist=true}={}){
  if(!item || !safeInventoryKey(item.name)) return false;
  if(!state.catalog.some(x => x.name === item.name)){
    state.catalog.push(item);
    state.warehouses.forEach(w => {
      if(!state.stock[w]) state.stock[w] = {};
      state.stock[w][item.name] = 0;
    });
    refreshGlobals(state);
    if(persist)save();
  }
  return true;
}

function itemWarehouse(item,fallback=""){return item?.warehouse||fallback||"";}

function stockAvailable(warehouse, items){
  const totals=new Map();
  (items||[]).forEach(item=>{const place=itemWarehouse(item,warehouse),key=`${place}\u0000${item.name}`,current=totals.get(key);totals.set(key,{place,name:item.name,qty:addQuantities(current?.qty,item.qty)});});
  return [...totals.values()].every(item => addQuantities(state.stock[item.place]?.[item.name],-item.qty)>=0);
}

function stockShortageMessage(warehouse,items){
  const totals=new Map();
  (items||[]).forEach(item=>{const place=itemWarehouse(item,warehouse),key=`${place}\u0000${item.name}`,current=totals.get(key);totals.set(key,{...item,place,qty:addQuantities(current?.qty,item.qty)});});
  const shortage = [...totals.values()].map(item=>({...item,lack:Math.max(0,addQuantities(item.qty,-Number(state.stock[item.place]?.[item.name]||0)))})).find(item=>item.lack>0);
  return shortage ? `${shortage.place} · ${shortage.name} ${materialQtyText(shortage.lack,shortage.unit,shortage)} 부족` : "재고가 부족합니다";
}

function recordStockIssues(record){
  const flow=record.pendingFlow||(record.status==="pending"&&["긴급","사고"].includes(record.flow)?"출고":record.flow),issues=[];
  if(["출고","이송"].includes(flow)){
    const totals=new Map();
    for(const item of record.items||[]){const place=itemWarehouse(item,record.warehouse),key=place+"\u0000"+item.name,current=totals.get(key);totals.set(key,{...item,place,qty:addQuantities(current?.qty,item.qty)});}
    for(const item of totals.values()){const available=Number(state.stock[item.place]?.[item.name]||0);if(item.qty>available)issues.push(`${item.place} · ${item.name} ${materialQtyText(item.qty-available,item.unit,item)} 부족`);}
  }
  const gearTotals=new Map();for(const item of record.equipmentItems||[])gearTotals.set(item.id,addQuantities(gearTotals.get(item.id),item.qty));
  for(const [id,qty] of gearTotals){const gear=state.equipment.find(item=>item.id===id);if(!gear||(flow!=="입고"&&qty>Number(gear.qty||0)))issues.push(`${gear?.name||(record.equipmentItems||[]).find(item=>item.id===id)?.name||"장비"} · 보유 수량 확인 필요`);}
  if(["출고","이송"].includes(flow)&&(record.equipmentItems||[]).length){const conflict=equipmentUseConflict(record.equipmentItems,record.id||"",{forTransfer:flow==="이송"});if(conflict)issues.push(conflict);}
  return issues;
}
function stockReviewRecords(){return state.records.filter(record=>record.status==="pending"&&(record.stockReview||recordStockIssues(record).length));}
function stockReviewNotice(record){const issues=recordStockIssues(record);return `<div class="stock-review-notice"><strong>${issues.length?"재고 확인 필요":"반영 준비됨"}</strong><div>기록은 저장되어 있습니다 · 현재 재고 미반영</div>${issues.length?`<ul>${issues.map(issue=>`<li>${esc(issue)}</li>`).join("")}</ul>`:"<div>수량·보관장소를 확인한 뒤 반영해주세요.</div>"}</div>`;}
function homeStockReviewHtml(){const records=stockReviewRecords(),ready=records.filter(r=>r.stockReview&&!recordStockIssues(r).length).length;return records.length?`<button class="stock-review-alert" id="homeStockReview" type="button"><span><strong>${[ready?"반영 가능 "+ready+"건":"",records.length>ready?"재고 확인 필요 "+(records.length-ready)+"건":""].filter(Boolean).join(" · ")}</strong><small>${ready?"담당자 확인 후 반영 · 현재 재고 유지":"기록을 확인하고 수량·보관장소 수정"}</small></span><span aria-hidden="true">›</span></button>`:"";}
function openStockReviewList(){
  const records=stockReviewRecords();openEntryModal(`${entryHeader("재고 반영 확인","기록 보관 중 · 재고 미반영")}<div class="list-card">${records.map(record=>`<button class="list-row" data-review-record="${esc(record.id)}" type="button"><div><div class="row-title">${esc(record.title)}</div><div class="row-sub">${esc(record.pendingFlow||record.flow)} · ${esc(recordStockIssues(record)[0]||"수정 완료 · 반영 확인 필요")}</div></div><span>›</span></button>`).join("")||'<div class="emptybox">확인할 기록이 없습니다.</div>'}</div>`);document.querySelectorAll("[data-review-record]").forEach(button=>button.onclick=()=>{closeEntryModal();openDetail(button.dataset.reviewRecord);});
}

function applyStock(warehouse, items, flow){
  items.forEach(it => {
    const place=itemWarehouse(it,warehouse);
    if(!state.stock[place]) state.stock[place] = {};
    if(!(it.name in state.stock[place])) state.stock[place][it.name] = 0;
    state.stock[place][it.name]=addQuantities(state.stock[place][it.name],(flow==="입고"?1:-1)*Number(it.qty||0));
  });
}

function stockChangeItems(warehouse, items, flow){
  const balances=new Map();
  return (items || []).map(item => {
    const place=itemWarehouse(item,warehouse);
    const key=place+"\u0000"+item.name;
    const before = balances.has(key)?balances.get(key):Number(state.stock[place]?.[item.name] || 0);
    const diff = flow === "입고" ? Number(item.qty || 0) : -Number(item.qty || 0);
    const after=addQuantities(before,diff);balances.set(key,after);
    return {...item,warehouse:place,before,after,diff};
  });
}

function reverseStock(warehouse, items, flow){
  items.forEach(it => {
    const place=itemWarehouse(it,warehouse);
    if(!state.stock[place]) state.stock[place] = {};
    if(!(it.name in state.stock[place])) state.stock[place][it.name] = 0;
    state.stock[place][it.name]=addQuantities(state.stock[place][it.name],(flow==="입고"?-1:1)*Number(it.qty||0));
  });
}

function equipmentTransferSnapshot(equipment){
  return equipment ? {
    cat:equipment.cat || "기타장비", name:equipment.name, spec:equipment.spec || equipment.detail || "", detail:equipment.detail || equipment.spec || "",
    model:equipment.model || "", memo:equipment.memo || equipment.etc || "", etc:equipment.etc || equipment.memo || "",
    battery:equipment.battery || "", fuel:equipment.fuel || "", status:equipment.status || "정상"
  } : null;
}

function matchingEquipmentAtPlace(snapshot,place,excludeId=""){
  if(!snapshot) return null;
  return (state.equipment || []).find(item=>item.id!==excludeId&&item.place===place&&item.name===snapshot.name&&String(item.spec||item.detail||"")===String(snapshot.spec||snapshot.detail||"")&&String(item.model||"")===String(snapshot.model||"")&&!equipmentServiceState(item).blocked&&!equipmentServiceState(item).unavailable);
}

function applyEquipmentTransfers(equipmentItems,fromWarehouse,toWarehouse){
  return (equipmentItems || []).map(entry=>{
    const equipment=state.equipment.find(item=>item.id===entry.id);
    if(!equipment) return entry;
    const currentQty=Math.max(0,Math.round(Number(equipment.qty || 0)));
    const qty=Math.min(currentQty,Math.max(1,Math.round(Number(entry.qty || 0))));
    const snapshot=equipmentTransferSnapshot(equipment);
    const moved={...entry,qty,fromPlace:equipment.place || fromWarehouse,toPlace:toWarehouse,sourceSnapshot:snapshot,beforeQty:currentQty};
    equipment.moves=equipment.moves || [];
    if(qty>=currentQty){
      equipment.moves.push({id:uid(),date:todayISO(),from:equipment.place || fromWarehouse,to:toWarehouse,memo:"이송 등록",createdAt:new Date().toISOString()});
      equipment.place=toWarehouse;
      equipment.updatedAt=new Date().toISOString();
      return {...moved,transferMode:"full",toEquipmentId:equipment.id,afterQty:0,targetBefore:0,targetAfter:qty};
    }
    const service=equipmentServiceState(equipment);if(service.blocked||service.unavailable)throw new Error("운용 불가 장비는 일부 이송 전 수량·상태를 분리해주세요");
    equipment.qty=currentQty-qty;
    equipment.updatedAt=new Date().toISOString();
    equipment.moves.push({id:uid(),date:todayISO(),from:equipment.place || fromWarehouse,to:toWarehouse,memo:`부분 이송 ${qty}대`,createdAt:new Date().toISOString()});
    let target=matchingEquipmentAtPlace(snapshot,toWarehouse,equipment.id);
    const targetBefore=Number(target?.qty || 0);
    if(target){
      target.qty=targetBefore+qty;
      target.updatedAt=new Date().toISOString();
    }else{
      target={id:uid(),...snapshot,qty,place:toWarehouse,photo:"",photos:[],maintenance:[],moves:[{id:uid(),date:todayISO(),from:equipment.place || fromWarehouse,to:toWarehouse,memo:`부분 이송 ${qty}대`,createdAt:new Date().toISOString()}],updatedAt:new Date().toISOString()};
      state.equipment.push(target);
    }
    return {...moved,transferMode:"partial",toEquipmentId:target.id,afterQty:equipment.qty,targetBefore,targetAfter:targetBefore+qty};
  });
}

function restoreEquipmentTransfer(entry){
  const qty=Math.max(0,Math.round(Number(entry.qty || 0)));
  const fromPlace=entry.fromPlace || entry.place || "";
  const toPlace=entry.toPlace || "";
  const snapshot=entry.sourceSnapshot || {cat:entry.cat || "기타장비",name:entry.name,spec:entry.spec || "",detail:entry.spec || "",model:entry.model || ""};
  const problem=equipmentTransferReversalProblem(entry,fromPlace);
  if(problem)throw new Error(problem);
  if(entry.transferMode==="full"){
    const moved=state.equipment.find(item=>item.id===(entry.toEquipmentId || entry.id));
    if(moved){
      // A later stock increase belongs to the destination; reverse only this transfer.
      if(moved.place!==toPlace||Number(moved.qty||0)<qty)throw new Error("이송 후 장비 위치·수량이 바뀌어 삭제할 수 없습니다");
      const extra=Number(moved.qty||0)-qty;
      if(extra>0)state.equipment.push({...equipmentTransferSnapshot(moved),id:uid(),qty:extra,place:toPlace,maintenance:[],moves:[],accessories:[],updatedAt:new Date().toISOString()});
      moved.qty=qty;
      moved.place=fromPlace;
      moved.updatedAt=new Date().toISOString();
    }
    return;
  }
  const target=state.equipment.find(item=>item.id===entry.toEquipmentId);
  if(!target||target.place!==toPlace||Number(target.qty||0)<qty)throw new Error("이송 후 장비가 변경되어 삭제할 수 없습니다");
  if(target){
    target.qty=Math.max(0,Number(target.qty || 0)-qty);
    target.updatedAt=new Date().toISOString();
    if(target.qty<=0) state.equipment=state.equipment.filter(item=>item.id!==target.id);
  }
  let source=state.equipment.find(item=>item.id===entry.id) || matchingEquipmentAtPlace(snapshot,fromPlace,entry.toEquipmentId);
  if(source){
    source.qty=Number(source.qty || 0)+qty;
    source.place=fromPlace;
    source.updatedAt=new Date().toISOString();
  }else{
    state.equipment.push({id:entry.id || uid(),...snapshot,qty,place:fromPlace,photo:"",photos:[],maintenance:[],moves:[],updatedAt:new Date().toISOString()});
  }
}

function createFlowRecord({flow,type,title,date,warehouse,memo,items,equipmentItems=[],checklist=[],targetWarehouse="",status="done",sourceId=null,quick=false,officialTitle=true,createdAt=null,appliedAt=null,location=null,evidence=null}){
  const time=document.getElementById("recTime")?.value||localTimeNow();
  return {
    id:uid(), flow, type, title, date, warehouse, memo, status, sourceId, quick, officialTitle,
    createdAt:createdAt || new Date().toISOString(), updatedAt:new Date().toISOString(), time, occurredAt:recordedAt(date,time), device:victorDeviceLabel(), appliedAt, targetWarehouse, checklist, location, evidence,
    items:items.map(x=>({...x})), equipmentItems:equipmentItems.map(x=>({...x}))
  };
}

function recentMemos(n=3){
  return [...state.memos].sort((a,b)=>(b.date+b.id).localeCompare(a.date+a.id)).slice(0,n);
}

function startHomeRegister(mode,flow="출고"){
  const saved=readRegisterDraft();
  pendingRegisterDraft=saved;
  registerFormDraft=null;
  draftItems = [];
  draftEquipmentItems = [];
  registerMode = mode;
  registerFlow = flow;
  page = "register";
  selectedWarehouse = null;
  editingId = null;
  updateBottomNav();
  render();
  pushNavigationState({page:"register",mode,flow});
}

function startResourceRegister(kind,item,flow,warehouse=""){
  if(!item || !["출고","입고"].includes(flow)) return;
  closeEntryModal();
  const selectedWarehouse=kind==="equipment"?(item.place||warehouse||warehouses[0]||""):(warehouse||warehouses.find(place=>Number(state.stock[place]?.[item.name]||0)>0)||warehouses[0]||"");
  const draft={mode:"normal",flow,type:types.includes(flow)?flow:"기타",warehouse:selectedWarehouse,targetWarehouse:"",date:todayISO(),title:`${item.name} ${flow}`,memo:"",locationType:"",locationDetail:"",items:[],equipmentItems:[]};
  if(kind==="material") draft.items=[{cat:item.cat,name:item.name,qty:"",unit:item.unit,kind:item.kind,warehouse:selectedWarehouse}];
  else draft.equipmentItems=[{id:item.id,name:item.name,cat:item.cat||"기타장비",qty:"",place:selectedWarehouse,spec:item.spec||item.detail||"",model:item.model||""}];
  applyRegisterDraft(draft);
  pendingRegisterDraft=null;
  setPage("register");
}

function homeActivityHtml(){
  if(homeActivityTab === "memo"){
    const memos = recentMemos(3);
    return memos.length ? memos.map(memo => `
      <button class="list-row" data-home-memo="${memo.id}" type="button">
        <div><div class="row-title">${esc(memo.title)}</div><div class="row-sub">${fmtDate(memo.date)} · ${esc((memo.body || "").slice(0,55))}</div></div><div class="chev">›</div>
      </button>`).join("") : `<div class="emptybox compact-empty-action">아직 메모가 없습니다.<button class="btn secondary compact" id="emptyMemoWrite" type="button">메모 쓰기</button></div>`;
  }
  const recent = getRecent(3);
  return recent.length ? recent.map(recordRow).join("") : `<div class="emptybox compact-empty-action">아직 기록이 없습니다.<button class="btn secondary compact" id="emptyRecordWrite" type="button">등록하기</button></div>`;
}

function readCloudShareMeta(){
  try{return JSON.parse(localStorage.getItem(CLOUD_SHARE_META_KEY)||"{}")||{};}catch(_){return {};}
}

function saveCloudShareMeta(patch){
  try{localStorage.setItem(CLOUD_SHARE_META_KEY,JSON.stringify({...readCloudShareMeta(),...patch}));return true;}catch(error){console.warn("[Victor] 클라우드 메타 저장 실패",error);return false;}
}

function scopedShareCheck(config,checkedAt=""){
  const scope=JSON.stringify([config.url,config.siteId]),key="victor_share_check_v1:"+scope;
  if(checkedAt){recentShareChecks.set(scope,checkedAt);try{localStorage.setItem(key,checkedAt);}catch{}return checkedAt;}
  let stored="";try{stored=localStorage.getItem(key)||"";}catch{}
  return [stored,recentShareChecks.get(scope)].filter(v=>v&&Number.isFinite(Date.parse(v))).sort((a,b)=>Date.parse(b)-Date.parse(a))[0]||"";
}

function readCloudUploadPinHash(){
  try{return localStorage.getItem(CLOUD_UPLOAD_PIN_HASH_KEY)||"";}catch(_){return "";}
}

function saveCloudUploadPinHash(hash){
  try{
    const value=String(hash||"");
    if(value)localStorage.setItem(CLOUD_UPLOAD_PIN_HASH_KEY,value);
    else localStorage.removeItem(CLOUD_UPLOAD_PIN_HASH_KEY);
  }catch(error){
    console.warn("[Victor] 올리기 PIN 저장 실패",error);
    showFeedback("error","PIN 설정을 저장하지 못했습니다");
  }
}

function currentCloudUploadPinHash(){
  return readCloudUploadPinHash() || readCloudShareMeta().uploadPinHash || "";
}

async function syncCloudUploadPinFromLatest(){
  if(currentCloudUploadPinHash()) return true;
  try{
    const snapshot=await fetchLatestCloudShareSnapshot();
    const pinHash=typeof snapshot?.uploadPinHash==="string"?snapshot.uploadPinHash:"";
    if(!pinHash) return false;
    saveCloudUploadPinHash(pinHash);
    saveCloudShareMeta({uploadPinHash:pinHash,uploadPinUpdatedAt:snapshot.uploadPinUpdatedAt || ""});
    return true;
  }catch(error){
    console.warn("[Victor] 클라우드 PIN 동기화 실패",error);
    return false;
  }
}

async function hashUploadPin(pin){
  const value=String(pin||"").trim();
  if(!/^\d{4}$/.test(value)) throw new Error("PIN은 숫자 4자리로 입력해주세요");
  const source=`victor-upload-pin:${value}`;
  if(window.crypto?.subtle && window.TextEncoder){
    const data=new TextEncoder().encode(source);
    const hash=await crypto.subtle.digest("SHA-256",data);
    return Array.from(new Uint8Array(hash)).map(v=>v.toString(16).padStart(2,"0")).join("");
  }
  let hash=2166136261;
  for(const ch of source){hash^=ch.charCodeAt(0);hash=Math.imul(hash,16777619);}
  return `fallback-${(hash>>>0).toString(16)}`;
}

async function verifyCloudUploadPin(pin){
  const hash=currentCloudUploadPinHash();
  if(!hash) return false;
  try{return await hashUploadPin(pin)===hash;}catch(_){return false;}
}

function bindPinNumberInput(id){
  const input=document.getElementById(id);
  if(!input)return;
  input.addEventListener("input",()=>{input.value=String(input.value||"").replace(/\D/g,"").slice(0,4);});
}

function victorDeviceId(){
  try{
    let id=localStorage.getItem(DEVICE_ID_KEY);
    if(!id){id=`dev-${Math.random().toString(36).slice(2,8)}-${Date.now().toString(36).slice(-4)}`;localStorage.setItem(DEVICE_ID_KEY,id);}
    return id;
  }catch(_){return "dev-local";}
}

function victorDeviceLabel(){
  const ua=navigator.userAgent||"";
  const kind=/iPhone|iPad/i.test(ua)?"iPhone/iPad":/Android/i.test(ua)?"Android":/Windows/i.test(ua)?"Windows PC":/Macintosh/i.test(ua)?"Mac":"기기";
  return `${kind} · ${victorDeviceId().slice(-4)}`;
}

function readCloudApplySafetyPoint(){
  try{return JSON.parse(localStorage.getItem(CLOUD_APPLY_SAFETY_KEY)||"null");}catch(_){return null;}
}

function createCloudApplySafetyPoint(snapshot){
  try{
    localStorage.setItem(CLOUD_APPLY_SAFETY_KEY,JSON.stringify({
      label:"공유자료 가져오기 전",
      shareHistory:Object.fromEntries(["lastAppliedAt","lastAppliedSource","lastAppliedCloudAt","lastAppliedDeviceName","lastAppliedFromDevice","shareBase"].map(k=>[k,readCloudShareMeta()[k]??null])),
      createdAt:new Date().toISOString(),
      cloudAt:snapshot?.cloudUpdatedAt || snapshot?.cloudSharedAt || snapshot?.createdAt || "",
      state:JSON.parse(JSON.stringify(state))
    }));
    return true;
  }catch(error){
    showFeedback("error","공유 적용 전 안전지점을 만들지 못했습니다");
    return false;
  }
}

async function restoreCloudApplySafetyPoint(){
  const point=readCloudApplySafetyPoint();
  if(!point?.state){showFeedback("info","되돌릴 공유 적용 내역이 없습니다");return;}
  if(!canRestoreGuardedPoint(point))return;
  if(!await askConfirm("공유 적용 되돌리기",`${fmtDateTime(point.createdAt)} 적용 전 상태로 되돌릴까요?`,"되돌리기",true))return;
  if(!canRestoreGuardedPoint(point))return;
  const beforeState=JSON.stringify(state);
  state=normalize(point.state);
  if(!saveStateTransaction(beforeState,"되돌리기 저장에 실패했습니다. 현재 자료는 그대로 유지됩니다"))return;
  localStorage.removeItem(CLOUD_APPLY_SAFETY_KEY);
  saveCloudShareMeta(point.shareHistory||{lastAppliedAt:null,lastAppliedSource:null,lastAppliedCloudAt:null,shareBase:null});
  refreshGlobals(state);
  page="home";
  updateBottomNav();
  render();
  scrollToTop();
  showFeedback("success","공유자료 가져오기를 되돌렸습니다");
}

function fmtDateTime(value){
  if(!value) return "없음";
  const text=String(value);
  if(/^\d{4}-\d{2}-\d{2}$/.test(text)) return fmtDate(text);
  const parts=koreaDateParts(text);
  if(!parts) return "없음";
  const today=koreaDateParts(new Date());
  const sameDay=today && parts.year===today.year && parts.month===today.month && parts.day===today.day;
  return `${sameDay?"오늘":`${Number(parts.month)}.${Number(parts.day)}`} ${parts.hour}:${parts.minute}`;
}

function fmtShareTime(value){
  const text=fmtDateTime(value);
  return text==="없음" ? "기록 없음" : text;
}

function cloudShareStatusHtml(){
  const meta=readCloudShareMeta();
  const upload=fmtShareTime(meta.lastUploadedAt);
  const applied=fmtShareTime(meta.lastAppliedAt);
  const safety=readCloudApplySafetyPoint();
  const undo=guardedPointStatus(safety);
  return `<div class="cloud-share-status"><span>올림 기록 ${esc(upload)}</span><span>가져옴 기록 ${esc(applied)}</span></div>${safety?`<button class="cloud-undo-btn" id="undoCloudApply" type="button" ${undo.allowed?"":"disabled"}>${undo.allowed?"방금 적용 되돌리기":esc(undo.label)}</button>`:""}`;
}

function cloudShareNoticeHtml(){
  if(!cloudShareNotice) return "";
  const summary=cloudShareNotice.summary || {};
  const tone=cloudShareNotice.kind==="new" ? "new" : "same";
  const text=cloudShareNotice.kind==="new" ? "새 공유자료 있음" : "공유 최신";
  return `<div class="cloud-notice ${tone}">
    <div><strong>${text}</strong><span>${esc(fmtDateTime(summary.date))}</span></div>
    ${cloudShareNotice.kind==="new"?`<button class="btn primary compact" id="applyCloudNotice" type="button">가져오기</button>`:`<button class="btn gray compact" id="checkCloudNotice" type="button">확인</button>`}
  </div>`;
}

function appIcon(name,className=""){
  const paths={
    share:'<path d="M4 8h15m-4-4 4 4-4 4"/><path d="M20 16H5m4-4-4 4 4 4"/>',
    siren:'<path d="M5 17h14l-1.1-7.1a5.95 5.95 0 0 0-11.8 0L5 17Z"/><path d="M3 20h18M12 2V1M4.6 4.1 3.5 3M19.4 4.1 20.5 3"/>',
    out:'<path d="M7 17 17 7M8 7h9v9"/>',in:'<path d="m7 7 10 10M8 17h9V8"/>',
    box:'<path d="m3.5 7 8.5-4 8.5 4v10L12 21l-8.5-4V7Z"/><path d="m3.5 7 8.5 4 8.5-4M12 11v10M8 5l8.5 4"/>',
    search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/>',
    vehicle:'<path d="M5 16.5h14l1-4.5-2-5H6l-2 5 1 4.5Z"/><path d="M4.5 12h15M7 16.5v2m10-2v2M7 8.5l-1 3.5m12-3.5 1 3.5"/>',
    vessel:'<path d="M3 15.5h18l-2.5 4h-13L3 15.5Z"/><path d="M7 15.5V9h8l3 6.5M10 9V6h5l2 3M4 21c1.5-1 2.8-1 4.2 0s2.8 1 4.3 0 2.8-1 4.2 0 2.8-1 4.3 0"/>',
    check:'<path d="m5 12.5 4.2 4.2L19 7"/>',
    note:'<path d="M6 3.5h8l4 4V20H6z"/><path d="M14 3.5V8h4M9 12h6M9 15h4"/><path d="m14.5 18.5 4.2-4.2 1.5 1.5-4.2 4.2-2 .5z"/>',
    warehouse:'<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/><path d="M3 10h18"/>',
    pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/>'
  };
  return `<span class="app-icon ${className}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]||paths.box}</svg></span>`;
}

function renderHome(){
  queueMicrotask(bindHomeWorkActions);
  queueMicrotask(bindBackupReminder);

  const openFolds=new Set([...view.querySelectorAll(".home-fold[open]")].map(el=>el.id));
  const recentCount = getRecent(3).length;
  const memoCount = recentMemos(3).length;
  view.innerHTML = `
    <section class="home-inventory">${storageSummaryCard(true)}
    <div class="home-inline-search">
      <input class="search" id="globalSearch" value="${esc(globalSearchQuery)}" placeholder="자재·장비·창고 찾기" aria-label="통합 찾기" autocomplete="off" enterkeyhint="search">
      <div id="globalSearchResults"></div>
    </div>
    </section>
    <button class="home-share-entry" id="homeShareResources" type="button">${appIcon("share")}<strong>자원연계</strong><small>보내기 · 받기</small><span class="share-entry-arrow" aria-hidden="true">›</span></button>
    <div class="home-quick card">
      <div class="section-title">바로 등록</div>
      <div class="home-quick-grid">
        <button class="quick-action emergency" id="homeQuickEmergency" type="button">${appIcon("siren","urgent-mark")}<strong>긴급기록</strong><small>사용량·메모</small></button>
        <button class="quick-action" id="homeQuickOut" type="button">${appIcon("out")}<strong>출고</strong><small>재고 차감</small></button>
        <button class="quick-action" id="homeQuickIn" type="button">${appIcon("in")}<strong>입고</strong><small>재고 증가</small></button>
      </div>
    </div>

    ${homeWorkSummaryHtml()}
    ${backupReminderHtml()}
    <details class="home-fold" id="homeToolsFold"><summary>자주 쓰는 기능</summary>
      <div class="home-tool-grid">
        <button id="homeAllResources" type="button">${appIcon("box")}<strong>자재·장비</strong><small>전체 현황</small></button>
        <button id="homeEquipmentRecord" type="button">${appIcon("search")}<strong>장비 조회</strong><small>관리·사용 이력</small></button>
        <button id="homeVehicleRecord" type="button">${appIcon("vehicle")}<strong>차량 기록</strong><small>주행거리</small></button>
        <button id="homeVesselRecord" type="button"><span class="home-line-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15.5h18l-2.5 4h-13L3 15.5Z"/><path d="M7 15.5V9h8l3 6.5M10 9V6h5l2 3M4 21c1.5-1 2.8-1 4.2 0s2.8 1 4.3 0 2.8-1 4.2 0 2.8 1 4.3 0"/></svg></span><strong>방제정 기록</strong><small>엔진·연료</small></button>
        <button id="homeMemoShortcut" type="button">${appIcon("note")}<strong>새 메모</strong><small>현장 참고</small></button>
      </div>
    </details>
    <details class="home-fold" id="homeActivityFold"><summary>이력·메모</summary><div class="section-head"><button class="link-btn" id="goActivityAll">전체보기 ›</button></div>
    <div class="activity-tabs"><button class="${homeActivityTab === "history" ? "active" : ""}" id="homeActivityHistory" type="button">이력</button><button class="${homeActivityTab === "memo" ? "active" : ""}" id="homeActivityMemo" type="button">메모</button></div>
    <div class="row-sub">최근 ${homeActivityTab==="memo"?memoCount:recentCount}건</div>
    ${homeActivityTab === "memo" ? `<button class="btn primary" id="homeNewMemo" type="button" style="width:100%;margin-bottom:10px">+ 새 메모 작성</button>` : ""}
    <div class="list-card">${homeActivityHtml()}</div></details>
  `;
  openFolds.forEach(id=>{const fold=document.getElementById(id);if(fold)fold.open=true;});
  const toolsFold=document.getElementById("homeToolsFold");try{toolsFold.open=sessionStorage.getItem("victor.home.tools.open")==="1"||openFolds.has("homeToolsFold");}catch(_){}toolsFold.ontoggle=()=>{if(toolsFold.isConnected)try{sessionStorage.setItem("victor.home.tools.open",toolsFold.open?"1":"0");}catch(_){}};
  const globalSearch=document.getElementById("globalSearch");
  globalSearch?.addEventListener("input", event => { globalSearchQuery=event.target.value; globalSearchLimit=8; renderGlobalSearchResults(); });
  globalSearch?.addEventListener("keydown",event=>{if(event.key!=="Enter"||event.isComposing||event.keyCode===229)return;event.preventDefault();const results=view.querySelectorAll("[data-global-kind]");if(results.length===1)results[0].click();else event.currentTarget.blur();});
  renderGlobalSearchResults();
  document.getElementById("homeQuickEmergency")?.addEventListener("click", () => startHomeRegister("quick"));
  document.getElementById("homeQuickOut")?.addEventListener("click", () => startHomeRegister("normal","출고"));
  document.getElementById("homeQuickIn")?.addEventListener("click", () => startHomeRegister("normal","입고"));
  document.getElementById("homeStorageSummary")?.addEventListener("click", () => openStorageView("materials"));
  document.getElementById("homeAllResources")?.addEventListener("click", () => openStorageView("materials"));
  document.getElementById("homeShareResources")?.addEventListener("click", openCloudShareActions);
  document.getElementById("homeStockReview")?.addEventListener("click",()=>{const rows=stockReviewRecords();if(rows.length===1&&rows[0].stockReview&&!recordStockIssues(rows[0]).length)openDetail(rows[0].id);else openStockReviewList();});

  document.getElementById("homeMemoShortcut")?.addEventListener("click", () => { editingMemoId=null; setPage("memo"); });
  document.getElementById("homeActivityHistory")?.addEventListener("click", () => { homeActivityTab="history"; renderHome(); });
  document.getElementById("homeActivityMemo")?.addEventListener("click", () => { homeActivityTab="memo"; renderHome(); });
  document.getElementById("goActivityAll")?.addEventListener("click", () => { if(homeActivityTab === "memo") setPage("memo"); else { resetHistoryFilters(); setPage("history"); } });
  document.getElementById("homeNewMemo")?.addEventListener("click", () => { editingMemoId=null; setPage("memo"); });
  document.getElementById("emptyRecordWrite")?.addEventListener("click", () => startHomeRegister("normal","출고"));
  document.getElementById("emptyMemoWrite")?.addEventListener("click", () => { editingMemoId=null; setPage("memo"); });
  view.querySelectorAll("[data-detail]").forEach(button => button.addEventListener("click", () => openDetail(button.dataset.detail)));
  view.querySelectorAll("[data-home-memo]").forEach(button => button.addEventListener("click", () => { editingMemoId=button.dataset.homeMemo; page="memo"; updateBottomNav(); render(); pushNavigationState({page:"memo",memoId:editingMemoId}); }));
  checkCloudShareNotice({silent:true});
}

function openStorageView(mode){
  page="warehouse";
  selectedWarehouse=null;
  warehouseViewMode=mode;
  updateBottomNav();
  render();
  scrollToTop();
  pushNavigationState({page:"warehouse",view:mode});
}

function globalSearchRows(){
  const query = globalSearchQuery.trim().toLowerCase();
  if(!query) return [];
  const rows = [],tokens=query.split(/\s+/),equipmentNames=new Map();
  for(const item of state.equipment||[])equipmentNames.set(item.name,(equipmentNames.get(item.name)||0)+1);
  const placeTexts=warehouses.map(w=>[w,(w+" "+placeLabel(w)).toLowerCase()]);
  warehouses.forEach(name => {
    const memo = state.warehouseInfos?.[name]?.memo || "";
    if(tokens.every(t=>[name,memo].join(" ").toLowerCase().includes(t))){
      const sum=warehouseSummary(name);
      rows.push({kind:"warehouse",id:name,title:name,sub:`창고 · 자재 ${sum.materialCount}종 · 장비 ${sum.equipmentCount}종`});
    }
  });
  catalog.forEach(item => {
    const itemText=[item.name,item.spec,item.memo,item.cat].join(" ").toLowerCase();
    const placeTokens=tokens.filter(t=>!itemText.includes(t));
    const scoped=placeTokens.length&&tokens.some(t=>itemText.includes(t))?placeTexts.filter(([,text])=>placeTokens.every(t=>text.includes(t))).map(([w])=>w):[];
    if(!placeTokens.length||scoped.length){
      const places=(scoped.length?scoped:warehouses).filter(w=>Number(state.stock[w]?.[item.name]||0)>0);
      if(item.archived&&!places.length)return;
      const total=(scoped.length?scoped:warehouses).reduce((sum,w)=>sum+Number(state.stock[w]?.[item.name]||0),0);
      rows.push({kind:"material",scope:scoped,id:item.name,title:item.name,sub:`자재 · ${item.spec || item.cat} · ${materialQtyText(total,item.unit,item)} · ${places.length?placeLabel(places[0])+(places.length>1?` 외 ${places.length-1}곳`:""):scoped.length?scoped.map(placeLabel).join(", "):"보유 창고 없음"}`});
    }
  });
  (state.equipment || []).forEach(item => {
    if(item.archived&&Number(item.qty||0)===0)return;
    const searchText=equipmentSearchText(item);
    if(tokens.every(t=>searchText.includes(t))) rows.push({kind:"equipment",exactNumber:String(item.managementNo||item.managementNumber||"").toLowerCase()===query,id:item.id,title:item.name,sub:`장비 · ${item.place || "보관 미지정"} · ${gearQtyLabel(item)}${(item.managementNo||item.managementNumber)&&equipmentNames.get(item.name)>1?` · 관리번호 ${item.managementNo||item.managementNumber}`:""}`});
  });
  return rows
    .map(row=>({...row,score:row.exactNumber?-1:row.title.toLowerCase()===query?0:row.title.toLowerCase().startsWith(query)?1:2}))
    .sort((a,b)=>a.score-b.score || a.title.localeCompare(b.title,"ko"));
}

function renderGlobalSearchResults(){
  const target = document.getElementById("globalSearchResults");
  if(!target) return;
  const rows = globalSearchRows();
  if(!globalSearchQuery.trim()){
    target.replaceChildren();
    return;
  }
  const shownRows=rows.slice(0,globalSearchLimit),remaining=rows.length-shownRows.length;
  const placesHtml=row=>{
    if(row.kind!=="material")return "";
    const it=itemOf(row.id),stock=w=>Number(state.stock[w]?.[row.id]||0),all=warehouses.filter(w=>stock(w)>0);
    const scoped=row.scope||[],other=all.filter(w=>!scoped.includes(w));
    if(scoped.length?scoped.length===1&&!other.length:all.length<2)return "";
    const line=w=>`<div class="row-sub">${esc(placeLabel(w))} · ${materialQtyText(stock(w),it.unit,it)}</div>`;
    return `<details class="search-places"><summary>창고별 수량</summary>${scoped.length?scoped.map(line).join("")+"<strong>다른 창고</strong>"+other.map(line).join(""):all.map(line).join("")}</details>`;
  };
  target.innerHTML = rows.length ? `<div class="global-search-hint">전체 ${rows.length}건 중 ${shownRows.length}건 표시 · 정확한 이름이 먼저 나옵니다.</div><div class="global-search-list">${shownRows.map(row => `<button class="list-row compact-search-row" data-global-kind="${row.kind}" data-global-id="${esc(row.id)}" type="button"><div><div class="row-title">${esc(row.title)} <span class="mini-chip">${row.kind==="warehouse"?"창고":row.kind==="material"?"자재":"장비"}</span></div><div class="row-sub">${esc(row.sub)}</div></div><div class="chev">›</div></button>${placesHtml(row)}`).join("")}</div>${rows.length>8?`<button class="btn secondary compact" id="toggleGlobalSearchResults" type="button" style="width:100%;margin-top:8px">${remaining?`${Math.min(8,remaining)}건 더 보기 · ${remaining}건 남음`:"간략히 보기"}</button>`:""}` : `<div class="global-search-hint">검색 결과가 없습니다. 이름 일부나 창고명으로 다시 찾아보세요.</div>`;
  document.getElementById("toggleGlobalSearchResults")?.addEventListener("click",()=>{const expanded=new Set([...target.querySelectorAll("details[open]")].map(e=>e.previousElementSibling?.dataset.globalId));globalSearchLimit=remaining?globalSearchLimit+8:8;renderGlobalSearchResults();target.querySelectorAll("details").forEach(e=>e.open=expanded.has(e.previousElementSibling?.dataset.globalId));});
  target.querySelectorAll("[data-global-kind]").forEach(button => button.addEventListener("click", () => {
    const kind = button.dataset.globalKind;
    const id = button.dataset.globalId;
    if(kind === "warehouse"){
      page="warehouse"; warehouseViewMode="warehouses"; selectedWarehouse=id; warehouseTab="material"; updateBottomNav(); render(); scrollToTop(); pushNavigationState({page:"warehouse",warehouse:id,tab:"material"});
    }else if(kind === "material"){
      page="warehouse"; warehouseViewMode="materials"; selectedWarehouse=null; updateBottomNav(); render(); scrollToTop(); openAllMaterialDetail(id); pushNavigationState({page:"warehouse",view:"materials"});
    }else openEquipment(id);
  }));
}

function warehouseSummary(w){
  const materialCount = catalog.filter(i => (state.stock[w]?.[i.name] || 0) > 0).length;
  const equipmentCount = (state.equipment || []).filter(item => item.place === w && Number(item.qty || 0) > 0).length;
  return {materialCount,equipmentCount};
}

function whIcon(){
  return appIcon("warehouse");
}

function warehouseViewSwitcher(){
  return `<div class="storage-view-switch-space"><div class="storage-view-switch">
    <button data-storage-view="warehouses" class="${warehouseViewMode === "warehouses" ? "active" : ""}" type="button">창고별 보기</button>
    <button data-storage-view="materials" class="${warehouseViewMode === "materials" ? "active" : ""}" type="button">전체 자재</button>
    <button data-storage-view="equipment" class="${warehouseViewMode === "equipment" ? "active" : ""}" type="button">전체 장비</button>
  </div></div>`;
}

function warehouseActions(place=""){
  return "";
}

function bindWarehouseActions(place=""){
  document.getElementById("transferMaterial")?.addEventListener("click", openMaterialTransferForm);
}

function bindWarehouseViewSwitcher(){
  view.querySelectorAll("[data-storage-view]").forEach(button => button.addEventListener("click", () => {
    resourceSelectionMode=false;
    selectedResources.clear();
    warehouseViewMode = button.dataset.storageView;
    selectedWarehouse = null;
    allResourceQuery = "";
    allResourceCategory = "all";
    allResourceWarehouse = "all";
    renderWarehouse();
    replaceNavigationState({page:"warehouse",view:warehouseViewMode});
  }));
}

function resourceFilterControls(categories,placeholder){
  return `<div class="resource-filters">
    <input class="search" id="allResourceSearch" value="${esc(allResourceQuery)}" placeholder="${esc(placeholder)}">
    <div class="history-filter-grid">
      <label>카테고리<select id="allResourceCategory"><option value="all">전체 카테고리</option>${categories.map(cat => `<option value="${esc(cat)}" ${allResourceCategory === cat ? "selected" : ""}>${esc(cat)}</option>`).join("")}</select></label>
      <label>보관창고<select id="allResourceWarehouse"><option value="all">전체 창고</option>${warehouses.map(name => `<option value="${esc(name)}" ${allResourceWarehouse === name ? "selected" : ""}>${esc(name)}</option>`).join("")}</select></label>
    </div><button class="btn secondary compact" id="clearResourceFilters" type="button" ${resourceFiltersActive()?"":"hidden"}>조건 지우기</button>
  </div>`;
}

function bindResourceFilters(renderList){
  const reset=document.getElementById("clearResourceFilters");
  reset?.addEventListener("click",()=>{allResourceQuery="";allResourceCategory="all";allResourceWarehouse="all";document.getElementById("allResourceSearch").value="";document.getElementById("allResourceCategory").value="all";document.getElementById("allResourceWarehouse").value="all";renderList();document.getElementById("allResourceSearch").dispatchEvent(new Event("input",{bubbles:true}));});
  const sync=()=>{if(reset)reset.hidden=!(document.getElementById("allResourceSearch")?.value.trim()||document.getElementById("allResourceCategory")?.value!=="all"||document.getElementById("allResourceWarehouse")?.value!=="all");};
  ["allResourceSearch","allResourceCategory","allResourceWarehouse"].forEach(id=>["input","change"].forEach(type=>document.getElementById(id)?.addEventListener(type,()=>queueMicrotask(sync))));
  document.getElementById("allResourceSearch")?.addEventListener("input", event => { allResourceQuery=event.target.value; renderList(); });
  document.getElementById("allResourceCategory")?.addEventListener("change", event => { allResourceCategory=event.target.value; renderList(); });
  document.getElementById("allResourceWarehouse")?.addEventListener("change", event => { allResourceWarehouse=event.target.value; renderList(); });
}

function bindResourceGroupControls(renderList){
  document.querySelector("[data-group-sort]")?.addEventListener("change",event=>{if(warehouseViewMode==="materials")materialSortMode=event.target.value;else equipmentSortMode=event.target.value;renderList();});
  document.getElementById("toggleResourceSelection")?.addEventListener("click",()=>{resourceSelectionMode=!resourceSelectionMode;if(!resourceSelectionMode)selectedResources.clear();renderWarehouse();});
  document.getElementById("manageCategories")?.addEventListener("click",()=>openCategoryManager(warehouseViewMode==="materials"?"material":"equipment"));
}

function createBulkSafetyPoint(label){try{if(!createSafetyPoint(label,state))return false;const copy=JSON.parse(JSON.stringify(state));if(copy.ui)delete copy.ui.bulkUndo;localStorage.setItem("victor_bulk_safety_0_19_0l",JSON.stringify({label,createdAt:new Date().toISOString(),state:copy}));return true;}catch(error){showFeedback("error","안전지점을 만들지 못했습니다");return false;}}
async function restoreBulkSafetyPoint(){closeMenu();try{const point=JSON.parse(localStorage.getItem("victor_bulk_safety_0_19_0l")||"null");if(!point?.state){showFeedback("info","되돌릴 대량변경이 없습니다");return;}if(!canRestoreGuardedPoint(point))return;if(!await askConfirm("대량변경 되돌리기",`${point.label} 이전 상태로 되돌릴까요?`,"되돌리기",true))return;if(!canRestoreGuardedPoint(point))return;const beforeState=JSON.stringify(state);state=normalize(point.state);if(!saveStateTransaction(beforeState,"되돌리기 저장에 실패했습니다. 현재 자료는 그대로 유지됩니다"))return;localStorage.removeItem("victor_bulk_safety_0_19_0l");showFeedback("success","대량변경을 되돌렸습니다");setPage("warehouse");}catch(error){showFeedback("error","안전지점을 복원하지 못했습니다");}}
function renderBulkResourceActions(){const target=document.getElementById("bulkResourceActions");if(!target)return;const count=selectedResources.size;target.innerHTML=resourceSelectionMode?`<div class="bulk-bar"><strong>${count}개 선택</strong><button class="btn secondary compact" id="bulkCategory" type="button" ${count?"":"disabled"}>분류 변경</button><button class="btn secondary compact" id="bulkMove" type="button" ${count?"":"disabled"}>창고 이동</button></div>`:"";document.getElementById("bulkCategory")?.addEventListener("click",openBulkCategoryChange);document.getElementById("bulkMove")?.addEventListener("click",openBulkMove);}

function openBulkCategoryChange(){const material=[...selectedResources].some(key=>key.startsWith("material:")),options=material?cats:equipmentCategories;openEntryModal(`${entryHeader("선택 항목 분류 변경",`${selectedResources.size}개 항목`)}<div class="form"><label>새 분류<select id="bulkCategoryTarget">${options.map(cat=>`<option>${esc(cat)}</option>`).join("")}</select></label><button class="btn primary" id="applyBulkCategory" type="button">변경</button></div>`);document.getElementById("applyBulkCategory")?.addEventListener("click",async()=>{const target=document.getElementById("bulkCategoryTarget").value;if(!await askConfirm("분류 변경",`${selectedResources.size}개 항목을 ${target}(으)로 변경할까요?`,"변경"))return;if(!createBulkSafetyPoint("분류 일괄 변경"))return;selectedResources.forEach(key=>{const [kind,id]=splitResourceKey(key);if(kind==="material"){const item=itemOf(id);if(item){item.cat=target;item.updatedAt=new Date().toISOString();state.records.forEach(record=>(record.items||[]).forEach(entry=>{if(entry.name===id)entry.cat=target;}));}}else{const item=state.equipment.find(row=>row.id===id);if(item){item.cat=target;item.updatedAt=new Date().toISOString();}}});save();finishGuardedSafetyPoint("victor_bulk_safety_0_19_0l");selectedResources.clear();resourceSelectionMode=false;closeEntryModal();showFeedback("success","분류 변경 완료");renderWarehouse();});}

function openBulkMove(){openEntryModal(`${entryHeader("선택 항목 창고 이동",`${selectedResources.size}개 항목`)}<div class="form"><label>출발 창고<select id="bulkMoveFrom">${warehouses.map(name=>`<option>${esc(name)}</option>`).join("")}</select></label><label>도착 창고<select id="bulkMoveTo">${warehouses.map((name,index)=>`<option ${index===1?"selected":""}>${esc(name)}</option>`).join("")}</select></label><div class="callout">자재는 출발 창고의 현재 수량 전부를 이동하고, 장비는 보관창고를 변경합니다.</div><button class="btn primary" id="applyBulkMove" type="button">이동</button></div>`);document.getElementById("applyBulkMove").onclick=()=>runWorkflow("bulk-move",commitBulkMove);}
async function commitBulkMove(){
  const from=document.getElementById("bulkMoveFrom").value,to=document.getElementById("bulkMoveTo").value;
  if(from===to||![from,to].every(w=>warehouses.includes(w)))return showFeedback("error","서로 다른 출발·도착 창고를 선택해주세요");
  const beforeState=JSON.stringify(state),items=[],equipment=[];
  for(const key of selectedResources){
    const [kind,id]=splitResourceKey(key);
    if(kind==="material"){
      const item=itemOf(id),qty=Number(state.stock[from]?.[id]||0),targetBefore=Number(state.stock[to]?.[id]||0),targetAfter=addQuantities(targetBefore,qty);
      if(!item||qty<=0||[qty,targetBefore,targetAfter].some(v=>finiteQuantity(v,item.unit)===null))return showFeedback("error",id+" · 출발 재고 또는 도착 수량을 확인해주세요");
      items.push({name:id,cat:item.cat,unit:item.unit,kind:item.kind,warehouse:from,targetWarehouse:to,qty,before:qty,after:0,diff:-qty,targetBefore,targetAfter,targetDiff:qty});
    }else{
      const gear=state.equipment.find(g=>g.id===id);
      if(!gear||gear.place!==from||!Number.isSafeInteger(gear.qty)||gear.qty<=0)return showFeedback("error",(gear?.name||"장비")+" · 출발 창고 또는 보유 수량을 확인해주세요");
      equipment.push({id,name:gear.name,qty:gear.qty,place:from});
    }
  }
  if(!items.length&&!equipment.length)return showFeedback("info","이동할 자원을 선택해주세요");
  const conflict=equipmentUseConflict(equipment,"",{forTransfer:true});
  if(conflict)return showFeedback("error",conflict);
  if(!await askConfirm("일괄 이동",from+" → "+to+" · "+(items.length+equipment.length)+"개 항목을 이동할까요?","이동"))return;
  if(JSON.stringify(state)!==beforeState)return showFeedback("warning","확인 중 자료가 변경되었습니다 · 다시 확인해주세요");
  if(!createBulkSafetyPoint("선택 항목 창고 이동"))return;
  try{
    const moved=applyEquipmentTransfers(equipment,from,to);
    for(const i of items){state.stock[from][i.name]=0;state.stock[to][i.name]=i.targetAfter;itemOf(i.name).updatedAt=new Date().toISOString();}
    state.records.push(createFlowRecord({flow:"이송",type:"이송",warehouse:from,targetWarehouse:to,date:todayISO(),title:"선택 항목 일괄 이동",memo:"",items,equipmentItems:moved}));
    if(!saveStateTransaction(beforeState,"이동 저장 실패 · 기존 재고를 유지합니다"))return;
  }catch(error){restoreAppStateSnapshot(beforeState);showFeedback("error","이동 실패 · 기존 재고를 유지합니다");return;}
  finishGuardedSafetyPoint("victor_bulk_safety_0_19_0l");selectedResources.clear();resourceSelectionMode=false;closeEntryModal();renderWarehouse();showFeedback("success","일괄 이동 완료");
}

function openCategoryManager(kind){
  const list=kind==="material"?cats:equipmentCategories;
  openEntryModal(`${entryHeader("분류명 변경·병합",kind==="material"?"자재 분류":"장비 분류")}<div class="form"><label>기존 분류<select id="categorySource">${list.map(cat=>`<option>${esc(cat)}</option>`).join("")}</select></label><label>새 분류명 또는 병합할 분류<input id="categoryTarget" placeholder="새 분류명"></label><div class="callout" id="categoryImpact"></div><button class="btn primary" id="applyCategoryRename" type="button">변경·병합</button></div>`);
  const update=()=>{const source=document.getElementById("categorySource").value,count=kind==="material"?catalog.filter(item=>item.cat===source).length:state.equipment.filter(item=>item.cat===source).length;document.getElementById("categoryImpact").textContent=`${source}에 포함된 ${count}개 항목과 연결된 과거 이력의 분류명이 함께 변경됩니다.`;};
  update();document.getElementById("categorySource").onchange=update;
  document.getElementById("applyCategoryRename").onclick=async()=>{const source=document.getElementById("categorySource").value,target=document.getElementById("categoryTarget").value.trim();if(!target){showFeedback("error","새 분류명을 입력해주세요");return;}if(source===target){showFeedback("info","같은 분류명입니다");return;}if(!await askConfirm("분류 변경",`${source}를 ${target}(으)로 변경하거나 병합할까요?`,"변경"))return;if(!createBulkSafetyPoint("분류명 변경·병합"))return;if(kind==="material"){catalog.filter(item=>item.cat===source).forEach(item=>{item.cat=target;item.updatedAt=new Date().toISOString();});state.records.forEach(record=>(record.items||[]).forEach(entry=>{if(entry.cat===source)entry.cat=target;}));}else{state.equipment.filter(item=>item.cat===source).forEach(item=>{item.cat=target;item.updatedAt=new Date().toISOString();});state.records.forEach(r=>(r.equipmentItems||[]).forEach(i=>{if(i.cat===source)i.cat=target;}));state.equipmentCategories=equipmentCategories.filter(c=>c!==source);if(!state.equipmentCategories.includes(target))state.equipmentCategories.push(target);}save();finishGuardedSafetyPoint("victor_bulk_safety_0_19_0l");closeEntryModal();showFeedback("success","분류 변경 완료");renderWarehouse();};
}

function renderAllMaterialsView(){
  queueMicrotask(()=>attachResourceTools());
  state.ui=state.ui||{};
  return `${resourceFilterControls(cats,"자재명·규격·메모 검색")}<div class="resource-view-options"><button class="btn gray compact" id="toggleAllMaterialZero" type="button" aria-pressed="${Boolean(state.ui.showZeroStockInAllMaterials)}">${state.ui.showZeroStockInAllMaterials?"0재고 숨기기":"0재고 품목 보기"}</button><span>보유 수량이 없는 품목은 기본 숨김</span></div>${groupToolbar(materialSortMode,"materials")}<div class="btn-row"><button class="btn secondary compact" id="toggleResourceSelection" type="button">${resourceSelectionMode?"선택 종료":"선택 모드"}</button><button class="btn secondary compact" id="manageCategories" type="button">분류 관리</button></div><div class="filter-result resource-result" id="allMaterialCount"></div><div id="allMaterialList"></div><div id="bulkResourceActions"></div>`;
}

function renderAllMaterialList(){
  const target = document.getElementById("allMaterialList");
  if(!target) return;
  const query = allResourceQuery.trim().toLowerCase();
  const selectedWarehouses = allResourceWarehouse === "all" ? warehouses : [allResourceWarehouse];
  let rows = catalog.filter(item => {
    if(item.archived&&!warehouses.some(place=>Number(state.stock[place]?.[item.name]||0)>0))return false;
    if(allResourceCategory !== "all" && item.cat !== allResourceCategory) return false;
    return !query || [item.name,item.spec,item.memo,item.cat,...selectedWarehouses.filter(place=>Number(state.stock[place]?.[item.name]||0)>0).map(placeLabel)].join(" ").toLowerCase().includes(query);
  }).map(item => {
    const total = selectedWarehouses.reduce((sum,name) => sum + Number(state.stock[name]?.[item.name] || 0),0);
    const locations = selectedWarehouses.filter(name => Number(state.stock[name]?.[item.name] || 0) > 0);
    return {...item,total,locations};
  });
  rows.sort((a,b)=>materialSortMode==="qty"?(String(a.unit||"").localeCompare(String(b.unit||""),"ko")||b.total-a.total):materialSortMode==="recent"?String(b.updatedAt||"").localeCompare(String(a.updatedAt||"")):a.name.localeCompare(b.name,"ko"));
  const zeroCount=rows.filter(item=>Number(item.total||0)===0).length,showZero=Boolean(state.ui?.showZeroStockInAllMaterials),visibleRows=showZero?rows:rows.filter(item=>Number(item.total||0)>0);
  const totals=new Map();
  for(const item of visibleRows){if(item.total!==0){const unit=item.unit||"단위 미지정";totals.set(unit,addQuantities(totals.get(unit)||0,item.total));}}
  const quantityText=[...totals].map(([unit,qty])=>qty.toLocaleString("ko-KR")+" "+unit).join(" · ");
  document.getElementById("allMaterialCount").textContent = `검색 결과 ${visibleRows.length}종${quantityText?" · 총 "+quantityText:""}${zeroCount?` · 0재고 ${zeroCount}종 ${showZero?"포함":"숨김"}`:""}`;
  const zeroToggle=document.getElementById("toggleAllMaterialZero");if(zeroToggle){zeroToggle.textContent=showZero?"0재고 숨기기":"0재고 품목 보기";zeroToggle.setAttribute("aria-pressed",String(showZero));zeroToggle.hidden=!showZero&&!zeroCount;}
  const forceOpen=Boolean(query);target.innerHTML=visibleRows.length?cats.map(cat=>{const grouped=visibleRows.filter(item=>item.cat===cat);if(!grouped.length)return "";const content=grouped.map(item=>`<div class="list-row ${item.total===0?"zero-stock":""}">${resourceSelectionMode?`<input class="resource-check" data-select-material="${esc(item.name)}" type="checkbox" ${selectedResources.has(`material:${item.name}`)?"checked":""}>`:""}<button class="row-main" data-all-material="${esc(item.name)}" type="button"><div><div class="row-title">${esc(item.name)} ${stockBadge(item,selectedWarehouses.length===1?selectedWarehouses[0]:"")}${isTodayChanged(item)?` <span class="today-chip">오늘 수정</span>`:""}</div><div class="row-sub">${item.spec?esc(item.spec)+" · ":""}${item.locations.length?esc(item.locations.slice(0,2).map(placeLabel).join(", "))+(item.locations.length>2?` 외 ${item.locations.length-2}곳`:""):selectedWarehouses.length<warehouses.length?"선택한 창고에 없음":"보유 창고 없음"}</div></div><div class="stock-qty">${materialQtyText(item.total,item.unit,item)}</div></button></div>`).join("");return groupedSection("materials",cat,`${grouped.length}종`,content,forceOpen);}).join(""):`<div class="emptybox resource-empty">${zeroCount&&!showZero?"보유 수량이 있는 품목이 없습니다. 0재고 품목 보기를 켜면 전체 목록을 볼 수 있습니다.":"검색 결과가 없습니다."}${resourceFiltersActive()?`<button class="btn secondary compact" data-clear-empty-filter type="button">검색 조건 지우기</button>`:""}</div>`;
  target.querySelector("[data-clear-empty-filter]")?.addEventListener("click",()=>document.getElementById("clearResourceFilters")?.click());
  bindGroupedSections(renderAllMaterialList);target.querySelectorAll("[data-all-material]").forEach(button=>button.addEventListener("click",()=>{if(!resourceSelectionMode)openAllMaterialDetail(button.dataset.allMaterial);}));target.querySelectorAll("[data-select-material]").forEach(input=>input.addEventListener("change",()=>{const key=`material:${input.dataset.selectMaterial}`;input.checked?selectedResources.add(key):selectedResources.delete(key);renderBulkResourceActions();}));renderBulkResourceActions();
}

function openAllMaterialDetail(name,full=false){
  const item = itemOf(name);
  if(!item) return;
  queueMicrotask(()=>{const button=document.getElementById("deleteMaterial");if(!button||document.getElementById("archiveResource")||document.getElementById("entryDialog").dataset.materialName!==name)return;button.insertAdjacentHTML("beforebegin",archiveButtonHtml("material",item));bindArchiveResource("material",item.name,()=>openAllMaterialDetail(item.name));});
  const timeline=[...state.records].flatMap(record=>(record.items||[]).filter(entry=>entry.name===name).map(entry=>({...record,timelineItem:entry}))).sort((a,b)=>(b.date+b.createdAt).localeCompare(a.date+a.createdAt));
  const qtyAt=w=>Number(state.stock[w]?.[name]||0),places=[...warehouses].sort((a,b)=>qtyAt(b)-qtyAt(a)),emptyPlaces=places.filter(w=>qtyAt(w)===0);
  openEntryModal(`
    ${entryHeader(item.name,"전체 자재 상세")}
    <div class="card compact-card"><div class="row-sub">카테고리</div><div class="row-title">${esc(item.cat)} ${stockBadge(item)}</div><div class="row-sub">규격 ${esc(item.spec || "없음")} · 단위 ${esc(item.unit)}</div>${lastOutgoingHtml(item.name)}${item.memo ? `<div class="callout" style="margin-top:10px">${esc(item.memo)}</div>` : ""}</div>
    <div class="list-card">${(()=>{const row=name=>{const quantity=qtyAt(name);return `<div class="list-row material-location-row"><button class="row-main" data-material-warehouse="${esc(name)}" type="button"><div><div class="row-title">${esc(name)}</div><div class="row-sub">보관장소 상세 보기</div></div><div class="stock-qty">${materialQtyText(quantity,item.unit,item)}</div></button><div class="btn-row"><button class="btn secondary compact" data-material-flow="출고" data-material-place="${esc(name)}" type="button" >출고</button><button class="btn secondary compact" data-material-flow="입고" data-material-place="${esc(name)}" type="button">입고</button></div></div>`;};return places.filter(w=>qtyAt(w)!==0).map(row).join("")+(emptyPlaces.length?`<details><summary>재고 없는 창고 ${emptyPlaces.length}곳</summary>${emptyPlaces.map(row).join("")}</details>`:"");})()}</div>
    <button class="btn secondary" id="editMaterialInfo" type="button" style="width:100%;margin-top:10px">자재 정보·분류 수정</button><div class="card"><div class="section-title">재고 변동 타임라인</div>${(full?timeline:timeline.slice(0,20)).map(record=>{const entry=record.timelineItem,sign=record.flow==="입고"?"+":record.flow==="출고"||record.flow==="긴급"?"-":"";return `<button type="button" class="stock-line" data-origin-record="${esc(record.id)}"><div><div class="stock-name">${fmtDate(record.date)} · ${esc(record.title)}</div><div class="stock-spec">${esc(itemWarehouse(entry,record.warehouse)||"창고 미지정")} · ${esc(record.flow)}</div></div><div class="stock-qty">${pendingBalanceText(entry)||`${sign}${materialQtyText(entry.qty,entry.unit,entry)}`}</div></button>`;}).join("")||`<div class="emptybox">변동 이력이 없습니다.</div>`}${!full&&timeline.length>20?`<button type="button" id="materialMoreHistory" class="btn secondary">이 품목 이력 전체 ${timeline.length}건 보기</button>`:""}</div><button class="btn danger" id="deleteMaterial" type="button" style="width:100%">자재를 임시 보관함으로 이동</button>`);
  document.querySelectorAll("[data-material-warehouse]").forEach(button => button.addEventListener("click", () => { closeEntryModal(); warehouseViewMode="warehouses"; selectedWarehouse=button.dataset.materialWarehouse; warehouseTab="material"; renderWarehouse(); pushNavigationState({page:"warehouse",warehouse:selectedWarehouse,tab:"material"}); }));
  document.querySelectorAll("[data-material-flow]").forEach(button=>{button.disabled=false;button.addEventListener("click",()=>startResourceRegister("material",item,button.dataset.materialFlow,button.dataset.materialPlace));});
  document.getElementById("entryDialog").dataset.materialName=name;
  const dialog=document.getElementById("entryDialog");
  dialog.querySelector("#materialMoreHistory")?.addEventListener("click",()=>{const y=dialog.scrollTop;openAllMaterialDetail(name,true);dialog.scrollTop=y;});
  dialog.querySelectorAll("[data-origin-record]").forEach(b=>b.onclick=()=>{const depth=navigationDepth,y=dialog.scrollTop;closeEntryModal();openDetail(b.dataset.originRecord);const nav=navigationPositions.get(depth);if(nav)navigationPositions.set(depth,{...nav,materialReturn:{name,y,full}});});
  document.getElementById("editMaterialInfo")?.addEventListener("click",()=>openMaterialInfoForm(item.name));
  const deleteButton=document.getElementById("deleteMaterial");
  if(deleteButton){deleteButton.textContent="자재 삭제";deleteButton.addEventListener("click",()=>deleteManagedResource("material",item.name));}
}


function renderAllEquipmentView(){
  queueMicrotask(()=>attachResourceTools(true));
  return `${resourceFilterControls(equipmentCategories,"장비명·규격·모델명·메모·창고 검색")}${groupToolbar(equipmentSortMode,"equipment")}<div class="btn-row"><button class="btn secondary compact" id="toggleResourceSelection" type="button">${resourceSelectionMode?"선택 종료":"선택 모드"}</button><button class="btn secondary compact" id="manageCategories" type="button">분류 관리</button></div><div class="filter-result resource-result" id="allEquipmentCount"></div><div id="allEquipmentList"></div><div id="bulkResourceActions"></div>`;
}

function equipmentSearchText(item){
  return [item.name,item.spec,item.model,item.memo,item.place,placeLabel(item.place),item.managementNo,item.managementNumber,item.cat,item.detail,item.etc,item.battery,item.fuel].join(" ").toLowerCase();
}

function renderAllEquipmentList(){
  queueMicrotask(attachEquipmentAvailabilityRows);
  const target = document.getElementById("allEquipmentList");
  if(!target) return;
  const query = allResourceQuery.trim().toLowerCase();
  const rows = (state.equipment || []).filter(item => {
    if(item.archived&&Number(item.qty||0)===0)return false;
    if(allResourceCategory !== "all" && item.cat !== allResourceCategory) return false;
    if(allResourceWarehouse !== "all" && item.place !== allResourceWarehouse) return false;
    return !query || equipmentSearchText(item).includes(query);
  }).sort((a,b)=>equipmentSortMode==="qty"?((listedGearQty(b)??-Infinity)-(listedGearQty(a)??-Infinity)||a.name.localeCompare(b.name,"ko")):equipmentSortMode==="recent"?String(b.updatedAt||"").localeCompare(String(a.updatedAt||"")):a.name.localeCompare(b.name,"ko"));
  const equipmentQtyTotal=rows.reduce((sum,item)=>sum+(listedGearQty(item)??0),0);
  const equipmentPlaceCount=new Set(rows.map(item=>item.place||"보관 미지정")).size;
  const unknown=rows.filter(i=>listedGearQty(i)===null).length;
  document.getElementById("allEquipmentCount").textContent = [`검색 결과 ${rows.length}건`,rows.length>unknown?`${unknown?"확인된 수량":"총"} ${equipmentQtyTotal}대`:"",unknown?`수량 미확인 ${unknown}건`:"",`${equipmentPlaceCount}곳`].filter(Boolean).join(" · ");
  const forceOpen=Boolean(query);target.innerHTML=rows.length?equipmentCategories.map(cat=>{const grouped=rows.filter(item=>(item.cat||"기타장비")===cat);if(!grouped.length)return "";const content=grouped.map(item=>`<div class="list-row ${listedGearQty(item)===0?"zero-stock":""}">${resourceSelectionMode?`<input class="resource-check" data-select-equipment="${item.id}" type="checkbox" ${selectedResources.has(`equipment:${item.id}`)?"checked":""}>`:""}<button class="row-main" data-all-equipment="${item.id}" type="button"><div><div class="row-title">${esc(item.name)}${item.managementNo||item.managementNumber?rows.some(x=>x!==item&&x.name===item.name)?` <small>${esc(item.managementNo||item.managementNumber)}</small>`:"":""}${isTodayChanged(item)?` <span class="today-chip">오늘 수정</span>`:""}</div><div class="row-sub">${esc(item.spec||item.detail||item.model||"규격 없음")} · ${esc(item.place||"보관 미지정")}${item.memo||item.etc?" · "+esc(item.memo||item.etc):""}</div></div><div class="stock-qty">${gearQtyLabel(item)}</div></button></div>`).join("");return groupedSection("equipment",cat,`${grouped.length}건`,content,forceOpen);}).join(""):`<div class="emptybox resource-empty">검색 결과가 없습니다.${resourceFiltersActive()?`<button class="btn secondary compact" data-clear-empty-filter type="button">검색 조건 지우기</button>`:""}</div>`;
  target.querySelector("[data-clear-empty-filter]")?.addEventListener("click",()=>document.getElementById("clearResourceFilters")?.click());
  bindGroupedSections(renderAllEquipmentList);target.querySelectorAll("[data-all-equipment]").forEach(button=>button.addEventListener("click",()=>{if(!resourceSelectionMode)openEquipment(button.dataset.allEquipment);}));target.querySelectorAll("[data-select-equipment]").forEach(input=>input.addEventListener("change",()=>{const key=`equipment:${input.dataset.selectEquipment}`;input.checked?selectedResources.add(key):selectedResources.delete(key);renderBulkResourceActions();}));renderBulkResourceActions();
}


function techniqueSearchText(item){
  return [item.title,item.summary,item.memo,...(item.tags||[]),...(item.check||[]),...(item.initial||[]),...(item.evidence||[]),...(item.resources||[]),...(item.report||[])].join(" ").toLowerCase();
}

function filteredTechniqueItems(){
  const query=techniqueQuery.trim().toLowerCase();
  return RESPONSE_TECH_ITEMS.filter(item=>!query || techniqueSearchText(item).includes(query)).sort((a,b)=>a.title.localeCompare(b.title,"ko"));
}

function techniqueCard(item){
  return `<button class="tech-card" data-tech-id="${esc(item.id)}" type="button">
    <div>
      <div class="row-title">${esc(item.title)}</div>
      <div class="row-sub">${esc(item.summary)}</div>
      <div class="tech-tags">${(item.tags||[]).slice(0,4).map(tag=>`<span>${esc(tag)}</span>`).join("")}</div>
    </div>
    <div class="chev">›</div>
  </button>`;
}

function renderTechniqueResults(){
  const items=filteredTechniqueItems();
  const result=document.getElementById("techniqueResult");
  const list=document.getElementById("techniqueList");
  if(result)result.textContent=techniqueQuery.trim()?`검색 결과 ${items.length}건`:`상황별 초안 ${items.length}건`;
  if(list)list.innerHTML=items.map(techniqueCard).join("") || `<div class="emptybox">검색 결과가 없습니다.</div>`;
  list?.querySelectorAll("[data-tech-id]").forEach(button=>button.addEventListener("click",()=>openTechniqueDetail(button.dataset.techId)));
}

function oilObservationText({time,place,appearance,witness}){
  const facts=[time,place.trim()].filter(Boolean).join(" · ");
  return (facts?facts+" · ":"")+"선박 주변 수면에서 유막 관찰."+(appearance.trim()?" 관찰 내용: "+appearance.trim()+".":"")+" "+({seen:"배출 장면 직접 목격.",trace:"수면 흔적만 관찰."}[witness]||"배출 장면 목격 여부 미확인.")+" 배출원 미확인.";
}
function bindOilObservation(){
  const panel=document.getElementById("oilObservation");if(!panel)return;
  const field=id=>panel.querySelector("#"+id),output=field("oilReport");
  const update=()=>{output.value=oilObservationText({time:field("oilTime").value,place:field("oilPlace").value,appearance:field("oilAppearance").value,witness:field("oilWitness").value});};
  panel.addEventListener("input",update);panel.addEventListener("change",update);update();
  field("oilCopy").onclick=async()=>{update();try{await navigator.clipboard.writeText(output.value);showFeedback("success","보고 문구 복사");}catch{output.focus();output.select();showFeedback("info","선택된 문구를 복사해주세요");}};
  field("oilRelated").onclick=()=>openTechniqueDetail("bilge-discharge");
}
function renderTechniqueInfo(){
  const items=filteredTechniqueItems();
  view.innerHTML=`
    <button class="back" id="techniqueBack" type="button">‹ 뒤로</button>
    <details class="card menu-fold" id="oilObservation"><summary>선박 주변 유막 <small>관찰·보고 시범</small></summary>
      <div class="form"><p class="row-sub">직접 본 내용만 입력하세요. 이 화면은 조치 지침이 아니며 입력 내용은 저장·전송되지 않습니다.</p>
      <label>처음 관찰한 시각<input type="time" id="oilTime"></label>
      <label>관찰 위치<input id="oilPlace" placeholder="예: ○○부두 앞 수면"></label>
      <label>눈으로 확인한 내용<textarea id="oilAppearance" placeholder="외관·범위, 주변 선박이나 시설"></textarea></label>
      <label>배출 장면<select id="oilWitness"><option value="">미확인</option><option value="trace">수면 흔적만 관찰</option><option value="seen">직접 목격</option></select></label>
      <label>보고 문구 초안<textarea id="oilReport" rows="3" readonly></textarea></label>
      <button class="btn primary" type="button" id="oilCopy">보고 문구 복사</button>
      <button class="btn secondary" type="button" id="oilRelated">관련 자료 · 빌지 배출 의심 (검토 전 초안)</button></div></details>
    <div class="card tech-hero">
      <div class="section-title">방제기술</div>
      <div class="row-sub">침수선박, 빌지 배출, 매연, 폐기물처럼 현장에서 자주 마주치는 상황별 조치사항을 정리하는 공간입니다.</div>
      <div class="callout" style="margin-top:12px">직원 검토용 초안입니다. 실제 조치 문구는 내부 지침·관련 법령·책자 기준으로 보완하세요.</div>
    </div>
    <div class="card">
      <input class="search" id="techniqueSearch" value="${esc(techniqueQuery)}" placeholder="상황 · 조치 · 자재 검색">
      <div class="filter-result" id="techniqueResult">${techniqueQuery.trim()?`검색 결과 ${items.length}건`:`상황별 초안 ${items.length}건`}</div>
      <div class="tech-list" id="techniqueList">${items.map(techniqueCard).join("") || `<div class="emptybox">검색 결과가 없습니다.</div>`}</div>
    </div>
    <div class="card">
      <div class="section-title">정리 방식</div>
      <div class="row-sub">직원 의견을 받아 항목을 줄이거나 늘리고, 책자·내부자료 문구를 확인한 뒤 확정본으로 바꾸면 됩니다.</div>
    </div>`;
  bindOilObservation();
  document.getElementById("techniqueBack")?.addEventListener("click",()=>goBackInApp());
  document.getElementById("techniqueSearch")?.addEventListener("input",event=>{techniqueQuery=event.target.value;renderTechniqueResults();});
  renderTechniqueResults();
}

let menuReturn=null;
function renderMenuPage(){
  queueMicrotask(updateUndoAvailability);
  const s=state.survey,place=s?.items?.[s.index]?.warehouse,items=(s?.items||[]).filter(i=>i.warehouse===place);
  const mode=readThemeMode(),waiting=typeof currentUpdateRegistration!=="undefined"&&currentUpdateRegistration?.waiting;
  view.innerHTML=`
    <div class="sheet-grip page-sheet-grip" aria-hidden="true"></div>
    <details id="menuData" class="menu-page-section menu-fold"><summary>자료 관리 <small id="menuBackupDate">마지막 백업 ${esc(fmtDateTime(state.lastBackup)||"없음")}</small></summary>
      <div class="menu-page-grid">
        <button type="button" id="pageBackupBtn">백업</button>
        <button type="button" id="pageSendBackup" hidden>백업 파일 보내기</button>
        <button type="button" id="pageRestoreBtn">복원</button><button id="verifyBackupBtn">백업 검사</button>
        <button type="button" id="pageCsvBtn" class="menu-wide">CSV 내보내기</button>
      </div>
    </details>
    <div class="menu-page-section">
      <div class="menu-label">업무·정보</div>
      <div class="menu-page-grid single">
        <button type="button" id="pageFastSurveyBtn">${s?.active?"실사 이어하기":"초기 재고실사"} <span>${s?.active&&place?esc(place)+" · "+items.filter(i=>s.checked?.[place+"|"+i.name]).length+"/"+items.length+"종 확인":"빠른 수량 확인"}</span></button>
        <button type="button" id="pageTechniqueBtn">방제기술 <span>상황별 조치 초안</span></button>
      </div>
    </div>
    <div class="menu-page-section">
      <div class="menu-label">설정</div>
      <div class="menu-page-grid single">
        <label class="menu-mode">화면 모드<select id="pageThemeBtn">${Object.entries({auto:"야간 자동",light:"밝게",dark:"어둡게",system:"기기 설정"}).map(([v,l])=>`<option value="${v}" ${mode===v?"selected":""}>${l}</option>`).join("")}</select></label>
        <button type="button" id="pageCloudSettingsBtn">자원연계 설정 <span>연결·PIN 관리</span></button>
      </div>
    </div>
    <details id="menuVersion" class="menu-page-section menu-fold"><summary>앱 버전 · ${esc(APP_BUILD)}${waiting?" · 업데이트 가능":""}</summary>
      <div class="menu-page-grid single">
        <button type="button" id="pageRefreshAppBtn">앱 새로고침 <span>최신 앱 확인 · 저장자료 유지</span></button>
        <button type="button" id="pageAppInfoBtn">앱 정보</button>
        <button type="button" id="pageUpdateBtn">${waiting?"업데이트":"버전 확인"}</button>
      </div>
    </details>
    <details id="menuRecovery" class="menu-page-section menu-advanced">
      <summary>복구·앱 관리</summary>
      <div class="menu-page-grid">
        <button type="button" id="pageTrashBtn">임시 보관함</button>
        <button type="button" id="pageBulkUndoBtn">대량변경 되돌리기</button>
        <button type="button" id="pageSurveyUndoBtn">완료 실사 되돌리기</button>
        <button type="button" id="pageSafetyBtn">자동 안전지점</button>
      </div>
      <div class="menu-page-grid">
        <button type="button" id="pageRollbackBtn">이전 앱 버전</button>
      </div>
    <div class="menu-page-section danger-group">
      <div class="menu-label">위험 작업</div>
      <div class="menu-page-grid single">
        <button class="menu-danger" type="button" id="pageResetBtn">전체 초기화</button>
      </div>
    </div></details>`;
  if(menuReturn){for(const id of menuReturn.open){const el=document.getElementById(id);if(el)el.open=true;}const pos=menuReturn.y;requestAnimationFrame(()=>{if(page==="menu")window.scrollTo(0,pos);});}
  view.querySelectorAll("button,select").forEach(el=>el.addEventListener("click",()=>{menuReturn={y:window.scrollY,open:[...view.querySelectorAll("details[open]")].map(d=>d.id)};},{capture:true}));
  const send=document.getElementById("pageSendBackup");try{send.hidden=!navigator.canShare?.({files:[new File(["{}"],"victor.json",{type:"application/json"})]});}catch{send.hidden=true;}send.onclick=()=>backup(true);
  document.getElementById("pageBackupBtn")?.addEventListener("click",backup);
  document.getElementById("verifyBackupBtn").onclick=()=>{const f=document.createElement("input");f.type="file";f.accept=".json,application/json";f.onchange=()=>restoreFile(f.files[0],true);f.click();};
  document.getElementById("pageRestoreBtn")?.addEventListener("click",()=>document.getElementById("restoreFile")?.click());
  document.getElementById("pageCloudSettingsBtn")?.addEventListener("click",openCloudShareSettings);
  document.getElementById("pageTechniqueBtn")?.addEventListener("click",()=>setPage("technique"));
  document.getElementById("pageFastSurveyBtn")?.addEventListener("click",()=>state.survey?.active?enterFastSurvey():openFastSurveySetup());
  document.getElementById("pageThemeBtn")?.addEventListener("change",event=>saveThemeMode(event.target.value));
  document.getElementById("pageTrashBtn")?.addEventListener("click",openTrash);
  document.getElementById("pageBulkUndoBtn")?.addEventListener("click",restoreBulkSafetyPoint);
  document.getElementById("pageSurveyUndoBtn")?.addEventListener("click",undoLastSurvey);
  document.getElementById("pageAppInfoBtn")?.addEventListener("click",openAppInfoModal);
  document.getElementById("pageRefreshAppBtn")?.addEventListener("click",refreshVictorAppCache);
  document.getElementById("pageResetBtn")?.addEventListener("click",resetAll);
  document.getElementById("pageCsvBtn")?.addEventListener("click",openCsvExport);
  document.getElementById("pageSafetyBtn")?.addEventListener("click",openSafetyPoints);
  document.getElementById("pageUpdateBtn")?.addEventListener("click",checkAppUpdate);
  document.getElementById("pageRollbackBtn")?.addEventListener("click",rollbackAppVersion);
}

function techList(title,items){
  return `<div class="tech-detail-section"><div class="section-title">${esc(title)}</div><ul>${(items||[]).map(row=>`<li>${esc(row)}</li>`).join("")}</ul></div>`;
}

function openTechniqueDetail(id){
  const item=RESPONSE_TECH_ITEMS.find(row=>row.id===id);
  if(!item)return;
  openEntryModal(`${entryHeader(item.title,"방제기술 초안")}
    <div class="callout">직원 검토용 초안입니다. 현장 확정 지침으로 사용하기 전에 내부 기준으로 문구를 확인하세요.</div>
    <div class="card compact-card"><div class="row-sub">상황 개요</div><div class="row-title">${esc(item.summary)}</div><div class="tech-tags" style="margin-top:10px">${(item.tags||[]).map(tag=>`<span>${esc(tag)}</span>`).join("")}</div></div>
    ${techList("확인할 사항",item.check)}
    ${techList("초동 조치",item.initial)}
    ${techList("사진·증거 확보",item.evidence)}
    ${techList("필요 자재·장비",item.resources)}
    ${techList("보고·기록 사항",item.report)}
    <div class="tech-detail-section"><div class="section-title">메모</div><p>${esc(item.memo)}</p></div>`);
}

function renderWarehouseGroupList(){
  const order=["창고","파출소","함정","차량","기타"];
  return `<div class="group-toolbar group-toggle-tools"><button class="btn gray compact" data-groups-all="expand" type="button">전체 펼치기</button><button class="btn gray compact" data-groups-all="collapse" type="button">전체 접기</button></div>`+order.map(kind=>{
    const names=warehouses.filter(name=>warehouseKind(name)===kind).sort((a,b)=>a.localeCompare(b,"ko"));if(!names.length)return "";
    const rows=names.map(name=>{const summary=warehouseSummary(name),info=state.warehouseInfos[name]||{},empty=summary.materialCount===0&&summary.equipmentCount===0;
      return `<button class="list-row warehouse-list-row ${empty?"zero-stock":""}" data-wh="${esc(name)}" type="button"><div class="warehouse-row-content"><div class="row-title">${esc(name)}</div><div class="row-sub">자재 ${summary.materialCount}종 · 장비 ${summary.equipmentCount}종${info.memo?" · 메모 있음":""}${info.access||info.keyNote||info.special||info.contactMemo?" · 참고 있음":""}</div></div><div class="warehouse-row-status">${empty?`<span class="mini-chip">비어 있음</span>`:""}<span class="chev">›</span></div></button>`;
    }).join("");return groupedSection("warehouses",kind==="차량"?"지휘차량":kind,`${names.length}곳`,`<div class="list-card">${rows}</div>`);
  }).join("")+`<button class="btn secondary warehouse-add-bottom" id="addWarehouseInline" type="button">+ 신규 보관장소 추가</button>`;
}

function renderWarehouse(){
  if(warehouseViewMode==="hns")warehouseViewMode="materials";
  if(!selectedWarehouse){
    const body = warehouseViewMode === "materials" ? renderAllMaterialsView() : warehouseViewMode === "equipment" ? renderAllEquipmentView() : renderWarehouseGroupList();
    view.innerHTML = warehouseViewSwitcher() + warehouseActions() + body;
    bindWarehouseViewSwitcher();
    bindWarehouseActions();
    if(warehouseViewMode === "materials"){
      bindResourceFilters(renderAllMaterialList);
      bindResourceGroupControls(renderAllMaterialList);
      document.getElementById("toggleAllMaterialZero")?.addEventListener("click",()=>{state.ui=state.ui||{};state.ui.showZeroStockInAllMaterials=!Boolean(state.ui.showZeroStockInAllMaterials);save();renderAllMaterialList();});
      renderAllMaterialList();
    }else if(warehouseViewMode === "equipment"){
      bindResourceFilters(renderAllEquipmentList);
      bindResourceGroupControls(renderAllEquipmentList);
      renderAllEquipmentList();
    }else{
      bindGroupedSections(renderWarehouse);
      view.querySelectorAll("[data-wh]").forEach(button => button.addEventListener("click", () => { selectedWarehouse=button.dataset.wh; warehouseTab="material"; renderWarehouse(); pushNavigationState({page:"warehouse",warehouse:selectedWarehouse,tab:warehouseTab});scrollToTop();animatePageChange("warehouse","warehouse",{detail:true}); }));
      document.getElementById("addWarehouseInline")?.addEventListener("click", addWarehouse);
    }
    return;
  }

  warehouseViewMode = "warehouses";
  const info = state.warehouseInfos[selectedWarehouse] || {};
  const whSummary = warehouseSummary(selectedWarehouse);
  view.innerHTML = warehouseViewSwitcher() + warehouseActions(selectedWarehouse) + `
    <button class="back" id="backWh" type="button">‹ 보관</button>
    <div class="card warehouse-summary"><div class="section-head mini-head"><div class="section-title">${esc(selectedWarehouse)}</div><span class="mini-chip">${esc(warehouseKind(selectedWarehouse))}</span></div><div class="warehouse-mini-stats"><span>자재 ${whSummary.materialCount}종</span><span>장비 ${whSummary.equipmentCount}종</span></div><details class="resource-management warehouse-reference"><summary>참고·관리${info.memo?" · 메모 있음":""}</summary><div class="management-content">${info.memo?`<div class="row-sub">${appIcon("pin")} 중요 메모</div><div class="memo-box">${esc(info.memo)}</div>`:`<div class="row-sub">등록된 참고 메모 없음</div>`}${warehouseFieldMemoHtml(info)}<button class="btn secondary" id="editInfo" type="button">보관장소 정보 수정</button></div></details></div>
    ${typeof renderOps === "function" ? renderOps(selectedWarehouse) : ""}
    <div class="card"><div class="tabbar"><button class="tabbtn ${warehouseTab === "material" ? "active" : ""}" id="tabMaterial" type="button">자재</button><button class="tabbtn ${warehouseTab === "equipment" ? "active" : ""}" id="tabEquipment" type="button">장비</button></div>
    ${warehouseTab === "material" ? `<div id="materialZeroSlot"></div><input class="search" id="stockSearch" placeholder="자재 검색"><details class="stock-display-tools"><summary>정렬·표시 설정</summary>${groupToolbar(materialSortMode,"warehouse-material")}</details><div id="stockList"></div><button class="btn secondary" id="addMaterialInline" type="button" style="width:100%;margin-top:12px">+ 신규 추가</button>` : renderWarehouseEquipment(selectedWarehouse)}</div>`;
  bindWarehouseViewSwitcher();
  bindWarehouseActions(selectedWarehouse);
  const warehouseCard=document.getElementById("editInfo")?.closest(".card");
  if(warehouseCard){
    const place=selectedWarehouse,button=document.createElement("button");button.id="manageWarehouse";button.type="button";button.className="btn secondary compact";button.textContent="창고 관리";warehouseCard.querySelector(".section-head").append(button);
    button.addEventListener("click",()=>openWarehouseManagement(place));
  }
  document.getElementById("backWh")?.addEventListener("click", () => goBackInApp("warehouse"));
  document.getElementById("editInfo")?.addEventListener("click", () => editWarehouseInfo(selectedWarehouse));
  document.getElementById("tabMaterial")?.addEventListener("click", () => { warehouseTab="material"; renderWarehouse(); replaceNavigationState({page:"warehouse",warehouse:selectedWarehouse,tab:warehouseTab}); });
  document.getElementById("tabEquipment")?.addEventListener("click", () => { warehouseTab="equipment"; renderWarehouse(); replaceNavigationState({page:"warehouse",warehouse:selectedWarehouse,tab:warehouseTab}); });
  const baseBtn = document.getElementById("editOpBase"); if(baseBtn) baseBtn.addEventListener("click", () => editOpBase(selectedWarehouse));
  const opBtn = document.getElementById("addOpLog"); if(opBtn) opBtn.addEventListener("click", () => addOpLog(selectedWarehouse));
  if(opBtn&&isVehiclePlace(selectedWarehouse)&&(state.assetOps[selectedWarehouse]?.counterAdjustments||[]).length){const d=document.createElement("details");d.className="card";d.innerHTML="<summary>계기 정정 내역</summary>"+state.assetOps[selectedWarehouse].counterAdjustments.slice().reverse().map(v=>'<div class="row-sub">'+esc(fmtDateTime(v.at))+" · "+esc(v.before.join("/"))+" → "+esc(v.after.join("/"))+" · "+esc(v.reason)+"</div>").join("");opBtn.after(d);}
  if(opBtn){const button=document.createElement("button");button.className="btn secondary";button.type="button";button.id="correctPastOperation";button.style.gridColumn="1/-1";button.textContent="과거 운행기록 정정";button.onclick=()=>openOperationCorrectionPicker(selectedWarehouse);opBtn.after(button);}
  document.getElementById("addFuelSupply")?.addEventListener("click",()=>openFuelSupplyForm(selectedWarehouse));
  document.getElementById("editFuelBase")?.addEventListener("click",()=>openFuelStockEditForm(selectedWarehouse));
  document.getElementById("addAssetMaintenance")?.addEventListener("click",()=>openAssetMaintenanceForm(selectedWarehouse));
  document.getElementById("openVesselHistory")?.addEventListener("click",()=>openVesselHistory(selectedWarehouse));
  bindOpLogActions(selectedWarehouse);
  bindAssetMaintenanceActions(selectedWarehouse);
  document.getElementById("gearZeroToggle")?.addEventListener("click",()=>{state.ui=state.ui||{};state.ui.showZeroStockInWarehouse=!state.ui.showZeroStockInWarehouse;save();renderWarehouse();});
  if(warehouseTab === "material"){
    document.querySelector('[data-group-sort="warehouse-material"]')?.addEventListener("change",event=>{materialSortMode=event.target.value;renderStockList();});
    document.getElementById("stockSearch")?.addEventListener("input", renderStockList);
    document.getElementById("addMaterialInline")?.addEventListener("click", addMaterialChoice);
    renderStockList();
  }else{
    bindGroupedSections(renderWarehouse);
    document.querySelector('[data-group-sort="warehouse-equipment"]')?.addEventListener("change",event=>{equipmentSortMode=event.target.value;renderWarehouse();});
    document.getElementById("addEquip")?.addEventListener("click", addEquipmentChoice);
    view.querySelectorAll("[data-equip]").forEach(button => button.addEventListener("click", () => openEquipment(button.dataset.equip)));
  }
}

function renderWarehouseEquipment(place){
  queueMicrotask(attachEquipmentAvailabilityRows);
  const list=(state.equipment||[]).filter(item=>item.place===place&&(state.ui?.showZeroStockInWarehouse||listedGearQty(item)!==0));const groups=equipmentCategories.map(cat=>{const rows=list.filter(item=>(item.cat||"기타장비")===cat).sort((a,b)=>equipmentSortMode==="qty"?((listedGearQty(b)??-Infinity)-(listedGearQty(a)??-Infinity)||a.name.localeCompare(b.name,"ko")):equipmentSortMode==="recent"?String(b.updatedAt||"").localeCompare(String(a.updatedAt||"")):a.name.localeCompare(b.name,"ko"));if(!rows.length)return"";return groupedSection(`warehouse-equipment-${place}`,cat,`${rows.length}건`,rows.map(item=>`<button class="list-row ${listedGearQty(item)===0?"zero-stock":""}" data-equip="${item.id}" type="button"><div><div class="row-title">${esc(item.name)}${isTodayChanged(item)?` <span class="today-chip">오늘 수정</span>`:""}</div><div class="row-sub">${esc(item.spec||item.detail||"규격 없음")} · ${gearQtyLabel(item)}${item.memo||item.etc?" · "+esc(item.memo||item.etc):""}</div></div><div class="chev">›</div></button>`).join(""));}).join("");return `<div><button class="btn gray compact" id="gearZeroToggle" type="button" aria-pressed="${!state.ui?.showZeroStockInWarehouse}">0재고 숨기기 · ${state.ui?.showZeroStockInWarehouse?"꺼짐":"켜짐"}${!state.ui?.showZeroStockInWarehouse&&state.equipment.some(i=>i.place===place&&listedGearQty(i)===0)?` (${state.equipment.filter(i=>i.place===place&&listedGearQty(i)===0).length}건)`:""}</button>${groupToolbar(equipmentSortMode,"warehouse-equipment")}${groups||`<div class="emptybox">표시할 장비가 없습니다.</div>`}<button class="btn secondary" id="addEquip" type="button" style="width:100%;margin-top:12px">+ 신규 추가</button></div>`;
}

function warehouseFieldMemoHtml(info={}){
  const rows=[
    ["출입 방법",info.access],
    ["열쇠 위치",info.keyNote],
    ["특이사항",info.special],
    ["연락 메모",info.contactMemo]
  ].filter(([,value])=>String(value||"").trim());
  return (rows.length?`<div class="detail-grid">${rows.map(([label,value])=>`<div class="detail-row"><div class="detail-label">${esc(label)}</div><div class="detail-value">${esc(value)}</div></div>`).join("")}</div>`:"")+warehouseNameHistoryHtml(info);
}
function warehouseNameHistoryHtml(info={}){
  const rows=Array.isArray(info.nameHistory)?info.nameHistory.filter(row=>row&&typeof row==="object"):[];
  return rows.length?`<details class="change-history"><summary>이름 변경 이력 ${rows.length}건</summary>${rows.slice(-20).reverse().map(row=>`<div class="change-history-row"><strong>${esc(row.before)} → ${esc(row.after)}</strong><small>${esc(fmtDateTime(row.at))}</small></div>`).join("")}</details>`:"";
}

function editWarehouseInfo(w){
  const info = state.warehouseInfos[w] || {memo:"",updated:""};
  openEntryModal(`${entryHeader("보관장소 정보 수정",w)}<div class="form"><label>보관장소명<input id="warehouseNameEdit" value="${esc(w)}" placeholder="보관장소명을 입력하세요"></label><label>유형<select id="warehouseKindEdit">${["창고","차량","함정","파출소","기타"].map(kind=>`<option ${kind===warehouseKind(w)?"selected":""}>${kind}</option>`).join("")}</select></label><div class="callout">${esc(warehouseImpactText(w))}</div><div class="form-grid2"><label>사업소 (선택)<input id="warehouseOffice" value="${esc(info.office||"")}"></label><label>세부위치 (선택)<input id="warehouseDetailLocation" value="${esc(info.detailLocation||"")}" placeholder="예: 자재창고 / 3번 랙"></label></div><label>중요 메모<textarea id="warehouseMemo" placeholder="보관장소 특이사항을 입력하세요">${esc(info.memo || "")}</textarea></label><div class="form-grid2"><label>출입 방법<input id="warehouseAccess" value="${esc(info.access || "")}" placeholder="예: 담당자 확인 후 출입"></label><label>열쇠 위치<input id="warehouseKeyNote" value="${esc(info.keyNote || "")}" placeholder="민감정보는 주의"></label></div><label>특이사항<textarea id="warehouseSpecial" placeholder="보관장소 구조, 주의사항 등">${esc(info.special || "")}</textarea></label><label>연락 메모<input id="warehouseContactMemo" value="${esc(info.contactMemo || "")}" placeholder="예: 담당부서, 연락 참고"></label><button class="btn primary" id="saveWarehouseMemo" type="button">저장</button></div>`);
  document.getElementById("saveWarehouseMemo")?.addEventListener("click",()=>runWorkflow(`warehouse-edit:${w}`,async()=>{
    if(!warehouses.includes(w)){showFeedback("warning","보관장소가 변경되었습니다 · 목록에서 다시 열어주세요");return;}
    const expected=JSON.stringify(state);
    const nextName=document.getElementById("warehouseNameEdit").value.trim();
    const kind=document.getElementById("warehouseKindEdit").value;
    const memo=document.getElementById("warehouseMemo").value.trim();
    const fieldMemo={office:document.getElementById("warehouseOffice")?.value.trim()||"",detailLocation:document.getElementById("warehouseDetailLocation")?.value.trim()||"",access:document.getElementById("warehouseAccess")?.value.trim()||"",keyNote:document.getElementById("warehouseKeyNote")?.value.trim()||"",special:document.getElementById("warehouseSpecial")?.value.trim()||"",contactMemo:document.getElementById("warehouseContactMemo")?.value.trim()||""};
    if(!safeInventoryKey(nextName)){fieldError("#warehouseNameEdit","올바른 보관장소명을 입력해주세요");return;}
    if(nextName!==w && warehouses.includes(nextName)){showFeedback("error","이미 있는 보관장소명입니다");return;}
    if(nextName!==w && !await askConfirm("창고명 변경 영향",`${warehouseImpactText(w)}\n\n${w} → ${nextName}(으)로 변경할까요?`,"변경"))return;
    if(expected!==JSON.stringify(state)){showFeedback("warning","확인 중 자료가 바뀌었습니다 · 다시 확인해주세요");return;}
    const before=JSON.stringify(state);
    if(renameWarehouse(w,nextName,{kind,memo,...fieldMemo})===false)return;
    if(!saveStateTransaction(before,"보관장소 수정 저장 실패 · 입력은 유지됩니다"))return;
    selectedWarehouse=nextName;
    closeEntryModal(); showFeedback("success","보관장소 정보 저장"); renderWarehouse();
  }));
}

function warehouseImpactText(name){
  const materialCount=catalog.filter(item=>Number(state.stock[name]?.[item.name]||0)>0).length;
  const equipmentCount=(state.equipment||[]).filter(item=>item.place===name).length;
  const recordCount=(state.records||[]).filter(record=>record.warehouse===name||record.targetWarehouse===name||(record.items||[]).some(item=>item.warehouse===name||item.targetWarehouse===name)||(record.equipmentItems||[]).some(item=>[item.place,item.warehouse,item.fromPlace,item.toPlace].includes(name))).length;
  const opsCount=state.assetOps?.[name]?.logs?.length||0;
  return `연결된 자료: 자재 ${materialCount}종 · 장비 ${equipmentCount}건 · 이력 ${recordCount}건${opsCount?` · 운항/운행 ${opsCount}건`:""} · 정비 ${state.assetOps?.[name]?.maintenance?.length||0}건 · 연료 ${state.assetOps?.[name]?.fuelLogs?.length||0}건`;
}

function renameWarehouse(oldName,newName,{kind,memo,access,keyNote,special,contactMemo,office,detailLocation}={}){
  if(!safeInventoryKey(newName)||!state.warehouses.includes(oldName)||(oldName!==newName&&state.warehouses.includes(newName)))return false;
  if(oldName!==newName){
    const survey=renamedSurveyWarehouse(state.survey,oldName,newName);
    if(survey===false){showFeedback("error","새 이름에 기존 실사 입력이 남아 있어 변경을 보류했습니다");return false;}
    state.survey=survey;
    for(const item of state.catalog||[]){const m=item.minimumByPlace;if(m&&Object.hasOwn(m,oldName)){m[newName]=m[oldName];delete m[oldName];}}
    state.warehouses=(state.warehouses||[]).map(name=>name===oldName?newName:name);
    if(state.stock?.[oldName]){state.stock[newName]=state.stock[oldName];delete state.stock[oldName];}
    (state.equipment||[]).forEach(item=>{if(item.place===oldName)item.place=newName;(item.moves||[]).forEach(move=>{if(move.from===oldName)move.from=newName;if(move.to===oldName)move.to=newName;});});
    (state.records||[]).forEach(record=>{if(record.warehouse===oldName)record.warehouse=newName;if(record.targetWarehouse===oldName)record.targetWarehouse=newName;(record.items||[]).forEach(item=>{if(item.warehouse===oldName)item.warehouse=newName;if(item.targetWarehouse===oldName)item.targetWarehouse=newName;});(record.equipmentItems||[]).forEach(item=>{["place","warehouse","fromPlace","toPlace"].forEach(key=>{if(item[key]===oldName)item[key]=newName;});});});
    state.warehouseInfos=state.warehouseInfos||{};
    state.warehouseKinds=state.warehouseKinds||{};
    state.assetOps=state.assetOps||{};
    state.warehouseInfos[newName]=state.warehouseInfos[oldName]||{};
    state.warehouseKinds[newName]=state.warehouseKinds[oldName]||warehouseKind(oldName);
    if(state.assetOps[oldName]){state.assetOps[newName]=state.assetOps[oldName];delete state.assetOps[oldName];}
    delete state.warehouseInfos[oldName];
    delete state.warehouseKinds[oldName];
  }
  state.warehouseKinds=state.warehouseKinds||{};
  state.warehouseInfos=state.warehouseInfos||{};
  state.assetOps=state.assetOps||{};
  state.warehouseKinds[newName]=kind||state.warehouseKinds[newName]||warehouseKind(newName);
  const previous=state.warehouseInfos[newName]||{};
  state.warehouseInfos[newName]={...previous,memo:memo??previous.memo??"",office:office??state.warehouseInfos[newName]?.office??"",detailLocation:detailLocation??state.warehouseInfos[newName]?.detailLocation??"",access:access??previous.access??"",keyNote:keyNote??previous.keyNote??"",special:special??previous.special??"",contactMemo:contactMemo??previous.contactMemo??"",updated:todayISO()};
  if(oldName!==newName)state.warehouseInfos[newName].nameHistory=[...(Array.isArray(previous.nameHistory)?previous.nameHistory:[]),{id:uid(),before:oldName,after:newName,at:new Date().toISOString()}];
  if(state.warehouseKinds[newName]==="차량"&&!state.assetOps[newName])state.assetOps[newName]={distanceBase:0,logs:[],maintenance:[],counterMode:"absolute"};
  if(state.warehouseKinds[newName]==="함정"&&!state.assetOps[newName])state.assetOps[newName]={mileageBase:0,hoursBase:0,portHoursBase:0,starboardHoursBase:0,engineSplitMode:"dual",fuelBase:0,logs:[],maintenance:[],counterMode:"absolute"};
  refreshGlobals(state);
  return true;
}
function renamedSurveyWarehouse(survey,oldName,newName){
  if(!survey)return survey;
  const next=JSON.parse(JSON.stringify(survey));
  const items=Array.isArray(next.items)?next.items:[],changes=Array.isArray(next.lastApplied?.changes)?next.lastApplied.changes:[];
  const names=new Set([...catalog.map(item=>item.name),...items.filter(item=>item.warehouse===oldName).map(item=>item.name),...changes.filter(item=>item.warehouse===oldName).map(item=>item.name)]);
  const remap=new Map([...names].map(name=>[oldName+"|"+name,newName+"|"+name]));
  if(items.some(item=>item.warehouse!==oldName&&remap.has(item.warehouse+"|"+item.name)))return false;
  for(const field of ["values","checked","baseline"]){
    if(!next[field]||typeof next[field]!=="object")continue;
    const entries=Object.entries(next[field]),keys=new Set(entries.map(([key])=>key));
    if(entries.some(([key])=>remap.has(key)&&keys.has(remap.get(key))))return false;
    next[field]=Object.fromEntries(entries.map(([key,value])=>[remap.get(key)||key,value]));
  }
  if(next.scope?.warehouse===oldName)next.scope.warehouse=newName;
  items.forEach(item=>{if(item.warehouse===oldName)item.warehouse=newName;});
  changes.forEach(change=>{if(change.warehouse===oldName)change.warehouse=newName;});
  return next;
}

function renderStockList(revealQuery=""){
  const q = (document.getElementById("stockSearch")?.value || "").trim().toLocaleLowerCase("ko-KR");
  const el = document.getElementById("stockList");
  state.ui=state.ui||{};
  const field=document.getElementById("stockSearch");if(field&&field.dataset.reveal!==q)delete field.dataset.reveal;if(field&&q===revealQuery)field.dataset.reveal=q;const showZero=Boolean(state.ui.showZeroStockInWarehouse)||Boolean(q&&field?.dataset.reveal===q);
  const recentAt=new Map();if(materialSortMode==="recent")for(const r of state.records||[]){if(r.status==="pending")continue;for(const i of r.items||[])if(itemWarehouse(i,r.warehouse)===selectedWarehouse||(i.targetWarehouse||r.targetWarehouse)===selectedWarehouse){const at=String(r.appliedAt||r.createdAt||r.date||"");if(at>(recentAt.get(i.name)||""))recentAt.set(i.name,at);}}
  const hiddenZeroCount=catalog.filter(item=>Number(state.stock[selectedWarehouse]?.[item.name]||0)===0&&(!q||[item.name,item.cat,item.spec,item.memo].filter(Boolean).join(" ").toLocaleLowerCase("ko-KR").includes(q))).length;
  const html = cats.map(cat => {
    const items = catalog.filter(i => i.cat === cat && (showZero || Number(state.stock[selectedWarehouse]?.[i.name]||0)>0) && (!q || [i.name,i.cat,i.spec,i.memo].filter(Boolean).join(" ").toLocaleLowerCase("ko-KR").includes(q)));
    if(!items.length) return "";
    const sorted=items.sort((a,b)=>materialSortMode==="qty"?(String(a.unit||"").localeCompare(String(b.unit||""),"ko")||Number(state.stock[selectedWarehouse]?.[b.name]||0)-Number(state.stock[selectedWarehouse]?.[a.name]||0)):materialSortMode==="recent"?(recentAt.get(b.name)||"").localeCompare(recentAt.get(a.name)||""):a.name.localeCompare(b.name,"ko"));return groupedSection(`warehouse-material-${selectedWarehouse}`,cat,`${items.length}종`,sorted.map(i => `
      <button class="stock-line ${Number(state.stock[selectedWarehouse]?.[i.name]||0)===0?"zero-stock":""}" data-stock="${esc(i.name)}" type="button">
        <div>
          <div class="stock-name">${esc(i.name)}${isTodayChanged(i)?` <span class="today-chip">오늘 수정</span>`:""}</div>
          <div class="stock-spec">${i.spec ? esc(i.spec)+" · " : ""}${i.kind === "returnable" ? "출고/회수품" : "소모품"} · 단위 ${esc(i.unit)}</div>
        </div>
        <div class="stock-qty">${materialQtyText(state.stock[selectedWarehouse][i.name], i.unit,i)}</div>
      </button>`).join(""),Boolean(q));
  }).join("");
  const emptyMessage=q?(!showZero&&hiddenZeroCount?`일치하는 ${hiddenZeroCount}종은 0재고로 숨겨져 있습니다.`:"조건에 맞는 자재가 없습니다."):"보관 중인 자재가 없습니다.";
  el.innerHTML = `<button class="btn gray compact" id="toggleZeroStock" type="button" style="margin:0 0 8px" aria-pressed="${!showZero}">0재고 숨기기 · ${showZero?"꺼짐":"켜짐"}${hiddenZeroCount?` (${hiddenZeroCount}종)`:""}</button>` + (html || `<div class="emptybox">${emptyMessage}</div>`);
  bindGroupedSections(renderStockList);
  if(q&&!html&&!showZero&&hiddenZeroCount){const b=document.createElement("button");b.type="button";b.className="btn secondary compact";b.textContent=`0재고에서 ${hiddenZeroCount}종 보기`;b.onclick=()=>renderStockList(q);el.append(b);}
  const slot=document.getElementById("materialZeroSlot"),toggle=el.querySelector("#toggleZeroStock");if(slot&&toggle)slot.replaceChildren(toggle);
  document.getElementById("toggleZeroStock")?.addEventListener("click",()=>{state.ui=state.ui||{};if(field)delete field.dataset.reveal;state.ui.showZeroStockInWarehouse=!showZero;save();renderStockList();});
  el.querySelectorAll("[data-stock]").forEach(b => b.addEventListener("click", () => editStock(b.dataset.stock)));
}

function editStock(name,options={}){
  const item = itemOf(name);
  const place=options.place||selectedWarehouse;
  if(!item||!warehouses.includes(place))return;
  const cur = Number(state.stock[place]?.[name] || 0);
  const integerOnly = ["개","대","세트"].includes(item.unit);
  openEntryModal(`${entryHeader("자재 수량 수정",`${place} · ${name}`)}
    <div class="callout">현재 수량 ${materialQtyText(cur,item.unit,item)}</div><div class="form">
      <label>변경 수량 (${esc(item.unit)})<input id="stockNewQty" class="big-input" type="number" inputmode="decimal" min="0" step="${integerOnly ? "1" : "0.1"}" value="${cur===0?"":cur}"></label>
      <div class="qty-quick"><button type="button" data-stock-add="-1">-1</button><button type="button" data-stock-add="1">+1</button><button type="button" data-stock-add="5">+5</button><button type="button" data-stock-add="10">+10</button></div>
      <label>재고 수정 사유<select required id="stockReason"><option value="">사유 선택</option>${stockEditReasons.map(reason => `<option value="${esc(reason)}">${esc(reason)}</option>`).join("")}</select></label>
      <label>메모<textarea id="stockMemo" placeholder="필요한 경우 입력하세요"></textarea></label>
      <button class="btn primary" id="saveStockEdit" type="button">수량 수정 저장</button>
    </div>`);
  document.querySelectorAll("[data-stock-add]").forEach(button => button.addEventListener("click", () => {
    const input=document.getElementById("stockNewQty"); input.value=String(Math.max(0,Number(input.value || 0)+Number(button.dataset.stockAdd)));
  }));
  document.getElementById("saveStockEdit")?.addEventListener("click", () => {
    const num=finiteQuantity(document.getElementById("stockNewQty").value,item.unit);
    if(num===null){fieldError("#stockNewQty","올바른 수량을 입력해주세요 · 개·대·세트는 정수만 가능합니다");return;}
    if(num===cur){ showFeedback("info","변경된 수량이 없습니다"); return; }
    const reason=document.getElementById("stockReason").value;
    if(!reason){fieldError("#stockReason","재고 수정 사유를 선택해주세요");return;}
    const memo=document.getElementById("stockMemo").value.trim();
    const diff=addQuantities(num,-cur);
    const before=JSON.stringify(state);
    state.stock[place][name]=num;
    item.updatedAt=new Date().toISOString();
    state.records.push({id:uid(),flow:"재고수정",type:"재고수정",title:`${name} 재고수정`,date:todayISO(),warehouse:place,memo:`변경사유: ${reason}${memo ? "\n"+memo : ""}`,status:"done",sourceId:null,equipmentItems:[],createdAt:new Date().toISOString(),items:[{cat:item.cat,name,qty:Math.abs(diff),unit:item.unit,kind:item.kind,before:cur,after:num,diff}]});
    if(!saveStateTransaction(before,"재고수정 저장 실패 · 입력은 유지됩니다"))return;
    closeEntryModal(); showFeedback("success",`재고수정 · ${name} ${materialQtyText(cur,item.unit,item)} → ${materialQtyText(num,item.unit,item)}`); if(options.onSaved)options.onSaved();else renderStockList();
  });
  const remove=document.createElement("button");remove.type="button";remove.className="btn danger";remove.style.width="100%";remove.textContent="전체 목록에서 자재 삭제";remove.id="deleteMaterialFromStock";document.getElementById("entryDialog").append(remove);remove.addEventListener("click",()=>deleteManagedResource("material",name));
}


function nowQuickTitle(){
  const d = new Date();
  return `긴급 기록 ${d.getMonth()+1}.${d.getDate()} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`;
}

function quickRecordCard(){
  return `<div class="callout compact-draft">사용 내역과 메모만 남기고, 재고 반영은 나중에 합니다.</div>`;
}

function registerDraftProgress(){
  const materialRows=draftItems.filter(item=>Number(item.qty)>0).length;
  const equipmentRows=draftEquipmentItems.filter(item=>Number(item.qty)>0).length;
  const total=draftItems.length+draftEquipmentItems.length,ready=materialRows+equipmentRows;
  return {materialRows,equipmentRows,total,ready,remaining:total-ready};
}

function registerDraftSummaryHtml(){
  const {materialRows,equipmentRows,total,ready,remaining}=registerDraftProgress();
  if(!total)return "";
  return `<div class="register-draft-summary"><strong>수량 입력 ${ready}/${total}품목</strong><span>자재 ${materialRows} · 장비 ${equipmentRows}</span>${remaining?`<span class="draft-incomplete">수량 없는 ${remaining}품목은 저장 제외</span>`:""}</div>`;
}

function revealRegisterRow(selector){
  const row=document.querySelector(selector)?.closest(".item-box");
  if(!row)return;
  requestAnimationFrame(()=>{
    if(page!=="register"||!row.isConnected)return;
    row.tabIndex=-1;row.focus({preventScroll:true});
    row.scrollIntoView({block:"nearest",behavior:motionReduced()?"instant":"smooth"});
  });
}

function syncRegisterItemQuantity(index,{preserveInput=false}={}){
  const item=draftItems[index],area=document.getElementById("itemArea");
  if(!item||!area)return;
  const input=area.querySelector(`[data-qty="${index}"]`);
  if(input&&!preserveInput){input.value=item.qty??"";input.setCustomValidity?.("");}
  const box=area.querySelector(`[data-box-index="${index}"]`);if(box){const count=Number(item.qty)/boxWeight(item);box.value=item.qty!==""&&Number.isInteger(count)?count:"";}
  const cans=area.querySelector(`[data-can-qty="${index}"]`),result=area.querySelector(`[data-can-result="${index}"]`);
  if(cans)cans.setCustomValidity?.("");if(cans)cans.value=Number(item.qty)>0&&Number(item.qty)%18===0?Number(item.qty)/18:"";
  if(result)result.textContent=Number(item.qty)>0?`${Number(item.qty)/18}캔 = ${Number(item.qty)}L`:"캔 수를 입력하면 리터로 환산됩니다";
  scheduleRegisterDraft();updateRegisterDraftSummary();updateStockAfterPreview();
}

function registerPendingContinueHtml(){
  const rows=pendingRecords().sort((a,b)=>String(b.updatedAt||b.createdAt||"").localeCompare(String(a.updatedAt||a.createdAt||""))).slice(0,2);
  if(!rows.length) return "";
  return `<div class="card pending-continue-card">
    <div class="section-head"><div class="section-title">이어서 작성</div><span class="mini-chip">${rows.length}건</span></div>
    <div class="row-sub">진행 중 사건·미반영 훈련을 이어서 수정합니다.</div>
    <div class="pending-continue-list">
      ${rows.map(record=>`<button class="list-row" data-open-pending="${record.id}" type="button"><div><div class="row-title">${esc(record.officialTitle?record.title:"제목 미정")}</div><div class="row-sub">${fmtDate(record.date||todayISO())} · 자재 ${(record.items||[]).length}건 · 장비 ${(record.equipmentItems||[]).length}건</div></div><div class="chev">›</div></button>`).join("")}
    </div>
  </div>`;
}

function updateRegisterDraftSummary(){
  const target=document.getElementById("registerDraftSummary");
  if(target) target.innerHTML=registerDraftSummaryHtml();
}

function transferTargetOptions(from=""){
  const list=warehouses.filter(name=>name!==from);
  const recent=[...new Set([...state.records].reverse().filter(r=>r.flow==="이송"&&r.warehouse===from&&list.includes(r.targetWarehouse)).map(r=>r.targetWarehouse))].slice(0,3);return `<option value="">도착지 선택</option>`+[...recent,...list.filter(w=>!recent.includes(w))].map(w=>`<option value="${esc(w)}">${esc(w)}${recent.includes(w)?" · 최근":""}</option>`).join("");
}

function syncTransferTarget(){
  const from=document.getElementById("recWarehouse")?.value || "";
  const target=document.getElementById("recTargetWarehouse");
  if(!target) return;
  const previous=target.value;
  target.innerHTML=transferTargetOptions(from);
  if(previous&&previous!==from&&warehouses.includes(previous)) target.value=previous;
  else target.value="";
}

function applyRegisterDraft(saved){
  saved=reconcileWarehouseDraft(saved);
  if(!saved)return;
  registerFormDraft=saved;
  pendingRegisterDraft=null;
  draftItems=saved.items||[];
  draftEquipmentItems=saved.equipmentItems||[];
  registerMode=saved.mode||registerMode;
  registerFlow=saved.flow||registerFlow;
}

function renderRegister(){
  queueMicrotask(attachRecordTimeTools);
  queueMicrotask(attachBundleButton);
  if(registerFormDraft){const next=reconcileWarehouseDraft(registerFormDraft);if(next!==registerFormDraft)applyRegisterDraft(next);}
  pendingRegisterDraft=reconcileWarehouseDraft(pendingRegisterDraft);
  if(!registerFormDraft&&!pendingRegisterDraft) pendingRegisterDraft=readRegisterDraft();
  draftItems = draftItems.length ? draftItems : [];
  view.innerHTML = `
    ${registerPendingContinueHtml()}
    ${olderRegisterDraftHtml()}
    ${registerFormDraft?.warehouse&&!warehouses.includes(registerFormDraft.warehouse)?'<div class="callout">이전 보관장소가 삭제되었습니다 · 기본 보관을 다시 확인해주세요.</div>':""}
    ${pendingRegisterDraft&&!registerFormDraft ? `<div class="callout register-pending-draft"><div class="compact-draft-copy"><strong>작성 중 기록 있음</strong><span>필요하면 불러와서 이어서 작성하세요.</span></div><div class="compact-draft-actions"><button class="btn secondary compact" id="loadRegisterDraft" type="button">불러오기</button><button class="btn gray compact" id="discardRegisterDraft" type="button">버리기</button></div></div>` : ""}
    <div class="choice-grid register-modes">
      <button class="choice-card ${registerMode === "normal" ? "active" : ""}" id="modeNormal" type="button">
        <div><div class="choice-title">일반등록</div><div class="choice-sub">출고·입고를 바로 재고에 반영합니다.</div></div>
      </button>
      <button class="choice-card danger ${registerMode === "quick" ? "active" : ""}" id="modeQuick" type="button">
        <div><div class="choice-title">긴급기록</div><div class="choice-sub">사용량과 메모만 빠르게 남깁니다.</div></div><div class="choice-icon">›</div>
      </button>
    </div>
    ${registerMode === "quick" ? quickRecordCard() : ""}
    <div class="form">
      ${registerMode === "normal" ? `
        <div class="flow-grid">
          <button class="flow-btn ${registerFlow === "출고" ? "active" : ""}" id="flowOut" type="button">출고</button>
          <button class="flow-btn ${registerFlow === "입고" ? "active" : ""}" id="flowIn" type="button">입고</button>
          <button class="flow-btn ${registerFlow === "이송" ? "active" : ""}" id="flowMove" type="button">이송</button>
        </div>
        ${registerFlow === "이송" ? `<input id="recType" type="hidden" value="이송">` : `${registerTypeChoices(types.filter(t=>t!=="이송"))}`}
        <div class="register-route ${registerFlow === "이송"?"is-transfer":""}"><label>${registerFlow === "이송" ? "기본 출발지" : "기본 보관 (자재별 변경 가능)"}<select id="recWarehouse">${warehouses.map(w=>`<option value="${esc(w)}">${esc(w)}</option>`).join("")}</select></label>
        ${registerFlow === "이송" ? `<label>도착지<select id="recTargetWarehouse">${transferTargetOptions(warehouses[0] || "")}</select></label><button class="btn secondary compact" id="swapRoute" type="button">출발·도착 교환</button><div class="row-sub route-help">아래 품목의 출발지만 개별 변경할 수 있습니다.</div>` : ""}</div>
        <details class="field-card"><summary>기록 시각 · 자동 입력</summary><div class="location-grid"><label>날짜<input id="recDate" type="date" value="${todayISO()}"></label><label>시간<input id="recTime" type="time" value="${localTimeNow()}"></label></div></details>
        <label>제목 · 필수<input id="recTitle" placeholder="예: 항만 순찰, 방제 훈련" aria-required="true"></label>
      ` : `
        ${registerTypeChoices(["사고","훈련"])}
        <label>기본 보관<select id="recWarehouse">${warehouses.map(w=>`<option value="${esc(w)}">${esc(placeLabel(w))}</option>`).join("")}</select></label>
        <details class="field-card"><summary>기록 시각 · 자동 입력</summary><div class="location-grid"><label>날짜<input id="recDate" type="date" value="${todayISO()}"></label><label>시간<input id="recTime" type="time" value="${localTimeNow()}"></label></div></details>
        <label>사건·훈련명<input id="recTitle" placeholder="비워두면 현재 시각으로 저장"></label>
      `}
      ${registerFlow !== "이송" || registerMode === "quick" ? `<div class="field-card" id="registerLocationCard">
        <div class="section-title" style="font-size:16px">사고 위치</div>
        <div class="location-grid">
          <label>구분<select id="recLocationType">${LOCATION_TYPES.map(type=>`<option value="${esc(type)}">${esc(type)}</option>`).join("")}</select></label>
          <label>세부 위치<input id="recLocationDetail" placeholder="예: 장승포항, ○○호, 홍도 남방"></label>
        </div>
      </div>` : ""}
      <div>
        <div class="section-head register-resource-head" style="margin:5px 0 8px">
          <div class="section-title" style="font-size:16px">${registerMode === "quick" ? "사용 내역" : registerFlow}</div>
          <div class="btn-row"><button class="btn secondary compact" id="addItem" type="button">방제자재</button><button class="btn secondary compact" id="addEquipmentItem" type="button">방제장비</button></div>
        </div>
        <div id="itemArea"></div>
        <div id="equipmentItemArea"></div>
        <div id="resourceEmptyAction"></div>
        <div id="stockAfterPreview"></div>
      </div>
      <label>메모<textarea id="recMemo" placeholder="${registerMode === "quick" ? "현장 메모를 간단히 입력하세요" : "메모를 입력하세요"}"></textarea></label>
      ${registerMode==="normal"&&registerFlow==="출고"&&state.records.some(canAppendIssue)?'<button class="btn secondary" id="appendCase" type="button">진행 중 사건에 자원 추가</button>':""}
      ${registerMode==="normal"&&registerFlow==="입고"&&outstandingEquipmentRows().length?'<button class="btn secondary" id="returnOutstanding" type="button">미반납 장비에서 반납</button>':""}
      <div class="register-save-dock">
        <small id="transferRouteSummary" role="status"></small>
        <div id="registerDraftSummary" role="status" aria-live="polite">${registerDraftSummaryHtml()}</div>
        <button class="btn primary" id="saveRecord" type="button">${registerMode === "quick" ? "진행 중 사건 저장" : registerFlow + " 저장"}</button>
      </div>
    </div>
  `;
  const switchRegister=(mode,flow)=>{captureRegisterDraft();registerMode=mode;registerFlow=flow;if(registerFormDraft){registerFormDraft.mode=mode;registerFormDraft.flow=flow;}renderRegister();setHead();};
  document.getElementById("modeNormal")?.addEventListener("click", () => switchRegister("normal",registerFlow));
  document.getElementById("modeQuick")?.addEventListener("click", () => switchRegister("quick",registerFlow));
  const outBtn = document.getElementById("flowOut");
  if(outBtn) outBtn.addEventListener("click", () => switchRegister(registerMode,"출고"));
  const inBtn = document.getElementById("flowIn");
  if(inBtn) inBtn.addEventListener("click", () => switchRegister(registerMode,"입고"));
  const moveBtn = document.getElementById("flowMove");
  if(moveBtn) moveBtn.addEventListener("click", () => switchRegister(registerMode,"이송"));
  document.getElementById("addItem")?.addEventListener("click", addDraftItem);
  document.getElementById("addEquipmentItem")?.addEventListener("click", addDraftEquipmentItem);
  document.getElementById("saveRecord")?.addEventListener("click", saveRecord);
  document.getElementById("appendCase")?.addEventListener("click",()=>runWorkflow("register",()=>performSaveRecord(true)));
  document.getElementById("returnOutstanding")?.addEventListener("click",()=>{captureRegisterDraft();openOutstandingEquipment();});
  document.getElementById("loadRegisterDraft")?.addEventListener("click",()=>{applyRegisterDraft(pendingRegisterDraft||readRegisterDraft());renderRegister();setHead();showSnack("작성 중 기록 불러옴");});
  document.getElementById("recoverOlderDraft")?.addEventListener("click",recoverOlderRegisterDraft);
  document.getElementById("discardOlderDraft")?.addEventListener("click",discardOlderRegisterDraft);
  document.getElementById("discardRegisterDraft")?.addEventListener("click",()=>{clearRegisterDraft();draftItems=[];draftEquipmentItems=[];renderRegister();});
  view.querySelectorAll("[data-open-pending]").forEach(button=>button.addEventListener("click",()=>openDetail(button.dataset.openPending)));
  document.getElementById("recWarehouse")?.addEventListener("change",event=>{event.target.dataset.manualPlace="1";delete event.target.dataset.nextPlace;scheduleRegisterDraft();syncTransferTarget();renderItems();renderEquipmentItems();updateStockAfterPreview();});
  document.getElementById("swapRoute")?.addEventListener("click",swapDraftRoute);
  document.getElementById("recTargetWarehouse")?.addEventListener("change",()=>{scheduleRegisterDraft();updateStockAfterPreview();});
  document.getElementById("recType")?.addEventListener("change",updateRegisterTypeDependentUI);
  renderItems();
  renderEquipmentItems();
  syncTransferTarget();
  updateStockAfterPreview();
  if(registerFormDraft){if(registerFormDraft.manualBase&&warehouses.includes(registerFormDraft.warehouse))document.getElementById("recWarehouse").dataset.manualPlace="1";[["recType","type"],["recWarehouse","warehouse"],["recDate","date"],["recTime","time"],["recTitle","title"],["recMemo","memo"]].forEach(([id,key])=>{const input=document.getElementById(id);if(input&&registerFormDraft[key]!==undefined)input.value=key==="warehouse"&&!warehouses.includes(registerFormDraft[key])?(warehouses[0]||""):registerFormDraft[key];});syncTransferTarget();const targetInput=document.getElementById("recTargetWarehouse");if(targetInput&&registerFormDraft.targetWarehouse&&registerFormDraft.targetWarehouse!==document.getElementById("recWarehouse")?.value)targetInput.value=registerFormDraft.targetWarehouse;renderItems();renderEquipmentItems();updateStockAfterPreview();}
  if(registerFormDraft && registerMode === "normal"){
    [["recLocationType","locationType"],["recLocationDetail","locationDetail"]].forEach(([id,key])=>{const input=document.getElementById(id);if(input&&registerFormDraft[key]!==undefined)input.value=registerFormDraft[key];});
  }
  if(registerMode==="quick"&&!document.getElementById("recType").value)document.getElementById("recType").value="사고";
  updateRegisterTypeDependentUI();
  view.querySelectorAll("input,select,textarea").forEach(input=>{input.addEventListener("input",scheduleRegisterDraft);input.addEventListener("change",scheduleRegisterDraft);});
}

function registerTypeChoices(values){return `<fieldset class="register-type-options"><legend>업무 구분</legend><select hidden id="recType">${values.map(t=>`<option>${esc(t)}</option>`).join("")}</select>${values.map(t=>`<button type="button" class="btn secondary compact" data-rec-choice="${esc(t)}">${esc(({사고:"사고 대응",작업:"일반 작업"})[t]||t)}</button>`).join("")}</fieldset>`;}
function updateRegisterTypeDependentUI(){
  view.querySelectorAll("[data-rec-choice]").forEach(b=>{const s=document.getElementById("recType");b.setAttribute("aria-pressed",String(b.dataset.recChoice===s.value));b.onclick=()=>{s.value=b.dataset.recChoice;s.dispatchEvent(new Event("change",{bubbles:true}));};});
  const card=document.getElementById("registerLocationCard");
  const isAccident=document.getElementById("recType")?.value === "사고";
  if(card){
    card.style.display=isAccident?"":"none";
    // Keep the input while switching kinds. collectRegisterLocation excludes it
    // from non-accident records without destroying unfinished input.
  }
  const saveButton=document.getElementById("saveRecord");
  if(saveButton){
    saveButton.textContent=registerMode==="quick"?(isAccident?"진행 중 사건 저장":"훈련 기록 저장"):(isAccident&&registerFlow!=="이송"?"진행 중 사건 저장":registerFlow+" 저장");
  }
}


function renderResourceEmptyAction(){
  const target=document.getElementById("resourceEmptyAction");
  if(!target) return;
  if(draftItems.length || draftEquipmentItems.length){ target.innerHTML=""; return; }
  const hint=registerMode==="quick"?"상단의 방제자재·방제장비에서 사용 내역을 추가하세요.":"상단의 방제자재·방제장비에서 추가하세요.";
  target.innerHTML=`<div class="emptybox compact-empty-action resource-add-empty">
    <div class="row-sub">${hint}</div>
  </div>`;
}

function collectRegisterLocation(){
  if(document.getElementById("recType")?.value !== "사고") return null;
  const type=document.getElementById("recLocationType")?.value || "";
  const detail=document.getElementById("recLocationDetail")?.value.trim() || "";
  return detail ? {type,detail} : null;
}

function collectRegisterEvidence(){
  return null;
}

function boxWeight(it){const m=/^\s*(\d+(?:\.\d+)?)\s*kg\s*\/\s*1?\s*(?:box|박스)\s*$/i.exec(itemOf(it.name)?.spec||"");return it.unit==="kg"&&m?Number(m[1]):0;}
function draftSplitPlan(index,base){
  const item=draftItems[index];if(registerFlow!=="출고"||!item||item.needsPlace||!Number.isFinite(Number(item.qty))||Number(item.qty)<=0)return null;
  const from=itemWarehouse(item,base),reserved=new Map();for(const [idx,i] of draftItems.entries()){if(idx===index||i.name!==item.name||!(Number(i.qty)>0))continue;const place=itemWarehouse(i,base);reserved.set(place,addQuantities(reserved.get(place)||0,i.qty));}
  const available=w=>Math.max(0,addQuantities(Number(state.stock[w]?.[item.name]||0),-(reserved.get(w)||0)));
  if(available(from)>=Number(item.qty))return null;
  const others=warehouses.filter(w=>w!==from).map(w=>({w,n:available(w)})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n);
  const plan=[];let needed=Number(item.qty);
  for(const {w,n} of [{w:from,n:available(from)},...others]){const qty=Math.min(n,needed);if(qty>0)plan.push({warehouse:w,qty});needed=addQuantities(needed,-qty);if(!needed)return plan;}
  return null;
}
function updateStockAfterPreview(){
  const target=document.getElementById("stockAfterPreview");if(!target)return;
  if(registerMode!=="normal"||!["출고","입고","이송"].includes(registerFlow)){target.innerHTML="";return;}
  const warehouse=document.getElementById("recWarehouse")?.value||"";
  const groups=new Map();for(const item of draftItems.filter(i=>!i.needsPlace&&Number(i.qty)>0)){const place=itemWarehouse(item,warehouse),names=groups.get(place)||new Map();names.set(item.name,{...item,qty:addQuantities(names.get(item.name)?.qty||0,item.qty)});groups.set(place,names);}const rows=Array.from(groups,([place,names])=>`<strong>${esc(place)}${place!==warehouse?" · 별도 보관장소":""}</strong>`+Array.from(names.values()).map(item=>{const place=itemWarehouse(item,warehouse),before=Number(state.stock[place]?.[item.name]||0),after=addQuantities(before,(registerFlow==="입고"?1:-1)*Number(item.qty||0));return `<div class="row-sub">${esc(item.name)} · ${after<0?`<strong>확인 필요 · ${materialQtyText(-after,item.unit,item)} 부족</strong>`:`${materialQtyText(before,item.unit,item)} → <strong>${materialQtyText(after,item.unit,item)}</strong>`}${after<0?" · "+warehouses.filter(w=>w!==place&&(registerFlow!=="이송"||w!==document.getElementById("recTargetWarehouse")?.value)&&Number(state.stock[w]?.[item.name])>0).map(w=>esc(w)+" "+materialQtyText(state.stock[w][item.name],item.unit,item)).join(" / "):""}</div>`;}).join(""));
  const dest=document.getElementById("recTargetWarehouse")?.value;
  document.querySelectorAll("#itemArea [data-qty]").forEach(input=>{const row=draftItems[Number(input.dataset.qty)],host=input.closest(".item-box");if(!row||!host)return;let hint=host.querySelector(".transfer-balance");if(registerFlow!=="이송"||!dest||!(Number(row.qty)>0)){hint?.remove();return;}if(!hint){hint=document.createElement("div");hint.className="row-sub transfer-balance";input.closest("label").after(hint);}const from=itemWarehouse(row,warehouse),send=groups.get(from)?.get(row.name)?.qty||0,receive=Array.from(groups.values()).reduce((n,g)=>addQuantities(n,g.get(row.name)?.qty||0),0),a=Number(state.stock[from]?.[row.name]||0),b=Number(state.stock[dest]?.[row.name]||0);hint.textContent=from===dest?"출발·도착 보관장소가 같습니다":`${from} ${a} → ${addQuantities(a,-send)} / ${dest} ${b} → ${addQuantities(b,receive)} ${row.unit}`;});
  const route=document.getElementById("transferRouteSummary");if(route){const m=draftItems.filter(i=>Number(i.qty)>0),g=draftEquipmentItems.filter(i=>Number(i.qty)>0);const sources=[...new Set([...m.map(i=>itemWarehouse(i,warehouse)),...g.map(i=>i.fromPlace||i.place||warehouse)])];route.textContent=registerFlow==="이송"&&dest?`${sources.join(", ")||warehouse} → ${dest} · 자재 ${new Set(m.map(i=>i.name)).size}종 · 장비 ${g.reduce((n,i)=>n+Number(i.qty),0)}대`:"";const save=document.getElementById("saveRecord");if(save)save.dataset.route=route.textContent;}
  if(registerFlow==="이송"&&dest){const totals=new Map();for(const it of draftItems.filter(i=>Number(i.qty)>0)){totals.set(it.name,addQuantities(totals.get(it.name)||0,it.qty));}for(const [name,qty] of totals){const it=itemOf(name);if(!it)continue;const before=Number(state.stock[dest]?.[name]||0);rows.push(`<div class="row-sub">도착 · ${esc(dest)} · ${esc(name)} · ${materialQtyText(before,it.unit,it)} → <strong>${materialQtyText(addQuantities(before,qty),it.unit,it)}</strong></div>`);}}
  if(registerFlow==="출고"&&typeof draftSplitPlan==="function")draftItems.forEach((i,index)=>{if(draftSplitPlan(index,warehouse))rows.push('<button type="button" class="btn secondary compact" data-split="'+index+'">'+esc(i.name)+' · 다른 창고에서 배분</button>');});
  target.innerHTML=rows.length?`<div class="callout"><strong>재고 반영 미리보기</strong>${rows.join("")}${recordStockIssues({flow:registerFlow,warehouse,items:draftItems,equipmentItems:draftEquipmentItems}).length?'<div class="row-sub">부족하면 확인 기록으로 저장됩니다 · 현재 재고 유지</div>':""}</div>`:"";
  target.querySelectorAll?.("[data-split]").forEach(b=>b.onclick=async()=>{const index=Number(b.dataset.split),item=draftItems[index],plan=draftSplitPlan(index,warehouse);if(!plan||!await askConfirm("출고 창고 배분",plan.map(i=>i.warehouse+" · "+qtyText(i.qty,item.unit)).join("\n"),"입력에 적용"))return;if(draftItems[index]!==item||registerFlow!=="출고"||warehouse!==document.getElementById("recWarehouse")?.value||JSON.stringify(plan)!==JSON.stringify(draftSplitPlan(index,warehouse)))return showFeedback("info","입력이나 재고가 바뀌었습니다 · 다시 확인해주세요");draftItems.splice(index,1,...plan.map(p=>({...item,...p,needsPlace:false})));renderItems();scheduleRegisterDraft();});
}

function caseAdditionSummary(record,items,gear){
  const totals=new Map();for(const [list,kind,newRow] of [[record.items||[],"자재",false],[record.equipmentItems||[],"장비",false],[items,"자재",true],[gear,"장비",true]])for(const i of list){const unit=kind==="장비"?"대":i.unit,key=JSON.stringify([kind,i.id||i.name,unit]),v=totals.get(key)||{name:i.name,unit,before:0,added:0},field=newRow?"added":"before";v[field]=addQuantities(v[field],Number(i.qty)||0);totals.set(key,v);}
  return [...totals.values()].filter(v=>v.added).map(v=>v.name+" · "+v.before+" + "+v.added+" = "+addQuantities(v.before,v.added)+" "+v.unit).join("\n");
}
function swapDraftRoute(){
  const from=document.getElementById("recWarehouse"),to=document.getElementById("recTargetWarehouse"),a=from.value,b=to.value;
  if(!a||!b||a===b)return showFeedback("info","먼저 서로 다른 출발·도착지를 선택해주세요");
  if(draftItems.some(i=>itemWarehouse(i,a)!==a))return showFeedback("info","출발지가 여러 곳입니다 · 품목별 출발지를 먼저 확인해주세요");
  const wrong=draftEquipmentItems.findIndex(i=>state.equipment.find(e=>e.id===i.id)?.place!==b);
  if(wrong>=0){const row=draftEquipmentItems[wrong],gear=state.equipment.find(e=>e.id===row.id),select=document.querySelector(`[data-equipment-name="${wrong}"]`);
    select?.scrollIntoView({block:"center"});return fieldError(select,`${gear?.name||row.name||"미선택 장비"} · 현재 ${gear?.place||"위치 미확인"} · 교환하려면 ${b}의 장비를 선택해주세요`);}
  from.value=b;from.dataset.manualPlace="1";syncTransferTarget();to.value=a;draftItems.forEach(i=>{i.warehouse=b;i.needsPlace=false;});renderItems();renderEquipmentItems();updateStockAfterPreview();scheduleRegisterDraft();
}
function warnDuplicateDraft(){const seen=new Set();for(const [i,row] of draftItems.entries()){if(!(Number(row.qty)>0))continue;const key=JSON.stringify([row.name,itemWarehouse(row,document.getElementById("recWarehouse")?.value)]);if(seen.has(key)){showFeedback("info",`자재 ${i+1} · 같은 창고에 동일 품목이 있습니다`);return true;}seen.add(key);}return false;}
function mergeDuplicateDraftItems({notify=false,preview=false}={}){
  const seen = new Map();
  let merged = false;
  draftItems.forEach(item => {
    if(!item?.name) return;
    const key=JSON.stringify([item.name,itemWarehouse(item,document.getElementById("recWarehouse")?.value||warehouses[0])]);
    if(seen.has(key)){
      const target = seen.get(key);
      target.qty = addQuantities(target.qty||0,item.qty||0);
      merged = true;
    }else{
      seen.set(key,{...item});
    }
  });
  if(preview)return [...seen.values()];
  if(merged){
    draftItems = [...seen.values()];
    scheduleRegisterDraft();
    if(notify) showFeedback("info","같은 자재는 기존 줄에 합쳤습니다");
  }
  return merged;
}

function chooseIssueWarehouse(row){
  const base=document.getElementById("recWarehouse");if(registerMode!=="normal"||registerFlow!=="출고"||row.manualPlace||base?.dataset.manualPlace||base?.dataset.nextPlace)return row;
  const available=warehouses.filter(w=>Number(state.stock[w]?.[row.name])>0);row.needsPlace=available.length>1;if(available.length===1)row.warehouse=available[0];return row;
}
function nextMaterialWarehouse(){const field=document.getElementById("recWarehouse");return field?.dataset.nextPlace||field?.value||warehouses[0];}
function addDraftItem(){
  const warehouse=nextMaterialWarehouse();
  const used=new Set(draftItems.map(item=>JSON.stringify([item.name,itemWarehouse(item,warehouse)])));
  const needsStock=registerMode==="normal"&&["출고","이송"].includes(registerFlow);
  const candidates=activeMaterials().filter(item=>!used.has(JSON.stringify([item.name,warehouse]))).sort((a,b)=>{
    const stockFirst=needsStock?Number(Number(state.stock[warehouse]?.[b.name]||0)>0)-Number(Number(state.stock[warehouse]?.[a.name]||0)>0):0;
    return stockFirst||materialRecentScore(b.name)-materialRecentScore(a.name)||a.name.localeCompare(b.name,"ko");
  });
  const item=(needsStock?candidates.find(row=>Number(state.stock[warehouse]?.[row.name]||0)>0):null)||candidates[0];
  if(!item){showFeedback("info","추가할 방제자재가 없습니다");return;}
  draftItems.push(chooseIssueWarehouse({cat:item.cat,name:item.name,qty:"",unit:item.unit,kind:item.kind,warehouse}));
  renderItems();
  scheduleRegisterDraft();
  updateRegisterDraftSummary();
  updateStockAfterPreview();
  revealRegisterRow(`[data-name="${draftItems.length-1}"]`);
  showFeedback("success","방제자재 추가");
}

function addDraftEquipmentItem(){
  const warehouse=document.getElementById("recWarehouse")?.value || "";
  if(draftEquipmentItems.some(item=>item.needsPlace)){showFeedback("info","기존 줄의 장비와 보관장소를 먼저 선택해주세요");return;}
  const used=new Set(draftEquipmentItems.map(item=>item.id).filter(Boolean));
  const candidates=activeEquipment("",{forUse:registerMode==="quick"||registerFlow==="출고"}).filter(item=>!used.has(item.id));
  const isTransfer=registerMode==="normal"&&registerFlow==="이송";
  const available=(isTransfer?candidates.filter(item=>item.place===warehouse):candidates).sort((a,b)=>equipmentRecentScore(b)-equipmentRecentScore(a)||a.name.localeCompare(b.name,"ko"));
  const equipment=available.find(item=>item.place===warehouse&&Number(item.qty||0)>0)||available[0];
  if(!equipment){showFeedback("info",isTransfer?"출발 보관에 추가할 방제장비가 없습니다":"추가할 방제장비가 없습니다");return;}
  const ambiguous=registerMode==="normal"&&registerFlow==="출고"&&new Set(available.filter(e=>e.name===equipment.name).map(e=>e.place)).size>1&&!document.getElementById("recWarehouse")?.dataset.manualPlace;
  draftEquipmentItems.push({id:ambiguous?"":equipment.id,name:equipment.name,cat:equipment.cat || "기타장비",qty:"",place:ambiguous?"":equipment.place,needsPlace:ambiguous,spec:equipment.spec || equipment.detail || "",model:equipment.model || ""});
  renderEquipmentItems();
  scheduleRegisterDraft();
  updateRegisterDraftSummary();
  updateStockAfterPreview();
  revealRegisterRow(`[data-equipment-name="${draftEquipmentItems.length-1}"]`);
  showFeedback("success","방제장비 추가");
}

function openRegisterMaterialPicker(){
  const warehouse=nextMaterialWarehouse();
  const isTransfer=registerMode==="normal"&&registerFlow==="이송";
  const used=new Set(draftItems.map(item=>`${item.name}|${itemWarehouse(item,warehouse)}`).filter(Boolean));
  const sortedCatalog=activeMaterials().filter(item=>!used.has(JSON.stringify([item.name,warehouse]))).sort((a,b)=>materialRecentScore(b.name)-materialRecentScore(a.name)||a.name.localeCompare(b.name,"ko"));
  if(!sortedCatalog.length){
    if(isTransfer){ showFeedback("info","추가할 다른 자재가 없습니다"); return; }
    openRegisterNewMaterialForm();
    return;
  }
  const sortedCats=[...new Set(sortedCatalog.map(item=>item.cat))].sort((a,b)=>Math.max(0,...sortedCatalog.filter(item=>item.cat===b).map(item=>materialRecentScore(item.name)))-Math.max(0,...sortedCatalog.filter(item=>item.cat===a).map(item=>materialRecentScore(item.name)))||a.localeCompare(b,"ko"));
  const firstCat=sortedCats[0] || "";
  openEntryModal(`${entryHeader("자재 추가",warehouse)}
    <div class="form">
      <div class="global-search-hint">기존 목록에서 먼저 고르고, 목록에 없으면 하단 신규추가를 누르세요.</div>
      <label>분류<select id="registerMaterialCat">${sortedCats.map(cat=>`<option>${esc(cat)}</option>`).join("")}</select></label>
      <label>자재<select id="registerMaterialName"></select></label>
      <button class="btn primary" id="saveRegisterMaterial" type="button">추가</button>
      ${isTransfer?"":`<button class="btn secondary" id="openNewMaterialFromRegister" type="button">+ 신규 자재 추가</button>`}
    </div>`);
  const renderNames=()=>{
    const cat=document.getElementById("registerMaterialCat")?.value || firstCat;
    const rows=sortedCatalog.filter(item=>item.cat===cat);
    const select=document.getElementById("registerMaterialName");
    if(select)select.innerHTML=rows.map(item=>`<option value="${esc(item.name)}">${esc(materialLocationLabel(item,warehouse))}</option>`).join("");
    refreshResourceLocations();
  };
  document.getElementById("registerMaterialCat")?.addEventListener("change",renderNames);
  document.getElementById("openNewMaterialFromRegister")?.addEventListener("click",openRegisterNewMaterialForm);
  renderNames();
  document.getElementById("saveRegisterMaterial")?.addEventListener("click",()=>{
    const name=document.getElementById("registerMaterialName")?.value || "";
    const f=itemOf(name);
    if(!f){ showFeedback("error","자재를 선택해주세요"); return; }
    draftItems.push(chooseIssueWarehouse({cat:f.cat,name:f.name,qty:"",unit:f.unit,kind:f.kind,warehouse}));
    closeEntryModal();
    renderItems();
    scheduleRegisterDraft();
    updateRegisterDraftSummary();
    showFeedback("success","자재 1건 추가");
  });
}

function openRegisterNewMaterialForm(){
  const warehouse=nextMaterialWarehouse();
  openEntryModal(`${entryHeader("신규 자재 추가",warehouse)}
    <div class="form entry-form simple-resource-form">
      <label>품목명<input id="registerNewMaterialName" placeholder="품목명을 입력하세요"></label>
      <label>분류<select id="registerNewMaterialCat">${cats.map(cat=>`<option>${esc(cat)}</option>`).join("")}</select></label>
      <label>단위<input id="registerNewMaterialUnit" value="개" placeholder="예: kg, L, 개"></label>
      <label>규격<input id="registerNewMaterialSpec" placeholder="규격·모델명을 입력하세요"></label>
      <button class="btn primary" id="saveRegisterNewMaterial" type="button">추가</button>
    </div>`);
  document.getElementById("saveRegisterNewMaterial")?.addEventListener("click",()=>{
    const name=document.getElementById("registerNewMaterialName")?.value.trim() || "";
    const cat=document.getElementById("registerNewMaterialCat")?.value || "기타";
    const unit=document.getElementById("registerNewMaterialUnit")?.value.trim() || "개";
    const spec=document.getElementById("registerNewMaterialSpec")?.value.trim() || "";
    if(!safeInventoryKey(name)){fieldError("#registerNewMaterialName","올바른 품목명을 입력해주세요");return;}
    if(state.catalog.some(item=>item.name===name)){ showFeedback("error","이미 등록된 자재명입니다"); return; }
    const item={cat,name,unit,spec,kind:"consume",memo:"",photo:"",updatedAt:new Date().toISOString()};
    const before=JSON.stringify(state);ensureCatalogItem(item,{persist:false});
    if(!saveStateTransaction(before,"신규 자재 저장 실패 · 입력은 유지됩니다"))return;
    draftItems.push(chooseIssueWarehouse({cat:item.cat,name:item.name,qty:"",unit:item.unit,kind:item.kind,warehouse}));
    closeEntryModal();
    renderItems();
    scheduleRegisterDraft();
    updateRegisterDraftSummary();
    showFeedback("success","신규 자재 추가 완료");
  });
}

function openRegisterEquipmentPicker(){
  const warehouse=document.getElementById("recWarehouse")?.value || "";
  const isTransfer=registerMode==="normal"&&registerFlow==="이송";
  if(draftEquipmentItems.some(item=>item.needsPlace)){showFeedback("info","기존 줄의 장비와 보관장소를 먼저 선택해주세요");return;}
  const used=new Set(draftEquipmentItems.map(item=>item.id).filter(Boolean));
  const candidates=activeEquipment("",{forUse:registerMode==="quick"||registerFlow==="출고"}).filter(item=>!used.has(item.id));
  const available=isTransfer?candidates.filter(item=>item.place===warehouse):candidates;
  if(!available.length){
    if(isTransfer){ showFeedback("info","출발 보관에 추가할 다른 장비가 없습니다"); return; }
    openRegisterNewEquipmentForm();
    return;
  }
  const gearScore=equipmentRecentScore;const templates=[...available].sort((a,b)=>equipmentRecentScore(b)-equipmentRecentScore(a)||equipmentRegisterLabel(a).localeCompare(equipmentRegisterLabel(b),"ko"));
  const sortedCats=[...new Set(templates.map(item=>item.cat||"기타장비"))].sort((a,b)=>Math.max(0,...templates.filter(item=>(item.cat||"기타장비")===b).map(gearScore))-Math.max(0,...templates.filter(item=>(item.cat||"기타장비")===a).map(gearScore))||a.localeCompare(b,"ko"));
  const firstCat=sortedCats[0] || "";
  openEntryModal(`${entryHeader("장비 추가",warehouse||"보관 미지정")}
    <div class="form">
      <div class="global-search-hint">기존 목록에서 먼저 고르고, 목록에 없으면 하단 신규추가를 누르세요.</div>
      <label>장비 분류<select id="registerEquipmentCat">${sortedCats.map(cat=>`<option ${cat===firstCat?"selected":""}>${esc(cat)}</option>`).join("")}</select></label>
      <label>장비<select id="registerEquipmentName"></select></label>
      <button class="btn primary" id="saveRegisterEquipment" type="button">추가</button>
      ${isTransfer?"":`<button class="btn secondary" id="openNewEquipmentFromRegister" type="button">+ 신규 장비 추가</button>`}
    </div>`);
  const renderNames=()=>{
    const cat=document.getElementById("registerEquipmentCat")?.value || firstCat;
    const rows=templates.filter(item=>(item.cat||"기타장비")===cat);
    const select=document.getElementById("registerEquipmentName");
    if(select)select.innerHTML=rows.map(item=>`<option value="${esc(item.id)}">${esc(equipmentRegisterLabel(item))}</option>`).join("");
    refreshResourceLocations();
  };
  document.getElementById("registerEquipmentCat")?.addEventListener("change",renderNames);
  document.getElementById("openNewEquipmentFromRegister")?.addEventListener("click",openRegisterNewEquipmentForm);
  renderNames();
  document.getElementById("saveRegisterEquipment")?.addEventListener("click",()=>{
    const equipment=state.equipment.find(item=>item.id===document.getElementById("registerEquipmentName")?.value);
    if(!equipment){ showFeedback("error","장비를 선택해주세요"); return; }
    draftEquipmentItems.push({id:equipment.id,name:equipment.name,cat:equipment.cat || "기타장비",qty:"",place:equipment.place,spec:equipment.spec||equipment.detail||"",model:equipment.model||""});
    closeEntryModal();
    renderEquipmentItems();
    scheduleRegisterDraft();
    updateRegisterDraftSummary();
    showFeedback("success","장비 1건 추가");
  });
}

function openRegisterNewEquipmentForm(){
  const warehouse=document.getElementById("recWarehouse")?.value || warehouses[0];
  openEntryModal(`${entryHeader("신규 장비 추가",warehouse)}
    <div class="form entry-form simple-resource-form">
      <label>장비명<input id="registerNewEquipmentName" placeholder="장비명을 입력하세요"></label>
      <label>장비 분류<select id="registerNewEquipmentCat">${equipmentCategories.map(cat=>`<option>${esc(cat)}</option>`).join("")}</select></label>
      <label>규격<input id="registerNewEquipmentSpec" placeholder="규격·모델명을 입력하세요"></label>
      <label>보유 수량<input id="registerNewEquipmentQty" type="number" inputmode="numeric" min="1" step="1" value="1"></label>
      <button class="btn primary" id="saveRegisterNewEquipment" type="button">추가</button>
    </div>`);
  document.getElementById("saveRegisterNewEquipment")?.addEventListener("click",()=>{
    const name=document.getElementById("registerNewEquipmentName")?.value.trim() || "";
    const cat=document.getElementById("registerNewEquipmentCat")?.value || "기타장비";
    const spec=document.getElementById("registerNewEquipmentSpec")?.value.trim() || "";
    const qty=finiteQuantity(document.getElementById("registerNewEquipmentQty")?.value,"대");
    if(!safeInventoryKey(name)){fieldError("#registerNewEquipmentName","올바른 장비명을 입력해주세요");return;}
    if(qty===null||qty<=0){showFeedback("error","보유 수량은 1 이상의 정수만 가능합니다");return;}
    if(state.equipment.some(item=>item.name===name&&item.place===warehouse)){ showFeedback("error","이 창고에 같은 장비명이 있습니다"); return; }
    const equipment={id:uid(),cat,name,spec,detail:spec,model:spec,qty,place:warehouse,memo:"",etc:"",photo:"",photos:[],battery:"",fuel:"",status:"정상",maintenance:[],moves:[],updatedAt:new Date().toISOString()};
    const before=JSON.stringify(state);
    state.equipment.push(equipment);
    if(!saveStateTransaction(before,"신규 장비 저장 실패 · 입력은 유지됩니다"))return;
    draftEquipmentItems.push({id:equipment.id,name:equipment.name,cat:equipment.cat,qty:"",place:equipment.place,spec:equipment.spec,model:equipment.model});
    closeEntryModal();
    renderEquipmentItems();
    scheduleRegisterDraft();
    updateRegisterDraftSummary();
    showFeedback("success","신규 장비 추가 완료");
  });
}

function equipmentRegisterLabel(equipment){
  const spec=equipment.spec || equipment.detail || "규격 미입력";
  const model=equipment.model && equipment.model!==spec ? ` · ${equipment.model}` : "";
  return `${equipment.managementNo||equipment.managementNumber?(equipment.managementNo||equipment.managementNumber)+" · ":""}[${placeLabel(equipment.place)}] ${equipment.name} · ${spec}${model} · ${equipmentAvailabilityText(equipment)}`;
}

function renderEquipmentItems(){
  const area=document.getElementById("equipmentItemArea");
  if(!area) return;
  if(!draftEquipmentItems.length){ area.innerHTML=""; renderResourceEmptyAction();updateRegisterDraftSummary();updateStockAfterPreview(); return; }
  const sourceWarehouse=document.getElementById("recWarehouse")?.value || "";
  const selectableEquipment=registerMode==="normal"&&registerFlow==="이송"?activeEquipment().filter(e=>e.place===sourceWarehouse):activeEquipment("",{forUse:registerMode==="quick"||registerFlow==="출고"});
  area.innerHTML=`<div class="group-title">${registerMode==="normal"&&registerFlow==="입고"?"입고 장비":registerMode==="normal"&&registerFlow==="이송"?"이송 장비":"사용 장비"}</div>`+draftEquipmentItems.map((item,index) => {
    const selected=item.needsPlace?null:selectableEquipment.find(e=>e.id===item.id) || state.equipment.find(e=>e.id===item.id) || selectableEquipment[0] || state.equipment[0];
    const selectedCategory=selected?.cat || item.cat || "기타장비";
    const equipmentSource=selectableEquipment;
    const categories=[...new Set([...equipmentSource.map(e=>e.cat || "기타장비"),selectedCategory])].sort((a,b)=>a.localeCompare(b,"ko"));
    const categoryEquipment=equipmentSource.filter(e=>(e.cat || "기타장비")===selectedCategory).sort((a,b)=>equipmentRegisterLabel(a).localeCompare(equipmentRegisterLabel(b),"ko"));
    if(selected&&!categoryEquipment.some(e=>e.id===selected.id))categoryEquipment.unshift(selected);
    return `<div class="item-box"><div class="form">
      <div class="register-item-heading"><strong>장비 ${index+1}</strong><button class="btn gray compact" data-equipment-remove="${index}" type="button" aria-label="등록에서 ${esc(item.name)} 줄 빼기">이 줄 빼기</button></div>
      <label>장비 종류<select data-equipment-category="${index}">${categories.map(cat=>`<option value="${esc(cat)}" ${cat===selectedCategory?"selected":""}>${esc(cat)}</option>`).join("")}</select></label>
      <label>장비 선택<select data-equipment-name="${index}">${item.needsPlace?'<option value="" selected>장비와 보관장소 선택</option>':""}${categoryEquipment.map(e=>`<option value="${e.id}" ${e.id===item.id?"selected":""}>${esc(equipmentRegisterLabel(e))}</option>`).join("")}</select></label>
      <div class="row-sub">${esc(selected?.cat || "분류 미지정")} · 규격 ${esc(selected?.spec || selected?.detail || "미입력")} · 모델 ${esc(selected?.model || "미입력")} · ${esc(selected?.place || "보관 미지정")}${selected?.memo || selected?.etc ? ` · ${esc(selected.memo || selected.etc)}` : ""}</div>
      <div class="row-sub">${selected?esc(equipmentAvailabilityText(selected)):"장비를 선택해주세요"}</div><label>${registerMode==="normal"&&registerFlow==="입고"?"입고":registerMode==="normal"&&registerFlow==="이송"?"이송":"사용"} 수량<input type="number" inputmode="numeric" min="1" step="1" data-equipment-qty="${index}" value="${item.qty ?? ""}" placeholder="수량 입력" aria-label="${esc(item.name)} 수량"></label>
    </div></div>`;
  }).join("");
  area.querySelectorAll("[data-equipment-category]").forEach(select=>select.addEventListener("change",()=>{
    const index=Number(select.dataset.equipmentCategory);if(registerMode==="normal"&&registerFlow==="출고"){draftEquipmentItems[index]={cat:select.value,id:"",name:"",place:"",needsPlace:true,qty:draftEquipmentItems[index].qty};scheduleRegisterDraft();renderEquipmentItems();return;}const equipment=(selectableEquipment.length?selectableEquipment:(state.equipment || [])).filter(e=>(e.cat || "기타장비")===select.value).sort((a,b)=>equipmentRegisterLabel(a).localeCompare(equipmentRegisterLabel(b),"ko"))[0];if(!equipment)return;
    draftEquipmentItems[index]={id:equipment.id,name:equipment.name,cat:equipment.cat || "기타장비",qty:draftEquipmentItems[index].qty || "",place:equipment.place,spec:equipment.spec || equipment.detail || "",model:equipment.model || ""};scheduleRegisterDraft();renderEquipmentItems();
  }));
  area.querySelectorAll("[data-equipment-name]").forEach(select=>select.addEventListener("change",()=>{
    const index=Number(select.dataset.equipmentName); const equipment=state.equipment.find(e=>e.id===select.value);
    if(!equipment) return;
    draftEquipmentItems[index]={id:equipment.id,name:equipment.name,cat:equipment.cat || "기타장비",qty:draftEquipmentItems[index].qty || "",place:equipment.place,spec:equipment.spec || equipment.detail || "",model:equipment.model || ""};scheduleRegisterDraft();renderEquipmentItems();
  }));
  area.querySelectorAll("[data-equipment-qty]").forEach(input=>input.addEventListener("input",()=>{ draftEquipmentItems[Number(input.dataset.equipmentQty)].qty=input.value;scheduleRegisterDraft();updateRegisterDraftSummary();updateStockAfterPreview(); }));
  area.querySelectorAll("[data-equipment-remove]").forEach(button=>button.addEventListener("click",()=>{ draftEquipmentItems.splice(Number(button.dataset.equipmentRemove),1);scheduleRegisterDraft();renderEquipmentItems();updateRegisterDraftSummary();showFeedback("info","장비 줄 삭제"); }));
  renderResourceEmptyAction();
  refreshResourceLocations();
  updateRegisterDraftSummary();updateStockAfterPreview();
}

function registerStockInfo(item){
  if(item.needsPlace)return null;
  const selected=itemWarehouse(item,document.getElementById("recWarehouse")?.value||"");
  if(!selected)return null;
  return {label:`${selected} 현재 재고`,qty:Number(state.stock[selected]?.[item.name]||0)};
}

function renderItems(){
  const area = document.getElementById("itemArea");
  if(!draftItems.length){
    area.innerHTML = "";
    renderResourceEmptyAction();
    refreshResourceLocations();
    updateRegisterDraftSummary();updateStockAfterPreview();
    return;
  }
  area.innerHTML = draftItems.map((it,idx) => {const current=registerStockInfo(it);return `
    <div class="item-box">
      <div class="form">
        <div class="register-item-heading"><strong>자재 ${idx+1}</strong><button class="btn gray compact" data-remove="${idx}" type="button" aria-label="등록에서 ${esc(it.name)} 줄 빼기">이 줄 빼기</button></div>
        <label>분류<select data-cat="${idx}">${cats.map(c=>`<option value="${c}" ${it.cat===c?"selected":""}>${c}</option>`).join("")}</select></label>
        <label>자재<select data-name="${idx}">${activeMaterials(it.name).filter(x=>x.cat===it.cat).map(x=>`<option value="${esc(x.name)}" ${it.name===x.name?"selected":""}>${esc(x.name)}${x.spec?" · "+esc(x.spec):""}${x.archived?" · 보관 처리":""}</option>`).join("")}</select></label>
        <label>${registerMode==="quick"?"사용 보관장소":registerFlow==="입고"?"입고 보관장소":registerFlow==="이송"?"출발 보관장소":"자재 보관장소"}<select data-item-warehouse="${idx}">${it.needsPlace?'<option value="" selected>출발 창고 선택</option>':""}${(registerFlow==="입고"?warehouses:[...warehouses].sort((a,b)=>Number(Number(state.stock[b]?.[it.name])>0)-Number(Number(state.stock[a]?.[it.name])>0))).map(place=>`<option value="${esc(place)}" ${!it.needsPlace&&itemWarehouse(it,document.getElementById("recWarehouse")?.value||warehouses[0])===place?"selected":""}>${esc(place)} · ${Number(state.stock[place]?.[it.name]||0)}${esc(it.unit||"")}</option>`).join("")}</select></label>
        <button class="link-btn" type="button" data-next-place="${idx}">다음 자재도 이 창고</button>
        <label>수량 (${esc(it.unit)})<input type="number" inputmode="${integerUnit(it.unit)?"numeric":"decimal"}" min="0" step="${integerUnit(it.unit)?"1":"0.1"}" data-qty="${idx}" value="${it.qty ?? ""}" placeholder="수량 입력" aria-label="${esc(it.name)} 수량 (${esc(it.unit)})"></label>
        <div class="qty-quick" aria-label="수량 빠른 입력"><button type="button" data-qty-add="1" data-qty-index="${idx}">+1</button><button type="button" data-qty-add="5" data-qty-index="${idx}">+5</button><button type="button" data-qty-add="10" data-qty-index="${idx}">+10</button><button type="button" data-qty-clear="${idx}">초기화</button></div>
        ${current?`<div class="register-stock-now"><span>${esc(current.label)}</span><strong>${materialQtyText(current.qty,it.unit,it)}</strong></div>`:""}
        ${isDispersant(it)?`<div class="can-converter"><label>18L 캔 수<input type="number" inputmode="numeric" min="0" step="1" data-can-qty="${idx}" value="${it.qty && Number(it.qty)%18===0?Number(it.qty)/18:""}" placeholder="캔 개수"></label><div data-can-result="${idx}">${it.qty?`${Number(it.qty)/18}캔 = ${Number(it.qty)}L`:"캔 수를 입력하면 리터로 환산됩니다"}</div></div>`:""}
        ${boxWeight(it)?`<label>박스 수 (1박스 = ${boxWeight(it)}kg)<input data-box-index="${idx}" type="number" min="0" step="1" inputmode="numeric" placeholder="박스 → kg 환산"></label>`:""}
      </div>
    </div>
  `;}).join("");
  area.querySelectorAll("[data-cat]").forEach(s => s.addEventListener("change", () => {
    const idx = Number(s.dataset.cat);
    const f = activeMaterials().find(x => x.cat === s.value);
    if(!f){showFeedback("info","이 분류에 사용 중인 자재가 없습니다");renderItems();return;}
    draftItems[idx] = {manualPlace:draftItems[idx].manualPlace,cat:f.cat,name:f.name,qty:draftItems[idx].unit===f.unit?draftItems[idx].qty||"":"",unit:f.unit,kind:f.kind,warehouse:itemWarehouse(draftItems[idx],document.getElementById("recWarehouse")?.value||warehouses[0])};chooseIssueWarehouse(draftItems[idx]);
    scheduleRegisterDraft();
    renderItems();
  }));
  area.querySelectorAll("[data-name]").forEach(s => s.addEventListener("change", () => {
    const idx = Number(s.dataset.name);
    const f = itemOf(s.value);
    if(draftItems[idx].unit!==f.unit)draftItems[idx].qty="";draftItems[idx].cat = f.cat;
    draftItems[idx].name = f.name;
    draftItems[idx].unit = f.unit;
    draftItems[idx].kind = f.kind;
    draftItems[idx].warehouse = itemWarehouse(draftItems[idx],document.getElementById("recWarehouse")?.value||warehouses[0]);chooseIssueWarehouse(draftItems[idx]);
    warnDuplicateDraft();
    scheduleRegisterDraft();
    renderItems();
  }));
  area.querySelectorAll("[data-next-place]").forEach(button=>button.onclick=()=>{const field=document.getElementById("recWarehouse");if(field){field.dataset.nextPlace=itemWarehouse(draftItems[Number(button.dataset.nextPlace)],field.value);showFeedback("info","다음 자재 보관장소 · "+field.dataset.nextPlace);}});
  area.querySelectorAll("[data-item-warehouse]").forEach(select=>select.addEventListener("change",()=>{
    const index=Number(select.dataset.itemWarehouse);
    draftItems[index].warehouse=select.value;draftItems[index].manualPlace=!!select.value;draftItems[index].needsPlace=!select.value;
    warnDuplicateDraft();
    scheduleRegisterDraft();
    renderItems();
    updateRegisterDraftSummary();
    updateStockAfterPreview();
  }));
  if(!area.dataset.quantityNav){area.dataset.quantityNav="1";area.addEventListener("keydown",e=>{if(e.key!=="Enter"||e.isComposing||!e.target.matches("[data-qty]"))return;const next=area.querySelector(`[data-qty="${Number(e.target.dataset.qty)+1}"]`);if(next){e.preventDefault();e.stopPropagation();next.focus();next.select();}},true);}
  area.querySelectorAll("[data-qty]").forEach(i => i.addEventListener("input", () => {
    const raw=i.value;if(i.validity?.badInput||raw!==""&&!/^\d*(?:\.\d*)?$/.test(raw)){i.setCustomValidity?.("양수 또는 0을 일반 숫자로 입력해주세요");draftItems[Number(i.dataset.qty)].qty="";updateRegisterDraftSummary();updateStockAfterPreview();scheduleRegisterDraft();return;}i.setCustomValidity?.("");let val=raw;
    const parts = val.split(".");
    if(parts.length > 2) val = parts[0] + "." + parts.slice(1).join("");
    if(val.length > 1 && val[0] === "0" && val[1] !== ".") val = String(Number(val));
    i.value = val;
    draftItems[Number(i.dataset.qty)].qty = val === "" ? "" : Number(val);
    syncRegisterItemQuantity(Number(i.dataset.qty),{preserveInput:true});
  }));
  area.querySelectorAll("[data-box-index]").forEach(input=>input.oninput=()=>{const n=Number(input.dataset.boxIndex),qty=area.querySelector(`[data-qty="${n}"]`);qty.value=input.value!==""&&Number.isSafeInteger(input.valueAsNumber)&&input.valueAsNumber>=0?String(Number((input.valueAsNumber*boxWeight(draftItems[n])).toFixed(6))):"";qty.dispatchEvent(new Event("input",{bubbles:true}));});
  area.querySelectorAll("[data-qty]").forEach(q=>q.addEventListener("input",()=>{const box=area.querySelector(`[data-box-index="${q.dataset.qty}"]`);if(box){const count=Number(q.value)/boxWeight(draftItems[Number(q.dataset.qty)]);box.value=q.value!==""&&Number.isInteger(count)?count:"";}}));
  area.querySelectorAll("[data-can-qty]").forEach(input=>input.addEventListener("input",()=>{const index=Number(input.dataset.canQty),cans=Number(input.value||0);if(!Number.isSafeInteger(cans)||cans<0||input.validity?.badInput){input.setCustomValidity("캔 수는 0 이상의 정수입니다");input.reportValidity();return;}input.setCustomValidity("");const liters=cans*18;draftItems[index].qty=liters;const qtyInput=area.querySelector(`[data-qty="${index}"]`);if(qtyInput){qtyInput.value=input.value===""?"":String(liters);qtyInput.setCustomValidity("");}const result=area.querySelector(`[data-can-result="${index}"]`);if(result)result.textContent=`${cans}캔 = ${liters}L`;scheduleRegisterDraft();updateRegisterDraftSummary();updateStockAfterPreview();}));
  area.querySelectorAll("[data-remove]").forEach(b => b.addEventListener("click", () => {
    draftItems.splice(Number(b.dataset.remove), 1);
    scheduleRegisterDraft();
    renderItems();
    updateRegisterDraftSummary();
    showFeedback("info","자재 줄 삭제");
  }));
  area.querySelectorAll("[data-qty-add]").forEach(button => button.addEventListener("click", () => {
    const idx = Number(button.dataset.qtyIndex);
    draftItems[idx].qty = addQuantities(draftItems[idx].qty || 0,button.dataset.qtyAdd || 0);
    syncRegisterItemQuantity(idx);
  }));
  area.querySelectorAll("[data-qty-clear]").forEach(button => button.addEventListener("click", () => {
    const index=Number(button.dataset.qtyClear);
    draftItems[index].qty = "";
    syncRegisterItemQuantity(index);
  }));
  renderResourceEmptyAction();
  refreshResourceLocations();
  updateRegisterDraftSummary();updateStockAfterPreview();
}

async function saveRecord(){return runWorkflow("register",performSaveRecord);}
function canAppendIssue(r){return r.status==="pending"&&r.type==="사고"&&!r.stockReview&&(r.pendingFlow||"출고")==="출고";}
async function performSaveRecord(append=false){
  const errors=Array.from(document.querySelectorAll("#itemArea input:invalid,#equipmentItemArea input:invalid"));if(errors.length){fieldError(errors[0],errors[0].validationMessage+(errors.length>1?" · 그 외 "+(errors.length-1)+"곳 확인":""));return;}if(!registerNumbersValid())return;
  const type = document.getElementById("recType").value;
  const warehouse = document.getElementById("recWarehouse").value;
  const targetWarehouse = document.getElementById("recTargetWarehouse")?.value || "";
  const date = document.getElementById("recDate").value || todayISO();
  const title = document.getElementById("recTitle").value.trim();
  const memo = document.getElementById("recMemo").value.trim();
  const location=collectRegisterLocation();
  const evidence=collectRegisterEvidence();
  const gearMissing=draftEquipmentItems.findIndex(g=>g.needsPlace&&Number(g.qty)>0);if(gearMissing>=0){fieldError(`[data-equipment-name="${gearMissing}"]`,"장비와 보관장소를 선택해주세요");return;}
  const unresolved=draftItems.findIndex(r=>r.needsPlace&&Number(r.qty)>0);if(unresolved>=0){fieldError(`[data-item-warehouse="${unresolved}"]`,"출발 창고를 선택해주세요");return;}
  if(warnDuplicateDraft()&&!await askConfirm("중복 자재 확인","같은 창고의 같은 품목을 합산해 저장할까요?","합산"))return;
  const saveItems=mergeDuplicateDraftItems({preview:true});
  const items = saveItems.map(x => ({...x, warehouse:itemWarehouse(x,warehouse||warehouses[0]), qty:integerUnit(x.unit)?Math.round(Number(x.qty || 0)):Number(x.qty || 0)})).filter(x => x.qty > 0);
  const gearIds=draftEquipmentItems.filter(i=>Number(i.qty)>0).map(i=>i.id);if(new Set(gearIds).size!==gearIds.length&&!await askConfirm("중복 장비 확인","같은 장비의 수량을 합산할까요?","합산"))return;
  const equipmentItems = draftEquipmentItems.reduce((rows,item)=>{const existing=rows.find(row=>row.id===item.id);if(existing)existing.qty=Number(existing.qty||0)+Number(item.qty||0);else rows.push({...item});return rows;},[]).map(x => ({...x,qty:Math.round(Number(x.qty || 0))})).filter(x=>x.qty>0);
  const checklist=[];
  if(items.some(item=>!itemOf(item.name)||!warehouses.includes(item.warehouse))){showFeedback("error","품목별 보관장소를 다시 확인해주세요");return;}
  if(equipmentItems.some(item=>!state.equipment.some(equipment=>equipment.id===item.id))){showFeedback("error","현재 목록에 없는 장비입니다 · 다시 선택해주세요");return;}

  if(registerMode === "normal" && !append && !title){fieldError("#recTitle","제목을 입력해주세요");return;}
  if(registerMode === "normal" && !items.length && !equipmentItems.length){
    const quantity=document.querySelector("#itemArea [data-qty],#equipmentItemArea [data-equipment-qty]");
    if(quantity)fieldError(quantity,"수량을 입력해주세요");
    else showSnack(registerFlow==="이송"?"이송할 자재 또는 장비를 추가해주세요":"자재 또는 장비를 추가해주세요");
    return;
  }
  if(registerMode === "normal" && registerFlow === "이송"){
    if(!warehouse||!targetWarehouse){ showFeedback("error","출발·도착 보관을 선택해주세요"); return; }
    if(items.some(item=>item.warehouse===targetWarehouse)){ fieldError(`[data-item-warehouse="${draftItems.findIndex(i=>Number(i.qty)>0&&itemWarehouse(i,warehouse)===targetWarehouse)}"]`,"출발·도착 보관장소가 같습니다"); return; }
    if(warehouse===targetWarehouse&&equipmentItems.length){ showFeedback("error","장비 출발 보관과 도착 보관을 다르게 선택해주세요"); return; }
    const wrongPlaceEquipment=equipmentItems.find(entry=>state.equipment.find(item=>item.id===entry.id)?.place!==warehouse);
    if(wrongPlaceEquipment){ showFeedback("error","이송 장비는 출발 보관에 있는 장비만 선택할 수 있습니다"); return; }
  }
  const unusuallyLarge=items.find(entry=>{const current=Number(state.stock[entry.warehouse]?.[entry.name]||0);return entry.qty>=100&&entry.qty>Math.max(100,current*1.5);});
  if(unusuallyLarge&&!await askConfirm("큰 수량 확인",`${unusuallyLarge.name} ${materialQtyText(unusuallyLarge.qty,unusuallyLarge.unit,unusuallyLarge)}을 저장할까요?`,"계속 저장"))return;
  if(append){
    if(registerMode!=="normal"||registerFlow!=="출고")return;
    const eligible=state.records.filter(canAppendIssue);
    openEntryModal(`${entryHeader("자원을 추가할 사건","기존 사건의 제목과 위치 유지 · 종결 전까지 재고 미반영")}${eligible.map(r=>`<button class="list-row" type="button" data-append-to="${esc(r.id)}">${esc(r.title)} · ${esc(r.date)} · ${esc(r.location?.detail||r.warehouse||"위치 미지정")}</button>`).join("")}`);
    document.querySelectorAll("[data-append-to]").forEach(b=>b.onclick=()=>runWorkflow("append-case",async()=>{
      const r=state.records.find(x=>x.id===b.dataset.appendTo);if(!r||!canAppendIssue(r))return;
      const expected=JSON.stringify(state);if(!await askConfirm("사건에 추가",r.title+"\n"+caseAdditionSummary(r,items,equipmentItems),"추가"))return;
      if(JSON.stringify(state)!==expected){showFeedback("warning","사건이 변경됐습니다. 다시 확인해주세요");return;}
      r.items=[...(r.items||[]),...items];r.equipmentItems=mergeBundleRows([...(r.equipmentItems||[]).map(i=>({...i})),...equipmentItems],"id");if(memo)r.memo=[r.memo,memo].filter(Boolean).join("\n");r.updatedAt=new Date().toISOString();
      if(!saveStateTransaction(expected,"사건 추가 실패 · 입력 유지"))return;draftItems=[];draftEquipmentItems=[];clearRegisterDraft();closeEntryModal();setPage("history",{skipGuard:true});openDetail(r.id);showSnack("사건에 추가 · 재고 미반영");
    }));return;
  }
  const pending=registerMode==="quick"||(type==="사고"&&registerFlow!=="이송");
  const candidate={date,title,type,warehouse,targetWarehouse,items,equipmentItems,memo,location,time:document.getElementById("recTime")?.value||localTimeNow(),status:pending?"pending":"done",officialTitle:Boolean(title),pendingFlow:registerMode==="quick"?"출고":registerFlow,flow:registerFlow};
  const duplicate=state.records.find(record=>recordDuplicateLevel(record,candidate)==="exact");
  const similar=!duplicate&&state.records.some(record=>recordDuplicateLevel(record,candidate)==="similar");
  if(duplicate&&!await askConfirm("같은 내용의 기록 있음",`${duplicate.title} · 같은 날짜·종류·품목·수량의 기록입니다. 반복 작업이면 계속 저장할 수 있습니다.`,"계속 저장"))return;
  if(similar)showFeedback("info","시간·위치·메모가 다른 별도 작업으로 저장합니다");
  const saveButton=document.getElementById("saveRecord");
  const stateBefore=JSON.stringify(state);
  const resetSaveButton=()=>{if(saveButton){saveButton.disabled=false;updateRegisterTypeDependentUI();}};

  if(registerMode === "quick"){
    if(saveButton){saveButton.disabled=true;saveButton.textContent="저장 중";}
    state.records.push(createFlowRecord({
      flow:"긴급", type, warehouse, date, title:title || nowQuickTitle(), memo, status:"pending",
      quick:true, officialTitle:Boolean(title), createdAt:new Date().toISOString(), items, equipmentItems, checklist, location
    }));
    if(!saveStateTransaction(stateBefore,"긴급기록 저장에 실패했습니다. 입력 내용은 그대로 남아 있습니다")){resetSaveButton();return;}
    draftItems = [];
    draftEquipmentItems = [];
    clearRegisterDraft();
    const completionMsg=`${type==="사고"?"진행 중 저장":"훈련 저장"} · 재고 미반영${similar?" · 별도 작업":""}`;
    openSavedRecord(state.records.at(-1).id,completionMsg,stateBefore);
    return;
  }

  if(registerMode === "normal" && type === "사고" && registerFlow !== "이송"){
    if(saveButton){saveButton.disabled=true;saveButton.textContent="저장 중";}
    state.records.push(createFlowRecord({
      flow:"사고", type:"사고", warehouse, date, title, memo, status:"pending",
      quick:false, officialTitle:true, createdAt:new Date().toISOString(), items, equipmentItems, checklist, location, evidence
    }));
    state.records.at(-1).pendingFlow=registerFlow;
    if(!saveStateTransaction(stateBefore,"사건 저장에 실패했습니다. 입력 내용은 그대로 남아 있습니다")){resetSaveButton();return;}
    draftItems = [];
    draftEquipmentItems = [];
    clearRegisterDraft();
    const completionMsg="진행 중 저장 · 재고 미반영"+(similar?" · 별도 작업":"");
    openSavedRecord(state.records.at(-1).id,completionMsg,stateBefore);
    return;
  }

  const review=createFlowRecord({flow:registerFlow,type,warehouse,targetWarehouse,date,title,memo,status:"pending",items,equipmentItems,location,evidence});
  review.pendingFlow=registerFlow;review.stockReview=true;
  if(recordStockIssues(review).length){
    state.records.push(review);
    if(!saveStateTransaction(stateBefore,"확인 기록 저장 실패 · 입력은 유지됩니다"))return;
    draftItems=[];draftEquipmentItems=[];clearRegisterDraft();
    setPage("home",{skipGuard:true});showUndoSnack("재고 확인 필요로 저장 · 재고 미반영"+(similar?" · 별도 작업":""),stateBefore,()=>setPage("home",{skipGuard:true}),review.id);
    return;
  }

    if(saveButton){saveButton.disabled=true;saveButton.textContent="저장 중";}

  if(registerFlow === "이송"){
    const sourceBalances=new Map(),targetBalances=new Map();
    const movedItems=items.map(item=>{
      const from=itemWarehouse(item,warehouse);
      const key=item.name;
      const before=sourceBalances.has(`${from}\u0000${key}`)?sourceBalances.get(`${from}\u0000${key}`):Number(state.stock[from]?.[key]||0);
      const targetBefore=targetBalances.has(key)?targetBalances.get(key):Number(state.stock[targetWarehouse]?.[key]||0);
      const after=addQuantities(before,-Number(item.qty||0)),targetAfter=addQuantities(targetBefore,item.qty);
      sourceBalances.set(`${from}\u0000${key}`,after);targetBalances.set(key,targetAfter);
      return {...item,warehouse:from,targetWarehouse,before,after,diff:-Number(item.qty||0),targetBefore,targetAfter,targetDiff:Number(item.qty||0)};
    });
    if(!state.stock[targetWarehouse]) state.stock[targetWarehouse]={};
    movedItems.forEach(item=>{
      if(!state.stock[item.warehouse]) state.stock[item.warehouse]={};
      state.stock[item.warehouse][item.name]=Number(item.after||0);
      state.stock[targetWarehouse][item.name]=Number(item.targetAfter||0);
      const catalogItem=itemOf(item.name);
      if(catalogItem) catalogItem.updatedAt=new Date().toISOString();
    });
    const movedEquipmentItems=applyEquipmentTransfers(equipmentItems,warehouse,targetWarehouse);
    state.records.push(createFlowRecord({
      flow:"이송", type:"이송", warehouse, targetWarehouse, date, title, memo, status:"done", items:movedItems, equipmentItems:movedEquipmentItems, checklist:[]
    }));
    if(!saveStateTransaction(stateBefore,"이송 저장에 실패했습니다. 재고와 입력 내용은 이전 상태로 복원했습니다")){resetSaveButton();return;}
    draftItems = [];
    draftEquipmentItems = [];
    clearRegisterDraft();
    const completionMsg=`이송 저장 · ${[...new Set(movedItems.map(item=>item.warehouse))].join(", ")} → ${targetWarehouse} ${summarizeItems(movedItems,movedEquipmentItems,"이송")}${similar?" · 별도 작업":""}`;
    openSavedRecord(state.records.at(-1).id,completionMsg,stateBefore);
    return;
  }

  const changedItems = stockChangeItems(warehouse, items, registerFlow);
  applyStock(warehouse, items, registerFlow);
  state.records.push(createFlowRecord({
    flow:registerFlow, type, warehouse, date, title, memo, status:"done", items:changedItems, equipmentItems, checklist, location, evidence
  }));

  if(!saveStateTransaction(stateBefore,`${registerFlow} 저장에 실패했습니다. 재고와 입력 내용은 이전 상태로 복원했습니다`)){resetSaveButton();return;}
  draftItems = [];
  draftEquipmentItems = [];
  clearRegisterDraft();
  const completionMsg=`${registerFlow} 저장 · ${summarizeItems(changedItems,equipmentItems,registerFlow)}${similar?" · 별도 작업":""}`;
  openSavedRecord(state.records.at(-1).id,completionMsg,stateBefore);
}

function openSavedRecord(id,message,before){
  setPage("history",{skipGuard:true});
  openDetail(id);
  showUndoSnack(message,before,()=>setPage("history",{skipGuard:true}));
}

function summarizeItems(items,equipmentItems=[],flow=""){ 
  const parts=(items || []).slice(0,equipmentItems?.length?1:2).map(i => {
    if(i.before !== undefined && i.after !== undefined){
      const before=recordedNumber(i.before),after=recordedNumber(i.after);
      if(before!==null&&after!==null){
        const difference=after-before,movement=flow==="이송"?(recordedNumber(i.qty)??Math.abs(difference)):Math.abs(difference);
        const action=flow==="입고"?"증가":flow==="이송"?"이송":flow==="재고수정"?(difference>0?"증가":difference<0?"감소":"변동 없음"): ["출고","사고","긴급"].includes(flow)?"소모":"";
        const change=action?(action==="변동 없음"?action:`${action} ${materialQtyText(movement,i.unit,i)}`):"";
        return `${i.name} ${materialQtyText(before,i.unit,i)} → ${materialQtyText(after,i.unit,i)}${change?` · ${change}`:""}`;
      }
    }
    return `${i.name} ${materialQtyText(i.qty,i.unit,i)}`;
  });
  (equipmentItems || []).slice(0,Math.max(0,2-parts.length)).forEach(item=>parts.push(`${item.name} ${item.qty}대 ${flow==="입고"?"반납":flow==="이송"?"이송":"사용"}`));
  const total=(items || []).length+(equipmentItems || []).length;
  return (parts.join(" · ") || "품목 없음")+(total>parts.length?` 외 ${total-parts.length}건`:"");
}

function compareRecordTime(a,b){
  const stamp=r=>Date.parse(r.occurredAt||(r.date&&r.time?recordedAt(r.date,r.time):r.createdAt))||0;
  return String(b.date||"").localeCompare(String(a.date||""))||stamp(b)-stamp(a)||String(b.id||"").localeCompare(String(a.id||""));
}
function historyDateGroups(records){
  const groups = Object.create(null);
  records.forEach(r => {
    const d = r.date || "";
    if(!groups[d]) groups[d] = [];
    groups[d].push(r);
  });
  return Object.keys(groups).sort((a,b)=>b.localeCompare(a)).map(d => ({date:d, records:groups[d]}));
}

function historyDateMatches(record){
  if(historyDateFilter==="all")return true;
  const [from,to]=historyDateRange();
  return (!from||record.date>=from)&&(!to||record.date<=to);
}

function historyDateRange(filter=historyDateFilter,today=todayISO(),from=historyCustomFrom,to=historyCustomTo){
  const offset=n=>new Date(Date.parse(today+"T00:00:00Z")+n*86400000).toISOString().slice(0,10);
  if(filter==="custom")return [from,to];
  if(filter==="today")return [today,today];
  if(filter==="yesterday"){const d=offset(-1);return [d,d];}
  if(filter==="month")return [today.slice(0,8)+"01",today];
  if(filter==="7"||filter==="30")return [offset(1-Number(filter)),today];
  return ["",""];
}
function historyHandoffText(rows,counts){
  const [from,to]=historyDateRange();
  const period=from===to?(from||"전체 기간"):(from||"처음")+" ~ "+(to||"현재");
  const status=({all:"전체",pending:"진행 중",done:"완료",review:"재고 확인"})[historyFilter];
  const filters=[period,"처리상태: "+status,historyPlaceFilter!=="all"&&"장소: "+historyPlaceFilter,historyFlowFilter!=="all"&&"종류: "+historyFlowFilter,historyTypeFilter!=="all"&&"업무: "+historyTypeFilter,historySearchQuery.trim()&&"검색: "+historySearchQuery.trim()];
  return [...filters.filter(Boolean),"조회 "+counts.all+"건","출고 "+rows.filter(r=>r.flow==="출고").length+"건","미반영 "+(counts.pending+counts.review)+"건"].join(" · ");
}
function historyFlowMatches(record){
  if(historyFlowFilter === "all") return true;
  if(historyFlowFilter === "긴급") return Boolean(record.quick || record.flow === "긴급");
  return (record.pendingFlow||record.flow) === historyFlowFilter;
}

function recordWarehouseNames(record,{target=false}={}){
  const transfer=(record.pendingFlow||record.flow)==="이송";
  const places=target?(transfer?[
    ...(record.items||[]).map(item=>item.targetWarehouse||record.targetWarehouse),
    ...(record.equipmentItems||[]).map(item=>item.toPlace||item.targetWarehouse||record.targetWarehouse)
  ]:[]):[
    ...(record.items||[]).map(item=>itemWarehouse(item,record.warehouse)),
    ...(record.equipmentItems||[]).map(item=>transfer?(item.fromPlace||item.place||item.warehouse||record.warehouse):(item.place||item.warehouse||record.warehouse))
  ];
  return [...new Set(places.filter(Boolean).length?places.filter(Boolean):[(target&&transfer)?record.targetWarehouse:target?"":record.warehouse].filter(Boolean))];
}
function recordWarehouseText(record){
  const from=recordWarehouseNames(record).join(", ")||"보관 미지정";
  return (record.pendingFlow||record.flow)==="이송"?`${from} → ${recordWarehouseNames(record,{target:true}).join(", ")||"도착 미지정"}`:from;
}
function historyPlaceChoices(){
  const names=new Set(warehouses);
  state.records.forEach(record=>[...recordWarehouseNames(record),...recordWarehouseNames(record,{target:true})].forEach(name=>names.add(name)));
  return [...names].sort((a,b)=>Number(!warehouses.includes(a))-Number(!warehouses.includes(b))||a.localeCompare(b,"ko")).map(name=>({name,label:placeLabel(name)+(warehouses.includes(name)?"":" · 삭제된 보관장소")}));
}
function historySearchMatches(record,query=historySearchQuery,place=historyPlaceFilter,type=historyTypeFilter){
  if(type!=="all"&&record.type!==type)return false;
  if(place!=="all"&&![...recordWarehouseNames(record),...recordWarehouseNames(record,{target:true})].includes(place))return false;
  const normalized=String(query||"").trim().toLocaleLowerCase("ko-KR");
  if(!normalized)return true;
  const evidenceValues=Object.values(record.evidence||{}).flatMap(value=>Array.isArray(value)?value:[value]);
  const searchable=[record.title,record.type,record.flow,...recordWarehouseNames(record),...recordWarehouseNames(record,{target:true}),record.memo,record.location?.type,record.location?.detail,...evidenceValues,...(record.items||[]).map(item=>item.name),...(record.equipmentItems||[]).map(item=>item.name)];
  const text=searchable.filter(value=>value!==undefined&&value!==null).join(" ").normalize("NFC").toLocaleLowerCase("ko-KR");
  return normalized.normalize("NFC").split(/\s+/).every(word=>text.includes(word));
}

function historyStatusMatches(record,filter=historyFilter){
  if(filter==="all")return true;
  if(filter==="review")return record.status==="pending"&&Boolean(record.stockReview);
  if(filter==="pending")return record.status==="pending"&&!record.stockReview;
  return record.status!=="pending";
}

function historyViewFiltersActive(){
  return historyFilter!=="all"||historyDateFilter!=="all"||historyFlowFilter!=="all"||historyPlaceFilter!=="all"||historyTypeFilter!=="all"||Boolean(historySearchQuery.trim());
}

function updateHistoryResultCount(total){
  const count=document.getElementById("historyResultCount");
  if(!count)return;
  const invalid=historyDateFilter==="custom"&&historyCustomFrom&&historyCustomTo&&historyCustomFrom>historyCustomTo;
  count.textContent=invalid?"종료일을 시작일 이후로 선택해주세요":"검색 결과 "+total+"건";
  if(historyViewFiltersActive()){
    const chips=[[historyFilter!=="all"?({pending:"진행 중",done:"완료",review:"재고 확인"})[historyFilter]:null,()=>historyFilter="all"],[historyDateFilter!=="all"?({today:"오늘",yesterday:"어제","7":"최근 7일","30":"최근 30일",month:"이번 달",custom:(historyCustomFrom||"처음")+" ~ "+(historyCustomTo||"현재")})[historyDateFilter]:null,()=>historyDateFilter="all"],[historyPlaceFilter!=="all"&&historyPlaceFilter,()=>historyPlaceFilter="all"],[historyTypeFilter!=="all"&&historyTypeFilter,()=>historyTypeFilter="all"],[historyFlowFilter!=="all"&&historyFlowFilter,()=>historyFlowFilter="all"],[historySearchQuery,()=>historySearchQuery=""]];
    for(const [label,remove] of chips){if(!label)continue;const chip=document.createElement("button");chip.type="button";chip.className="btn gray compact";chip.textContent=label+" ×";chip.setAttribute("aria-label",label+" 조건 해제");chip.onclick=()=>{remove();renderHistory();};count.append(" ",chip);}
    const reset=document.createElement("button");reset.className="link-btn";reset.id="clearHistoryFilter";reset.type="button";reset.textContent="필터 초기화";reset.onclick=clearAllHistoryFilters;count.append(" ",reset);
  }
}
function renderBaseHistory(){
  const all = state.records.filter(historyDateMatches).sort(compareRecordTime);
  const matching=()=>all.filter(record=>historyFlowMatches(record)&&historySearchMatches(record));
  const countStates=rows=>{const counts={all:rows.length,pending:0,review:0,done:0};for(const r of rows)counts[r.status==="pending"?(r.stockReview?"review":"pending"):"done"]++;return counts;};
  const scoped=matching(),counts=countStates(scoped),filtered=scoped.filter(r=>historyStatusMatches(r));
  view.innerHTML = `
    <div class="history-filter-caption" id="historyStatusCaption">처리 상태</div>
    <div class="history-tabs" role="group" aria-labelledby="historyStatusCaption">
      <button class="history-tab ${historyFilter === "all" ? "active" : ""}" data-hfilter="all" type="button">전체 ${counts.all}</button>
      <button class="history-tab ${historyFilter === "pending" ? "active" : ""}" data-hfilter="pending" type="button">진행중 ${counts.pending}</button>
      <button class="history-tab ${historyFilter === "done" ? "active" : ""}" data-hfilter="done" type="button">완료 ${counts.done}</button>
      <button class="history-tab ${historyFilter==="review"?"active":""}" data-hfilter="review" type="button" ${!counts.review&&historyFilter!=="review"?"hidden":""}>재고 확인 ${counts.review}</button>
    </div>
    <div class="history-filter-caption" id="historyPeriodCaption">조회 기간</div>
    <div class="history-date-buttons" role="group" aria-labelledby="historyPeriodCaption">
      ${["all","today","yesterday","month","custom"].map(key=>`<button class="${historyDateFilter===key?"active":""}" data-history-date="${key}" type="button">${key==="all"?"전체":key==="today"?"오늘":key==="yesterday"?"어제":key==="month"?"이번 달":"직접 선택"}</button>`).join("")}
    </div>
    <input class="search" id="histSearch" aria-label="이력 검색" value="${esc(historySearchQuery)}" placeholder="이력 검색 · 예: 장승포 흡착재" autocomplete="off" enterkeyhint="search">
    <details class="history-filter-fold" id="historyFilters" ${historyFiltersOpen||historyDateFilter==="custom"?"open":""}>
    <summary>상세 필터${[historyFlowFilter,historyPlaceFilter,historyTypeFilter].filter(value=>value!=="all").length?` · ${[historyFlowFilter,historyPlaceFilter,historyTypeFilter].filter(value=>value!=="all").length}개 적용`:""}</summary>
    ${historyDateFilter==="custom"?`<div class="history-filter-grid compact-filter"><label>시작일<input id="historyCustomFrom" type="date" value="${esc(historyCustomFrom)}"></label><label>종료일<input id="historyCustomTo" type="date" value="${esc(historyCustomTo)}"></label></div>`:""}
    <div class="history-filter-grid">
      <label>종류<select id="historyFlowFilter"><option value="all" ${historyFlowFilter === "all" ? "selected" : ""}>전체 종류</option><option value="출고" ${historyFlowFilter === "출고" ? "selected" : ""}>출고</option><option value="입고" ${historyFlowFilter === "입고" ? "selected" : ""}>입고</option><option value="이송" ${historyFlowFilter === "이송" ? "selected" : ""}>창고 간 이동</option><option value="재고수정" ${historyFlowFilter === "재고수정" ? "selected" : ""}>재고수정</option><option value="긴급" ${historyFlowFilter === "긴급" ? "selected" : ""}>긴급기록</option></select></label>
    </div>
    </details>
    <div class="btn-row"><button class="btn gray compact" id="histMonthPrev">‹ 이전 기간</button><button class="btn gray compact" id="histMonthNext">다음 기간 ›</button><button class="btn gray compact" id="histHandoff">조회 요약 복사</button></div>
    <div class="filter-result" id="historyResultCount" role="status"></div>
    <div id="histList">${renderHistoryListHtml(filtered)}</div>
  `;
  view.querySelectorAll("[data-hfilter],[data-history-date]").forEach(button=>button.setAttribute("aria-pressed",String(button.classList.contains("active"))));
  view.querySelectorAll("[data-hfilter]").forEach(button => button.addEventListener("click", () => { historyFilter=button.dataset.hfilter; renderHistory(); }));
  view.querySelectorAll("[data-history-date]").forEach(button=>button.addEventListener("click",()=>{historyDateFilter=button.dataset.historyDate;if(historyDateFilter==="custom"&&!historyCustomFrom&&!historyCustomTo){historyCustomFrom=monthStartISO();historyCustomTo=todayISO();}renderHistory();}));
  document.getElementById("historyCustomFrom")?.addEventListener("change",event=>{historyCustomFrom=event.target.value;renderHistory();});
  document.getElementById("historyCustomTo")?.addEventListener("change",event=>{historyCustomTo=event.target.value;renderHistory();});
  document.getElementById("historyFlowFilter")?.addEventListener("change", event => { historyFlowFilter=event.target.value; renderHistory(); });
  document.getElementById("historyFilters")?.addEventListener("toggle",event=>{if(event.target.isConnected)historyFiltersOpen=event.target.open;});
  const shiftMonth=delta=>{const day=86400000,start=historyDateFilter==="custom"?historyCustomFrom:"",end=historyDateFilter==="custom"?historyCustomTo:"",fullMonth=start&&end&&start.endsWith("-01")&&start.slice(0,7)===end.slice(0,7)&&new Date(Date.parse(end)+day).getUTCDate()===1;
    if(["today","yesterday","7","30"].includes(historyDateFilter)||(start&&end&&!fullMonth)){const last=end|| (historyDateFilter==="yesterday"?yesterdayISO():todayISO()),span=start?Math.round((Date.parse(end)-Date.parse(start))/day)+1:Number(historyDateFilter)||1;if(!Number.isFinite(span)||span<1)return;const next=Date.parse(last)+delta*span*day;historyCustomTo=new Date(next).toISOString().slice(0,10);historyCustomFrom=new Date(next-(span-1)*day).toISOString().slice(0,10);historyDateFilter="custom";renderHistory();return;}const anchor=historyDateFilter==="custom"&&historyCustomFrom?historyCustomFrom:todayISO();const [y,m]=anchor.split("-").map(Number);const d=new Date(Date.UTC(y,m-1+delta,1));historyCustomFrom=d.toISOString().slice(0,10);d.setUTCMonth(d.getUTCMonth()+1,0);historyCustomTo=d.toISOString().slice(0,10);historyDateFilter=historyCustomFrom.slice(0,7)===todayISO().slice(0,7)?"month":"custom";renderHistory();};
  document.getElementById("histMonthPrev").onclick=()=>shiftMonth(-1);document.getElementById("histMonthNext").onclick=()=>shiftMonth(1);
  document.getElementById("histHandoff").onclick=async()=>{if(historyDateFilter==="custom"&&historyCustomFrom&&historyCustomTo&&historyCustomFrom>historyCustomTo){showFeedback("info","조회기간을 먼저 확인해주세요");return;}const rows=matching().filter(r=>historyStatusMatches(r)),line=historyHandoffText(rows,countStates(rows));try{await navigator.clipboard.writeText(line);showFeedback("success","조회 요약 복사");}catch{openEntryModal(entryHeader("인계 요약","선택해 복사하세요")+"<textarea readonly>"+esc(line)+"</textarea>");}};
  updateHistoryResultCount(filtered.length);
  document.getElementById("histSearch")?.addEventListener("input", () => {
    historySearchQuery = document.getElementById("histSearch").value;
    const rows=matching(),totals=countStates(rows),searched=rows.filter(r=>historyStatusMatches(r));
    view.querySelectorAll("[data-hfilter]").forEach(button=>{const k=button.dataset.hfilter;button.textContent=({all:"전체",pending:"진행중",review:"재고 확인",done:"완료"})[k]+" "+totals[k];button.hidden=k==="review"&&!totals.review&&historyFilter!==k;});
    updateHistoryResultCount(searched.length);
    document.getElementById("histList").innerHTML = renderHistoryListHtml(searched);
    // updateHistoryResultCount already bound the reset action.
    bindGroupedSections(renderHistory);
    bindHistoryRows();
  });
  bindGroupedSections(renderHistory);
  bindHistoryRows();
}

function emptyHistoryHint(){
  const rules=[["기간",historyDateFilter!=="all",()=>historyDateFilter="all"],["상태",historyFilter!=="all",()=>historyFilter="all"],["흐름",historyFlowFilter!=="all",()=>historyFlowFilter="all"],["장소",historyPlaceFilter!=="all",()=>historyPlaceFilter="all"],["종류",historyTypeFilter!=="all",()=>historyTypeFilter="all"],["검색",!!historySearchQuery,()=>historySearchQuery=""]];
  for(const [idx,[label,active,clear]] of rules.entries()){if(!active)continue;const n=state.records.filter(r=>(idx===0||historyDateMatches(r))&&(idx===1||historyStatusMatches(r))&&(idx===2||historyFlowMatches(r))&&historySearchMatches(r,idx===5?"":historySearchQuery,idx===3?"all":historyPlaceFilter,idx===4?"all":historyTypeFilter)).length;if(n)return {label,n,clear};}return null;
}
function baseHistoryListHtml(records){
  if(!records.length){
    const hint=typeof emptyHistoryHint==="function"?emptyHistoryHint():null;
    if(state.records.length||historyViewFiltersActive())return `<div class="emptybox compact-empty-action">조건에 맞는 이력이 없습니다.${hint?`<button class="btn secondary compact" id="emptyHistoryRelax">${hint.label} 해제 · ${hint.n}건 보기</button>`:""}<button class="btn secondary compact" id="emptyHistoryReset" type="button">전체 이력 보기</button></div>`;
    return `<div class="emptybox compact-empty-action">아직 저장된 이력이 없습니다.<button class="btn secondary compact" id="emptyHistoryRegister" type="button">등록하기</button></div>`;
  }
  const linked=new Map(),visibleIds=new Set(records.map(r=>r.id));records=records.filter(r=>{const q=r.quantityCorrection;if(!q||!visibleIds.has(q.sourceId))return true;if(!linked.has(q.sourceId))linked.set(q.sourceId,[]);linked.get(q.sourceId).push(r);return false;});
  const defs=["처리 필요","자재·장비 함께 기록","자재 입·출고","장비 사용·반납","재고실사·재고수정","창고 간 이동","기타 기록"];
  const typeOf=r=>r.status==="pending"?"처리 필요":r.flow==="재고수정"?"재고실사·재고수정":r.flow==="이송"?"창고 간 이동":(r.items||[]).length&&(r.equipmentItems||[]).length?"자재·장비 함께 기록":(r.equipmentItems||[]).length?"장비 사용·반납":["입고","출고","긴급"].includes(r.flow)?"자재 입·출고":"기타 기록";
  return defs.map(type=>{const typeRows=records.filter(record=>typeOf(record)===type);if(!typeRows.length)return"";const content=historyDateGroups(typeRows).map(g=>`<div class="history-date-label">${g.date?fmtDate(g.date):"날짜 미기록"}</div><div class="list-card">${g.records.map(r => `
        <button class="list-row" data-detail="${r.id}" type="button">
          <div>
            <div><span class="badge ${r.status === "pending" ? "red" : (r.flow === "입고" ? "green" : r.flow === "재고수정" ? "orange" : "blue")}">${r.status === "pending" ? recordStateLabel(r) : esc(r.flow || r.type)}</span></div>
            <div class="row-title" style="margin-top:7px">${esc(r.title)}${r.editedAt?` <span class="edited-chip">수정됨</span>`:""}</div>
            <div class="row-sub record-place">${esc(recordWarehouseText(r))}${r.createdAt&&dateMs(r.createdAt)&&new Date(r.createdAt).toLocaleDateString("sv-SE",{timeZone:"Asia/Seoul"})!==r.date?" · 입력 "+esc(new Date(r.createdAt).toLocaleDateString("sv-SE",{timeZone:"Asia/Seoul"})):""}${new Set((r.items||[]).map(i=>itemWarehouse(i,r.warehouse))).size>1?" · "+(r.items||[]).map(i=>esc(itemWarehouse(i,r.warehouse))+" "+esc(i.name)+" "+esc(qtyText(i.qty,i.unit))).join(" / "):""}</div><div class="row-sub record-resource-summary">${esc(summarizeItems(r.items,r.equipmentItems,r.flow))}</div>
          </div>
          <div class="chev">›</div>
        </button>
      `+(linked.has(r.id)?'<details class="change-history"><summary>정정 '+linked.get(r.id).length+'회</summary>'+linked.get(r.id).map(c=>'<button class="list-row" data-detail="'+esc(c.id)+'">'+esc(c.date)+' · '+esc(c.quantityCorrection.fromQty)+' → '+esc(c.quantityCorrection.toQty)+'</button>').join("")+'</details>':"")).join("")}</div>`).join("");return groupedSection("history",type,`${typeRows.length}건`,content);}).join("");
}

function bindHistoryRows(){
  document.getElementById("historyMore")?.addEventListener("click",()=>{historyLimit+=40;document.getElementById("histList").innerHTML=renderHistoryListHtml(historyRenderRecords);bindGroupedSections(renderHistory);bindHistoryRows();});
  view.querySelectorAll("[data-detail]").forEach(b => b.addEventListener("click", () => openDetail(b.dataset.detail)));
  document.getElementById("emptyHistoryRegister")?.addEventListener("click",()=>startHomeRegister("normal","출고"));
  document.getElementById("emptyHistoryRelax")?.addEventListener("click",()=>{emptyHistoryHint()?.clear();renderHistory();});
  document.getElementById("emptyHistoryReset")?.addEventListener("click",()=>{historyFilter="all";clearAllHistoryFilters();});
}

function recordFieldSummary(r){
  const location=r.location?.detail?`<div class="detail-row"><div class="detail-label">사고 위치</div><div class="detail-value">${esc(r.location.type||"위치")} · ${esc(r.location.detail)}</div></div>`:"";
  return (location?`<div class="detail-grid">${location}</div>`:"")+recordEditHistoryHtml(r);
}
function recordEditHistoryHtml(record){
  const changes=Array.isArray(record.editHistory)?record.editHistory.filter(change=>change&&typeof change==="object"):[];
  const labels={title:"제목",date:"날짜",time:"시간",memo:"메모",location:"위치"};
  const text=value=>value&&typeof value==="object"?[value.type,value.detail].filter(Boolean).join(" · "):String(value??"");
  const rows=changes.map((change,index)=>{
    if(change.warehouseBefore!==undefined)return {at:change.editedAt,lines:[`${change.itemName||"자재"} · ${change.warehouseBefore} → ${change.warehouseAfter}`,...(change.stockChanges||[]).map(row=>`${row.warehouse} · ${row.before} → ${row.after}${row.unit||""}`)]};
    if(!change.before)return {at:change.editedAt,lines:["기록 수정"]};
    const after=change.after||changes.slice(index+1).find(next=>next.before)?.before||record;
    return {at:change.editedAt,lines:Object.keys(labels).filter(key=>Object.prototype.hasOwnProperty.call(change.before,key)&&text(change.before[key])!==text(after[key])).map(key=>`${labels[key]}: ${text(change.before[key])||"없음"} → ${text(after[key])||"없음"}`)};
  }).filter(row=>row.lines.length);
  return rows.length?`<details class="change-history"><summary>수정 내역 ${rows.length}건</summary><div class="row-sub">최근 ${Math.min(rows.length,20)}건 · 수량·원본 기록은 그대로 보관</div>${rows.slice(-20).reverse().map(row=>`<div class="change-history-row"><small>${esc(fmtDateTime(row.at))}</small>${row.lines.map(line=>`<div>${esc(line)}</div>`).join("")}</div>`).join("")}</details>`:"";
}

function openRecordBasicEdit(id){
  const r=state.records.find(item=>item.id===id);
  if(!r || r.status==="pending") return;
  const location=r.location||{};
  openEntryModal(`${entryHeader("이력 기본정보 수정","수량과 재고는 바꾸지 않습니다")}
    <div class="form">
      <div class="callout">제목·날짜·메모처럼 기록 설명만 수정합니다. 자재 수량과 재고 반영값은 유지됩니다.</div>
      <label>제목<input id="recordEditTitle" value="${esc(r.title||"")}" placeholder="기록 제목"></label>
      <div class="location-grid"><label>날짜<input id="recordEditDate" type="date" value="${esc(r.date||todayISO())}"></label><label>시간<input id="recordEditTime" type="time" value="${esc(r.time||"")}"></label></div>
      ${r.type==="사고"?`<div class="location-grid"><label>위치 구분<select id="recordEditLocationType">${LOCATION_TYPES.map(type=>`<option value="${esc(type)}" ${location.type===type?"selected":""}>${esc(type)}</option>`).join("")}</select></label><label>세부 위치<input id="recordEditLocationDetail" value="${esc(location.detail||"")}" placeholder="예: 장승포항, ○○호"></label></div>`:location.detail?`<div class="row-sub">이전 위치 메모: ${esc(location.detail)}</div>`:""}
      <label>메모<textarea id="recordEditMemo">${esc(r.memo||"")}</textarea></label>
      <button class="btn primary" id="saveRecordBasicEdit" type="button">수정 저장</button>
    </div>`);
  document.getElementById("saveRecordBasicEdit")?.addEventListener("click",()=>{
    const nextTitle=document.getElementById("recordEditTitle")?.value.trim()||"";
    if(!nextTitle){showFeedback("error","제목을 입력해주세요");return;}
    const undoState=JSON.stringify(state);
    const before={title:r.title,date:r.date,time:r.time||"",memo:r.memo||"",location:r.location||null,editedAt:r.editedAt||""};
    const detail=document.getElementById("recordEditLocationDetail")?.value.trim()||"";
    r.title=nextTitle;
    r.date=document.getElementById("recordEditDate")?.value||todayISO();
    r.time=document.getElementById("recordEditTime")?.value||r.time||"";r.occurredAt=r.time?recordedAt(r.date,r.time):null;
    r.memo=document.getElementById("recordEditMemo")?.value.trim()||"";
    r.location=r.type!=="사고"?before.location:detail?{type:document.getElementById("recordEditLocationType")?.value||"",detail}:null;
    r.editHistory=r.editHistory||[];
    r.editHistory.push({id:uid(),kind:"basic",editedAt:new Date().toISOString(),before,after:{title:r.title,date:r.date,time:r.time,memo:r.memo,location:r.location}});
    r.editedAt=new Date().toISOString();
    r.updatedAt=r.editedAt;
    if(!saveStateTransaction(undoState,"이력 수정 저장 실패 · 입력은 유지됩니다"))return;
    closeEntryModal();
    openDetail(id,{push:false,remember:false});
    showUndoSnack("이력 기본정보 수정",undoState,()=>openDetail(id,{push:false,remember:false}));
  });
}

function recordWarehouseCorrectionPreview(record,entry,next){
  const current=itemWarehouse(entry,record.warehouse),qty=finiteQuantity(entry.qty,entry.unit);
  if(!warehouses.includes(current)||!warehouses.includes(next)||!itemOf(entry.name))throw new Error("품목·보관장소가 변경되었습니다 · 다시 확인해주세요");
  if(qty===null||qty<=0)throw new Error("기록 수량을 확인해주세요");
  if(next===current)return [];
  if(record.flow==="이송"&&next===(entry.targetWarehouse||record.targetWarehouse))throw new Error("출발·도착 보관장소를 다르게 선택해주세요");
  const sign=record.flow==="입고"?-1:1;
  const changes=[{warehouse:current,diff:sign*qty},{warehouse:next,diff:-sign*qty}].map(row=>({...row,name:entry.name,unit:entry.unit,before:Number(state.stock[row.warehouse]?.[entry.name]||0),after:addQuantities(state.stock[row.warehouse]?.[entry.name],row.diff)}));
  if(changes.some(row=>row.after<0))throw new Error("정정 후 재고가 부족합니다 · 이후 기록을 먼저 확인해주세요");
  return changes;
}
async function editRecordItemWarehouse(recordId,index){
  if(quantityCorrections(recordId).length){showFeedback("warning","연결된 수량 정정이 있습니다 · 최근 정정 기록부터 확인해주세요");return;}
  const record=state.records.find(item=>item.id===recordId),entry=record?.items?.[index];
  if(!record||!entry||record.status==="pending"||!(["출고","입고","이송"].includes(record.flow)))return;
  if(!recordResourcesPresent(record)){showFeedback("error","삭제된 자재·장비·보관장소가 연결되어 있습니다 · 임시 보관함에서 먼저 복원해주세요");return;}
  const current=itemWarehouse(entry,record.warehouse),expected=JSON.stringify(record);
  openEntryModal(`${entryHeader("자재 보관장소 정정",entry.name)}<div class="form"><div class="callout">출고·이송은 기존 출발지 수량을 돌려놓고 새 출발지에서 차감합니다. 입고는 반대로 재배치합니다.</div><label>보관장소<select id="editRecordItemWarehouse">${warehouses.map(place=>`<option value="${esc(place)}" ${place===current?"selected":""}>${esc(place)}</option>`).join("")}</select></label><div id="warehouseCorrectionPreview" class="correction-preview" role="status" aria-live="polite"></div><button class="btn primary" id="saveRecordItemWarehouse" type="button">장소와 재고 정정</button></div>`);
  const select=document.getElementById("editRecordItemWarehouse"),preview=document.getElementById("warehouseCorrectionPreview");
  const renderPreview=()=>{try{const changes=recordWarehouseCorrectionPreview(record,entry,select.value);preview.textContent=changes.length?changes.map(row=>`${row.warehouse} · ${row.before} → ${row.after}${row.unit||""} (${row.diff>0?"+":""}${row.diff})`).join("\n"):"다른 보관장소를 선택하면 수량 변화가 표시됩니다.";}catch(error){preview.textContent=error.message;}};
  select.addEventListener("change",renderPreview);renderPreview();
  document.getElementById("saveRecordItemWarehouse")?.addEventListener("click",()=>runWorkflow(`record-location:${recordId}`,async()=>{
    if(state.records.find(item=>item.id===recordId)!==record||JSON.stringify(record)!==expected){showFeedback("warning","기록이 변경되었습니다 · 목록에서 다시 열어주세요");return false;}
    let changes;try{changes=recordWarehouseCorrectionPreview(record,entry,select.value);}catch(error){showFeedback("error",error.message);return false;}
    if(!changes.length){closeEntryModal();return false;}
    const before=JSON.stringify(state),next=select.value;
    if(!await askConfirm("장소·재고 정정",changes.map(row=>`${row.warehouse} · ${row.before} → ${row.after}${row.unit||""}`).join("\n"),"정정 저장"))return false;
    if(JSON.stringify(state)!==before){showFeedback("warning","확인 중 자료가 바뀌었습니다 · 정정을 보류했습니다");return false;}
    changes.forEach(row=>{if(!state.stock[row.warehouse])state.stock[row.warehouse]={};state.stock[row.warehouse][entry.name]=row.after;});
    const at=new Date().toISOString();entry.warehouse=next;entry.locationCorrection={...changes.find(row=>row.warehouse===next),at};
    record.editHistory=record.editHistory||[];record.editHistory.push({id:uid(),kind:"warehouse-correction",editedAt:at,item:index,itemName:entry.name,warehouseBefore:current,warehouseAfter:next,stockChanges:changes});
    record.editedAt=at;record.updatedAt=at;
    if(!saveStateTransaction(before,"장소 정정 저장 실패 · 기존 재고와 기록 유지"))return false;
    closeEntryModal();openDetail(recordId,{push:false,remember:false});showFeedback("success","보관장소 정정 · 두 창고 재고 반영");return true;
  }));
}

function pendingRecordForm(r){
  r=pendingDisplayRecord(r);
  const review=Boolean(r.stockReview),applyLabel=review?"확인 후 재고 반영":r.type==="사고"?"사건 종결 · 재고 반영":"재고 반영";
  const officialTitle = r.officialTitle ? r.title : "";
  const location=r.location||{};
  const itemCount=(r.items||[]).length;
  const equipmentCount=(r.equipmentItems||[]).length;
  const lastTime=r.updatedAt||r.editedAt||r.appliedAt||r.createdAt||"";
  const lastText=lastTime&&Number.isFinite(Date.parse(lastTime))?new Date(lastTime).toLocaleString("ko-KR",{timeZone:"Asia/Seoul",month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}):"저장 전";
  const amountLabel=pendingAmountLabel(r);
  return `<div class="card pending-hero">
      <div><span class="badge red">${recordStateLabel(r)}</span></div>
      <div class="row-sub">${esc(r.type||"사고")} · ${esc(r.time||"")} ${r.device?"· "+esc(r.device):""}</div>
      <div class="section-title" style="margin-top:10px">${esc(officialTitle || r.title || "진행 중 사건")}</div>
      <div class="row-sub">${fmtDate(r.date || todayISO())} · ${esc(recordWarehouseText(r))}</div>
      <div class="pending-summary-grid">
        <span>방제자재 <strong>${itemCount}</strong></span>
        <span>방제장비 <strong>${equipmentCount}</strong></span>
        <span>최근 저장 <strong>${esc(lastText)}</strong></span>
      </div>
      <div class="row-sub" style="margin-top:10px">${review?"확인":"반영"} 전까지 수정 가능 · 현재 재고 미반영</div>
    </div>
    ${review||recordStockIssues(r).length?stockReviewNotice(r):""}
    ${review||recordStockIssues(r).length?`<button class="btn secondary" id="reviewStockCorrections" type="button" style="width:100%;margin-bottom:12px">보유 재고 확인·수정</button>`:""}
    <div class="pending-action-grid">
      <button class="btn secondary" id="focusPendingBasic" type="button">기본정보</button>
      <button class="btn secondary" id="addPendingItemTop" type="button">+ 방제자재</button>
      <button class="btn secondary" id="addPendingEquipmentTop" type="button">+ 방제장비</button>
      <button class="btn primary" id="applyPendingTop" type="button">${applyLabel}</button>
    </div>
    <div class="card" id="pendingBasicCard">
      <div class="section-title">기본정보</div>
      <div class="form" style="margin-top:14px">
        <label>${review?"기록 제목":"사고명·정식 제목"}<input id="pendingTitle" value="${esc(officialTitle)}" placeholder="기록 제목"></label>
        <label>반영 종류<select id="pendingFlow">${review?`<option value="${esc(r.pendingFlow||r.flow)}">${esc(r.pendingFlow||r.flow)}</option>`:`<option value="출고" ${r.pendingFlow!=="입고"?"selected":""}>출고 · 재고 차감</option><option value="입고" ${r.pendingFlow==="입고"?"selected":""}>입고 · 재고 증가</option>`}</select></label>
        ${review&&(r.pendingFlow||r.flow)==="이송"?`<label>도착 보관장소<select id="pendingTargetWarehouse">${warehouses.map(w=>`<option value="${esc(w)}" ${w===r.targetWarehouse?"selected":""}>${esc(w)}</option>`).join("")}</select></label>`:""}
        <label>기본 보관장소 (자재별 수정 가능)<select id="pendingWarehouse"><option value="">나중에 지정</option>${warehouses.map(w => `<option value="${esc(w)}" ${r.warehouse === w ? "selected" : ""}>${esc(w)}</option>`).join("")}</select></label>
        <label>발생일<input id="pendingDate" type="date" value="${esc(r.date || todayISO())}"></label>
        <label>기록시간<input id="pendingTime" type="time" value="${esc(r.time||localTimeNow())}"></label>
        ${r.type==="사고"?`<div class="location-grid"><label>위치 구분<select id="pendingLocationType">${LOCATION_TYPES.map(type=>`<option value="${esc(type)}" ${location.type===type?"selected":""}>${esc(type)}</option>`).join("")}</select></label><label>세부 위치<input id="pendingLocationDetail" value="${esc(location.detail||"")}" placeholder="예: 장승포항, ○○호"></label></div>`:location.detail?`<div class="row-sub">이전 위치 메모: ${esc(location.detail)}</div>`:""}
        <label>현장 메모<textarea id="pendingMemo" placeholder="현장 상황이나 특이사항">${esc(r.memo || "")}</textarea></label>
      </div>
    </div>
    <div class="card pending-resource-card" id="pendingMaterialsCard">
      <div class="section-head"><div class="section-title">방제자재</div><button class="btn secondary" id="addPendingItem" type="button">+ 방제자재</button></div>
      <div class="form">
        ${(r.items||[]).map((item,index) => `
          <div class="item-box pending-item-box">
            <label>자재<select id="pendingName${index}"><option value="" ${!item.name?"selected":""}>자재를 선택해주세요</option>${item.name&&!itemOf(item.name)?`<option value="${esc(item.name)}" selected>${esc(item.name)} · 목록에서 삭제됨</option>`:""}${activeMaterials(item.name).map(c => `<option value="${esc(c.name)}" ${c.name === item.name ? "selected" : ""}>${esc(c.name)}${c.archived?" · 보관 처리":""}</option>`).join("")}</select></label>
            <label>사용 보관장소<select id="pendingItemWarehouse${index}">${warehouses.map(place=>`<option value="${esc(place)}" ${place===itemWarehouse(item,r.warehouse)?"selected":""}>${esc(place)} · ${Number(state.stock[place]?.[item.name]||0)}${esc(item.unit||"")}</option>`).join("")}</select></label>
            <label><span data-pending-quantity-label="${index}">${esc(amountLabel)} (${esc(item.unit||"")})</span><input id="pendingQty${index}" type="number" inputmode="${integerUnit(item.unit)?"numeric":"decimal"}" min="0" step="${integerUnit(item.unit)?"1":"any"}" value="${Number(item.qty || 0)}"></label>
            <div class="pending-row-actions"><button class="btn gray" data-remove-pending="${index}" type="button">기록에서 빼기</button></div>
          </div>
        `).join("") || `<div class="emptybox">상단의 + 방제자재로 계속 추가할 수 있습니다.</div>`}
      </div>
    </div>
    <div class="card pending-resource-card" id="pendingEquipmentCard"><div class="section-head"><div class="section-title">방제장비</div><button class="btn secondary" id="addPendingEquipment" type="button">+ 방제장비</button></div><div class="form">${(r.equipmentItems || []).map((item,index)=>`<div class="item-box pending-item-box"><label>장비<select id="pendingEquipment${index}"><option value="" ${!item.id?"selected":""}>장비를 선택해주세요</option>${item.id&&!state.equipment.some(e=>e.id===item.id)?`<option value="${esc(item.id)}" selected>${esc(item.name)} · 목록에서 삭제됨</option>`:""}${activeEquipment(item.id,{forUse:(r.pendingFlow||"출고")==="출고"}).map(e=>`<option value="${e.id}" ${e.id===item.id?"selected":""}>${esc(e.name)}${e.archived?" · 보관 처리":""}</option>`).join("")}</select></label><label>${esc(amountLabel)} (대)<input id="pendingEquipmentQty${index}" type="number" inputmode="numeric" min="0" step="1" value="${Number(item.qty || 0)}"></label><div class="pending-row-actions"><button class="btn gray" data-remove-pending-equipment="${index}" type="button">기록에서 빼기</button></div></div>`).join("") || `<div class="emptybox">상단의 + 방제장비로 계속 추가할 수 있습니다.</div>`}</div></div>
    <button class="btn secondary" id="savePending" type="button" style="width:100%;margin-bottom:9px">${review?"수정 내용 저장":"진행 내용 저장"}</button>
    <button class="btn primary" id="applyPending" type="button" style="width:100%;margin-bottom:9px">${applyLabel}</button>`;
}

function pendingAmountLabel(record){const flow=document.getElementById("pendingFlow")?.value||record?.pendingFlow||record?.flow;return flow==="입고"?"입고량":flow==="이송"?"이송량":"출고량";}
function pendingRowsValid(record,exclude={}){
  const displayed=pendingDisplayRecord(record);
  for(const [index,item] of (displayed.items||[]).entries()){
    if(index===exclude.item)continue;
    const input=document.getElementById(`pendingName${index}`),qty=document.getElementById(`pendingQty${index}`)?.value??item.qty;
    if(input&&input.value===""&&(item.name||Number(qty)>0)){fieldError(input,"자재를 선택해주세요 · 기록에서 빼기는 아래 버튼을 사용하세요");return false;}
  }
  for(const [index,item] of (displayed.equipmentItems||[]).entries()){
    if(index===exclude.equipment)continue;
    const input=document.getElementById(`pendingEquipment${index}`),qty=document.getElementById(`pendingEquipmentQty${index}`)?.value??item.qty;
    if(input&&input.value===""&&(item.id||Number(qty)>0)){fieldError(input,"장비를 선택해주세요 · 기록에서 빼기는 아래 버튼을 사용하세요");return false;}
  }
  return true;
}
function collectPendingForm(r,exclude={}){
  r=pendingDisplayRecord(r);
  const items = (r.items || []).map((original,index) => {
    const selectedName = document.getElementById(`pendingName${index}`)?.value ?? original.name;
    const catalogItem = itemOf(selectedName) || original;
    const qty = Number(document.getElementById(`pendingQty${index}`)?.value || 0);
    return {
      ...original,
      cat:catalogItem.cat || original.cat,
      name:selectedName,
      qty:Number.isFinite(qty) ? qty : 0,
      unit:catalogItem.unit || original.unit,
      kind:catalogItem.kind || original.kind,
      warehouse:document.getElementById(`pendingItemWarehouse${index}`)?.value||itemWarehouse(original,r.warehouse)
    };
  }).filter((item,index) => index!==exclude.item && item.qty > 0).reduce((rows,item)=>{const existing=rows.find(row=>row.name===item.name&&row.warehouse===item.warehouse);if(existing)existing.qty+=item.qty;else rows.push(item);return rows;},[]);

  return {
    title:document.getElementById("pendingTitle")?.value.trim() || "",
    pendingFlow:document.getElementById("pendingFlow")?.value||r.pendingFlow||"출고",
    warehouse:document.getElementById("pendingWarehouse")?.value || "",
    targetWarehouse:document.getElementById("pendingTargetWarehouse")?.value||r.targetWarehouse||"",
    date:document.getElementById("pendingDate")?.value || todayISO(),
    time:document.getElementById("pendingTime")?.value || r.time || localTimeNow(),
    memo:document.getElementById("pendingMemo")?.value.trim() || "",
    location:r.type!=="사고"?(r.location||null):(document.getElementById("pendingLocationDetail")?.value.trim() || "") ? {type:document.getElementById("pendingLocationType")?.value || "",detail:document.getElementById("pendingLocationDetail")?.value.trim() || ""} : null,
    evidence:null,
    items,
    equipmentItems:(r.equipmentItems || []).map((original,index)=>{
      const selectedId=document.getElementById(`pendingEquipment${index}`)?.value??original.id;
      const equipment=state.equipment.find(item=>item.id===selectedId)||(selectedId===original.id?original:{id:selectedId,name:"",place:""});
      return {...original,id:equipment.id,name:equipment.name,qty:Number(document.getElementById(`pendingEquipmentQty${index}`)?.value ?? original.qty ?? 1),place:equipment.place,spec:equipment.spec || equipment.detail || ""};
    }).filter((item,index)=>index!==exclude.equipment&&item.qty>0)
  };
}

async function openReviewStockCorrections(id){
  if(!await savePendingEdits(id,false,true))return;
  const record=state.records.find(item=>item.id===id);if(!record)return;
  const rows=[...new Map(record.items.map(item=>[itemWarehouse(item,record.warehouse)+"\u0000"+item.name,item])).values()];
  openEntryModal(`${entryHeader("보유 재고 확인·수정","실제 보유 수량을 확인한 뒤 수정하세요")}<div class="list-card">${rows.map((item,index)=>`<button class="list-row" data-review-stock="${index}" type="button"><div><div class="row-title">${esc(item.name)}</div><div class="row-sub">${esc(itemWarehouse(item,record.warehouse))} · 현재 ${materialQtyText(state.stock[itemWarehouse(item,record.warehouse)]?.[item.name]||0,item.unit,item)}</div></div><span>수정 ›</span></button>`).join("")}${(record.equipmentItems||[]).map(item=>`<button class="list-row" data-review-gear="${esc(item.id)}" type="button"><div>${esc(item.name)}<div class="row-sub">장비 보유 수량·사용 중 기록 확인</div></div><span>›</span></button>`).join("")}</div>`);
  document.querySelectorAll("[data-review-stock]").forEach(button=>button.onclick=()=>{const item=rows[Number(button.dataset.reviewStock)];editStock(item.name,{place:itemWarehouse(item,record.warehouse),onSaved:()=>openDetail(id,{push:false,remember:false})});});
  document.querySelectorAll("[data-review-gear]").forEach(button=>button.onclick=()=>{closeEntryModal();openEquipment(button.dataset.reviewGear);});
}

async function performSaveStockReview(record,shouldApply,silent,exclude){
  if(!pendingRowsValid(record,exclude))return false;
  const displayed=pendingDisplayRecord(record);
  if((displayed.items||[]).some((item,index)=>index!==exclude.item&&finiteQuantity(document.getElementById(`pendingQty${index}`)?.value??item.qty,itemOf(document.getElementById(`pendingName${index}`)?.value||item.name)?.unit||item.unit,true)===null)||(displayed.equipmentItems||[]).some((item,index)=>index!==exclude.equipment&&finiteQuantity(document.getElementById(`pendingEquipmentQty${index}`)?.value??item.qty,"대",true)===null)){
    showFeedback("error","올바른 수량을 입력해주세요 · 음수와 소수 장비는 저장할 수 없습니다");return false;
  }
  const form=collectPendingForm(record,exclude),flow=record.pendingFlow||record.flow;
  form.pendingFlow=flow;
  form.equipmentItems=mergeBundleRows(form.equipmentItems,"id");
  if(form.items.some(item=>!itemOf(item.name))||form.equipmentItems.some(item=>!state.equipment.some(gear=>gear.id===item.id))){showFeedback("error","목록에서 삭제된 품목을 다시 선택해주세요");return false;}
  const before=JSON.stringify(state);
  if(!shouldApply){
    Object.assign(record,form,{title:form.title||record.title||"확인 기록",updatedAt:new Date().toISOString(),officialTitle:Boolean(form.title)});
    if(!saveStateTransaction(before,"확인 기록 저장 실패 · 입력은 유지됩니다"))return false;
    pendingRowDrafts.delete(record.id);rememberPendingForm(record);
    if(!silent){openDetail(record.id,{push:false,remember:false});showFeedback("success","수정 내용 저장 · 재고 미반영");}
    return true;
  }
  if(!form.title||!form.items.length&&!form.equipmentItems.length){showFeedback("error","제목과 반영할 품목을 입력해주세요");return false;}
  if(!warehouses.includes(form.warehouse)||form.items.some(item=>!warehouses.includes(item.warehouse))){showFeedback("error","보관장소를 확인해주세요");return false;}
  if(flow==="이송"&&(!warehouses.includes(form.targetWarehouse)||form.items.some(item=>item.warehouse===form.targetWarehouse)||form.equipmentItems.length&&(form.warehouse===form.targetWarehouse||form.equipmentItems.some(item=>state.equipment.find(gear=>gear.id===item.id)?.place!==form.warehouse)))){showFeedback("error","출발·도착 보관장소와 장비 위치를 확인해주세요");return false;}
  const issues=recordStockIssues({...record,...form});
  if(issues.length){showFeedback("warning",issues[0]+" · 기록은 유지됩니다");return false;}
  if(!await askConfirm("확인 후 재고 반영",`${form.title}\n${flow} ${form.items.length+form.equipmentItems.length}건을 현재 재고에 반영할까요?`,"재고 반영"))return false;
  if(JSON.stringify(state)!==before){showFeedback("warning","확인 중 자료가 바뀌었습니다 · 다시 확인해주세요");return false;}
  let changed=form.items,equipment=form.equipmentItems;
  if(flow==="이송"){
    const balances=new Map();
    changed=form.items.map(item=>{const place=item.warehouse,key=place+"\u0000"+item.name,targetKey=form.targetWarehouse+"\u0000"+item.name;
      const previous=balances.has(key)?balances.get(key):Number(state.stock[place]?.[item.name]||0),targetBefore=balances.has(targetKey)?balances.get(targetKey):Number(state.stock[form.targetWarehouse]?.[item.name]||0),after=addQuantities(previous,-item.qty),targetAfter=addQuantities(targetBefore,item.qty);
      balances.set(key,after);balances.set(targetKey,targetAfter);return {...item,before:previous,after,diff:-item.qty,targetWarehouse:form.targetWarehouse,targetBefore,targetAfter,targetDiff:item.qty};});
    for(const item of changed){state.stock[item.warehouse][item.name]=item.after;state.stock[form.targetWarehouse][item.name]=item.targetAfter;const material=itemOf(item.name);if(material)material.updatedAt=new Date().toISOString();}
    equipment=applyEquipmentTransfers(equipment,form.warehouse,form.targetWarehouse);
  }else{changed=stockChangeItems(form.warehouse,form.items,flow);applyStock(form.warehouse,form.items,flow);}
  Object.assign(record,form,{flow,status:"done",stockReview:false,quick:false,officialTitle:true,items:changed,equipmentItems:equipment,appliedAt:new Date().toISOString(),updatedAt:new Date().toISOString(),occurredAt:recordedAt(form.date,form.time)});
  if(!saveStateTransaction(before,"재고 반영 저장 실패 · 기존 수량 유지"))return false;
  pendingRowDrafts.delete(record.id);pendingFormBaseline="";pendingFormRecordId="";
  openDetail(record.id,{push:false,remember:false});showUndoSnack(`${flow} 반영 완료`,before,()=>openDetail(record.id,{push:false,remember:false}));return true;
}

async function savePendingEdits(id, shouldApply=false, silent=false, exclude={}){return runWorkflow(`pending:${id}`,()=>performSavePendingEdits(id,shouldApply,silent,exclude));}
async function performSavePendingEdits(id, shouldApply=false, silent=false, exclude={}){
  const r = state.records.find(x => x.id === id);
  if(!r || r.status !== "pending") return false;
  if(!pendingRowsValid(r,exclude))return false;
  if(r.stockReview)return performSaveStockReview(r,shouldApply,silent,exclude);
  const undoState=JSON.stringify(state);
  const displayed=pendingDisplayRecord(r);
  if((displayed.items||[]).some((item,index)=>index!==exclude.item&&finiteQuantity(document.getElementById(`pendingQty${index}`)?.value??item.qty,itemOf(document.getElementById(`pendingName${index}`)?.value||item.name)?.unit||item.unit,true)===null)||(displayed.equipmentItems||[]).some((item,index)=>index!==exclude.equipment&&finiteQuantity(document.getElementById(`pendingEquipmentQty${index}`)?.value??item.qty,"대",true)===null)){showFeedback("error","수량을 확인해주세요 · 개·대·세트는 정수만 가능합니다");return false;}
  const form = collectPendingForm(r,exclude);
  if(form.items.some(item=>!itemOf(item.name))){showFeedback("error","목록에 없는 자재가 있습니다 · 품목을 다시 선택해주세요");return false;}
  const equipmentTotals=new Map();form.equipmentItems.forEach(item=>equipmentTotals.set(item.id,(equipmentTotals.get(item.id)||0)+item.qty));
  if([...equipmentTotals].some(([id,qty])=>{const equipment=state.equipment.find(item=>item.id===id);return !equipment||(shouldApply&&qty>Number(equipment.qty||0));})){showFeedback("error","장비가 없거나 보유 수량을 초과했습니다");return false;}

  if(!shouldApply){
      r.title = form.title || (r.officialTitle ? nowQuickTitle() : r.title || nowQuickTitle());
      r.officialTitle = Boolean(form.title);
      r.warehouse = form.warehouse;
      r.date = form.date;
      r.time=form.time;r.occurredAt=recordedAt(form.date,form.time);
      r.memo = form.memo;
      r.location = form.location;
      r.evidence = form.evidence;
      r.items = form.items;
      r.equipmentItems = form.equipmentItems;
      r.pendingFlow=form.pendingFlow;
      r.updatedAt=new Date().toISOString();
      if(!saveStateTransaction(undoState,"저장에 실패했습니다 · 기존 기록과 입력을 유지합니다"))return false;
      pendingRowDrafts.delete(id);
      rememberPendingForm(r);
      if(!silent){
        showSnack(`${r.type==="사고"?"진행 중 저장":"저장됨"} · 재고 미반영`);
        openDetail(id,{push:false,remember:false});
      }
      return true;
  }

  if(!form.title){ showSnack("재고 반영 전에 사고명을 입력해주세요"); return false; }
  if(form.items.some(item=>!item.warehouse||!warehouses.includes(item.warehouse))){ showSnack("각 자재의 보관장소를 선택해주세요"); return false; }
  const pendingFlow=form.pendingFlow==="입고"?"입고":"출고";
  const conflict=pendingFlow==="출고"?equipmentUseConflict(form.equipmentItems,r.id):"";
  if(conflict){showFeedback("error",conflict);return false;}
  if(pendingFlow==="출고"&&form.items.length && !stockAvailable(form.warehouse, form.items)){
    showFeedback("error",stockShortageMessage(form.warehouse,form.items));
    return false;
  }
  const action=r.type==="사고"?"사건 종결":"재고 반영";
  if(!await askConfirm(action,form.items.length?`이번에 ${pendingFlow==="입고"?"입고 반영":"차감"}할 수량\n${form.items.map(i=>`${i.warehouse} · ${i.name} ${qtyText(i.qty,i.unit)}`).join("\n")}`:"자재 차감 없이 기록을 확정할까요?",action)) return false;
  if(JSON.stringify(state)!==undoState){showFeedback("warning","확인 중 자료가 바뀌었습니다 · 다시 확인해주세요");return false;}
  r.title = form.title;
  r.officialTitle = true;
  r.warehouse = form.warehouse;
  r.date = form.date;
  r.time=form.time;r.occurredAt=recordedAt(form.date,form.time);
  r.memo = form.memo;
  r.location = form.location;
  r.evidence = form.evidence;
  r.items = form.items;
  r.equipmentItems = form.equipmentItems;
  const changedItems = r.items.length ? stockChangeItems(r.warehouse, r.items, pendingFlow) : [];
  if(r.items.length) applyStock(r.warehouse, r.items, pendingFlow);
  r.status = "done";
  r.flow = r.items.length||r.equipmentItems.length ? pendingFlow : (r.quick ? "긴급" : "사고");
  if(changedItems.length) r.items = changedItems;
  r.appliedAt = new Date().toISOString();
  r.updatedAt=r.appliedAt;
  if(!saveStateTransaction(undoState,"사건 종결 저장 실패 · 기존 기록과 재고를 유지합니다"))return false;
  openDetail(id,{push:false,remember:false});
  pendingRowDrafts.delete(id);
  pendingFormBaseline="";pendingFormRecordId="";
  showUndoSnack("재고 반영 완료",undoState,()=>openDetail(id,{push:false,remember:false}));
  return true;
}

async function addPendingItemToRecord(id){
  const r = state.records.find(x => x.id === id);
  if(!r || r.status !== "pending") return;
  if(!await savePendingEdits(id,false,true)) return;
  if(!catalog.length){showFeedback("info","등록된 방제자재가 없습니다");return;}
  pendingRowDrafts.set(id,{base:JSON.stringify([r.items,r.equipmentItems]),items:[...r.items,{name:"",qty:0,unit:"개",warehouse:r.warehouse||warehouses[0]||""}],equipmentItems:[...(r.equipmentItems||[])]});
  openDetail(id,{push:false,remember:false});
  revealPendingRow(`pendingName${r.items.length}`);
}

async function removePendingItemFromRecord(id,index){
  const r = state.records.find(x => x.id === id);
  if(!r || r.status !== "pending") return;
  if(!await savePendingEdits(id,false,true,{item:index})) return;
  openDetail(id,{push:false,remember:false});
}

async function addPendingEquipmentToRecord(id){
  const r = state.records.find(x => x.id === id);
  if(!r || r.status !== "pending") return;
  if(!await savePendingEdits(id,false,true)) return;
  if(!state.equipment.length){showFeedback("info","추가할 장비가 없습니다");return;}
  pendingRowDrafts.set(id,{base:JSON.stringify([r.items,r.equipmentItems]),items:[...r.items],equipmentItems:[...(r.equipmentItems||[]),{id:"",name:"",qty:0,place:"",spec:""}]});
  openDetail(id,{push:false,remember:false});
  revealPendingRow(`pendingEquipment${(r.equipmentItems||[]).length}`);
}

async function removePendingEquipmentFromRecord(id,index){
  const r = state.records.find(x => x.id === id);
  if(!r || r.status !== "pending") return;
  if(!await savePendingEdits(id,false,true,{equipment:index})) return;
  openDetail(id,{push:false,remember:false});
}

function revealPendingRow(id){const recordId=view.dataset.recordId;requestAnimationFrame(()=>{if(page!=="history"||view.dataset.recordId!==recordId)return;const input=document.getElementById(id);input?.closest(".item-box")?.scrollIntoView({block:"center",behavior:motionReduced()?"auto":"smooth"});});}
function recordedNumber(value){return value!==null&&value!==undefined&&String(value).trim()!==""&&Number.isFinite(Number(value))?Number(value):null;}
function recordMaterialQuantity(item,record){
  const before=recordedNumber(item.before),after=recordedNumber(item.after),diff=recordedNumber(item.diff),qty=recordedNumber(item.qty);
  const delta=diff??(before!==null&&after!==null?addQuantities(after,-before):null);
  const outgoing=["출고","사고","긴급"].includes(record.flow),signed=delta!==null||record.flow==="입고"||outgoing;
  const value=record.flow==="이송"?qty:delta??(qty!==null?(outgoing?-Math.abs(qty):qty):null);
  return value===null?"수량 미기록":`${value>0&&record.flow!=="이송"&&signed?"+":""}${materialQtyText(value,item.unit,item)}`;
}
function recordMaterialHtml(item,index,record){
  const transfer=record.flow==="이송",location=itemWarehouse(item,record.warehouse)||"보관 미지정";
const corrections=quantityCorrections(record.id,index),effective=corrections.length?{...item,qty:effectiveRecordQuantity(record,index),before:undefined,after:undefined,diff:undefined}:item,correctable=!record.quantityCorrection&&["입고","출고","사고","이송"].includes(record.flow);
  const amount=value=>recordedNumber(value)===null?"미기록":materialQtyText(Number(value),item.unit,item);
  const changed=item.locationCorrection?`<div class="stock-spec">장소 정정 시 ${amount(item.locationCorrection.before)} → ${amount(item.locationCorrection.after)}</div>`:transfer&&item.targetBefore!==undefined?`<dl class="transfer-balances"><div><dt>출발 잔량</dt><dd>${amount(item.before)} → ${amount(item.after)}</dd></div><div><dt>도착 잔량</dt><dd>${amount(item.targetBefore)} → ${amount(item.targetAfter)}</dd></div></dl>`:item.before!==undefined?`<div class="stock-spec">재고 ${amount(item.before)} → ${amount(item.after)}</div>`:"";
  return `<div class="record-material-line record-resource-line"><div class="record-material-heading"><div class="stock-name">${esc(item.name)}</div><div class="stock-qty"><small>${transfer?"이송 수량":record.flow==="입고"?"입고량":record.flow==="재고수정"?"변동량":"출고량"}${corrections.length?" (정정)":""}</small>${recordMaterialQuantity(effective,record)}</div></div><div class="stock-spec">${esc([item.cat,location].filter(Boolean).join(" · "))}${transfer?` → ${esc(item.targetWarehouse||record.targetWarehouse||"보관 미지정")}`:""}</div>${corrections.length?`<details class="change-history"><summary>원 기록 수량 ${qtyText(item.qty,item.unit)}</summary>${changed}</details>`:changed}${["출고","입고","이송"].includes(record.flow)||correctable?`<div class="record-item-actions">${["출고","입고","이송"].includes(record.flow)?`<button class="btn secondary compact" data-edit-item-warehouse="${index}" type="button">보관장소 수정</button>`:""}${correctable?`<button class="btn secondary compact" data-correct-record-qty="${index}" type="button">수량 정정</button>`:""}</div>`:""}</div>`;
}

function recordEquipmentHtml(item,index,record){
  const qty=finiteQuantity(item.qty,"대"),returned=qty===null?0:Math.min(qty,finiteQuantity(item.returnedQty??0,"대")??0),using=qty===null?null:Math.max(0,qty-returned),transfer=record.flow==="이송",incoming=record.flow==="입고";
  const location=transfer?`${item.fromPlace||item.place||record.warehouse||"보관 미지정"} → ${item.toPlace||record.targetWarehouse||"보관 미지정"}`:item.place||record.warehouse||"보관 미지정";
  return `<div class="stock-line record-equipment-line record-resource-line"><div class="record-material-heading"><button class="plain-button" data-used-equipment="${esc(item.toEquipmentId||item.id)}" type="button"><span class="stock-name">${esc(item.name)}</span></button><div class="stock-qty"><small>${transfer?"이송 수량":incoming?"입고량":"사용 수량"}</small>${qty===null?"수량 미기록":`${qty}대`}</div></div><div class="stock-spec">${esc(location)}</div>${!incoming&&!transfer?(using===null?'<div class="stock-spec">사용 수량 확인 필요</div>':`<div class="stock-spec">사용 중 ${using}대 · 반납 ${returned}대</div><div class="record-item-actions">${using>0?`<button class="btn secondary compact" data-return-equipment="${index}" data-full="yes" type="button">남은 ${using}대 반납</button>${using>1?`<button class="btn secondary compact" data-return-equipment="${index}" type="button">일부만 반납</button>`:""}`:'<span class="badge">반납 완료</span>'}</div>`):""}${returnHistoryHtml(item)}</div>`;
}
function openDetail(id, options={}){
  if(options.push!==false)rememberListPosition();
  const r = state.records.find(x => x.id === id);
  if(!r) return;
  view.dataset.recordId=id;
  queueMicrotask(()=>attachRecordExtras(id));
  page = "history";
  if(options.push !== false) pushNavigationState({page:"history",recordId:r.id});
  updateBottomNav();
  setHead();

  if(r.status === "pending"){
    if(options.push!==false){scrollToTop();animatePageChange("history","history",{detail:true});}
    view.innerHTML = `
      <button class="back" id="backHist" type="button">‹ 이력</button>
      ${pendingRecordForm(r)}
      <button class="btn danger detail-delete-btn" id="deleteRecord" type="button">${r.stockReview?"확인 기록 삭제":"진행 중 사건 삭제"}</button>`;
    refreshResourceLocations();
    document.getElementById("backHist")?.addEventListener("click", () => goBackInApp("history"));
    rememberPendingForm(r);
    document.getElementById("savePending")?.addEventListener("click", () => savePendingEdits(id,false));
    document.getElementById("applyPending")?.addEventListener("click", () => savePendingEdits(id,true));
    document.getElementById("focusPendingBasic")?.addEventListener("click", () => document.getElementById("pendingTitle")?.focus());
    document.getElementById("addPendingItemTop")?.addEventListener("click", () => addPendingItemToRecord(id));
    document.getElementById("addPendingEquipmentTop")?.addEventListener("click", () => addPendingEquipmentToRecord(id));
    document.getElementById("applyPendingTop")?.addEventListener("click", () => savePendingEdits(id,true));
    document.getElementById("reviewStockCorrections")?.addEventListener("click",()=>openReviewStockCorrections(id));
    document.getElementById("addPendingItem")?.addEventListener("click", () => addPendingItemToRecord(id));
    document.getElementById("addPendingEquipment")?.addEventListener("click", () => addPendingEquipmentToRecord(id));
    view.querySelectorAll("[data-remove-pending]").forEach(button => button.addEventListener("click", () => removePendingItemFromRecord(id, Number(button.dataset.removePending))));
    view.querySelectorAll("[data-remove-pending-equipment]").forEach(button => button.addEventListener("click", () => removePendingEquipmentFromRecord(id, Number(button.dataset.removePendingEquipment))));
    document.getElementById("deleteRecord")?.addEventListener("click",()=>deleteHistoryRecord(id,r));
    return;
  }

  if(options.push!==false){scrollToTop();animatePageChange("history","history",{detail:true});}
  view.innerHTML = `
    <button class="back" id="backHist" type="button">‹ 이력</button>
    <div class="card">
      <span class="badge ${r.flow === "입고" ? "green" : r.flow === "재고수정" ? "orange" : "blue"}">${r.quick ? "긴급기록 반영완료" : esc(r.flow || r.type)}</span>
      ${r.editedAt ? `<span class="badge orange">수정됨</span>` : ""}
      <div class="section-title" style="margin-top:10px">${esc(r.title)}</div>
      <div class="row-sub">${fmtDate(r.date)} ${esc(r.time||"")} · ${esc(recordWarehouseText(r))}</div>
      ${r.editedAt ? `<div class="row-sub">수정시각 ${esc(new Date(r.editedAt).toLocaleString("ko-KR"))}</div>` : ""}
      ${r.appliedAt ? `<div class="row-sub">반영시각 ${esc(new Date(r.appliedAt).toLocaleString("ko-KR"))}</div>` : ""}
      ${recordFieldSummary(r)}
      ${r.memo ? `<div class="plain-note">${esc(r.memo)}</div>` : ""}
    </div>
    ${r.flow==="이송"?`<div class="card transfer-summary-card"><div class="section-title">이송 요약</div><div class="transfer-route"><span><small>출발</small>${esc(recordWarehouseNames(r).join(", ")||"출발 미지정")}</span><strong aria-hidden="true">→</strong><span><small>도착</small>${esc(recordWarehouseNames(r,{target:true}).join(", ")||"도착 미지정")}</span></div><div class="row-sub">자재 ${r.items.length}건 · 장비 ${(r.equipmentItems || []).length}건</div></div>`:""}
    ${r.items.length ? `<div class="card history-resource-card"><div class="section-title">방제자재</div>${r.items.map((item,index)=>recordMaterialHtml(item,index,r)).join("")}</div>` : ""}
    ${(r.equipmentItems || []).length ? `<div class="card history-resource-card"><div class="section-title">방제장비</div>${r.equipmentItems.map((item,index)=>recordEquipmentHtml(item,index,r)).join("")}</div>` : ""}
    ${quantityCorrectionHistoryHtml(r)}
    ${r.quantityCorrection?`<button class="btn secondary" id="openCorrectionSource" type="button">원 기록 보기</button>`:""}
    <button class="btn secondary" id="editRecordBasic" type="button" style="width:100%;margin-bottom:9px">기본정보 수정</button>
    <button class="btn secondary" id="copyRecord" type="button" style="width:100%;margin-bottom:9px">새 기록으로 복사</button>
    <details class="danger-fold"><summary>기타 작업</summary><div class="danger-note">삭제하면 재고가 되돌려질 수 있습니다.</div><button class="btn danger detail-delete-btn" id="deleteRecord" type="button">삭제</button></details>`;
  document.getElementById("backHist")?.addEventListener("click", () => goBackInApp("history"));
  document.getElementById("editRecordBasic")?.addEventListener("click",()=>openRecordBasicEdit(r.id));
  document.getElementById("copyRecord")?.addEventListener("click",()=>copyRecordToRegister(r));
  document.getElementById("openCorrectionSource")?.addEventListener("click",()=>openDetail(r.quantityCorrection.sourceId));
  view.querySelectorAll("[data-quantity-correction-record]").forEach(button=>button.onclick=()=>openDetail(button.dataset.quantityCorrectionRecord));
  view.querySelectorAll("[data-correct-record-qty]").forEach(button=>button.onclick=()=>openQuantityCorrection(r.id,Number(button.dataset.correctRecordQty)));
  view.querySelectorAll("[data-edit-item-warehouse]").forEach(button=>button.addEventListener("click",()=>editRecordItemWarehouse(r.id,Number(button.dataset.editItemWarehouse))));
  view.querySelectorAll("[data-used-equipment]").forEach(button=>button.addEventListener("click",()=>openEquipment(button.dataset.usedEquipment)));
  view.querySelectorAll("[data-return-equipment]").forEach(button=>button.addEventListener("click",()=>openPartialReturn(r.id,Number(button.dataset.returnEquipment),button.dataset.full==="yes")));
  document.getElementById("deleteRecord")?.addEventListener("click",()=>deleteHistoryRecord(id,r));
}

async function deleteHistoryRecord(id,expectedRecord=null){return runWorkflow(`record-delete:${id}`,async()=>{
    const r=state.records.find(record=>record.id===id);
    if(!r||(expectedRecord&&JSON.stringify(r)!==JSON.stringify(expectedRecord))){showFeedback("warning","기록이 변경되었거나 이미 삭제되었습니다 · 목록에서 다시 확인해주세요");return false;}
    const fingerprint=JSON.stringify(state),pending=r.status==="pending",correctionBlock=quantityCorrectionBlock(r);
    if(correctionBlock){showFeedback("warning",correctionBlock);return false;}
    if(!await askConfirm(pending?(r.stockReview?"확인 기록 삭제":"진행 중 사건 삭제"):"기록 삭제",recordDeletionImpact(r),"삭제",true))return false;
    if(state.records.find(record=>record.id===id)!==r||JSON.stringify(state)!==fingerprint){showFeedback("warning","확인 중 자료가 바뀌었습니다 · 삭제를 보류했습니다");return false;}
    const transferProblem=!pending&&r.flow==="이송"?(r.equipmentItems||[]).map(entry=>equipmentTransferReversalProblem(entry,entry.fromPlace||entry.place||r.warehouse)).find(Boolean):"";
    if(transferProblem){showTransferBlock(r,transferProblem);return false;}
    if(!canReverseRecord(r)){showFeedback("error",recordResourcesPresent(r)?"이후 변경된 재고·장비가 있어 삭제를 보류했습니다 · 최근 이력을 확인해주세요":"삭제된 자재·장비·보관장소를 임시 보관함에서 먼저 복원해주세요");return false;}
    const undoState=JSON.stringify(state);
    try{
    state.trash=state.trash||[];state.trash.push({id:uid(),kind:"record",data:JSON.parse(JSON.stringify(r)),deletedAt:new Date().toISOString()});
    if(pending){
      // Pending records have never changed inventory.
    }else if(r.flow === "재고수정"){
      r.items.forEach(i => { const place=itemWarehouse(i,r.warehouse);if(i.before !== undefined&&state.stock[place]) state.stock[place][i.name] = Number(i.before); });
    }else if(r.flow === "이송" && r.targetWarehouse){
      reverseStock(r.warehouse,r.items,"출고");
      reverseStock(r.targetWarehouse,r.items.map(item=>({...item,warehouse:item.targetWarehouse||r.targetWarehouse})),"입고");
      (r.equipmentItems || []).forEach(restoreEquipmentTransfer);
    }else if(r.flow !== "긴급"){
      reverseStock(r.warehouse, r.items, r.flow || "출고");
    }
    state.records = state.records.filter(x => x.id !== id);
    }catch(error){
      restoreAppStateSnapshot(undoState);showFeedback("error",error.message||"기록 삭제를 취소했습니다 · 기존 자료 유지");return false;
    }
    if(!saveStateTransaction(undoState,"기록 삭제 저장에 실패했습니다. 재고와 이력은 변경 전 상태로 복원했습니다"))return false;
    setPage("history");
    showUndoSnack(pending?(r.stockReview?"확인 기록 삭제":"진행 중 사건 삭제"):"기록 삭제",undoState,()=>{if(pending)historyFilter="all";setPage("history");});
    return true;
});}

function openPartialReturn(recordId,index,full=false){
  const record=state.records.find(item=>item.id===recordId),entry=record?.equipmentItems?.[index];if(!entry)return;const returned=Number(entry.returnedQty||0),remaining=Math.max(0,Number(entry.qty||0)-returned);
  if(finiteQuantity(entry.qty,"대")===null){showFeedback("info","사용 수량을 먼저 확인해주세요");return;}
  if(remaining<=0){showFeedback("info","이미 전량 반납한 장비입니다");return;}
  openEntryModal(`${entryHeader(full?"남은 장비 전량 반납":"일부 반납",entry.name)}<div class="form"><div class="callout">현재 사용 중 ${remaining}대 · 기존 반납 ${returned}대</div><label>이번 반납 수량<input id="partialReturnQty" type="number" inputmode="numeric" min="1" max="${remaining}" value="${full?remaining:""}" ${full?"readonly":""}></label><label>반납 메모<textarea id="partialReturnMemo"></textarea></label><button class="btn primary" id="savePartialReturn" type="button">반납 기록</button></div>`);
  document.getElementById("savePartialReturn")?.addEventListener("click",()=>{const qty=finiteQuantity(document.getElementById("partialReturnQty").value,"대");if(qty===null||qty<=0||qty>remaining){showFeedback("error","반납 수량을 확인해주세요 · 정수만 가능합니다");return;}const beforeState=JSON.stringify(state);entry.returnedQty=returned+qty;entry.returnHistory=entry.returnHistory||[];entry.returnHistory.push({id:uid(),date:todayISO(),qty,memo:document.getElementById("partialReturnMemo").value.trim(),createdAt:new Date().toISOString()});record.updatedAt=new Date().toISOString();if(!saveStateTransaction(beforeState,"반납 기록 저장에 실패했습니다. 반납 상태는 변경 전 그대로입니다")){closeEntryModal();openDetail(recordId,{push:false,remember:false});return;}closeEntryModal();showFeedback("success","장비 반납을 기록했습니다");openDetail(recordId,{push:false,remember:false});});
}

function restoreWarehouseTrashData(data){
  if(!canRestoreTrashEntry({kind:"warehouse",data}))throw new Error("같은 보관장소·장비가 있거나 실사 중이어서 복원할 수 없습니다");
  state.warehouses.push(data.name);
  state.stock[data.name]=Object.fromEntries(catalog.map(item=>[item.name,Number(data.stock?.[item.name]||0)]));
  state.warehouseInfos[data.name]=data.info||{memo:"",updated:""};state.warehouseKinds[data.name]=data.warehouseKind||"창고";
  if(data.assetOps){state.assetOps=state.assetOps||{};state.assetOps[data.name]=data.assetOps;}
  const bundled=data.equipment||[];state.equipment.push(...bundled);
  const ids=new Set(bundled.map(item=>item.id));state.removedEquipmentIds=(state.removedEquipmentIds||[]).filter(id=>!ids.has(id));
  state.removedWarehouses=(state.removedWarehouses||[]).filter(name=>name!==data.name);
}
function openTrash(){
  closeMenu();const items=[...(state.trash||[])].sort((a,b)=>String(b.deletedAt||"").localeCompare(String(a.deletedAt||"")));
  const labels={record:"이력",warehouse:"보관장소",material:"자재",equipment:"장비"};
  openEntryModal(`${entryHeader("임시 보관함","삭제 자료는 이 기기의 백업에도 포함됩니다")}<div class="list-card">${items.map(item=>`<div class="list-row"><div><div class="row-title">${esc(item.data?.title||item.data?.name||item.data?.item?.name||"삭제 자료")}</div><div class="row-sub">${labels[item.kind]||"자료"} · ${new Date(item.deletedAt).toLocaleString("ko-KR")}</div></div><button class="btn secondary compact" data-trash-restore="${item.id}" type="button">복원</button></div>`).join("")||`<div class="emptybox">임시 보관 자료가 없습니다.</div>`}</div>`);
  document.querySelectorAll("[data-trash-restore]").forEach(button=>button.onclick=async()=>{
    const entry=state.trash.find(item=>item.id===button.dataset.trashRestore);
    if(!entry||!await askConfirm("자료 복원","삭제했던 자료를 다시 복원할까요?","복원"))return;
    if(!canRestoreTrashEntry(entry)){showFeedback("error",entry.kind==="warehouse"&&warehouseSurveyInUse(entry.data.name)?"이 보관장소가 진행 중 실사에 포함돼 있습니다 · 실사를 중단하거나 마친 뒤 복원해주세요":"같은 자료가 있거나 이후 재고가 변경되어 복원을 보류했습니다");return;}
    const beforeState=JSON.stringify(state);
    try{
      if(entry.kind==="record"){
        const record=entry.data;
        if(record.status!=="pending"){
          if(record.flow==="재고수정")record.items.forEach(item=>state.stock[itemWarehouse(item,record.warehouse)][item.name]=Number(item.after||0));
          else if(record.flow==="이송"&&record.targetWarehouse){
            applyStock(record.warehouse,record.items,"출고");
            applyStock(record.targetWarehouse,record.items.map(item=>({...item,warehouse:item.targetWarehouse||record.targetWarehouse})),"입고");
            record.equipmentItems=applyEquipmentTransfers(record.equipmentItems||[],record.warehouse,record.targetWarehouse);
          }else if(record.flow!=="긴급")applyStock(record.warehouse,record.items,record.flow||"출고");
        }
        state.records.push(record);
      }else if(entry.kind==="equipment"){
        state.equipment.push(entry.data);state.removedEquipmentIds=(state.removedEquipmentIds||[]).filter(id=>id!==entry.data.id);
      }else if(entry.kind==="warehouse"){
        restoreWarehouseTrashData(entry.data);
      }
      else if(entry.kind==="material"){
        state.catalog.push(entry.data.item);
        Object.entries(entry.data.stock||{}).forEach(([warehouse,qty])=>{if(state.stock[warehouse])state.stock[warehouse][entry.data.item.name]=Number(qty||0);});
      }
      state.trash=state.trash.filter(item=>item.id!==entry.id);
    }catch(error){
      restoreAppStateSnapshot(beforeState);
      showFeedback("error","자료 복원 중 오류가 발생해 변경을 취소했습니다");
      return;
    }
    if(!saveStateTransaction(beforeState,"복원 저장에 실패했습니다. 자료와 재고는 변경 전 상태로 돌아갔습니다"))return;
    closeEntryModal();showFeedback("success","자료를 복원했습니다");
  });
}

function renderMemo(){
  const sorted = [...state.memos].sort((a,b)=>(b.date+b.id).localeCompare(a.date+a.id));
  const editing = editingMemoId ? state.memos.find(memo => memo.id === editingMemoId) : null;
  if(editingMemoId && !editing) editingMemoId = null;
  const draft=memoDraftFor(editingMemoId),form=draft||editing||{};
  view.innerHTML = `
    <button class="back" id="backMemoHome" type="button">‹ 홈</button>
    <div class="card">
      <div class="section-title">${editing ? "메모 수정" : "메모 작성"}</div>
      <div class="form">
        <label>일자<input id="memoDate" type="date" value="${esc(form.date || todayISO())}"></label>
        <label>제목<input id="memoTitle" value="${esc(form.title || "")}" placeholder="예: 보관 점검 특이사항"></label>
        <label>내용<textarea id="memoBody" placeholder="메모 내용을 입력하세요">${esc(form.body || "")}</textarea></label>
        ${draft&&draft.body?'<div class="row-sub">작성 중 메모 · 저장 전</div>':""}
        <div class="entry-actions">${editing ? `<button class="btn gray" id="cancelMemoEdit" type="button">취소</button>` : `<button class="btn gray" id="clearMemoForm" type="button">비우기</button>`}<button class="btn primary" id="saveMemo" type="button">${editing ? "수정 저장" : "메모 저장"}</button></div>
      </div>
    </div>
    <div class="section-head"><div class="section-title">일자별 메모</div><div class="row-sub">${sorted.length}건</div></div>
    <div class="list-card">${sorted.length ? sorted.map(memo => `
      <div class="list-row memo-row">
        <button class="memo-main" data-memo-edit="${memo.id}" type="button"><div class="row-title">${esc(memo.title)}</div><div class="row-sub">${fmtDate(memo.date)}</div><div class="row-sub memo-preview">${esc(memo.body || "")}</div></button>
        <button class="btn danger compact" data-memo-del="${memo.id}" type="button">삭제</button>
      </div>`).join("") : `<div class="emptybox">아직 메모가 없습니다.</div>`}</div>
  `;
  document.getElementById("backMemoHome")?.addEventListener("click", () => goBackInApp());
  document.getElementById("saveMemo")?.addEventListener("click", saveMemo);
  ["memoDate","memoTitle","memoBody"].forEach(id=>document.getElementById(id)?.addEventListener("input",captureMemoDraft));
  if(editing){const start=document.createElement("button");start.type="button";start.className="btn secondary";start.textContent="이 메모로 등록 시작";document.getElementById("saveMemo").parentElement.after(start);
    start.onclick=()=>{if(isMeaningfulRegisterDraft(registerFormDraft)||readRegisterDraft()||draftItems.length||draftEquipmentItems.length){showFeedback("info","작성 중인 등록을 먼저 저장하거나 비워주세요");return;}const title=document.getElementById("memoTitle").value,body=document.getElementById("memoBody").value;captureMemoDraft();registerMode="normal";registerFlow="출고";setPage("register");const field=document.getElementById("recMemo");if(field){field.value=body;document.getElementById("recTitle").value=title;field.dispatchEvent(new Event("input",{bubbles:true}));captureRegisterDraft();}};}
  document.getElementById("cancelMemoEdit")?.addEventListener("click", () => { clearMemoDraft(editingMemoId);editingMemoId=null; renderMemo(); });
  document.getElementById("clearMemoForm")?.addEventListener("click", () => { clearMemoDraft(editingMemoId);document.getElementById("memoTitle").value=""; document.getElementById("memoBody").value="";captureMemoDraft(); });
  view.querySelectorAll("[data-memo-edit]").forEach(button => button.addEventListener("click", () => { captureMemoDraft();editingMemoId=button.dataset.memoEdit; renderMemo(); }));
  view.querySelectorAll("[data-memo-del]").forEach(button => button.addEventListener("click", async () => {
    if(!await askConfirm("메모 삭제","선택한 메모를 삭제할까요?","삭제",true)) return;
    const undoState=JSON.stringify(state);
    state.memos = state.memos.filter(memo => memo.id !== button.dataset.memoDel);
    if(editingMemoId === button.dataset.memoDel) editingMemoId = null;
    save();
    renderMemo();
    showUndoSnack("메모 삭제",undoState,renderMemo);
  }));
}

function saveMemo(){
  captureMemoDraft();
  const before=JSON.stringify(state),draftId=editingMemoId;
  const date=document.getElementById("memoDate").value;if(!date){fieldError("#memoDate","날짜를 선택해주세요");return;}
  const title = document.getElementById("memoTitle").value.trim() || "메모";
  const body = document.getElementById("memoBody").value.trim();
  if(!body){ showSnack("메모 내용을 입력해주세요"); return; }
  const existing = editingMemoId ? state.memos.find(memo => memo.id === editingMemoId) : null;if(editingMemoId&&!existing){showFeedback("error","원본 메모가 없습니다 · 작성 내용을 복사해 보관해주세요");return;}
  if(existing){
    Object.assign(existing,{date,title,body,updatedAt:new Date().toISOString()});
  }else{
    state.memos.push({id:uid(),date,title,body,createdAt:new Date().toISOString(),updatedAt:null});
  }
  if(!saveStateTransaction(before,"메모 저장 실패 · 작성 내용은 유지됩니다"))return;
  clearMemoDraft(draftId);
  const message = existing ? "메모 수정 완료" : "메모 저장";
  editingMemoId = null;
  showSnack(message);
  renderMemo();
}

async function backup(share=false){
  const generatedAt=new Date().toISOString();
  const payload = {...JSON.parse(JSON.stringify(state)), lastBackup:generatedAt, backupVersion: VERSION, backupDate:generatedAt};
  const blob = new Blob([JSON.stringify(payload,null,2)], {type:"application/json"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  const kst=new Date(generatedAt).toLocaleString("sv-SE",{timeZone:"Asia/Seoul",hour12:false}).replace(" ","_").replace(/:/g,"");
  a.download = `victor_backup_${kst}${generatedAt.slice(20,23)}_KST.json`;
  if(share===true){try{await navigator.share({files:[new File([blob],a.download,{type:blob.type})]});}catch(e){if(e.name!=="AbortError")showFeedback("error","파일을 보내지 못했습니다 · 백업 다운로드를 이용해주세요");URL.revokeObjectURL(a.href);return;}}else a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  if(!await askConfirm("백업 파일 확인","파일이 보관됐나요? 확인한 경우에만 백업일을 기록합니다.","보관 확인"))return;
  const beforeBackup=JSON.stringify(state);state.lastBackup = generatedAt;
  if(!saveStateTransaction(beforeBackup,"파일은 생성됐지만 백업일 저장에 실패했습니다"))return;
  updateBackupLabel();
  const note=document.getElementById("menuBackupDate");if(note)note.textContent="마지막 백업 "+fmtDateTime(state.lastBackup);
  document.getElementById("backupReminder")?.remove();
  showSnack("전체 백업 파일 생성");
}

function restoreFile(file,verifyOnly=false){return runWorkflow("restore",async()=>{
    if(!file)return false;
    const source=JSON.stringify(state),disk=localStorage.getItem(KEY);
    const unchanged=()=>JSON.stringify(state)===source&&localStorage.getItem(KEY)===disk;
    try{
      const text=await new Promise((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(String(reader.result||""));
        reader.onerror=()=>reject(new Error("백업 파일을 읽지 못했습니다 · 다시 선택해주세요"));
        reader.onabort=()=>reject(new Error("백업 파일 읽기를 취소했습니다 · 기존 자료 유지"));
        reader.readAsText(file);
      });
      const raw=JSON.parse(text);
      if(!validRestoreData(raw))throw new Error("Victor 전체 백업 파일인지 확인해주세요");
      validateInventoryKeys(raw);
      if(Number(raw.schemaVersion||0)>SCHEMA_VERSION)throw new Error("더 최신 앱에서 만든 자료입니다 · 먼저 앱을 업데이트해주세요");
      const places=new Set(raw.warehouses),names=new Set(raw.catalog.map(i=>i?.name));
      if(Array.isArray(raw.stock)||Object.entries(raw.stock).some(([w,stock])=>!places.has(w)||!stock||typeof stock!=="object"||Array.isArray(stock)||Object.keys(stock).some(n=>!names.has(n)))||(raw.equipment!==undefined&&(!Array.isArray(raw.equipment)||raw.equipment.some(g=>!places.has(g?.place)))))throw Error("창고·품목 연결을 확인해주세요");
      if(verifyOnly){showFeedback("success","백업 파일 정상 · 현재 자료 변경 없음");return true;}
      if(!unchanged())throw new Error("파일을 읽는 중 자료가 바뀌었습니다 · 최신 자료 확인 후 다시 선택해주세요");
      if(!await askConfirm("전체 자료 복원",`현재 기준: ${state.savedAt?fmtDateTime(state.savedAt):"미기록"} · 창고 ${state.warehouses.length}개 · 이력 ${state.records.length}건 · 메모 ${(state.memos||[]).length}건\n백업 기준: ${raw.backupDate||"미기록"} · 창고 ${(raw.warehouses||[]).length}개 · 이력 ${(raw.records||[]).length}건 · 메모 ${(raw.memos||[]).length}건으로 이 기기의 자료를 바꿀까요? 공유 서버에는 전송하지 않습니다. 변경 전 자료는 자동 보관됩니다.`,"복원",true))return false;
      if(!unchanged())throw new Error("확인 중 자료가 바뀌었습니다 · 복원을 보류했습니다");
      if(!createSafetyPoint("전체 복원 전",state))throw new Error("안전지점을 만들 공간이 없어 복원을 보류했습니다");
      const beforeState=JSON.stringify(state);
      state = normalize(raw);
      if(!saveStateTransaction(beforeState,"복원 파일을 저장하지 못했습니다. 현재 자료는 변경 전 상태로 유지됩니다"))return false;
      showFeedback("success","이 기기 자료 복원 완료 · 공유 서버 변경 없음");
      render();
      return true;
    }catch(e){
      showFeedback("error",e.message||"복원 실패 · 기존 자료는 유지됩니다");
      return false;
    }
});}

async function resetAll(){
  if(!await askConfirm("전체 초기화","모든 재고, 이력, 메모가 삭제됩니다. 먼저 데이터 백업을 권장합니다.","계속",true)) return;
  if(!await askConfirm("최종 확인","정말 초기화하시겠습니까? 변경 전 자료는 자동 안전지점에 보관합니다.","전체 초기화",true)) return;
  if(!createSafetyPoint("전체 초기화 전",state)){showFeedback("error","안전지점을 만들지 못해 초기화를 보류했습니다");return;}
  const beforeState=JSON.stringify(state);
  state = defaultState();
  if(!saveStateTransaction(beforeState,"초기화 저장에 실패했습니다. 기존 자료를 그대로 유지했습니다"))return;
  render();
  showUndoSnack("초기화 완료",beforeState,render);
}


function surveyItems(){
  const arr = [];
  warehouses.forEach(w => catalog.forEach(i => arr.push({warehouse:w,name:i.name,cat:i.cat,unit:i.unit})));
  return arr;
}

async function startSurvey(){
  const items = surveyItems();if(ambiguousSurvey(items)){showFeedback("error","실사 이름 조합이 겹칩니다 · 창고별 실사로 진행해주세요");return;}
  if(state.survey && state.survey.active){
    const keep = await askConfirm("재고조사 이어하기",`진행상황 ${(state.survey.index||0)+1} / ${items.length}에서 이어서 진행할까요?`,"이어서 진행");
    if(!keep) state.survey = null;
  }
  if(!state.survey || !state.survey.active){
    state.survey = {active:true,index:0,startedAt:new Date().toISOString(),values:{}};
  }
  save();
  renderSurvey();
}

function renderSurvey(){
  page = "survey";
  document.querySelectorAll(".nav").forEach(b => b.classList.remove("active"));
  document.getElementById("headTitle").innerHTML = `<div class="page-title">재고조사</div><div class="date">실사 수량 입력</div>`;
  const items = surveyItems();if(ambiguousSurvey(items)){showFeedback("error","실사 이름 조합이 겹칩니다 · 창고별 실사로 진행해주세요");return;}
  const idx = Math.min(state.survey?.index || 0, items.length - 1);
  const it = items[idx];
  const key = it.warehouse + "|" + it.name;
  const cur = (state.stock[it.warehouse] && state.stock[it.warehouse][it.name]) || 0;
  const saved = state.survey.values[key];
  const doneCount = Object.keys(state.survey.values || {}).length;
  const pct = Math.round((doneCount / items.length) * 100);
  view.innerHTML = `
    <button class="back" id="exitSurvey" type="button">‹ 나가기</button>
    <div class="card">
      <div class="section-title">재고조사</div>
      <div class="row-sub">${doneCount} / ${items.length} · ${pct}%</div>
      <div class="progress"><div class="progress-fill" style="width:${pct}%"></div></div>
    </div>
    <div class="card">
      <div><span class="badge blue">${esc(it.warehouse)}</span></div>
      <div class="row-title" style="font-size:22px;margin-top:12px">${esc(it.name)}</div>
      <div class="row-sub">${esc(it.cat)} · 현재 재고 ${materialQtyText(cur,it.unit,it)}</div>
      <label style="display:block;margin-top:18px">실사 수량 (${esc(it.unit)})
        <input class="big-input" id="surveyQty" inputmode="decimal" type="number" min="0" step="0.1" value="${saved ?? ""}" placeholder="미입력 시 0">
      </label>
      <div class="row-sub" id="surveyDiff" style="text-align:center;margin-top:10px"></div>
    </div>
    <div class="btn-row" style="display:grid;grid-template-columns:1fr 1fr">
      <button class="btn gray" id="surveyPrev" type="button">이전</button>
      <button class="btn primary" id="surveyNext" type="button">다음</button>
    </div>
    <button class="btn secondary" id="surveyReview" type="button" style="width:100%;margin-top:10px">변경사항 검토</button>
  `;
  const input = document.getElementById("surveyQty");
  const diff = document.getElementById("surveyDiff");
  function clean(){
    let val = String(input.value || "").replace(/[^0-9.]/g,"");
    const parts = val.split(".");
    if(parts.length > 2) val = parts[0] + "." + parts.slice(1).join("");
    if(val.length > 1 && val[0] === "0" && val[1] !== ".") val = String(Number(val));
    input.value = val;
    if(val === "") diff.textContent = "미입력 시 0으로 저장";
    else {
      const n = Number(val || 0);
      diff.textContent = n === cur ? "변경 없음" : `변경: ${materialQtyText(cur,it.unit,it)} → ${materialQtyText(n,it.unit,it)}`;
    }
  }
  function saveSurveyValue(move=true){
    clean();
    if(input.value === "") input.value = "0";
    state.survey.values[key] = Number(input.value);
    save();
    showSnack("저장되었습니다");
    if(move && idx < items.length - 1){
      state.survey.index = idx + 1;
      save();
      renderSurvey();
    }
  }
  input.addEventListener("input", clean);
  document.getElementById("surveyPrev")?.addEventListener("click", () => { state.survey.index = Math.max(0,idx-1); save(); renderSurvey(); });
  document.getElementById("surveyNext")?.addEventListener("click", () => saveSurveyValue(true));
  document.getElementById("surveyReview")?.addEventListener("click", renderSurveyReview);
  document.getElementById("exitSurvey")?.addEventListener("click", async () => { if(await askConfirm("재고조사 나가기","진행상황은 저장됩니다.","나가기")) setPage("home"); });
  clean();
  input.focus();
}

function renderSurveyReview(){
  const items = surveyItems();if(ambiguousSurvey(items)){showFeedback("error","실사 이름 조합이 겹칩니다 · 창고별 실사로 진행해주세요");return;}
  const vals = state.survey?.values || {};
  const changed = [];
  const missing = [];
  items.forEach(it => {
    const key = it.warehouse + "|" + it.name;
    if(!(key in vals)){ missing.push(it); return; }
    const cur = (state.stock[it.warehouse] && state.stock[it.warehouse][it.name]) || 0;
    const val = Number(vals[key]);
    if(cur !== val) changed.push({...it,cur,val});
  });
  view.innerHTML = `
    <button class="back" id="backSurvey" type="button">‹ 재고조사</button>
    <div class="card">
      <div class="section-title">변경사항 검토</div>
      <div class="grid2">
        <div class="metric" style="height:82px"><div><div class="metric-label">변경</div><div class="metric-value">${changed.length}개</div></div></div>
        <div class="metric" style="height:82px"><div><div class="metric-label">미입력</div><div class="metric-value">${missing.length}개</div></div></div>
      </div>
    </div>
    <div class="list-card">
      ${changed.length ? changed.map(x => `<div class="list-row"><div><div class="row-title">${esc(x.name)}</div><div class="row-sub">${esc(x.warehouse)} · ${materialQtyText(x.cur,x.unit,x)} → ${materialQtyText(x.val,x.unit,x)}</div></div></div>`).join("") : `<div class="emptybox">변경된 품목이 없습니다.</div>`}
    </div>
    ${missing.length ? `<div class="callout">미입력 품목 ${missing.length}개는 기존 재고를 유지합니다.</div>` : ""}
    <div class="card"><label>담당 메모<textarea id="surveyReviewMemo" placeholder="실사 특이사항 또는 담당 메모"></textarea></label></div>
    <button class="btn primary" id="applySurvey" type="button" style="width:100%;margin-top:10px">재고 반영</button>
    <button class="btn gray" id="cancelSurvey" type="button" style="width:100%;margin-top:10px">취소</button>
  `;
  document.getElementById("backSurvey")?.addEventListener("click", renderSurvey);
  document.getElementById("cancelSurvey")?.addEventListener("click", () => setPage("home"));
  document.getElementById("applySurvey")?.addEventListener("click", async () => {
    const beforeSurvey=JSON.stringify(state);if(!await askConfirm("재고조사 반영","검토한 실사 수량으로 재고를 반영할까요?","재고 반영")) return;
    const changes=[];
    if(JSON.stringify(state)!==beforeSurvey){showFeedback("warning","확인 중 재고 변경 · 다시 검토해주세요");return;}
    const summaryValues=items.map(it=>{const key=it.warehouse+"|"+it.name;return {...it,before:Number(state.stock[it.warehouse]?.[it.name]||0),after:key in vals?Number(vals[key]):Number(state.stock[it.warehouse]?.[it.name]||0)};});
    items.forEach(it => {
      const key = it.warehouse + "|" + it.name;
      if(!(key in vals))return;const val=Number(vals[key]);
      const before = state.stock[it.warehouse][it.name] || 0;
      state.stock[it.warehouse][it.name] = val;
      if(before !== val){
        changes.push({warehouse:it.warehouse,name:it.name,before,after:val});
        state.logs.push({id:uid(),date:todayISO(),type:"재고조사",warehouse:it.warehouse,item:it.name,before,after:val,createdAt:new Date().toISOString()});
      }
    });
    const summary={date:todayISO(),checked:items.length-missing.length,zeroCount:summaryValues.filter(it=>Object.hasOwn(vals,it.warehouse+"|"+it.name)).filter(it=>Number(it.after||0)===0).length,changedCount:changes.length,memo:document.getElementById("surveyReviewMemo")?.value.trim()||""};
    state.survey = {active:false,index:0,values:{},done:true,endedAt:new Date().toISOString(),lastApplied:{appliedAt:new Date().toISOString(),changes,summary},lastSummary:summary};
    if(!saveStateTransaction(beforeSurvey,"실사 반영 실패 · 이전 재고를 유지합니다"))return;
    showSnack("재고조사 반영 완료");
    renderSurveySummary(summary);
  });
}

function openFastSurveySetup(){
  const catsNow=[...new Set(catalog.map(item=>item.cat))];
  openEntryModal(`${entryHeader("초기 재고실사","실사하지 않은 품목은 기존 수량을 유지합니다")}<div class="form"><label>창고<select id="fastSurveyWarehouse"><option value="all">전체 창고</option>${warehouses.map(name=>`<option value="${esc(name)}">${esc(name)}</option>`).join("")}</select></label><label>분류<select id="fastSurveyCategory"><option value="all">전체 분류</option>${catsNow.map(cat=>`<option>${esc(cat)}</option>`).join("")}</select></label><button class="btn primary" id="startFastSurvey" type="button">실사 시작</button></div>`);
  document.getElementById("startFastSurvey")?.addEventListener("click",()=>{
    const scope={warehouse:document.getElementById("fastSurveyWarehouse").value,category:document.getElementById("fastSurveyCategory").value};
    const items=buildFastSurveyItems(scope),beforeState=JSON.stringify(state);if(ambiguousSurvey(items)){showFeedback("error","창고·품목 이름 조합이 겹칩니다 · 창고 한 곳을 선택해주세요");return;}
    state.survey={active:true,index:0,startedAt:new Date().toISOString(),values:{},checked:{},scope,items,baseline:Object.fromEntries(items.map(item=>[`${item.warehouse}|${item.name}`,Number(state.stock[item.warehouse]?.[item.name]||0)])),lastApplied:state.survey?.lastApplied||null};
    if(!saveStateTransaction(beforeState,"실사 시작 정보를 저장하지 못했습니다. 기존 자료는 유지했습니다"))return;
    closeEntryModal();enterFastSurvey();
  });
}
function ambiguousSurvey(items){return new Set(items.map(i=>i.warehouse+"|"+i.name)).size!==items.length;}
function buildFastSurveyItems(scope={warehouse:"all",category:"all"}){return warehouses.filter(w=>scope.warehouse==="all"||w===scope.warehouse).flatMap(w=>catalog.filter(i=>scope.category==="all"||i.cat===scope.category).map(i=>({warehouse:w,name:i.name,cat:i.cat,unit:i.unit})));}
function ensureFastSurveyState(){
  let survey=state.survey;
  if(!survey)return null;
  if(survey.active){
    const before=JSON.stringify(state),missing=new Set([...(Array.isArray(survey.items)?survey.items:[]).map(item=>item.warehouse),survey.scope?.warehouse].filter(name=>name&&name!=="all"&&!warehouses.includes(name)));
    for(const oldName of missing){
      const aliases=warehouses.filter(name=>(state.warehouseInfos?.[name]?.nameHistory||[]).some(row=>row?.before===oldName));
      if(aliases.length!==1)continue;
      const repaired=renamedSurveyWarehouse(survey,oldName,aliases[0]);
      if(repaired!==false){survey=repaired;state.survey=survey;}
    }
    if(JSON.stringify(state)!==before&&!saveStateTransaction(before,"실사 연결 보정 저장 실패 · 기존 입력을 유지했습니다"))return state.survey;
  }
  survey.scope=survey.scope||{warehouse:"all",category:"all"};
  survey.values=survey.values&&typeof survey.values==="object"?survey.values:{};
  survey.checked=survey.checked&&typeof survey.checked==="object"?survey.checked:Object.fromEntries(Object.keys(survey.values).map(key=>[key,true]));
  if(!Array.isArray(survey.items))survey.items=buildFastSurveyItems(survey.scope);
  if(!survey.baseline||typeof survey.baseline!=="object")survey.baseline=Object.fromEntries(survey.items.map(item=>[`${item.warehouse}|${item.name}`,Number(state.stock[item.warehouse]?.[item.name]||0)]));
  return survey;
}
function fastSurveyItems(){return ensureFastSurveyState()?.items||[];}
function fastSurveyConfirmedCount(items=fastSurveyItems()){return items.reduce((count,item)=>count+(state.survey?.checked?.[`${item.warehouse}|${item.name}`]===true?1:0),0);}
function fastSurveyConflicts(items=fastSurveyItems()){
  if(ambiguousSurvey(items))return items;
  return items.filter(item=>{
    const key=`${item.warehouse}|${item.name}`,stillExists=warehouses.includes(item.warehouse)&&catalog.some(row=>row.name===item.name);
    const started=Date.parse(state.survey?.startedAt||""),reusedName=warehouses.some(name=>name!==item.warehouse&&(state.warehouseInfos?.[name]?.nameHistory||[]).some(row=>row?.before===item.warehouse&&(!Number.isFinite(started)||Date.parse(row.at)>=started)));
    return !stillExists||reusedName||Number(state.stock[item.warehouse]?.[item.name]||0)!==Number(state.survey?.baseline?.[key]||0);
  });
}
async function restartFastSurvey(){if(!await askConfirm("재고실사 다시 시작","현재 실사 입력을 지우고 새 기준 수량으로 다시 시작할까요?","다시 시작",true))return;const beforeState=JSON.stringify(state);state.survey={active:false,index:0,values:{},checked:{},items:[],baseline:{},lastApplied:state.survey?.lastApplied||null};if(!saveStateTransaction(beforeState,"실사 초기화를 저장하지 못했습니다"))return;openFastSurveySetup();}
function renderFastSurvey(){
  const survey=ensureFastSurveyState(),items=fastSurveyItems();if(!survey?.active){openFastSurveySetup();return;}if(ambiguousSurvey(items)){renderFastSurveyReview();return;}const idx=Math.min(survey.index||0,Math.max(0,items.length-1)),it=items[idx];page="survey";
  if(!it){showFeedback("info","선택 범위에 품목이 없습니다");setPage("home");return;}
  const key=`${it.warehouse}|${it.name}`,cur=Number(state.stock[it.warehouse]?.[it.name]||0),baseline=Number(survey.baseline[key]||0),checked=survey.checked[key]===true,confirmed=fastSurveyConfirmedCount(items),saved=survey.values[key];
  document.getElementById("headTitle").innerHTML=`<div class="page-title">초기 재고실사</div><div class="date">확인 ${confirmed} / ${items.length} · ${idx+1}번째</div>`;
  updateBottomNav();
  view.innerHTML=`<button class="back" id="exitFastSurvey" type="button">‹ ${fastSurveyReturnWarehouse?"창고 관리":"홈"}</button>
    <div class="card survey-card"><div class="survey-item-heading"><span class="badge blue">${esc(it.warehouse)}</span><span class="survey-item-status ${checked?"confirmed":"unconfirmed"}">${checked?"✓ 확인 완료":"미확인"}</span></div>
      <div class="section-title" style="margin-top:10px">${esc(it.name)}</div><div class="row-sub">${esc(it.cat)} · 시작 수량 ${qtyText(baseline,it.unit)}${cur!==baseline?` · 현재 ${qtyText(cur,it.unit)} (변경됨)`:""}</div>
      <label class="survey-quantity-label">실사 수량 (${esc(it.unit)})<span class="quantity-control"><input class="big-input" id="fastSurveyQty" type="number" inputmode="${integerUnit(it.unit)?"numeric":"decimal"}" min="0" value="${checked?saved??"":""}" placeholder="세어 본 수량"><span class="quantity-unit" aria-hidden="true">${esc(it.unit)}</span></span></label>
      <div class="survey-fast-actions"><button class="btn gray" id="surveyZero" type="button">0으로 확인</button><button class="btn secondary" id="surveyKeepCurrent" type="button">현재 수량 확인</button><button class="btn gray" id="surveyDirect" type="button">직접 입력</button></div>
    </div><div class="entry-actions survey-navigation"><button class="btn gray" id="fastPrev" type="button" ${idx===0?"disabled":""}>이전</button><button class="btn primary" id="fastNext" type="button"></button></div>
    <div class="row-sub survey-progress-note">확인 ${confirmed}개 · 미확인 ${items.length-confirmed}개</div><div class="survey-secondary-actions"><button class="btn secondary" id="fastBatch" type="button">여러 품목 입력</button><button class="btn secondary" id="fastReview" type="button">확인 현황</button></div>${surveySessionActionsHtml()}`;
  const syncNext=()=>{const entered=document.getElementById("fastSurveyQty").value!=="";document.getElementById("fastNext").textContent=idx===items.length-1?(entered?"확인 · 검토":"미확인 · 검토"):(entered?"확인 · 다음":"건너뛰기");};
  syncNext();document.getElementById("fastSurveyQty").addEventListener("input",syncNext);
  const commit=async(value)=>{const beforeState=JSON.stringify(state);if(finiteQuantity(value,it.unit)===null){showFeedback("error","실사 수량을 확인해주세요");return;}survey.lastConfirmedKey=key;survey.values[key]=Number(value);survey.checked[key]=true;if(!saveStateTransaction(beforeState,"실사 수량을 저장하지 못했습니다. 다시 저장해주세요"))return;const next=Math.min(idx+1,items.length-1);if(next===idx)renderFastSurveyReview();else{const beforeMove=JSON.stringify(state);survey.index=next;if(saveStateTransaction(beforeMove,"실사 진행 위치를 저장하지 못했습니다"))renderFastSurvey();}};
  document.getElementById("surveyZero").onclick=()=>commit(0);document.getElementById("surveyKeepCurrent").onclick=()=>commit(cur);document.getElementById("surveyDirect").onclick=()=>document.getElementById("fastSurveyQty").focus();
  document.getElementById("fastNext").onclick=async()=>{const input=document.getElementById("fastSurveyQty");if(input.value!==""){commit(input.value);return;}const beforeState=JSON.stringify(state);survey.checked[key]=false;delete survey.values[key];if(idx===items.length-1){if(saveStateTransaction(beforeState,"실사 진행 정보를 저장하지 못했습니다"))renderFastSurveyReview();return;}survey.index=idx+1;if(saveStateTransaction(beforeState,"실사 진행 정보를 저장하지 못했습니다"))renderFastSurvey();};
  document.getElementById("fastPrev").onclick=()=>{const beforeState=JSON.stringify(state);survey.index=Math.max(0,idx-1);if(saveStateTransaction(beforeState,"실사 진행 위치를 저장하지 못했습니다"))renderFastSurvey();};
  const overview=document.createElement("button");overview.className="btn secondary";overview.textContent="창고 목록 실사";overview.onclick=renderSurveyList;document.getElementById("fastBatch").after(overview);
  document.getElementById("fastBatch").onclick=renderFastSurveyBatch;document.getElementById("fastReview").onclick=renderFastSurveyReview;document.getElementById("exitFastSurvey").onclick=pauseFastSurvey;bindSurveySessionActions();
  bindLastSurveyCorrection(survey,items);
}
function bindLastSurveyCorrection(survey,items){
  const key=survey.lastConfirmedKey,it=items.find(row=>row.warehouse+"|"+row.name===key);
  if(!it||!survey.checked[key])return;
  const anchor=document.getElementById("fastPrev")?.parentElement||document.getElementById("reviewBack");if(!anchor)return;
  const button=document.createElement("button");button.type="button";button.className="btn gray compact";button.textContent="직전 확인 수정 · "+it.name;anchor.after(button);
  button.onclick=()=>{openEntryModal(`${entryHeader("직전 확인 수량 수정",it.warehouse+" · "+it.name)}<label>수량 (${esc(it.unit)})<input id="surveyLastQty" type="number" min="0" value="${esc(survey.values[key])}"></label><button class="btn primary" id="surveyLastSave">수정 저장</button>`);document.getElementById("surveyLastSave").onclick=()=>{const qty=finiteQuantity(document.getElementById("surveyLastQty").value,it.unit);if(qty===null){showFeedback("error","수량을 확인해주세요");return;}const before=JSON.stringify(state);survey.values[key]=qty;if(saveStateTransaction(before,"실사 수량 수정 실패")){closeEntryModal();if(document.getElementById("reviewBack"))renderFastSurveyReview();else if(items[survey.index]===it&&document.getElementById("fastSurveyQty"))document.getElementById("fastSurveyQty").value=qty;showFeedback("success","직전 수량 수정 · 진행 위치 유지");}};};
}
function renderFastSurveyBatch(){
  const survey=ensureFastSurveyState(),items=fastSurveyItems();if(!survey?.active){openFastSurveySetup();return;}if(ambiguousSurvey(items)){renderFastSurveyReview();return;}const start=Math.floor((survey.index||0)/12)*12,rows=items.slice(start,start+12);
  view.innerHTML=`<button class="back" id="batchBack" type="button">‹ 한 품목씩</button><div class="card batch-card"><div class="section-title">일괄 재고입력</div><div class="row-sub">빈칸은 미확인 · 0도 확인 수량으로 저장</div>${rows.map((it,n)=>{const key=`${it.warehouse}|${it.name}`,checked=survey.checked[key]===true;return `<div class="batch-row"><strong class="batch-item-name">${esc(it.name)}</strong><div class="row-sub batch-place">${esc(it.warehouse)} · 시작 ${qtyText(survey.baseline[key]||0,it.unit)}</div><div class="batch-input-row"><button class="btn gray compact" type="button" data-batch-current="${n}">현재 수량</button><label class="batch-quantity"><span class="batch-state">${checked?"확인 수량":"실사 수량"}</span><span class="quantity-control"><input data-batch="${n}" aria-label="${esc(it.name)} 실사 수량 (${esc(it.unit)})" type="number" inputmode="${integerUnit(it.unit)?"numeric":"decimal"}" min="0" value="${checked?survey.values[key]??"":""}" placeholder="미확인"><span class="quantity-unit" aria-hidden="true">${esc(it.unit)}</span></span></label></div></div>`;}).join("")}</div><button class="btn primary batch-save" id="batchSave" type="button">${start+12>=items.length?"확인 저장 · 검토":"확인 저장 · 다음 묶음"}</button>${surveySessionActionsHtml()}`;
  document.getElementById("batchBack").onclick=renderFastSurvey;
  bindSurveySessionActions();
  document.querySelectorAll("[data-batch-current]").forEach(button=>button.onclick=()=>{const n=Number(button.dataset.batchCurrent),item=rows[n],input=document.querySelector(`[data-batch="${n}"]`);input.value=Number(state.stock[item.warehouse]?.[item.name]||0);});
  document.getElementById("batchSave").onclick=()=>{const beforeState=JSON.stringify(state);for(const [n,it] of rows.entries()){const field=document.querySelector(`[data-batch="${n}"]`);if(field.validity.badInput||field.value!==""&&finiteQuantity(field.value,it.unit)===null){fieldError(field,"실사 수량을 확인해주세요");return;}}rows.forEach((it,n)=>{const key=`${it.warehouse}|${it.name}`,input=document.querySelector(`[data-batch="${n}"]`);if(input.value!==""){survey.values[key]=Number(input.value);survey.checked[key]=true;}else{delete survey.values[key];survey.checked[key]=false;}});survey.index=Math.min(start+12,items.length-1);if(!saveStateTransaction(beforeState,"일괄 실사 입력을 저장하지 못했습니다. 입력을 확인하고 다시 시도해주세요"))return;start+12>=items.length?renderFastSurveyReview():renderFastSurveyBatch();};
}
function renderSurveySummary(summary){
  page="survey";
  document.getElementById("headTitle").innerHTML=`<div class="page-title">실사 완료</div><div class="date">${fmtDate(summary.date || todayISO())}</div>`;
  view.innerHTML=`<div class="card"><div class="section-title">재고실사 완료 요약</div><div class="summary-grid survey-summary-grid"><div class="summary-pill"><div class="summary-label">확인 품목</div><div class="summary-value">${Number(summary.checked||0).toLocaleString("ko-KR")}건</div></div><div class="summary-pill"><div class="summary-label">미확인</div><div class="summary-value">${Number(summary.unchecked||0).toLocaleString("ko-KR")}건</div></div><div class="summary-pill"><div class="summary-label">0재고</div><div class="summary-value">${Number(summary.zeroCount||0).toLocaleString("ko-KR")}건</div></div><div class="summary-pill"><div class="summary-label">변동</div><div class="summary-value">${Number(summary.changedCount||0).toLocaleString("ko-KR")}건</div></div></div>${summary.memo?`<div class="callout" style="margin-top:12px">${esc(summary.memo)}</div>`:""}</div><div class="card"><div class="section-title">다음 작업</div><div class="row-sub">필요하면 이력에서 재고수정 기록을 확인하고, 문제가 있으면 점3개 메뉴의 완료 실사 되돌리기를 사용할 수 있습니다.</div></div><button class="btn primary" id="surveySummaryHome" type="button" style="width:100%">홈으로</button>`;
  document.getElementById("surveySummaryHome")?.addEventListener("click",()=>setPage("home"));
}

function bindSurveyMemo(){
  const input=document.getElementById("surveyApplyMemo"),survey=state.survey;
  if(!input||!survey?.active)return;
  input.value=survey.memoDraft||"";
  let timer;
  const flush=()=>{
    clearTimeout(timer);window.removeEventListener("pagehide",flush);
    if(state.survey!==survey||!survey.active||input.value===(survey.memoDraft||""))return;
    const before=JSON.stringify(state);survey.memoDraft=input.value;
    saveStateTransaction(before,"실사 메모를 저장하지 못했습니다 · 입력 내용을 확인해주세요");
  };
  input.addEventListener("input",()=>{clearTimeout(timer);timer=setTimeout(flush,350);window.addEventListener("pagehide",flush);});
  input.addEventListener("blur",flush);
}
function renderFastSurveyReview(){
  const survey=ensureFastSurveyState(),items=fastSurveyItems(),confirmed=items.filter(it=>survey.checked[`${it.warehouse}|${it.name}`]===true),unchecked=items.filter(it=>survey.checked[`${it.warehouse}|${it.name}`]!==true),conflicts=fastSurveyConflicts(items);
  const reviewed=confirmed.map(it=>{const key=`${it.warehouse}|${it.name}`;return {...it,before:Number(survey.baseline[key]||0),after:Number(survey.values[key]||0)};});
  const changed=reviewed.filter(it=>it.before!==it.after),zeroCount=reviewed.filter(it=>Number(it.after||0)===0).length,unchangedCount=reviewed.length-changed.length;
  page="survey";document.getElementById("headTitle").innerHTML=`<div class="page-title">실사 확인</div><div class="date">확인 ${confirmed.length} / ${items.length}</div>`;
  view.innerHTML=`<button class="back" id="reviewBack" type="button">‹ 실사 입력</button><div class="card"><div class="section-title">실사 요약</div><div class="summary-grid"><div class="summary-pill"><div class="summary-label">확인</div><div class="summary-value">${confirmed.length}개</div></div><div class="summary-pill"><div class="summary-label">미확인</div><div class="summary-value">${unchecked.length}개</div></div><div class="summary-pill"><div class="summary-label">수량 변경</div><div class="summary-value">${changed.length}개</div></div></div><div class="row-sub" style="margin-top:10px">확인 중 0재고 ${zeroCount}개 · 수량 변동 없음 ${unchangedCount}개</div></div>${conflicts.length?`<div class="callout error-callout"><strong>재고 기준이 바뀐 항목 ${conflicts.length}개</strong><div>실사 중 다른 작업에서 수량이나 품목 구성이 바뀌었습니다. 잘못 덮어쓰지 않도록 반영을 막았습니다. 새 기준으로 실사를 다시 시작해주세요.</div><button class="btn secondary" id="rebaseChangedStock" type="button">수량 충돌 품목만 다시 대조</button><button class="btn secondary" id="restartConflictedSurvey" type="button">새 기준으로 다시 시작</button></div>`:""}<div class="list-card"><div class="section-title">확인한 수량 변경 ${changed.length}건</div>${changed.length?changed.map(it=>`<div class="list-row"><div><div class="row-title">${esc(it.name)}</div><div class="row-sub">${esc(it.warehouse)} · ${qtyText(it.before,it.unit)} → ${qtyText(it.after,it.unit)}</div></div></div>`).join(""):`<div class="emptybox">확인한 수량 변경이 없습니다.</div>`}</div>${unchecked.length?`<label class="survey-skip-option"><input id="allowUncheckedApply" type="checkbox"> 미확인 ${unchecked.length}개는 기존 수량을 유지하고, 확인한 품목만 반영</label>`:""}<div class="card"><label>담당 메모<textarea id="surveyApplyMemo" placeholder="실사 특이사항 또는 담당 메모"></textarea></label></div><button class="btn primary" id="applyFastSurvey" type="button" style="width:100%" ${conflicts.length||unchecked.length?"disabled":""}>확인한 품목 반영</button>${surveySessionActionsHtml()}`;
  bindSurveyMemo();document.getElementById("reviewBack").onclick=renderSurveyList;bindSurveySessionActions();
  bindLastSurveyCorrection(survey,items);
  if(unchecked.length){const list=document.createElement("details");list.innerHTML=`<summary>미확인만 보기 · ${unchecked.length}개</summary>`+unchecked.map(it=>`<button class="list-row" type="button" data-survey-jump="${items.indexOf(it)}">${esc(it.warehouse)} · ${esc(it.name)}</button>`).join("");document.getElementById("allowUncheckedApply").closest("label").before(list);list.onclick=e=>{const b=e.target.closest("[data-survey-jump]");if(b){survey.index=Number(b.dataset.surveyJump);renderFastSurvey();}};}
  document.getElementById("rebaseChangedStock")?.addEventListener("click",async()=>{if(!await askConfirm("수량 변경 품목 재대조","충돌한 품목만 미확인으로 돌립니다. 나머지 입력은 유지합니다.","재대조"))return;const bad=fastSurveyConflicts(items);if(!bad.length||ambiguousSurvey(items)||bad.some(i=>!warehouses.includes(i.warehouse)||!catalog.some(c=>c.name===i.name&&c.unit===i.unit)||Object.values(state.warehouseInfos||{}).some(info=>(info.nameHistory||[]).some(h=>h.before===i.warehouse&&dateMs(h.at)>=dateMs(survey.startedAt)))||Number(state.stock[i.warehouse]?.[i.name]||0)===Number(survey.baseline[i.warehouse+"|"+i.name]))){showFeedback("warning","창고·품목 연결 확인 필요 · 전체 재시작을 사용해주세요");return;}const before=JSON.stringify(state);for(const i of bad){const k=i.warehouse+"|"+i.name;survey.baseline[k]=Number(state.stock[i.warehouse]?.[i.name]||0);delete survey.values[k];delete survey.checked[k];}survey.index=items.indexOf(bad[0]);if(saveStateTransaction(before,"실사 재대조 저장 실패"))renderSurveyList();});
  document.getElementById("restartConflictedSurvey")?.addEventListener("click",restartFastSurvey);
  const applyButton=document.getElementById("applyFastSurvey"),skipOption=document.getElementById("allowUncheckedApply");
  skipOption?.addEventListener("change",()=>{applyButton.disabled=!skipOption.checked||conflicts.length>0;});
  applyButton.onclick=()=>runWorkflow("survey-apply",async()=>{
    if(conflicts.length||state.survey!==survey||fastSurveyConflicts(items).length){showFeedback("error","기준 재고가 바뀌어 반영할 수 없습니다");return;}
    if(unchecked.length&&!skipOption?.checked){showFeedback("info","미확인 품목을 유지할지 선택해주세요");return;}
    if(confirmed.some(it=>finiteQuantity(survey.values[`${it.warehouse}|${it.name}`],it.unit)===null)){showFeedback("error","확인 수량을 다시 입력해주세요 · 기존 재고 유지");return;}
    const expected=JSON.stringify(state);
    if(!await askConfirm("재고실사 반영",`${confirmed.length}개 확인 수량을 반영하고 미확인 ${unchecked.length}개는 기존 수량으로 유지할까요?`,"반영"))return;
    if(JSON.stringify(state)!==expected||fastSurveyConflicts(items).length){showFeedback("warning","확인 중 자료가 바뀌었습니다 · 실사 내용을 다시 확인해주세요");return;}
    const beforeState=JSON.stringify(state),summary={date:todayISO(),checked:confirmed.length,unchecked:unchecked.length,zeroCount,changedCount:changed.length,unchangedCount,memo:document.getElementById("surveyApplyMemo")?.value.trim()||""};
    const lastApplied={appliedAt:new Date().toISOString(),changes:changed.map(it=>({warehouse:it.warehouse,name:it.name,before:it.before,after:it.after})),summary};
    confirmed.forEach(it=>{if(!state.stock[it.warehouse])state.stock[it.warehouse]={};state.stock[it.warehouse][it.name]=Number(survey.values[`${it.warehouse}|${it.name}`]);});
    state.survey={active:false,index:0,values:{},checked:{},items:[],baseline:{},done:true,endedAt:new Date().toISOString(),lastApplied,lastSummary:summary};
    if(!saveStateTransaction(beforeState,"실사 결과를 저장하지 못했습니다. 입력과 기존 재고를 복원했습니다"))return;
    showFeedback("success",`재고실사 반영 · 확인 ${confirmed.length}개 · 변경 ${changed.length}개`);renderSurveySummary(summary);
  });
}

async function undoLastSurvey(){
  return runWorkflow("survey-undo",async()=>{
    const applied=state.survey?.lastApplied;if(!applied?.changes?.length){showFeedback("info","되돌릴 완료 실사가 없습니다 · 진행 중 중단은 실사 화면에서 할 수 있습니다");return;}
    const changes=applied.changes.map(change=>{
      const appliedAt=Date.parse(applied.appliedAt||"");
      const aliases=warehouses.filter(name=>(state.warehouseInfos?.[name]?.nameHistory||[]).some(row=>row?.before===change.warehouse&&(!Number.isFinite(appliedAt)||Date.parse(row.at)>=appliedAt)));
      if(warehouses.includes(change.warehouse))return {...change,warehouse:aliases.some(name=>name!==change.warehouse)?"":change.warehouse};
      return {...change,warehouse:aliases.length===1?aliases[0]:change.warehouse};
    });
    const keys=new Set();
    const valid=()=>changes.every(change=>{
      const key=JSON.stringify([change.warehouse,change.name]),item=itemOf(change.name);
      if(keys.has(key))return false;keys.add(key);
      return warehouses.includes(change.warehouse)&&Object.hasOwn(state.stock||{},change.warehouse)&&Object.hasOwn(state.stock[change.warehouse]||{},change.name)&&item&&finiteQuantity(change.before,item.unit)!==null&&finiteQuantity(change.after,item.unit)!==null;
    });
    if(!valid()){showFeedback("error","실사에 연결된 창고·품목을 확인해주세요 · 되돌리기를 보류했습니다");return false;}
    const expected=JSON.stringify(state);
    const changed=()=>changes.some(change=>Number(state.stock[change.warehouse]?.[change.name])!==Number(change.after));
    if(changed()){showFeedback("error","실사 후 변경된 재고가 있습니다 · 이후 기록을 먼저 확인해주세요");return;}
    if(!await askConfirm("완료 실사 되돌리기",`${applied.changes.length}개 품목을 실사 전 수량으로 되돌릴까요?`,"되돌리기",true))return;
    if(JSON.stringify(state)!==expected||changed()){showFeedback("error","확인 중 자료가 바뀌어 취소를 보류했습니다");return false;}
    const beforeState=JSON.stringify(state);
    changes.forEach(change=>{state.stock[change.warehouse][change.name]=Number(change.before);});
    state.survey.lastApplied=null;
    if(!saveStateTransaction(beforeState,"실사 취소를 저장하지 못했습니다. 현재 재고를 유지했습니다"))return;
    showFeedback("success","직전 실사 반영을 취소했습니다");renderHome();
  });
}

let fastSurveyReturnWarehouse="";
function renderSurveyList(){
  const s=ensureFastSurveyState(),items=s?.items||[];
  if(!s?.active||!items.length||ambiguousSurvey(items)){renderFastSurvey();return;}
  page="survey";updateBottomNav();
  const place=items[s.index]?.warehouse||items[0].warehouse,places=[...new Set(items.map(i=>i.warehouse))];
  const rows=items.map((it,n)=>({it,n,key:it.warehouse+"|"+it.name})).filter(r=>r.it.warehouse===place);
  const checked=r=>s.checked[r.key]===true,base=r=>Number(s.baseline[r.key]||0);
  const nextTarget=()=>{const local=rows.find(r=>r.n>s.index&&!checked(r))||rows.find(r=>!checked(r));if(local)return local.n;
    const start=places.indexOf(place),others=[...places.slice(start+1),...places.slice(0,start)],pending=new Map();
    items.forEach((i,n)=>{if(s.checked[i.warehouse+"|"+i.name]!==true&&!pending.has(i.warehouse))pending.set(i.warehouse,n);});
    const next=others.find(w=>pending.has(w));return next===undefined?-1:pending.get(next);
  };
  const first=rows.every(r=>base(r)===0),groups=new Map();
  for(const r of rows){const group=base(r)===0?"장부상 0":r.it.cat;if(!groups.has(group))groups.set(group,[]);groups.get(group).push(r);}
  const progress=()=>place+" · "+rows.filter(checked).length+" / "+rows.length+"종 확인";
  document.getElementById("headTitle").innerHTML='<div class="page-title">초기 재고실사</div><div class="date" id="surveyListProgress"></div>';
  const rowHtml=r=>`<div class="batch-row"><strong>${esc(r.it.name)}</strong><div class="btn-row"><button type="button" class="btn secondary compact" data-edit-count="${r.n}"></button><button type="button" class="btn gray compact" data-match-count="${r.n}"></button></div></div>`;
  const sections=[...groups].sort(([a],[b])=>Number(a==="장부상 0")-Number(b==="장부상 0"));
  view.innerHTML=`<div class="card form"><label>실사 창고<select id="surveyListPlace">${places.map((p,i)=>`<option value="${i}" ${p===place?"selected":""}>${esc(p)}</option>`).join("")}</select></label><button class="btn ${first?"primary":"secondary"}" id="surveyDiscover">+ 발견한 품목</button><span class="row-sub">수량을 누르면 수정 · 확인하지 않은 품목은 그대로 유지</span></div>`+
  '<div class="card form"><label>실사 메모 <small>(전체 실사 공통)</small><textarea id="surveyApplyMemo" rows="1" placeholder="특이사항을 바로 기록하세요"></textarea></label></div>'+
  sections.map(([g,list],j)=>`<details class="card" ${g==="장부상 0"?"":"open"}><summary>${esc(g)} · ${list.length}종</summary>${list.map(rowHtml).join("")}<button type="button" class="btn secondary" data-match-group="${j}"></button></details>`).join("")+
  '<div class="btn-row"><button class="btn secondary" id="surveyNextUnchecked">다음 미확인</button><button class="btn gray" id="surveySingle">한 품목씩</button><button class="btn primary" id="fastReview">확인 현황 · 검토</button></div>'+surveySessionActionsHtml();
  function refresh(){
    document.getElementById("surveyListProgress").textContent=progress();
    const progressByPlace=new Map();for(const i of items){const k=i.warehouse+"|"+i.name,v=progressByPlace.get(i.warehouse)||[0,0];v[0]+=Number(s.checked[k]===true);v[1]++;progressByPlace.set(i.warehouse,v);}Array.from(document.getElementById("surveyListPlace").options).forEach((o,j)=>{o.textContent=places[j]+" · "+progressByPlace.get(places[j]).join("/");});const next=nextTarget(),nextBtn=document.getElementById("surveyNextUnchecked");nextBtn.textContent=next<0?"모두 확인 · 검토하기":items[next].warehouse===place?"다음 미확인":"다음 미완료 창고: "+items[next].warehouse;
    for(const r of rows){const edit=view.querySelector('[data-edit-count="'+r.n+'"]'),match=view.querySelector('[data-match-count="'+r.n+'"]');
      edit.textContent=qtyText(base(r),r.it.unit)+(checked(r)&&s.values[r.key]!==base(r)?" → "+qtyText(s.values[r.key],r.it.unit):"");
      match.textContent=checked(r)?"✓ 확인됨":"일치";match.title=checked(r)?"확인 취소 · 미확인으로":"장부 수량과 일치";}
    sections.forEach(([g,list],j)=>{const b=view.querySelector('[data-match-group="'+j+'"]'),n=list.filter(r=>!checked(r)).length;b.closest("details").querySelector("summary").textContent=g+" · "+(n?"미확인 "+n+"종":"확인 완료");b.disabled=!n;b.textContent=n?(g==="장부상 0"?"남은 "+n+"종 없음 확인":"남은 "+n+"종 장부와 일치"):"분류 확인 완료";});
  }
  let undoGroup=null;function commit(list,value){undoGroup=null;document.getElementById("surveyUndoGroup")?.remove();const before=JSON.stringify(state);for(const r of list){s.checked[r.key]=true;s.values[r.key]=value??base(r);s.lastConfirmedKey=r.key;s.index=r.n;}
    if(!saveStateTransaction(before,"실사 입력을 저장하지 못했습니다")){renderSurveyList();return false;}refresh();return true;}
  function edit(r,discover=false){
    openEntryModal(entryHeader(discover?"발견한 품목":"실사 수량",place)+'<div class="form">'+(discover?`<label>품목 찾기<input type="search" id="surveyFind" placeholder="이름·규격"></label><label>품목<select id="surveyFoundName">${rows.map(x=>`<option value="${x.n}">${esc(x.it.name)}</option>`).join("")}</select></label>`:`<strong>${esc(r.it.name)}</strong>`)+ '<label id="surveyFoundLabel">실측 수량<span class="quantity-control"><input type="number" id="surveyFoundQty" min="0" step="any" aria-describedby="surveyFoundSpec"><span class="quantity-unit" id="surveyFoundUnit"></span></span></label><div class="row-sub" id="surveyFoundSpec"></div><button id="surveyFoundSave" class="btn primary">수량 확인</button></div>');
    if(discover){const mark=document.createElement("button");mark.className="btn gray";mark.textContent="목록에 없는 품목 · 식별 보류";document.getElementById("surveyFoundSave").after(mark);mark.onclick=()=>{openEntryModal(entryHeader("식별 보류",place)+'<div class="form"><label>현장 표기명<input id="unknownName"></label><label>실측 수량<input id="unknownQty" type="number" min="0" step="any"></label><label>단위<input id="unknownUnit"></label><button class="btn primary" id="unknownSave">실사 메모에 보관 · 재고 미반영</button></div>');document.getElementById("unknownSave").onclick=()=>{const n=document.getElementById("unknownName").value.trim(),u=document.getElementById("unknownUnit").value.trim(),q=finiteQuantity(document.getElementById("unknownQty").value,u);if(!n||!u||q===null){showFeedback("warning","표기명·수량·단위를 확인해주세요");return;}const before=JSON.stringify(state);s.memoDraft=[s.memoDraft,"[식별 보류] "+place+" · "+n+" "+q+u].filter(Boolean).join("\n");if(saveStateTransaction(before,"식별 보류 저장 실패")){closeEntryModal();renderSurveyList();}};};}
    const select=document.getElementById("surveyFoundName"),input=document.getElementById("surveyFoundQty");
    const reset=()=>{input.value=checked(r)?s.values[r.key]:"";input.disabled=false;input.placeholder="세어 본 수량";document.getElementById("surveyFoundUnit").textContent=r.it.unit;const spec=itemOf(r.it.name)?.spec||r.it.spec||"";document.getElementById("surveyFoundSpec").textContent="단위 "+r.it.unit+(spec?" · 규격 "+spec:"");input.inputMode=integerUnit(r.it.unit)?"numeric":"decimal";};
    if(select){document.getElementById("surveyFind").oninput=e=>{const q=e.target.value.trim().toLowerCase(),hits=rows.filter(x=>(x.it.name+" "+(itemOf(x.it.name)?.spec||"")).toLowerCase().includes(q));select.innerHTML=hits.map(x=>'<option value="'+x.n+'">'+esc(x.it.name)+'</option>').join("");document.getElementById("surveyFoundSave").disabled=!hits.length;if(hits.length){r=hits[0];reset();}else{input.value="";input.disabled=true;document.getElementById("surveyFoundUnit").textContent="";document.getElementById("surveyFoundSpec").textContent="일치하는 품목 없음";}};select.value=r.n;select.onchange=()=>{r=rows.find(x=>x.n===Number(select.value));reset();};}reset();
    document.getElementById("surveyFoundSave").onclick=()=>{const n=finiteQuantity(input.value,r.it.unit);if(input.validity.badInput||n===null){fieldError(input,"실측 수량을 입력해주세요");return;}if(commit([r],n))closeEntryModal();};
  }
  for(const r of rows){view.querySelector('[data-match-count="'+r.n+'"]').onclick=()=>{if(!checked(r)){commit([r]);return;}undoGroup=null;document.getElementById("surveyUndoGroup")?.remove();const before=JSON.stringify(state);delete s.checked[r.key];delete s.values[r.key];if(saveStateTransaction(before,"확인 취소 실패"))refresh();else renderSurveyList();};view.querySelector('[data-edit-count="'+r.n+'"]').onclick=()=>edit(r);}
  sections.forEach(([g,list],j)=>{view.querySelector('[data-match-group="'+j+'"]').onclick=async()=>{const pending=list.filter(r=>!checked(r));if(pending.length&&await askConfirm("분류 확인",place+" · "+g+" 미확인 "+pending.length+"종을 모두 대조했나요? 이미 입력한 수량은 유지합니다.","확인 저장")&&commit(pending)){undoGroup=pending;const b=document.createElement("button");b.className="btn secondary compact";b.id="surveyUndoGroup";b.textContent="방금 분류 확인 취소";view.querySelector('[data-match-group="'+j+'"]').after(b);b.onclick=()=>{const before=JSON.stringify(state);for(const r of undoGroup||[]){delete s.checked[r.key];delete s.values[r.key];}if(!saveStateTransaction(before,"묶음 취소 실패")){renderSurveyList();return;}b.remove();undoGroup=null;refresh();};}};});
  document.getElementById("surveyNextUnchecked").onclick=()=>{const n=nextTarget();if(n<0){renderFastSurveyReview();return;}if(items[n].warehouse!==place){const before=JSON.stringify(state);s.index=n;if(!saveStateTransaction(before,"창고 선택 저장 실패")){renderSurveyList();return;}renderSurveyList();}const r={n};const b=view.querySelector('[data-edit-count="'+r.n+'"]');b.closest("details").open=true;b.focus({preventScroll:true});b.scrollIntoView({block:"center"});};
  document.getElementById("surveyDiscover").onclick=()=>edit(rows.find(r=>!checked(r))||rows[0],true);
  document.getElementById("surveyListPlace").onchange=e=>{const before=JSON.stringify(state);s.index=items.findIndex(i=>i.warehouse===places[Number(e.target.value)]);saveStateTransaction(before,"창고 선택 저장 실패");renderSurveyList();};
  bindSurveyMemo();document.getElementById("surveySingle").onclick=renderFastSurvey;document.getElementById("fastReview").onclick=renderFastSurveyReview;bindSurveySessionActions();refresh();
}
function enterFastSurvey(warehouse=""){
  const survey=ensureFastSurveyState();
  if(survey?.active){
    const place=warehouse||survey.items[survey.index||0]?.warehouse,unseen=item=>!survey.checked?.[`${item.warehouse}|${item.name}`];let index=survey.items.findIndex(item=>item.warehouse===place&&unseen(item));if(index<0)index=survey.items.findIndex(unseen);if(index<0){fastSurveyReturnWarehouse=warehouse;renderFastSurveyReview();scrollToTop();return;}
    if(index>=0){const before=JSON.stringify(state);survey.index=index;if(!saveStateTransaction(before,"실사 진행 위치를 저장하지 못했습니다"))return false;}
  }
  fastSurveyReturnWarehouse=warehouse;renderSurveyList();scrollToTop();
}
function surveySessionActionsHtml(){
  return `<div class="survey-session-actions"><button class="btn secondary" id="surveyRef" type="button">방제기술 참고</button><button class="btn secondary" id="pauseFastSurvey" type="button">나중에 계속</button><button class="btn danger" id="stopFastSurvey" type="button">${fastSurveyReturnWarehouse?"이 창고 실사 중단":"실사 중단"}</button><p class="row-sub">나중에 계속: 입력 보관 · 중단: 실사 입력 종료, 현재 재고 유지</p></div>`;
}
function bindSurveySessionActions(){
  document.getElementById("surveyRef")?.addEventListener("click",()=>{openEntryModal(entryHeader("방제기술 참고","닫으면 작성 중인 실사로 돌아갑니다")+RESPONSE_TECH_ITEMS.map(i=>'<button type="button" class="list-row" data-ref-tech="'+esc(i.id)+'">'+esc(i.title)+'</button>').join(""));document.querySelectorAll("[data-ref-tech]").forEach(b=>b.onclick=()=>openTechniqueDetail(b.dataset.refTech));});
  document.getElementById("pauseFastSurvey")?.addEventListener("click",pauseFastSurvey);
  document.getElementById("stopFastSurvey")?.addEventListener("click",()=>stopFastSurvey({warehouse:fastSurveyReturnWarehouse}));
}
function fastSurveyDestination(warehouse=fastSurveyReturnWarehouse){
  fastSurveyReturnWarehouse="";
  if(warehouse&&warehouses.includes(warehouse)){
    page="warehouse";selectedWarehouse=warehouse;warehouseViewMode="warehouses";updateBottomNav();render();
    replaceNavigationState({page:"warehouse",warehouse,tab:warehouseTab});scrollToTop();openWarehouseManagement(warehouse);
  }else setPage("home",{skipGuard:true});
}
async function pauseFastSurvey(){
  return runWorkflow("survey-pause",async()=>{
    const survey=state.survey;if(!survey?.active){fastSurveyDestination();return;}
    const items=Array.isArray(survey.items)?survey.items:buildFastSurveyItems(survey.scope);
    const single=document.getElementById("fastSurveyQty"),batch=document.querySelectorAll?.("[data-batch]")||[];
    const rows=single?[{input:single,item:items[Math.min(survey.index||0,items.length-1)]}]:Array.from(batch).map(input=>({input,item:items[Math.floor((survey.index||0)/12)*12+Number(input.dataset.batch)]}));
    for(const {input,item} of rows)if(item&&input.value!==""&&finiteQuantity(input.value,item.unit)===null){fieldError(input,"수량을 확인해주세요 · 입력은 유지됩니다");return false;}
    const before=JSON.stringify(state);survey.values=survey.values||{};survey.checked=survey.checked||{};
    rows.forEach(({input,item})=>{if(!item)return;const key=`${item.warehouse}|${item.name}`;if(input.value===""){delete survey.values[key];survey.checked[key]=false;}else{survey.values[key]=Number(input.value);survey.checked[key]=true;}});
    if(!saveStateTransaction(before,"실사 입력을 보관하지 못했습니다 · 화면을 유지합니다"))return false;
    fastSurveyDestination();showFeedback("success","실사 입력 보관 · 나중에 계속할 수 있습니다");return true;
  });
}
async function stopFastSurvey({warehouse=""}={}){
  return runWorkflow("survey-stop",async()=>{
    const survey=state.survey;if(!survey?.active){showFeedback("info","진행 중 실사가 없습니다");if(warehouse)openWarehouseManagement(warehouse);return false;}
    if(warehouse&&!warehouseSurveyInUse(warehouse)){showFeedback("info","이 창고는 진행 중 실사에 포함되지 않습니다");openWarehouseManagement(warehouse);return false;}
    const items=Array.isArray(survey.items)?survey.items:buildFastSurveyItems(survey.scope);
    const affected=warehouse?items.filter(item=>item.warehouse===warehouse):items;
    const remaining=warehouse?items.filter(item=>item.warehouse!==warehouse):[];
    const expected=JSON.stringify(state),count=affected.filter(item=>survey.checked?.[`${item.warehouse}|${item.name}`]===true).length;
    if(!await askConfirm(warehouse?"이 창고 실사 중단":"진행 중 실사 중단",`${warehouse||"현재 실사 전체"}\n실사 대상 ${affected.length}개 · 보관 입력 ${count}개를 중단합니다.\n현재 재고와 이미 반영된 실사는 바뀌지 않습니다.${remaining.length?`\n다른 창고의 실사 ${remaining.length}개는 계속 유지됩니다.`:""}\n보관된 실사 입력은 중단 전 자동 안전지점에 남깁니다.`,"실사 중단",true))return false;
    if(JSON.stringify(state)!==expected){showFeedback("warning","확인 중 자료가 바뀌었습니다 · 중단을 보류했습니다");return false;}
    if(!createSafetyPoint("실사 중단 전",JSON.parse(expected))){showFeedback("error","안전지점을 저장하지 못해 실사 중단을 보류했습니다");return false;}
    const keys=new Set(remaining.map(item=>`${item.warehouse}|${item.name}`));
    const keep=values=>Object.fromEntries(Object.entries(values||{}).filter(([key])=>keys.has(key)));
    state.survey={...survey,active:remaining.length>0,index:0,items:remaining,values:keep(survey.values),checked:keep(survey.checked),baseline:keep(survey.baseline),stoppedAt:new Date().toISOString()};
    if(!saveStateTransaction(expected,"실사 중단 저장 실패 · 기존 실사 입력 유지"))return false;
    const destination=warehouse||fastSurveyReturnWarehouse;closeEntryModal();fastSurveyDestination(destination);
    showFeedback("success",warehouse?"이 창고 실사 중단 · 재고 유지":"실사 중단 · 재고 유지");return true;
  });
}

function warehouseKind(place){return state.warehouseKinds?.[place]||(place==="방제지휘차량"?"차량":place==="소형방제정"?"함정":"기타");}
function isVehiclePlace(place){return warehouseKind(place)==="차량";}
function isVesselPlace(place){return warehouseKind(place)==="함정";}

function opTotal(place,field){
  const op = state.assetOps?.[place] || {};
  if(isVehiclePlace(place) && field === "distance") return Number(op.distanceBase || 0);
  if(isVesselPlace(place) && field === "mileage") return Number(op.mileageBase || 0);
  if(isVesselPlace(place) && field === "portHours") return Number(op.portHoursBase ?? op.hoursBase ?? 0);
  if(isVesselPlace(place) && field === "starboardHours") return Number(op.starboardHoursBase ?? op.hoursBase ?? 0);
  return 0;
}
function vehicleMonthlyDistance(place,month=todayISO().slice(0,7)){return effectiveOpLogs(place).filter(log=>String(log.date||"").slice(0,7)===month).reduce((sum,log)=>sum+Number(log.diff??log.distance??0),0);}

function vesselMonthlyMileage(place){const month=todayISO().slice(0,7);return effectiveOpLogs(place).filter(log=>String(log.date||"").slice(0,7)===month).reduce((sum,log)=>sum+Number(log.mileageDiff||0),0);}
function vesselFuelTotals(place){const now=todayISO(),month=now.slice(0,7),year=now.slice(0,4),logs=effectiveOpLogs(place);return {current:Number(state.assetOps?.[place]?.fuelBase||0),month:logs.filter(log=>String(log.date||"").slice(0,7)===month).reduce((sum,log)=>sum+Number(log.fuel||0),0),year:logs.filter(log=>String(log.date||"").slice(0,4)===year).reduce((sum,log)=>sum+Number(log.fuel||0),0)};}
function vesselFuelRows(place){const rows=[...(state.assetOps?.[place]?.fuelLogs||[])].reverse().sort((a,b)=>String(b.date||"").localeCompare(String(a.date||""))).slice(0,5);return rows.length?rows.map(log=>`<div class="row-sub">${fmtDate(log.date)} · ${log.type==="연료 실측 일치"?`실측 ${Number(log.measured)}L · 차이 없음`:`${Number(log.amount||0)>0?"+":""}${Number(log.amount||0)}L`}${log.memo?` · ${esc(log.memo)}`:""}</div>`).join(""):`<div class="row-sub">연료 이력이 없습니다.</div>`;}
function vesselMonthlySummary(place,month=todayISO().slice(0,7)){const logs=effectiveOpLogs(place).filter(log=>String(log.date||"").slice(0,7)===month);return {logs,count:logs.length,mileage:logs.reduce((sum,log)=>sum+Number(log.mileageDiff||0),0),port:logs.reduce((sum,log)=>sum+Number(log.portDiff||0),0),starboard:logs.reduce((sum,log)=>sum+Number(log.starboardDiff||0),0)};}

function renderOps(place){
  if(!isVehiclePlace(place)&&!isVesselPlace(place)) return "";
  if(isVehiclePlace(place)){
    return `<div class="card"><div class="section-title">차량 관리</div>
      <div class="metric vehicle-odometer"><div><div class="metric-label">누적 주행거리</div><div class="metric-value">${opTotal(place,"distance")}km</div><div class="row-sub">이번 달 ${vehicleMonthlyDistance(place)}km · 지난달 ${vehicleMonthlyDistance(place,new Date(Date.UTC(Number(todayISO().slice(0,4)),Number(todayISO().slice(5,7))-2,1)).toISOString().slice(0,7))}km</div></div></div>
      <div class="btn-row" style="display:grid;grid-template-columns:1fr 1fr;margin-top:12px">
        <button class="btn secondary" id="editOpBase" type="button">초기거리설정</button>
        <button class="btn primary" id="addOpLog" type="button">주행 기록</button>
      </div>
      <button class="btn secondary" id="addAssetMaintenance" type="button" style="width:100%;margin-top:9px">+ 정비이력 추가</button>
      <div class="section-title" style="margin-top:16px">최근 이력</div>${recentOpRows(place)}
      <button class="btn gray" id="openVesselHistory" type="button" style="width:100%;margin-top:9px">전체 이력 보기</button>
      <div class="section-title" style="margin-top:16px">정비이력</div>${assetMaintenanceRows(place)}
    </div>`;
  }
  const monthly=vesselMonthlySummary(place);
  const fuel=vesselFuelTotals(place);
  return `<div class="card"><div class="section-title">${esc(place)} 관리</div>
    <div class="grid2">
      <div class="metric" style="height:82px"><div><div class="metric-label">누적 마일수</div><div class="metric-value">${opTotal(place,"mileage")}NM</div><div class="row-sub">이번 달 ${vesselMonthlyMileage(place)}NM</div></div></div>
      <div class="metric" style="height:82px"><div><div class="metric-label">좌현 엔진</div><div class="metric-value">${opTotal(place,"portHours")}h</div></div></div>
      <div class="metric" style="height:82px"><div><div class="metric-label">우현 엔진</div><div class="metric-value">${opTotal(place,"starboardHours")}h</div></div></div>
      <div class="metric" style="height:82px"><div><div class="metric-label">연료유 재고</div><div class="metric-value">${fuel.current}L</div><div class="row-sub">월 ${fuel.month}L · 년 ${fuel.year}L 소모</div></div></div>
    </div>
    <div class="callout"><strong>이번 달 운항 요약</strong><br>기록 ${monthly.count}건${assetPeriodSummary(monthly.logs.map(log=>({kind:"운항",log})))}</div>
    <div class="btn-row" style="display:grid;grid-template-columns:1fr 1fr;margin-top:12px">
        <button class="btn secondary" id="editOpBase" type="button">초기시간설정</button>
        <button class="btn primary" id="addOpLog" type="button">운항 기록</button>
    </div>
    <div class="btn-row" style="display:grid;grid-template-columns:1fr 1fr;margin-top:9px">
        <button class="btn secondary" id="addFuelSupply" type="button">연료 수급</button>
        <button class="btn gray" id="editFuelBase" type="button">연료 재고수정</button>
    </div>
    <div class="callout" style="margin-top:12px"><strong>최근 연료 이력</strong><br>${vesselFuelRows(place)}</div>
    <button class="btn secondary" id="addAssetMaintenance" type="button" style="width:100%;margin-top:9px">+ 정비이력 추가</button>
    <div class="section-title" style="margin-top:16px">최근 이력</div>${recentOpRows(place)}
    <button class="btn gray" id="openVesselHistory" type="button" style="width:100%;margin-top:9px">전체 이력 보기</button>
    <div class="section-title" style="margin-top:16px">정비이력</div>${assetMaintenanceRows(place)}
  </div>`;
}

function openFuelSupplyForm(place){
  const op=state.assetOps?.[place];if(!op)return;
  openEntryModal(`${entryHeader("연료 수급",place)}<div class="form"><label>날짜<input id="fuelSupplyDate" type="date" value="${todayISO()}"></label><label>수급량(L)<input id="fuelSupplyAmount" type="number" inputmode="decimal" min="0" step="0.1" placeholder="예: 200"></label><div class="row-sub" id="fuelSupplyPreview" role="status"></div><label>메모<textarea id="fuelSupplyMemo" placeholder="수급처나 특이사항"></textarea></label><button class="btn primary" id="saveFuelSupply" type="button">저장</button></div>`);
  const amountInput=document.getElementById("fuelSupplyAmount"),note=document.getElementById("fuelSupplyPreview"),preview=()=>{const base=Number(op.fuelBase||0),qty=finiteQuantity(amountInput.value,"L");note.textContent=qty>0?"저장 후 잔량 · "+base+" → "+addQuantities(base,qty)+" L":"현재 잔량 "+base+" L";};amountInput.oninput=preview;preview();
  document.getElementById("saveFuelSupply")?.addEventListener("click",()=>{const amount=finiteQuantity(document.getElementById("fuelSupplyAmount").value,"L");if(amount===null||amount<=0){fieldError("#fuelSupplyAmount","수급량을 입력해주세요");return;}if(!document.getElementById("fuelSupplyDate").value){fieldError("#fuelSupplyDate","수급 날짜를 선택해주세요");return;}if(state.assetOps?.[place]!==op){showFeedback("warning","운용자료가 바뀌었습니다 · 다시 열어주세요");return;}const before=JSON.stringify(state),old=Number(op.fuelBase||0);op.fuelBase=addQuantities(old,amount);(op.fuelLogs??=[]).push({id:uid(),date:document.getElementById("fuelSupplyDate").value,amount,before:old,after:op.fuelBase,type:"연료 수급",memo:document.getElementById("fuelSupplyMemo").value.trim(),createdAt:new Date().toISOString()});if(!saveStateTransaction(before,"연료 수급 저장 실패 · 입력은 유지됩니다"))return;closeEntryModal();showFeedback("success",`연료 수급 +${amount} L · ${old} → ${op.fuelBase} L`);renderWarehouse();});
}

function openFuelStockEditForm(place){
  const op=state.assetOps?.[place];if(!op)return;
  openEntryModal(`${entryHeader("연료 재고수정",place)}<div class="form"><div class="callout">현재 기록 재고 ${Number(op.fuelBase||0)}L</div><label>현재 연료유 재고(L)<input id="fuelStockValue" type="number" inputmode="decimal" min="0" step="0.1" value="${Number(op.fuelBase||0)}"></label><label>메모<textarea id="fuelStockMemo" placeholder="실측 메모 또는 보정 사유"></textarea></label><button class="btn primary" id="saveFuelStock" type="button">실측 확인 저장 · 차이 없음</button></div>`);
  const measured=document.getElementById("fuelStockValue"),button=document.getElementById("saveFuelStock");
  measured.oninput=()=>{const v=finiteQuantity(measured.value);button.textContent=v===Number(op.fuelBase||0)?"실측 확인 저장 · 차이 없음":"재고 보정 저장";};
  document.getElementById("saveFuelStock")?.addEventListener("click",()=>{const before=Number(op.fuelBase||0),after=finiteQuantity(document.getElementById("fuelStockValue").value);if(after===null){fieldError("#fuelStockValue","연료 재고량을 입력해주세요 · 0 이상");return;}if(state.assetOps?.[place]!==op){showFeedback("warning","운용자료가 바뀌었습니다 · 다시 열어주세요");return;}const beforeState=JSON.stringify(state),matched=after===before,memo=document.getElementById("fuelStockMemo").value.trim();if(!matched)op.fuelBase=after;(op.fuelLogs??=[]).push({id:uid(),date:todayISO(),memo,createdAt:new Date().toISOString(),...(matched?{type:"연료 실측 일치",measured:after}:{type:"연료 재고 보정",amount:addQuantities(after,-before),before,after})});if(!saveStateTransaction(beforeState,"연료 재고 저장 실패 · 입력은 유지됩니다"))return;closeEntryModal();showFeedback("success",matched?"연료 실측 확인 · 차이 없음":`연료 재고 ${before} → ${after} L`);renderWarehouse();});
}

function editOpBase(place){
  const vehicle=isVehiclePlace(place);
  openEntryModal(`${entryHeader(vehicle?"초기거리 설정":"초기 운항계기 설정",place)}<div class="form">${vehicle?`<label>계기판 누적거리(km)<input id="opBaseDistance" type="number" inputmode="decimal" min="0" value="${opTotal(place,"distance")}"></label>`:`<label>누적 마일수(NM)<input id="opBaseMileage" type="number" inputmode="decimal" min="0" value="${opTotal(place,"mileage")}"></label><div class="engine-pair"><label>좌현 엔진 누적시간(h)<input id="opBasePortHours" type="number" inputmode="decimal" min="0" value="${opTotal(place,"portHours")}"></label><label>우현 엔진 누적시간(h)<input id="opBaseStarboardHours" type="number" inputmode="decimal" min="0" value="${opTotal(place,"starboardHours")}"></label>`}<label>계기 정정 사유<input id="opBaseReason" placeholder="기존 기록이 있으면 필수"></label><button class="btn primary" id="saveOpBase" type="button">덮어쓰기 저장</button></div>`);
  document.getElementById("saveOpBase")?.addEventListener("click",()=>{
    const op=state.assetOps[place],reason=document.getElementById("opBaseReason").value.trim();if(op.logs?.length&&!reason){fieldError("#opBaseReason","기존 운용기록이 있어 정정 사유가 필요합니다");return;}const beforeState=JSON.stringify(state);const fields=vehicle?["opBaseDistance"]:["opBaseMileage","opBasePortHours","opBaseStarboardHours"];for(const id of fields){if(!document.getElementById(id).value.trim()){fieldError("#"+id,"계기값을 입력해주세요");return;}}
    if(vehicle){ const value=Number(document.getElementById("opBaseDistance").value); if(!Number.isFinite(value)||value<0){showFeedback("error","올바른 숫자를 입력해주세요");return;} state.assetOps[place].distanceBase=value; }
    else{ const mileage=Number(document.getElementById("opBaseMileage").value),port=Number(document.getElementById("opBasePortHours").value),starboard=Number(document.getElementById("opBaseStarboardHours").value);if(!Number.isFinite(mileage)||mileage<0||!Number.isFinite(port)||port<0||!Number.isFinite(starboard)||starboard<0){showFeedback("error","마일수와 좌·우 엔진 시간을 확인해주세요");return;}state.assetOps[place].mileageBase=mileage;state.assetOps[place].portHoursBase=port;state.assetOps[place].starboardHoursBase=starboard;state.assetOps[place].engineSplitMode="dual"; }
    (op.counterAdjustments??=[]).push({at:new Date().toISOString(),reason:reason||"초기 설정",before:fields.map(id=>Number(document.getElementById(id).defaultValue)),after:fields.map(id=>Number(document.getElementById(id).value))});if(!saveStateTransaction(beforeState,"초기값 저장 실패 · 다시 시도해주세요"))return; closeEntryModal(); showFeedback("success","초기값 저장"); renderWarehouse();
  });
}

function operationTimeLabel(log){
  if(!log.startTime||!log.endTime)return "";
  // Older records calculated elapsed time modulo 24 hours without storing the offset.
  const overnight=log.arrivalDayOffset===1||(log.arrivalDayOffset==null&&log.endTime<log.startTime);
  return log.startTime+" → "+(overnight?"다음 날 ":"")+log.endTime;
}
function drivingDateContext(logs,date){
  const ordered=logs.filter(l=>l.date).sort((a,b)=>String(a.date).localeCompare(String(b.date))||String(a.startTime||"").localeCompare(String(b.startTime||"")));
  return {previous:ordered.filter(l=>l.date<=date).at(-1),next:ordered.find(l=>l.date>date)};
}
function addOpLog(place){
  const vehicle=isVehiclePlace(place),op=state.assetOps?.[place];if(!op)return;
  openEntryModal(`${entryHeader(vehicle?"주행 기록":"운항 기록",place)}<div class="form"><label>날짜<input id="opLogDate" type="date" value="${todayISO()}"></label>${vehicle?`<details id="driveStart"><summary id="driveStartSummary">출발 계기 수정</summary><label>출발 누적거리(km)<input id="opLogStartDistance" type="number" inputmode="decimal" min="0" value="${opTotal(place,"distance")}"></label></details><label>도착 누적거리(km)<input id="opLogDistance" type="number" inputmode="decimal" min="0" placeholder="계기판 숫자 입력"></label><div class="callout" id="opDistancePreview">도착거리를 입력하면 운행거리가 계산됩니다.</div>`:`<div class="grid2"><label>출항지<input id="opLogDeparture" placeholder="출항지"></label><label>도착지<input id="opLogArrival" placeholder="도착지"></label></div><label>누적 마일수(NM · 선택)<input id="opLogMileage" type="number" inputmode="decimal" min="0" placeholder="현재 ${opTotal(place,"mileage")}NM"></label><div class="engine-pair"><label>좌현 엔진 누적시간(h)<input id="opLogPortHours" type="number" inputmode="decimal" min="0" placeholder="현재 ${opTotal(place,"portHours")}h"></label><label>우현 엔진 누적시간(h)<input id="opLogStarboardHours" type="number" inputmode="decimal" min="0" placeholder="현재 ${opTotal(place,"starboardHours")}h"></label></div><label>연료 소모량(L · 선택)<input id="opLogFuel" type="number" inputmode="decimal" min="0" step="0.1" placeholder="현재 재고 ${Number(op.fuelBase||0)}L"></label>`}
    <details class="field-card"><summary>${vehicle?"상세 기록 · 시간·목적·운전자·메모":"시간·목적·담당자 (선택)"}</summary><div class="location-grid"><label>출발 시간<input id="opLogStartTime" type="time"></label><label>도착 시간<input id="opLogEndTime" type="time"></label></div><label>목적<input id="opLogPurpose" placeholder="순찰, 방제작업 등"></label><label>${vehicle?"운전자":"운항자"}<input id="opLogOperator" autocomplete="off"></label>${vehicle?"":"</details>"}<label>메모<textarea id="opLogMemo"></textarea></label>${vehicle?"</details>":""}<button class="btn primary" id="saveOpLog" type="button">저장</button></div>`);
  const preview=()=>{const from=document.getElementById("opLogStartDistance"),to=document.getElementById("opLogDistance"),target=document.getElementById("opDistancePreview");if(!target||!from||!to)return;
    const km=n=>Number(n).toLocaleString("ko-KR",{maximumFractionDigits:3})+" km",start=Number(from.value),end=Number(to.value);
    target.textContent=!from.value?"출발 계기를 확인하세요":!to.value?"도착 계기를 입력하면 운행거리가 표시됩니다":end<start?"도착 누적거리는 출발거리보다 작을 수 없습니다":"이번 운행 "+km(end-start)+" · 총 운행거리 "+km(end);};
  if(vehicle){
    const date=document.getElementById("opLogDate"),start=document.getElementById("opLogStartDistance"),note=document.createElement("div"),fix=document.createElement("button");
    note.className="row-sub";note.id="vehicleDateContext";fix.className="btn secondary compact";fix.type="button";fix.textContent="기존 운행기록 정정";fix.onclick=()=>openOperationCorrectionPicker(place);date.closest("label").after(note,fix);
    const describe=(row,key)=>row?row.date+" · "+(recordedNumber(row[key])===null?"계기 미기록":row[key]+" km"):"없음";
    function syncDate(){const bounds=drivingDateContext(effectiveOpLogs(place),date.value);
      const retro=!!date.value&&!!bounds.next;document.getElementById("driveStart").open=retro||!date.value;fix.hidden=!retro;note.textContent=date.value&&(retro||date.value<todayISO())?"이전 도착 "+describe(bounds.previous,"after")+" / 다음 출발 "+describe(bounds.next,"before")+(retro?" · 중간에 새 기록을 넣으면 누계가 바뀌므로 기존 기록을 먼저 확인하세요.":""):"";
      // Replace only the suggested reading; never overwrite a manually typed meter.
      const suggested=retro?(recordedNumber(bounds.previous?.after)??""):opTotal(place,"distance");if(start.dataset.manual!=="1")start.value=suggested;
      update();}
    start.addEventListener("input",()=>{start.dataset.manual="1";});date.addEventListener("change",syncDate);
    const update=()=>{document.getElementById("driveStartSummary").textContent=(start.dataset.manual==="1"?"출발 계기 ":"직전 도착 ")+(start.value?Number(start.value).toLocaleString("ko-KR")+" km":"미기록")+" · 수정";preview();const f=document.getElementById("opLogStartDistance"),gap=Number(f.value)-opTotal(place,"distance");if(f.value&&gap!==0)document.getElementById("opDistancePreview").textContent+=" · 최신 계기와 "+gap+" km 차이";};syncDate();["opLogStartDistance","opLogDistance"].forEach(id=>document.getElementById(id).addEventListener("input",update));}
  else{const fuel=document.getElementById("opLogFuel"),note=document.createElement("div");note.className="row-sub fuel-note";fuel.closest("label").after(note);const upd=()=>{const p=document.getElementById("opLogPortHours").value,t=document.getElementById("opLogStarboardHours").value;note.textContent=[fuel.value?"예상 연료 잔량 "+addQuantities(op.fuelBase,-Number(fuel.value))+" L":"",p||t?"좌현 "+(p?addQuantities(p,-opTotal(place,"portHours"))+"h":"미입력")+" · 우현 "+(t?addQuantities(t,-opTotal(place,"starboardHours"))+"h":"미입력"):""].filter(Boolean).join(" · ");};[fuel,document.getElementById("opLogPortHours"),document.getElementById("opLogStarboardHours")].forEach(f=>f.addEventListener("input",upd));}
  // Distance and fuel previews are bound above.
  document.getElementById("saveOpLog").addEventListener("click",()=>runWorkflow(`operation:${place}`,async()=>{
    const op=state.assetOps[place];
    const value=id=>document.getElementById(id)?.value||"",startTime=value("opLogStartTime"),endTime=value("opLogEndTime");
    if(!value("opLogDate")){fieldError("#opLogDate","운용 날짜를 입력해주세요");return;}
    if(vehicle&&drivingDateContext(effectiveOpLogs(place),value("opLogDate")).next){fieldError("#opLogDate","뒤에 저장된 운행이 있습니다 · 날짜를 확인하거나 기존 기록을 정정해주세요");return;}
    const common={id:uid(),date:value("opLogDate"),memo:value("opLogMemo").trim(),createdAt:new Date().toISOString(),startTime,endTime,purpose:value("opLogPurpose").trim(),[vehicle?"driver":"operator"]:value("opLogOperator").trim()};
    if(startTime&&endTime&&endTime<startTime&&!await askConfirm("다음 날 도착인가요?",startTime+" → 다음 날 "+endTime,"다음 날 도착"))return;
    if(startTime&&endTime){common.arrivalDayOffset=endTime<startTime?1:0;const minutes=time=>Number(time.slice(0,2))*60+Number(time.slice(3));common.elapsedHours=((minutes(endTime)-minutes(startTime)+1440)%1440)/60;}
    let log,patch;
    if(vehicle){
      const current=opTotal(place,"distance"),before=finiteQuantity(value("opLogStartDistance")),after=finiteQuantity(value("opLogDistance"));
      if(before===null||before<current){fieldError("#opLogStartDistance",`출발 누적거리는 현재 ${current}km 이상이어야 합니다`);return;}
      if(after===null||after<before){fieldError("#opLogDistance","도착 누적거리는 출발거리 이상이어야 합니다");return;}
      if(after-before>1000&&!await askConfirm("운행거리 확인",`이번 운행 ${after-before}km가 맞나요?`,"저장"))return;
      log={...common,before,after,diff:after-before};patch={distanceBase:after};
    }else{
      const mileageBefore=opTotal(place,"mileage"),portBefore=opTotal(place,"portHours"),starboardBefore=opTotal(place,"starboardHours");
      const mileageAfter=value("opLogMileage")===""?mileageBefore:finiteQuantity(value("opLogMileage")),portAfter=finiteQuantity(value("opLogPortHours")),starboardAfter=finiteQuantity(value("opLogStarboardHours")),fuel=finiteQuantity(value("opLogFuel"),"",true);
      if(mileageAfter===null||mileageAfter<mileageBefore){fieldError("#opLogMileage",`누적 마일수는 ${mileageBefore}NM 이상이어야 합니다`);return;}
      if(portAfter===null||portAfter<portBefore){fieldError("#opLogPortHours",`좌현 누적시간은 ${portBefore}h 이상이어야 합니다`);return;}
      if(starboardAfter===null||starboardAfter<starboardBefore){fieldError("#opLogStarboardHours",`우현 누적시간은 ${starboardBefore}h 이상이어야 합니다`);return;}
      if(fuel===null||fuel>Number(op.fuelBase||0)){fieldError("#opLogFuel",`연료 소모량은 0~${Number(op.fuelBase||0)}L로 입력해주세요`);return;}
      if(Math.max(portAfter-portBefore,starboardAfter-starboardBefore)>24&&!await askConfirm("엔진시간 확인","이번 기록의 엔진 증가시간이 24시간을 넘습니다. 계속 저장할까요?","저장"))return;
      log={...common,departure:value("opLogDeparture").trim(),arrival:value("opLogArrival").trim(),mileageBefore,mileageAfter,mileageDiff:value("opLogMileage")===""?null:mileageAfter-mileageBefore,portBefore,portAfter,portDiff:portAfter-portBefore,starboardBefore,starboardAfter,starboardDiff:starboardAfter-starboardBefore,fuel:value("opLogFuel")===""?null:fuel};
      patch={mileageBase:mileageAfter,portHoursBase:portAfter,starboardHoursBase:starboardAfter,fuelBase:addQuantities(op.fuelBase,-fuel),engineSplitMode:"dual"};
    }
    const beforeState=JSON.stringify(state);Object.assign(op,patch);op.logs.push(log);
    if(!saveStateTransaction(beforeState,"운행 기록 저장 실패 · 입력은 유지됩니다"))return;
    closeEntryModal();if(page==="warehouse")renderWarehouse();else render();
    showUndoSnack(vehicle?`주행 저장 · ${log.before} → ${log.after}km`:"운항 기록 저장",beforeState,render);
  }));
}

function recentOpRows(place){
  const logs = effectiveOpLogs(place).sort((a,b)=>historyDateKey(b).localeCompare(historyDateKey(a))).slice(0,isVehiclePlace(place)?5:10);
  if(!logs.length) return `<div class="emptybox">아직 일일 이력이 없습니다.</div>`;
  const allLogs=state.assetOps?.[place]?.logs||[],lastInput=allLogs.at(-1),latestId=lastInput?.id;if(lastInput&&!logs.some(l=>l.id===latestId))logs.splice(logs.length-1,1,lastInput);
  return logs.map(l=>{const dual=l.portAfter!==undefined&&l.starboardAfter!==undefined,editable=l.after!==undefined||dual;const mileage=l.mileageDiff===null?"마일 미기록 · ":l.mileageAfter!==undefined?`마일 ${l.mileageBefore==null?"미상":Number(l.mileageBefore)} → ${Number(l.mileageAfter)}NM · `:"";const text=dual?`${mileage}좌현 ${l.portBefore==null?"미상":Number(l.portBefore)} → ${Number(l.portAfter)}h · 우현 ${l.starboardBefore==null?"미상":Number(l.starboardBefore)} → ${Number(l.starboardAfter)}h`:l.after!==undefined?`${l.before==null?"시작값 미상":Number(l.before)} → ${Number(l.after)} · +${Number(l.diff||0)}${isVehiclePlace(place)?"km":"h"}`:(isVehiclePlace(place)?`기존 이력 +${Number(l.distance||0)}km`:`기존 단일시간 이력 +${Number(l.hours||0)}h`);const route=isVesselPlace(place)&&(l.departure||l.arrival)?` · ${esc(l.departure||"미입력")} → ${esc(l.arrival||"미입력")}`:"";const fuel=isVesselPlace(place)&&Number(l.fuel||0)>0?` · 연료 ${Number(l.fuel)}L`:"";return `<div class="list-row"><div><div class="row-title">${esc(l.date||"")}</div><div class="row-sub">${operationTimeLabel(l)?esc(operationTimeLabel(l))+" · ":""}${text}${fuel}${route}${l.memo?` · ${esc(l.memo)}`:""}</div>${l.id===latestId&&editable?`<div class="btn-row" style="margin-top:7px"><button class="btn gray compact" data-op-edit="${l.id}" type="button">마지막 입력 수정</button><button class="btn danger compact" data-op-delete="${l.id}" type="button">삭제</button></div>`:""}</div></div>`;}).join("");
}

function bindOpLogActions(place){
  view.querySelector("[data-op-edit]")?.addEventListener("click",event=>editLatestOpLog(place,event.currentTarget.dataset.opEdit));
  view.querySelector("[data-op-delete]")?.addEventListener("click",event=>deleteLatestOpLog(place,event.currentTarget.dataset.opDelete));
}

async function deleteLatestOpLog(place,id){return runWorkflow(`operation:${place}`,async()=>{
  if(operationLogHasCorrection(place,id)){showFeedback("warning","정정에 연결된 운행기록입니다 · 정정 내역을 먼저 확인해주세요");return false;}
  const op=state.assetOps?.[place],log=op?.logs?.at(-1);if(!log||log.id!==id)return false;
  const expected=JSON.stringify(op);
  if(!await askConfirm("최근 이력 삭제","최근 기록을 삭제하고 누적값을 이전 값으로 되돌릴까요?","삭제",true))return false;
  if(state.assetOps?.[place]!==op||JSON.stringify(op)!==expected){showFeedback("warning","확인 중 운용자료가 바뀌었습니다 · 다시 확인해주세요");return false;}
  const before=JSON.stringify(state);
  if(isVehiclePlace(place))op.distanceBase=Number(log.before||0);
  else{op.mileageBase=Number(log.mileageBefore??op.mileageBase??0);op.portHoursBase=Number(log.portBefore??log.before??op.portHoursBase??0);op.starboardHoursBase=Number(log.starboardBefore??log.before??op.starboardHoursBase??0);op.fuelBase=addQuantities(op.fuelBase,log.fuel);}
  op.logs.pop();
  if(!saveStateTransaction(before,"운용이력 삭제 저장 실패 · 기존 누적값과 이력 유지"))return false;
  renderWarehouse();showUndoSnack("최근 운용이력 삭제 · 누적값 복원",before,renderWarehouse);return true;
});
}

function historyDateKey(log){
  return String(log.date || log.createdAt || "").slice(0,10) + "|" + String(log.createdAt || log.id || "");
}
function assetHistoryEntries(place, equipmentId=""){
  const equipment=equipmentId ? state.equipment.find(item=>item.id===equipmentId) : null;
  if(equipmentId && !equipment)return [];
  const op=state.assetOps?.[place] || {};
  const rows=[];
  const add=(logs,kind)=>{(logs||[]).forEach(log=>rows.push({kind,log}));};
  if(equipment){
    add(equipment.maintenance,"정비");add(equipment.moves,"이동");
  }else{
    add(effectiveOpLogs(place),isVehiclePlace(place)?"주행":"운항");
    add((op.operationCorrections||[]).map(row=>({id:row.id,date:row.date,createdAt:row.createdAt,title:"운행기록 정정",content:row.reason,memo:row.summary})),"정정");
    add(op.maintenance,"정비");add(op.fuelLogs,"연료");
  }
  add((state.records||[]).filter(record=>equipment
    ? (record.equipmentItems||[]).some(item=>item.id===equipmentId)
    : record.warehouse===place || record.targetWarehouse===place || (record.items||[]).some(item=>item.warehouse===place||item.targetWarehouse===place) || (record.equipmentItems||[]).some(item=>item.place===place)),"사용·재고");
  return rows.sort((a,b)=>historyDateKey(b.log).localeCompare(historyDateKey(a.log)));
}
function filterAssetHistory(rows,{from="",to="",kind="",query=""}={}){
  if(from&&to&&from>to)return [];
  const terms=String(query||"").trim().toLocaleLowerCase("ko-KR").split(/\s+/).filter(Boolean);
  return rows.filter(row=>{
    const date=String(row.log.date || row.log.createdAt || "").slice(0,10);
    const text=assetHistorySearchText(row);
    return (!from||date>=from)&&(!to||date<=to)&&(!kind||row.kind===kind)&&terms.every(term=>text.includes(term));
  });
}
function assetHistorySearchText({kind,log}){
  const fields=["date","type","flow","title","content","memo","purpose","driver","operator","departure","arrival","from","to","warehouse","targetWarehouse","parts"];
  const text=fields.map(key=>typeof log[key]==="object"?"":log[key]);
  const resources=[...(log.items||[]),...(log.equipmentItems||[]),...(Array.isArray(log.parts)?log.parts:[])];
  resources.forEach(item=>text.push(item.name,item.place,item.warehouse,item.targetWarehouse,item.cat,item.spec));
  return [kind,...text].filter(value=>value!==undefined&&value!==null).join(" ").toLocaleLowerCase("ko-KR");
}
function assetHistoryRowHtml({kind,log}){
  const labels={date:"일자",startTime:"출발 시간",endTime:"도착 시간",elapsedHours:"운행시간(h)",purpose:"목적",driver:"운전자",createdAt:"입력 시각",updatedAt:"수정 시각",time:"시간",type:"처리유형",flow:"입출고",title:"제목",content:"내용",departure:"출발 위치",arrival:"도착 위치",from:"출발 보관",to:"도착 보관",warehouse:"보관장소",targetWarehouse:"도착 보관",location:"작업 위치",memo:"메모",parts:"부속품",cost:"비용(원)",before:"이전 누적값",after:"현재 누적값",diff:"증감",distance:"주행거리(km)",hours:"엔진시간(h)",mileageBefore:"이전 마일(NM)",mileageAfter:"현재 마일(NM)",mileageDiff:"운항거리(NM)",portBefore:"이전 좌현(h)",portAfter:"현재 좌현(h)",portDiff:"좌현 사용(h)",starboardBefore:"이전 우현(h)",starboardAfter:"현재 우현(h)",starboardDiff:"우현 사용(h)",fuel:"연료 소모(L)",amount:"연료 증감(L)",measured:"실측량(L)",operator:"운항자",passengers:"동승자",area:"활동해역",status:"상태"};
  const valueText=(value)=>Array.isArray(value)?value.map(valueText).join("\n"):value&&typeof value==="object"?Object.entries(value).filter(([key])=>!["id","photo","photos"].includes(key)).map(([key,val])=>`${labels[key]||({name:"이름",qty:"수량",unit:"단위",place:"보관장소",cat:"분류",spec:"규격",kind:"구분",detail:"상세",model:"모델"}[key])||key}: ${valueText(val)}`).join(" · "):String(value??"");
  const title=log.title || log.content || (kind==="연료"&&log.type) || kind+" 기록";
  const route=[log.departure||log.from||log.warehouse,log.arrival||log.to||log.targetWarehouse].filter(Boolean).join(" → ");
  const fields=Object.entries(log).filter(([key,value])=>!["id","items","equipmentItems","title","memo","date","photo","photos","arrivalDayOffset"].includes(key)&&!(kind==="운항"&&log.mileageDiff===null&&["mileageBefore","mileageAfter"].includes(key))&&value!==null&&value!==undefined&&value!=="");
  const resources=[...(log.items||[]),...(log.equipmentItems||[])];
const metrics=[];if(["주행","운항"].includes(kind)&&operationTimeLabel(log))metrics.push(operationTimeLabel(log));
  const metric=(label,value,unit)=>{if(value!==undefined&&value!==null&&value!=="")metrics.push(label+" "+value+unit);};
  if(kind==="주행")metric("주행",log.diff??log.distance,"km");
  if(kind==="운항"){
    if(log.mileageDiff===null)metrics.push("마일 미기록");else metric("운항",log.mileageDiff,"NM");metric("좌현",log.portDiff,"h");metric("우현",log.starboardDiff,"h");
    if(log.portDiff===undefined)metric("엔진",log.hours??log.diff,"h");
    metric("연료 소모",log.fuel,"L");
  }
  if(kind==="연료"){if(log.type==="연료 실측 일치")metric("실측 일치",log.measured,"L");else metric("연료 증감",log.amount,"L");}
  return `<article class="history-box asset-history-row"><span class="badge blue">${esc(kind)}</span><div class="row-title">${esc(title)}</div><div class="row-sub">${esc(log.date||"날짜 미지정")}${route?" · "+esc(route):""}</div>${metrics.length?`<div class="row-sub">${esc(metrics.join(" · "))}</div>`:""}${log.memo?`<div class="history-memo">${esc(log.memo)}</div>`:""}${resources.map(item=>`<div class="row-sub">${esc(item.name||"이름 미지정")} · ${esc(item.qty??"")} ${esc(item.unit||"대")}${item.place?" · "+esc(item.place):""}</div>`).join("")}<details><summary>기록 상세</summary><dl class="history-fields">${fields.map(([key,value])=>`<div><dt>${esc(labels[key]||key)}</dt><dd>${esc(valueText(value))}</dd></div>`).join("")}${resources.length?`<div><dt>자원 상세</dt><dd>${esc(valueText(resources))}</dd></div>`:""}</dl></details></article>`;
}
function openAssetHistory(place,equipmentId=""){
  const equipment=equipmentId?state.equipment.find(item=>item.id===equipmentId):null;
  const rows=assetHistoryEntries(place,equipmentId);
  if(!equipmentId&&(state.assetOps?.[place]?.logs||[]).length)queueMicrotask(()=>{const list=document.getElementById("assetHistoryList");if(!list||document.getElementById("historyOperationCorrection"))return;const button=document.createElement("button");button.id="historyOperationCorrection";button.type="button";button.className="btn secondary";button.textContent="운행기록 정정";button.onclick=()=>openOperationCorrectionPicker(place);list.before(button);});
  const kinds=[...new Set(rows.map(row=>row.kind))];
  openEntryModal(`${entryHeader("전체 이력",equipment?.name||place)}<div class="form"><label>검색<input id="assetHistoryQuery" class="search" type="search" placeholder="날짜 · 내용 · 장소 · 자재 · 장비" enterkeyhint="search"></label><details><summary>기간·처리유형</summary><div class="history-filter-grid"><label>시작일<input id="assetHistoryFrom" type="date"></label><label>종료일<input id="assetHistoryTo" type="date"></label></div><label>처리유형<select id="assetHistoryKind"><option value="">전체</option>${kinds.map(kind=>`<option>${esc(kind)}</option>`).join("")}</select></label></details></div><div class="asset-history-tools"><span id="assetHistorySummary" class="row-sub" role="status" aria-live="polite"></span><button class="btn gray compact" id="assetHistoryReset" type="button" hidden>조건 초기화</button></div><div id="assetHistoryList"></div><button class="btn secondary" id="assetHistoryMore" type="button" style="width:100%">이력 더보기</button>`);
  let filtered=rows,shown=0,timer;
  const list=document.getElementById("assetHistoryList"),more=document.getElementById("assetHistoryMore"),summary=document.getElementById("assetHistorySummary");
  const append=()=>{
    const next=filtered.slice(shown,shown+20);
    list.insertAdjacentHTML("beforeend",next.map(assetHistoryRowHtml).join(""));
    shown+=next.length;more.hidden=shown>=filtered.length;
    summary.textContent=`검색 결과 ${filtered.length}건 · ${shown}건 표시` + assetPeriodSummary(filtered);
  };
  const update=()=>{
    if(!list.isConnected)return;
    const from=document.getElementById("assetHistoryFrom").value,to=document.getElementById("assetHistoryTo").value;
    document.getElementById("assetHistoryReset").hidden=!["assetHistoryFrom","assetHistoryTo","assetHistoryKind","assetHistoryQuery"].some(id=>document.getElementById(id).value.trim());
    ["assetHistoryFrom","assetHistoryTo"].forEach(id=>{const input=document.getElementById(id);if(from&&to&&from>to)input.setAttribute("aria-invalid","true");else input.removeAttribute("aria-invalid");});
    filtered=filterAssetHistory(rows,{from,to,kind:document.getElementById("assetHistoryKind").value,query:document.getElementById("assetHistoryQuery").value});
    shown=0;list.innerHTML="";append();
    if(from&&to&&from>to){summary.textContent="시작일과 종료일을 확인해주세요";list.innerHTML='<div class="emptybox">시작일은 종료일보다 늦을 수 없습니다.</div>';return;}
    if(!filtered.length)list.innerHTML='<div class="emptybox">조건에 맞는 이력이 없습니다.</div>';
  };
  more.addEventListener("click",append);
  document.getElementById("assetHistoryReset").addEventListener("click",()=>{clearTimeout(timer);["assetHistoryFrom","assetHistoryTo","assetHistoryKind","assetHistoryQuery"].forEach(id=>{const input=document.getElementById(id);input.value="";input.dispatchEvent(new Event("input",{bubbles:true}));});clearTimeout(timer);update();});
  ["assetHistoryFrom","assetHistoryTo","assetHistoryKind"].forEach(id=>document.getElementById(id).addEventListener("change",update));
  document.getElementById("assetHistoryQuery").addEventListener("input",()=>{clearTimeout(timer);timer=setTimeout(update,150);});
  update();
}
function openVesselHistory(place){openAssetHistory(place);}

function assetMaintenanceRows(place){const rows=[...(state.assetOps?.[place]?.maintenance||[])].sort((a,b)=>(b.date+b.createdAt).localeCompare(a.date+a.createdAt));if(!rows.length)return `<div class="emptybox">등록된 정비이력이 없습니다.</div>`;const card=log=>`<div class="history-box"><div><span class="badge orange">${esc(log.type||"정비")}</span></div><div class="row-title" style="margin-top:7px">${esc(log.content||"정비 기록")}</div><div class="row-sub">${fmtDate(log.date)}${log.parts?` · 부속품 ${esc(log.parts)}`:""}${Number(log.cost||0)>0?` · ${Number(log.cost).toLocaleString("ko-KR")}원`:""}</div>${log.memo?`<div class="row-sub">${esc(log.memo)}</div>`:""}<div class="btn-row" style="margin-top:8px"><button class="btn gray compact" data-asset-maint-edit="${log.id}" type="button">수정</button><button class="btn danger compact" data-asset-maint-delete="${log.id}" type="button">삭제</button></div></div>`;const preview=rows.slice(0,5).map(card).join("");if(rows.length<=5)return preview;return `<div class="maintenance-preview">${preview}</div><details class="maintenance-all"><summary>전체 ${rows.length}건 보기</summary><input class="search" type="search" aria-label="정비이력 검색" placeholder="내용·부품명 검색"><div>${rows.map(card).join("")}</div></details>`;}

function openAssetMaintenanceForm(place,id=""){
  const op=state.assetOps?.[place];if(!op)return;
  const existing=(op.maintenance||[]).find(log=>log.id===id);
  if(id&&!existing){showFeedback("info","현재 목록에 없는 정비이력입니다");return;}
  openEntryModal(`${entryHeader(existing?"정비이력 수정":"정비이력 추가",place)}<div class="form"><label>정비일<input id="assetMaintDate" type="date" value="${esc(existing?.date||todayISO())}"></label><label>정비 구분<select id="assetMaintType">${["정기점검","수리","부속품 교체","오일·소모품","기타"].map(type=>`<option ${type===(existing?.type||"정기점검")?"selected":""}>${type}</option>`).join("")}</select></label><label>정비 내용<input id="assetMaintContent" value="${esc(existing?.content||"")}" placeholder="점검·수리한 내용을 입력하세요"></label><label>부속품·교체품<input id="assetMaintParts" value="${esc(existing?.parts||"")}" placeholder="없으면 비워두세요"></label><label>비용(원)<input id="assetMaintCost" type="number" inputmode="numeric" min="0" value="${Number(existing?.cost||0)||""}" placeholder="선택 입력"></label><label>메모<textarea id="assetMaintMemo">${esc(existing?.memo||"")}</textarea></label><button class="btn primary" id="saveAssetMaintenance" type="button">정비 기록 저장</button></div>`);
  document.getElementById("saveAssetMaintenance")?.addEventListener("click",()=>saveAssetMaintenance(place,id));
}

async function saveAssetMaintenance(place,id=""){return runWorkflow(`maintenance:${place}`,async()=>{
  const op=state.assetOps?.[place];if(!op)return false;
  const existing=(op.maintenance||[]).find(log=>log.id===id);
  if(id&&!existing){showFeedback("warning","정비이력이 변경되었습니다 · 목록에서 다시 열어주세요");return false;}
  const value=key=>document.getElementById(key)?.value||"";
  if(!value("assetMaintDate")){fieldError("#assetMaintDate","정비일을 선택해주세요");return false;}
  const content=value("assetMaintContent").trim(),cost=finiteQuantity(value("assetMaintCost"),"",true);
  if(!content){fieldError("#assetMaintContent","정비 내용을 입력해주세요");return false;}
  if(cost===null){fieldError("#assetMaintCost","비용을 확인해주세요");return false;}
  const now=new Date().toISOString(),data={date:value("assetMaintDate")||todayISO(),type:value("assetMaintType"),content,parts:value("assetMaintParts").trim(),cost,memo:value("assetMaintMemo").trim(),updatedAt:now};
  const before=JSON.stringify(state);op.maintenance=op.maintenance||[];
  if(existing)Object.assign(existing,data);else op.maintenance.push({id:uid(),...data,createdAt:now});
  if(!saveStateTransaction(before,"정비이력 저장 실패 · 작성 내용은 유지됩니다"))return false;
  closeEntryModal();renderWarehouse();showUndoSnack("정비 기록 저장 · 이 기기에 보관",before,renderWarehouse);return true;
});}

function bindAssetMaintenanceActions(place){const all=view.querySelector(".maintenance-all");if(all){all.addEventListener("toggle",()=>{all.previousElementSibling.hidden=all.open;});const input=all.querySelector("input");input.oninput=()=>all.querySelectorAll(".history-box").forEach(row=>{row.hidden=!row.textContent.toLowerCase().includes(input.value.trim().toLowerCase());});}view.querySelectorAll("[data-asset-maint-edit]").forEach(button=>button.addEventListener("click",()=>openAssetMaintenanceForm(place,button.dataset.assetMaintEdit)));view.querySelectorAll("[data-asset-maint-delete]").forEach(button=>button.addEventListener("click",()=>deleteAssetMaintenance(place,button.dataset.assetMaintDelete)));}

async function deleteAssetMaintenance(place,id){return runWorkflow(`maintenance:${place}`,async()=>{
  const op=state.assetOps?.[place],log=op?.maintenance?.find(item=>item.id===id);if(!log)return false;
  const expected=JSON.stringify(log);
  if(!await askConfirm("정비이력 삭제",`${log.date} 정비이력을 삭제할까요?`,"삭제",true))return false;
  if(state.assetOps?.[place]!==op||!op.maintenance.includes(log)||JSON.stringify(log)!==expected){showFeedback("warning","확인 중 정비이력이 바뀌었습니다 · 다시 확인해주세요");return false;}
  const before=JSON.stringify(state);op.maintenance=op.maintenance.filter(item=>item.id!==id);
  if(!saveStateTransaction(before,"정비이력 삭제 저장 실패 · 기존 이력 유지"))return false;
  renderWarehouse();showUndoSnack("정비이력 삭제",before,renderWarehouse);return true;
});}

function editLatestOpLog(place,logId){
  if(state.assetOps?.[place]?.logs?.at(-1)?.id!==logId||operationLogHasCorrection(place,logId)){openOperationCorrection(place,logId);return;}
  const op=state.assetOps?.[place],log=op?.logs?.length?op.logs[op.logs.length-1]:null;if(!log||log.id!==logId)return;const vehicle=isVehiclePlace(place);
  const mileageBefore=Number(log.mileageBefore??0),mileageAfter=Number(log.mileageAfter??op.mileageBase??0),portBefore=Number(log.portBefore??log.before??0),starboardBefore=Number(log.starboardBefore??log.before??0),portAfter=Number(log.portAfter??log.after??op.portHoursBase??0),starboardAfter=Number(log.starboardAfter??log.after??op.starboardHoursBase??0);
  openEntryModal(`${entryHeader(vehicle?"최근 주행기록 수정":"최근 운항기록 수정",place)}<div class="form"><label>날짜<input id="editOpDate" type="date" value="${esc(log.date||todayISO())}"></label>${vehicle?`<div class="callout">이전 누적값 ${Number(log.before||0)}km</div><label>현재 누적거리(km)<input id="editOpAfter" type="number" inputmode="decimal" min="${Number(log.before||0)}" value="${Number(log.after||0)}"></label>`:`<div class="grid2"><label>출항지<input id="editOpDeparture" value="${esc(log.departure||"")}"></label><label>도착지<input id="editOpArrival" value="${esc(log.arrival||"")}"></label></div><label>누적 마일수(NM)<input id="editOpMileageAfter" type="number" inputmode="decimal" min="${mileageBefore}" value="${log.mileageDiff==null?"":mileageAfter}"></label><div class="engine-pair"><label>좌현 엔진 누적시간(h)<input id="editOpPortAfter" type="number" inputmode="decimal" min="${portBefore}" value="${portAfter}"></label><label>우현 엔진 누적시간(h)<input id="editOpStarboardAfter" type="number" inputmode="decimal" min="${starboardBefore}" value="${starboardAfter}"></label><label>연료유 소모량(L)<input id="editOpFuel" type="number" inputmode="decimal" min="0" step="0.1" value="${log.fuel??""}"></label>`}<details class="field-card"><summary>${vehicle?"상세 기록 · 시간·목적·운전자·메모":"시간·목적·담당자 (선택)"}</summary><div class="location-grid"><label>출발 시간<input id="editOpStartTime" type="time" value="${esc(log.startTime||"")}"></label><label>도착 시간<input id="editOpEndTime" type="time" value="${esc(log.endTime||"")}"></label></div><label>목적<input id="editOpPurpose" value="${esc(log.purpose||"")}"></label><label>${vehicle?"운전자":"운항자"}<input id="editOpOperator" value="${esc((vehicle?log.driver:log.operator)||"")}"></label></details><label>메모<textarea id="editOpMemo">${esc(log.memo||"")}</textarea></label><button class="btn primary" id="saveOpEdit" type="button">수정 저장</button></div>`);
  document.getElementById("saveOpEdit").addEventListener("click",()=>runWorkflow(`edit-operation:${place}`,async()=>{
    const op=state.assetOps[place],log=op.logs.at(-1);if(!log||log.id!==logId)return;
    const value=id=>document.getElementById(id)?.value||"";
    const patch={date:value("editOpDate")||todayISO(),memo:value("editOpMemo").trim(),startTime:value("editOpStartTime"),endTime:value("editOpEndTime"),purpose:value("editOpPurpose").trim(),[vehicle?"driver":"operator"]:value("editOpOperator").trim(),updatedAt:new Date().toISOString()};
    let counters;
    if(vehicle){
      const before=Number(log.before||0),after=finiteQuantity(value("editOpAfter"));
      if(after===null||after<before){showFeedback("error","누적거리를 확인해주세요");return;}
      Object.assign(patch,{after,diff:after-before});counters={distanceBase:after};
    }else{
      const nextMileage=value("editOpMileageAfter")===""?mileageBefore:finiteQuantity(value("editOpMileageAfter")),nextPort=finiteQuantity(value("editOpPortAfter")),nextStarboard=finiteQuantity(value("editOpStarboardAfter")),nextFuel=finiteQuantity(value("editOpFuel"),"",true),availableFuel=addQuantities(op.fuelBase,log.fuel);
      if(nextMileage===null||nextMileage<mileageBefore||nextPort===null||nextPort<portBefore||nextStarboard===null||nextStarboard<starboardBefore||nextFuel===null){showFeedback("error","엔진시간·마일·연료값을 확인해주세요");return;}
      if(nextFuel>availableFuel){showFeedback("error","연료 재고보다 많은 소모량입니다");return;}
      Object.assign(patch,{departure:value("editOpDeparture").trim(),arrival:value("editOpArrival").trim(),mileageBefore,mileageAfter:nextMileage,mileageDiff:value("editOpMileageAfter")===""?null:nextMileage-mileageBefore,portBefore,portAfter:nextPort,portDiff:nextPort-portBefore,starboardBefore,starboardAfter:nextStarboard,starboardDiff:nextStarboard-starboardBefore,fuel:value("editOpFuel")===""?null:nextFuel});
      counters={mileageBase:nextMileage,portHoursBase:nextPort,starboardHoursBase:nextStarboard,fuelBase:addQuantities(availableFuel,-nextFuel),engineSplitMode:"dual"};
    }
    if(patch.startTime&&patch.endTime&&patch.endTime<patch.startTime&&!await askConfirm("다음 날 도착인가요?",patch.startTime+" → 다음 날 "+patch.endTime,"다음 날 도착"))return;
    patch.arrivalDayOffset=patch.startTime&&patch.endTime?(patch.endTime<patch.startTime?1:0):null;
    if(patch.startTime&&patch.endTime){const minutes=time=>Number(time.slice(0,2))*60+Number(time.slice(3));patch.elapsedHours=((minutes(patch.endTime)-minutes(patch.startTime)+1440)%1440)/60;}else patch.elapsedHours=null;
    const before=JSON.stringify(state);const history=log.editHistory||[];history.push({editedAt:patch.updatedAt,before:Object.fromEntries(Object.entries(log).filter(([key])=>key!=="editHistory"))});Object.assign(log,patch,{editHistory:history});Object.assign(op,counters);
    if(!saveStateTransaction(before,"이력 수정 실패 · 입력은 유지됩니다"))return;
    closeEntryModal();render();showUndoSnack("최근 이력 수정",before,render);
  }));
}

function renderEquipment(){ return ""; }

function openEquipment(id, options={}){
  const item = state.equipment.find(equipment => equipment.id === id);
  if(!item) return;
  if(options.push!==false)rememberListPosition();
  view.dataset.equipmentId=id;
  queueMicrotask(()=>attachEquipmentWorkStatus(id));
  queueMicrotask(()=>{const button=document.getElementById("editSimpleEquipment");if(!button||document.getElementById("archiveResource")||view.dataset.equipmentId!==id)return;button.insertAdjacentHTML("afterend",archiveButtonHtml("equipment",item));bindArchiveResource("equipment",item.id,()=>openEquipment(item.id,{push:false}));});
  if(!selectedWarehouse) selectedWarehouse = item.place || warehouses[0];
  page = "equipmentDetail";
  if(options.push !== false) pushNavigationState({page:"equipmentDetail",equipmentId:item.id});
  updateBottomNav();
  document.getElementById("headTitle").innerHTML = `<div class="page-title">장비 상세</div><div class="date">${esc(item.name)}</div>`;
  if(options.push!==false){scrollToTop();animatePageChange(page,"equipmentDetail",{detail:true});}
  const legacy = [item.model ? `모델 ${item.model}` : "",item.battery ? `배터리 ${item.battery}` : "",item.fuel ? `연료 ${item.fuel}` : "",item.status && item.status !== "정상" ? `상태 ${item.status}` : ""].filter(Boolean);
  const usage=[...state.records].filter(record=>(record.equipmentItems || []).some(entry=>entry.id===item.id)).sort(compareRecordTime);
  const maintenance=[...(item.maintenance || [])].sort((a,b)=>(b.date+b.id).localeCompare(a.date+a.id));
  const accessories=[...(item.accessories || [])].sort((a,b)=>a.name.localeCompare(b.name,"ko"));
  const moves=[...(item.moves || [])].sort((a,b)=>(b.date+b.id).localeCompare(a.date+a.id));
  const historyLimit=Math.max(10,Number(options.historyLimit)||10);
  view.innerHTML = `
    <button class="back" id="backEquip" type="button">‹ 장비</button>
    <div class="card resource-detail-card">
      <div><span class="badge blue">${esc(item.cat || "기타장비")}</span></div>
      <div class="section-title" style="margin-top:10px">${esc(item.name)}</div>
      <div class="equipment-metrics">
        <div><span>보유</span><strong>${equipmentAvailability(item).total}대</strong></div>
        <div><span>사용 중</span><strong>${equipmentAvailability(item).using}대</strong></div>
        <div><span>사용 가능</span><strong>${equipmentAvailability(item).available}대</strong></div>
      </div>
      ${equipmentWorkStatusHtml(item)}
      <div class="detail-grid equipment-info-grid">
        <div><span>규격</span><strong>${esc(item.spec || item.detail || "미입력")}</strong></div>
        <div><span>보관창고</span><strong>${esc(item.place || "미지정")}</strong></div>
      </div>
      ${item.memo || item.etc ? `<div class="plain-note">${esc(item.memo || item.etc)}</div>` : ""}
      ${legacy.length ? `<div class="row-sub" style="margin-top:10px">기존 정보 · ${esc(legacy.join(" · "))}</div>` : ""}
      <div class="btn-row resource-quick-actions"><button class="btn primary" id="equipmentQuickOut" type="button">출고 기록</button><button class="btn secondary" id="equipmentQuickIn" type="button">입고 기록</button></div>
      <div class="row-sub equipment-local-note">사용·반납 수량은 이 기기 기록 기준</div>
      <div class="equipment-query-actions"><button class="btn gray" id="openEquipmentHistory" type="button">전체 이력</button><button class="btn gray" id="equipmentOutstanding" type="button">미반납 기록</button></div>
      <details class="resource-management equipment-management"><summary>장비 관리</summary><div class="management-content"><button class="btn secondary" id="editSimpleEquipment" type="button">정보 수정</button></div></details>
    </div>
    <div class="card"><div class="section-head" style="margin:0 0 10px"><div class="section-title">현재 부속품</div><button class="btn secondary compact" id="addAccessory" type="button">+ 부속품</button></div>
      ${accessories.length ? accessories.map(part=>`<div class="accessory-row"><div class="accessory-heading"><div class="stock-name">${esc(part.name)}</div><div class="stock-qty">${Number(part.qty)}개</div></div><div class="stock-spec"><span class="badge blue">${esc(part.status||"예비 보유")}</span>${part.memo?` · ${esc(part.memo)}`:""}</div><div class="btn-row accessory-actions"><button class="btn gray compact" data-accessory-edit="${part.id}" type="button">수정</button><button class="btn danger compact" data-accessory-delete="${part.id}" type="button">삭제</button></div></div>`).join("") : `<div class="empty-inline">등록된 부속품 없음</div>`}
    </div>
    <div class="card"><div class="section-head" style="margin:0 0 10px"><div class="section-title">관리이력</div><button class="btn secondary compact" id="addMaintenance" type="button">+ 이력 추가</button></div>
      ${maintenance.length ? maintenance.slice(0,historyLimit).map(log=>`<div class="history-box"><div><span class="badge orange">${esc(log.type)}</span></div><div class="row-title" style="margin-top:7px">${esc(log.content || "관리 기록")}</div><div class="row-sub">${fmtDate(log.date)}${log.parts?.length ? ` · ${esc(log.parts.map(part=>`${part.name} ${part.qty}개`).join(", "))}` : ""}</div>${log.memo?`<div class="row-sub">${esc(log.memo)}</div>`:""}<div class="btn-row" style="margin-top:9px"><button class="btn gray compact" data-maint-edit="${log.id}" type="button">수정</button><button class="btn danger compact" data-maint-delete="${log.id}" type="button">삭제</button></div></div>`).join("") : `<div class="empty-inline">등록된 관리이력 없음</div>`}
    </div>
    <div class="card"><div class="section-title">사용이력</div>${usage.length ? usage.slice(0,historyLimit).map(record=>{const entry=record.equipmentItems.find(e=>e.id===item.id);return `<button class="stock-line" data-usage-record="${record.id}" type="button"><div><div class="stock-name">${esc(record.title)}</div><div class="stock-spec">${fmtDate(record.date)} · ${esc(record.type)}</div></div><div class="stock-qty">${Number(entry.qty)}대</div></button>`;}).join("") : `<div class="empty-inline">등록된 사용이력 없음</div>`}</div>
    <div class="card"><div class="section-title">이동이력</div>${moves.length ? moves.slice(0,historyLimit).map(move=>`<div class="stock-line"><div><div class="stock-name">${esc(move.from)} → ${esc(move.to)}</div><div class="stock-spec">${fmtDate(move.date)}${move.memo?` · ${esc(move.memo)}`:""}</div></div></div>`).join("") : `<div class="empty-inline">등록된 이동이력 없음</div>`}</div>`;
  document.getElementById("equipmentOutstanding")?.addEventListener("click",()=>openOutstandingEquipment(item.id));
  if(Math.max(maintenance.length,usage.length,moves.length)>historyLimit){
    const more=document.createElement("button");more.type="button";more.className="btn secondary";more.textContent="이력 더보기";more.style.width="100%";
    more.addEventListener("click",()=>openEquipment(item.id,{push:false,remember:false,historyLimit:historyLimit+20}));
    view.append(more);
  }
  document.getElementById("openEquipmentHistory")?.addEventListener("click",()=>openAssetHistory(item.place,item.id));
  document.getElementById("equipmentQuickOut")?.addEventListener("click",()=>startResourceRegister("equipment",item,"출고",item.place));
  document.getElementById("equipmentQuickIn")?.addEventListener("click",()=>startResourceRegister("equipment",item,"입고",item.place));
  document.getElementById("backEquip")?.addEventListener("click", () => goBackInApp("warehouse"));
  document.getElementById("editSimpleEquipment")?.addEventListener("click", () => simpleResourceForm("equipment",item));
  const deleteButton=document.createElement("button");deleteButton.id="deleteEquipment";deleteButton.type="button";deleteButton.className="btn danger";deleteButton.textContent="장비 삭제";view.querySelector(".equipment-management .management-content").append(deleteButton);deleteButton.addEventListener("click",()=>deleteManagedResource("equipment",item.id));
  document.getElementById("addMaintenance")?.addEventListener("click",()=>openMaintenanceForm(item.id));
  document.getElementById("addAccessory")?.addEventListener("click",()=>openAccessoryForm(item.id));
  view.querySelectorAll("[data-accessory-edit]").forEach(button=>button.addEventListener("click",()=>openAccessoryForm(item.id,button.dataset.accessoryEdit)));
  view.querySelectorAll("[data-accessory-delete]").forEach(button=>button.addEventListener("click",async()=>{if(!await askConfirm("부속품 삭제","현재 부속품 목록에서 삭제할까요?","삭제",true))return;item.accessories=(item.accessories||[]).filter(part=>part.id!==button.dataset.accessoryDelete);save();openEquipment(item.id,{push:false,remember:false});showFeedback("success","부속품 삭제 완료");}));
  view.querySelectorAll("[data-maint-edit]").forEach(button=>button.addEventListener("click",()=>openMaintenanceForm(item.id,button.dataset.maintEdit)));
  view.querySelectorAll("[data-maint-delete]").forEach(button=>button.addEventListener("click",async()=>{ if(!await askConfirm("관리이력 삭제","선택한 관리이력을 삭제할까요?","삭제",true)) return; const undoState=JSON.stringify(state); item.maintenance=item.maintenance.filter(log=>log.id!==button.dataset.maintDelete); save(); openEquipment(item.id,{push:false,remember:false}); showUndoSnack("관리이력 삭제",undoState,()=>openEquipment(item.id,{push:false,remember:false})); }));
  view.querySelectorAll("[data-usage-record]").forEach(button=>button.addEventListener("click",()=>openDetail(button.dataset.usageRecord)));
}

function openAccessoryForm(equipmentId,accessoryId=null){
  const equipment=state.equipment.find(item=>item.id===equipmentId);if(!equipment)return;
  const existing=(equipment.accessories||[]).find(part=>part.id===accessoryId);
  openEntryModal(`${entryHeader(existing?"부속품 수정":"부속품 추가",equipment.name)}<div class="form"><label>부속품명<input id="accessoryName" value="${esc(existing?.name||"")}" placeholder="부속품명을 입력하세요"></label><label>수량<input id="accessoryQty" type="number" inputmode="numeric" min="0" step="1" value="${Number(existing?.qty??1)}"></label><label>상태<select id="accessoryStatus">${["장착 중","예비 보유","수리 중"].map(status=>`<option ${status===(existing?.status||"예비 보유")?"selected":""}>${status}</option>`).join("")}</select></label><label>메모<textarea id="accessoryMemo" placeholder="장착 위치나 상태 등">${esc(existing?.memo||"")}</textarea></label><button class="btn primary" id="saveAccessory" type="button">저장</button></div>`);
  document.getElementById("saveAccessory")?.addEventListener("click",()=>{const name=document.getElementById("accessoryName").value.trim(),qty=finiteQuantity(document.getElementById("accessoryQty").value,"개");if(!name){showFeedback("error","부속품명을 입력해주세요");return;}if(qty===null){showFeedback("error","부속품 수량은 0 이상의 정수만 가능합니다");return;}const before=JSON.stringify(state),part={id:accessoryId||uid(),name,qty,status:document.getElementById("accessoryStatus").value,memo:document.getElementById("accessoryMemo").value.trim(),updatedAt:new Date().toISOString()};equipment.accessories=equipment.accessories||[];const index=equipment.accessories.findIndex(item=>item.id===accessoryId);if(index>=0)equipment.accessories[index]=part;else equipment.accessories.push(part);if(!saveStateTransaction(before,"부속품 저장 실패 · 입력은 유지됩니다"))return;closeEntryModal();showFeedback("success","부속품 저장 완료");openEquipment(equipmentId,{push:false,remember:false});});
}

function openMaintenanceForm(equipmentId,logId=null){
  const equipment=state.equipment.find(item=>item.id===equipmentId); if(!equipment) return;
  const existing=(equipment.maintenance || []).find(log=>log.id===logId);
  maintenanceDraftParts=existing?.parts?.map(part=>({...part})) || [];
  openEntryModal(`${entryHeader(existing?"관리이력 수정":"관리이력 추가",equipment.name)}<div class="form">
    <label>구분<select id="maintenanceType">${["수리","정비","부속품 추가","부속품 교체","기타"].map(type=>`<option value="${type}" ${existing?.type===type?"selected":""}>${type}</option>`).join("")}</select></label>
    <label>날짜<input id="maintenanceDate" type="date" value="${esc(existing?.date || todayISO())}"></label>
    <label>작업 내용<textarea id="maintenanceContent" placeholder="작업 내용을 입력하세요">${esc(existing?.content || "")}</textarea></label>
    <div><div class="section-head" style="margin:4px 0"><div class="section-title" style="font-size:16px">부속품</div><button class="btn secondary compact" id="addMaintenancePart" type="button">+ 부속품 추가</button></div><div id="maintenanceParts"></div></div>
    <label>메모<textarea id="maintenanceMemo" placeholder="특이사항을 입력하세요">${esc(existing?.memo || "")}</textarea></label>
    <button class="btn primary" id="saveMaintenance" type="button">저장</button></div>`);
  renderMaintenanceParts();
  document.getElementById("addMaintenancePart")?.addEventListener("click",()=>{ maintenanceDraftParts.push({name:"",qty:1}); renderMaintenanceParts(); });
  document.getElementById("saveMaintenance")?.addEventListener("click",()=>saveMaintenance(equipmentId,logId));
}

function renderMaintenanceParts(){
  const target=document.getElementById("maintenanceParts"); if(!target) return;
  target.innerHTML=maintenanceDraftParts.length?maintenanceDraftParts.map((part,index)=>`<div class="part-row"><input data-part-name="${index}" value="${esc(part.name)}" placeholder="부속품명"><input data-part-qty="${index}" type="number" inputmode="numeric" min="1" step="1" value="${esc(String(part.qty??""))}" aria-label="부속품 수량"><button class="btn gray compact" data-part-remove="${index}" type="button">삭제</button></div>`).join(""):`<div class="global-search-hint">추가된 부속품이 없습니다.</div>`;
  target.querySelectorAll("[data-part-name]").forEach(input=>input.addEventListener("input",()=>maintenanceDraftParts[Number(input.dataset.partName)].name=input.value));
  target.querySelectorAll("[data-part-qty]").forEach(input=>input.addEventListener("input",()=>maintenanceDraftParts[Number(input.dataset.partQty)].qty=input.value));
  target.querySelectorAll("[data-part-remove]").forEach(button=>button.addEventListener("click",()=>{ maintenanceDraftParts.splice(Number(button.dataset.partRemove),1); renderMaintenanceParts(); }));
}

function saveMaintenance(equipmentId,logId=null){
  const equipment=state.equipment.find(item=>item.id===equipmentId); if(!equipment) return;
  if(!document.getElementById("maintenanceDate").value){fieldError("#maintenanceDate","정비일을 선택해주세요");return;}
  const content=document.getElementById("maintenanceContent").value.trim();
  if(!content){ showFeedback("error","작업 내용을 입력해주세요"); return; }
  if(maintenanceDraftParts.some(part=>part.name.trim()&&(finiteQuantity(part.qty,"개")===null||Number(part.qty)<=0))){showFeedback("error","부속품 수량은 1 이상의 정수만 가능합니다");return;}
  const existing=(equipment.maintenance||[]).find(log=>log.id===logId),now=new Date().toISOString();
  const before=JSON.stringify(state);
  const log={id:logId || uid(),type:document.getElementById("maintenanceType").value,date:document.getElementById("maintenanceDate").value || todayISO(),content,memo:document.getElementById("maintenanceMemo").value.trim(),parts:maintenanceDraftParts.map(part=>({name:part.name.trim(),qty:Number(part.qty)})).filter(part=>part.name),createdAt:existing?.createdAt||now,updatedAt:now};
  equipment.maintenance=equipment.maintenance || [];
  const index=equipment.maintenance.findIndex(item=>item.id===logId);
  if(index>=0) equipment.maintenance[index]={...equipment.maintenance[index],...log}; else equipment.maintenance.push(log);
  if(!saveStateTransaction(before,"관리이력 저장 실패 · 입력은 유지됩니다"))return;
  closeEntryModal(); showFeedback("success","관리이력 저장 완료"); openEquipment(equipmentId,{push:false,remember:false});
}

function addWarehouse(){
  openEntryModal(`${entryHeader("신규 보관장소 추가","유형과 이름을 선택합니다")}<div class="form"><label>유형<select id="newWarehouseKind">${["창고","차량","함정","파출소","기타"].map(kind=>`<option>${kind}</option>`).join("")}</select></label><label><span id="newWarehouseLabel">창고명</span><input id="newWarehouseName" placeholder="이름을 입력하세요"></label><button class="btn primary" id="saveNewWarehouse" type="button">추가</button></div>`);
  document.getElementById("newWarehouseKind")?.addEventListener("change",event=>{document.getElementById("newWarehouseLabel").textContent=`${event.target.value}명`;});
  document.getElementById("saveNewWarehouse")?.addEventListener("click", event => {
    if(!event.currentTarget.isConnected)return;
    const name=document.getElementById("newWarehouseName").value.trim();
    const kind=document.getElementById("newWarehouseKind").value;
    if(!safeInventoryKey(name)){fieldError("#newWarehouseName",`올바른 ${kind}명을 입력해주세요`);return;}
    if(state.warehouses.includes(name)){fieldError("#newWarehouseName","이미 있는 보관장소입니다");return;}
    const before=JSON.stringify(state);
    ensureWarehouse(name,{persist:false});state.warehouseKinds=state.warehouseKinds||{};state.warehouseKinds[name]=kind;if(kind==="차량")state.assetOps[name]={distanceBase:0,logs:[],maintenance:[],counterMode:"absolute"};if(kind==="함정")state.assetOps[name]={mileageBase:0,hoursBase:0,portHoursBase:0,starboardHoursBase:0,engineSplitMode:"dual",fuelBase:0,logs:[],fuelLogs:[],maintenance:[],counterMode:"absolute"};
    if(!saveStateTransaction(before,"보관장소 저장 실패 · 입력은 유지됩니다"))return;
    closeEntryModal();showFeedback("success",`${kind} 추가 완료`);if(page==="warehouse") renderWarehouse();
  });
}

function openEntryModal(html,{refresh=false}={}){
  cancelMenuDismissal();
  cancelDismissal();
  const opening=!document.getElementById("entryModal").classList.contains("show");
  if(opening)entryReturnFocus=document.activeElement;
  entryExtraDirtyCheck=null;
  entryModalRevision++;
  document.getElementById("entryDialog").innerHTML = html;
  document.getElementById("entryDialog").scrollTop = 0;
  lockPageScroll("entry");
  document.getElementById("entryModal").classList.add("show");
  if(opening||!refresh)animateSurface(document.getElementById("entryDialog"),opening?"open":"replace");
  if(opening||!document.activeElement?.closest?.("#entryDialog"))document.getElementById("entryDialog").focus({preventScroll:true});
  refreshResourceLocations();
  scheduleInputVisibility();
  queueMicrotask(()=>{entryFormBaseline=entryFormFingerprint();});
  document.getElementById("closeEntryModal")?.addEventListener("click", requestEntryClose);
}

function closeEntryModal(){
  entryModalRevision++;
  if(document.activeElement?.closest?.("#entryModal"))document.activeElement.blur();
  if(modalConfirmResolver){const resolve=modalConfirmResolver;resolve(false);if(!modalConfirmResolver)return;modalConfirmResolver=null;}
  animateEntryDismissal();
  surfaceAnimations.get(document.getElementById("entryDialog"))?.cancel();
  document.getElementById("entryDialog").style.transform="";
  document.getElementById("entryModal").classList.remove("show");
  document.getElementById("entryDialog").innerHTML = "";
  entryExtraDirtyCheck=null;
  unlockPageScroll("entry");
  restoreEntryFocus();
}

function restoreEntryFocus(){const target=entryReturnFocus;entryReturnFocus=null;if(target?.isConnected&&target.getClientRects().length&&!target.disabled)target.focus?.({preventScroll:true});}

function askConfirm(title,message,confirmText="확인",danger=false,details=[],{readOnly=false}={}){
  if(modalConfirmResolver)return Promise.resolve(false);
  return new Promise(resolve=>{
    const dialog=document.getElementById("entryDialog"),modal=document.getElementById("entryModal");
    const wasOpen=modal.classList.contains("show"),scroll=dialog.scrollTop,retainedFocus=document.activeElement;
    const retainedBaseline=entryFormBaseline,retainedDirtyCheck=entryExtraDirtyCheck;
    const retained=document.createDocumentFragment();
    if(wasOpen)while(dialog.firstChild)retained.append(dialog.firstChild);
    const finish=value=>{modalConfirmResolver=null;dialog.replaceChildren();entryFormBaseline=retainedBaseline;entryExtraDirtyCheck=retainedDirtyCheck;if(wasOpen){dialog.append(retained);dialog.scrollTop=scroll;modal.classList.add("show");if(retainedFocus?.isConnected&&dialog.contains(retainedFocus))retainedFocus.focus({preventScroll:true});else dialog.focus({preventScroll:true});}else{modal.classList.remove("show");unlockPageScroll("entry");restoreEntryFocus();}resolve(value);};
    modalConfirmResolver=finish;
    openEntryModal(`${entryHeader(title,readOnly?"조회만 합니다 · 저장된 자료는 바뀌지 않습니다":"내용을 확인해주세요")}<div class="confirm-message">${esc(message)}</div><div class="entry-actions">${readOnly?"":'<button class="btn gray" id="cancelConfirm" type="button">취소</button>'}<button class="btn ${danger?"solid-danger":"primary"}" id="acceptConfirm" type="button">${esc(confirmText)}</button></div>`);
    document.getElementById("cancelConfirm")?.addEventListener("click",()=>finish(false));
    if(details.length){const section=document.createElement("details"),label=document.createElement("summary"),lines=document.createElement("div");label.textContent="변경 내역 "+details.length+"건";lines.style.whiteSpace="pre-line";lines.textContent=details.join("\n");section.append(label,lines);dialog.querySelector(".entry-actions").before(section);}
    document.getElementById("acceptConfirm")?.addEventListener("click",()=>finish(true));
  });
}

function requestUploadPin(title="올리기 PIN 확인",subtitle="내 자료 올리기 권한 확인"){
  return new Promise(resolve=>{
    const dialog=document.getElementById("entryDialog"),retained=document.createDocumentFragment(),scroll=dialog.scrollTop;
    const restore=!!dialog.querySelector("#cloudUploadNow");
    if(restore)while(dialog.firstChild)retained.append(dialog.firstChild);
    openEntryModal(`${entryHeader(title,subtitle)}
      <div class="form">
        <label>PIN<input id="uploadPinInput" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="숫자 4자리"></label>
        <div class="entry-actions"><button class="btn gray" id="cancelUploadPin" type="button">취소</button><button class="btn primary" id="acceptUploadPin" type="button">확인</button></div>
      </div>`);
    const finish=value=>{
      if(modalConfirmResolver!==finish)return;
      modalConfirmResolver=null;
      if(restore){dialog.replaceChildren(retained);dialog.scrollTop=scroll;dialog.focus({preventScroll:true});}
      else closeEntryModal();
      resolve(value===false?null:value);
    };
    modalConfirmResolver=finish;
    document.getElementById("cancelUploadPin")?.addEventListener("click",()=>finish(null));
    const input=document.getElementById("uploadPinInput"),accept=document.getElementById("acceptUploadPin");
    const error=document.createElement("small");error.setAttribute("role","status");input.after(error);
    accept.addEventListener("click",async()=>{
      if(accept.disabled)return;
      const pin=input.value;accept.disabled=true;
      const ok=/^\d{4}$/.test(pin)&&await verifyCloudUploadPin(pin);
      if(modalConfirmResolver!==finish)return;
      if(ok){finish(pin);return;}
      accept.disabled=false;input.value="";error.textContent="숫자 4자리 PIN을 다시 입력해주세요.";input.focus();
    });
    input.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();accept.click();}});
    bindPinNumberInput("uploadPinInput");
    document.getElementById("uploadPinInput")?.focus();
  });
}

function entryHeader(title,subtitle){
  return `<div class="entry-modal-head"><span class="sheet-grip entry-sheet-grip" aria-hidden="true"></span><div><div class="dialog-title" id="entryModalTitle" style="text-align:left;margin:0">${esc(title)}</div><div class="row-sub">${esc(subtitle)}</div></div><button class="entry-close" id="closeEntryModal" type="button" aria-label="닫기">×</button></div>`;
}

function simpleResourceForm(kind,existing=null){
  const isEquipment = kind === "equipment";
  const currentWarehouse = existing?.place || selectedWarehouse || warehouses[0];
  openEntryModal(`
    ${entryHeader(existing ? `${isEquipment ? "장비" : "자재"} 수정` : `${isEquipment ? "장비" : "자재"} 빠른 등록`,currentWarehouse)}
    <div class="form entry-form simple-resource-form">
      <label>품목명<input id="resourceName" value="${esc(existing?.name || "")}" placeholder="품목명을 입력하세요"></label>
      ${isEquipment?`<label>장비 분류<select id="resourceCategory">${equipmentCategories.map(cat=>`<option ${cat===(existing?.cat||"기타장비")?"selected":""}>${esc(cat)}</option>`).join("")}</select></label>`:`<label>자재 분류<select id="resourceCategory">${cats.map(cat=>`<option ${cat===(existing?.cat||"기타")?"selected":""}>${esc(cat)}</option>`).join("")}</select></label>`}
      <label>규격<input id="resourceSpec" value="${esc(existing?.spec || existing?.detail || "")}" placeholder="규격·모델명을 입력하세요"></label>
      <label>수량<input id="resourceQty" type="number" inputmode="decimal" min="0" step="0.1" value="${Number(existing?.qty || (isEquipment ? 1 : 0))||""}"></label>
      <label>보관창고<select id="resourceWarehouse">${warehouses.map(name => `<option value="${esc(name)}" ${name === currentWarehouse ? "selected" : ""}>${esc(name)}</option>`).join("")}</select></label>
      <label>메모<textarea id="resourceMemo" placeholder="필요한 내용만 간단히 입력하세요">${esc(existing?.memo || existing?.etc || "")}</textarea></label>
      <button class="btn primary" id="saveSimpleResource" type="button">저장</button>
    </div>`);
  document.getElementById("saveSimpleResource")?.addEventListener("click", () => saveSimpleResource(kind,existing?.id || null));
}

function addMaterialChoice(){ openExistingMaterialAdd(); }
function addEquipmentChoice(){ openExistingEquipmentAdd(); }

function openResourceAddChoice(kind){
  const label=kind==="material"?"자재":"장비";
  openEntryModal(`${entryHeader(`${label} 추가`,selectedWarehouse || "보관장소")}
    <div class="entry-actions">
      <button class="btn secondary" id="addExistingResource" type="button">기존 목록에서 추가</button>
      <button class="btn primary" id="addNewResource" type="button">새로 등록</button>
    </div>
    <div class="global-search-hint">자주 쓰는 품목은 기존 목록에서 빠르게 추가하고, 목록에 없을 때만 새로 등록하세요.</div>`);
  document.getElementById("addExistingResource")?.addEventListener("click",()=>kind==="material"?openExistingMaterialAdd():openExistingEquipmentAdd());
  document.getElementById("addNewResource")?.addEventListener("click",()=>simpleResourceForm(kind));
}

function materialRecentScore(name){
  let score=0;
  (state.records||[]).forEach((record,index)=>{
    if(record.status!=="pending"&&(record.items||[]).some(item=>item.name===name))score=Math.max(score,dateMs(record.createdAt||record.date)||index+1);
  });
  return score;
}

function equipmentRecentScore(equipment){
  let score=dateMs(equipment?.updatedAt)||0;
  (state.records||[]).forEach((record,index)=>{
    if((record.equipmentItems||[]).some(item=>item.id===equipment.id||(!item.id&&item.name===equipment.name)))score=Math.max(score,dateMs(record.createdAt||record.date)||index+1);
  });
  return score;
}

function openExistingMaterialAdd(){
  const place=selectedWarehouse || warehouses[0];
  const scores=new Map();for(const r of state.records||[]){if(r.status==="pending")continue;for(const i of r.items||[])scores.set(i.name,Math.max(scores.get(i.name)||0,dateMs(r.createdAt||r.date)||0));}const score=n=>scores.get(n)||0;
  const sortedCatalog=activeMaterials().sort((a,b)=>score(b.name)-score(a.name)||a.name.localeCompare(b.name,"ko"));
  const sortedCats=[...new Set(sortedCatalog.map(i=>i.cat))].sort((a,b)=>Math.max(0,...sortedCatalog.filter(item=>item.cat===b).map(item=>score(item.name)))-Math.max(0,...sortedCatalog.filter(item=>item.cat===a).map(item=>score(item.name)))||a.localeCompare(b,"ko"));
  const firstCat=sortedCats[0] || "";
  openEntryModal(`${entryHeader("자재 추가",place)}
    <div class="form">
      <div class="global-search-hint">기존 목록에서 먼저 고르고, 목록에 없으면 하단 신규추가를 누르세요.</div>
      <label>분류<select id="existingMaterialCat">${sortedCats.map(cat=>`<option>${esc(cat)}</option>`).join("")}</select></label>
      <label>자재<select id="existingMaterialName"></select></label>
      <label>추가 수량<input id="existingMaterialQty" type="number" inputmode="decimal" min="0" step="0.1" placeholder="수량"></label>
      <button class="btn primary" id="saveExistingMaterial" type="button">추가</button>
      <button class="btn secondary" id="openNewMaterialFromExisting" type="button">+ 신규 자재 추가</button>
    </div>`);
  const renderNames=()=>{
    const cat=document.getElementById("existingMaterialCat")?.value || firstCat;
    const rows=sortedCatalog.filter(item=>item.cat===cat);
    const select=document.getElementById("existingMaterialName");
    if(select)select.innerHTML=rows.map(item=>`<option value="${esc(item.name)}">${esc(materialLocationLabel(item,place))} · ${esc(item.spec||"")}</option>`).join("");
    refreshResourceLocations();
  };
  document.getElementById("existingMaterialCat")?.addEventListener("change",renderNames);
  document.getElementById("openNewMaterialFromExisting")?.addEventListener("click",()=>simpleResourceForm("material"));
  renderNames();
  document.getElementById("saveExistingMaterial")?.addEventListener("click",()=>{
    const name=document.getElementById("existingMaterialName")?.value || "";
    const item=itemOf(name);
    const qty=Number(document.getElementById("existingMaterialQty")?.value || 0);
    if(!item){showFeedback("error","자재를 선택해주세요");return;}
    if(finiteQuantity(qty,item.unit)===null||qty<=0){showFeedback("error","추가 수량을 확인해주세요 · 개·대·세트는 정수만 가능합니다");return;}
    const before=Number(state.stock[place]?.[name]||0),after=addQuantities(before,qty);if(finiteQuantity(after,item.unit)===null){showFeedback("error","합산 재고가 허용 범위를 넘습니다");return;}
    if(!state.stock[place])state.stock[place]={};
    state.stock[place][name]=after;
    state.records.push({id:uid(),flow:"재고수정",type:"재고수정",title:`${name} 기존목록 추가`,date:todayISO(),warehouse:place,memo:"변경사유: 기존 자재 목록에서 추가",status:"done",sourceId:null,items:[{cat:item.cat,name,qty,unit:item.unit,kind:item.kind,before,after,diff:qty}]});
    save();closeEntryModal();showFeedback("success","기존 자재 추가 완료");renderWarehouse();
  });
}

function openExistingEquipmentAdd(){
  const place=selectedWarehouse || warehouses[0];
  const byId=new Map(),byLegacyName=new Map();for(const [idx,r] of (state.records||[]).entries()){if(r.status==="pending")continue;const at=dateMs(r.createdAt||r.date)||idx+1;for(const g of r.equipmentItems||[]){const map=g.id?byId:byLegacyName,key=g.id||g.name;map.set(key,Math.max(map.get(key)||0,at));}}const gearScore=g=>Math.max(dateMs(g.updatedAt)||0,byId.get(g.id)||0,byLegacyName.get(g.name)||0);
  const templates=[...new Map(activeEquipment().map(item=>[`${item.cat}|${item.name}|${item.spec||item.detail||""}|${item.model||""}`,item])).values()].sort((a,b)=>gearScore(b)-gearScore(a)||equipmentRegisterLabel(a).localeCompare(equipmentRegisterLabel(b),"ko"));
  const sortedEquipmentCats=[...equipmentCategories].sort((a,b)=>Math.max(0,...templates.filter(item=>(item.cat||"기타장비")===b).map(gearScore))-Math.max(0,...templates.filter(item=>(item.cat||"기타장비")===a).map(gearScore))||a.localeCompare(b,"ko"));
  const firstCat=sortedEquipmentCats.find(cat=>templates.some(item=>(item.cat||"기타장비")===cat)) || sortedEquipmentCats[0] || "";
  if(!templates.length){simpleResourceForm("equipment");showFeedback("info","등록된 장비 목록이 없어 새로 등록합니다");return;}
  openEntryModal(`${entryHeader("장비 추가",place)}
    <div class="form">
      <div class="global-search-hint">기존 목록에서 먼저 고르고, 목록에 없으면 하단 신규추가를 누르세요.</div>
      <label>장비 분류<select id="existingEquipmentCat">${sortedEquipmentCats.map(cat=>`<option ${cat===firstCat?"selected":""}>${esc(cat)}</option>`).join("")}</select></label>
      <label>장비<select id="existingEquipmentName"></select></label>
      <label>수량<input id="existingEquipmentQty" type="number" inputmode="numeric" min="1" step="1" value="1"></label>
      <button class="btn primary" id="saveExistingEquipment" type="button">추가</button>
      <button class="btn secondary" id="openNewEquipmentFromExisting" type="button">+ 신규 장비 추가</button>
    </div>`);
  const renderNames=()=>{
    const cat=document.getElementById("existingEquipmentCat")?.value || firstCat;
    const rows=templates.filter(item=>(item.cat||"기타장비")===cat);
    const select=document.getElementById("existingEquipmentName");
    if(select)select.innerHTML=rows.map(item=>`<option value="${esc(item.id)}">${esc(item.name)} · ${esc(item.place||"미지정")}</option>`).join("");
    refreshResourceLocations();
  };
  document.getElementById("existingEquipmentCat")?.addEventListener("change",renderNames);
  document.getElementById("openNewEquipmentFromExisting")?.addEventListener("click",()=>simpleResourceForm("equipment"));
  renderNames();
  document.getElementById("saveExistingEquipment")?.addEventListener("click",()=>{
    const source=templates.find(item=>item.id===document.getElementById("existingEquipmentName")?.value);
    const qty=finiteQuantity(document.getElementById("existingEquipmentQty")?.value,"대");
    if(!source){showFeedback("error","장비를 선택해주세요");return;}
    if(qty===null||qty<=0){showFeedback("error","장비 수량은 1 이상의 정수로 입력해주세요");return;}
    if(state.equipment.some(item=>!item.archived&&item.name===source.name&&item.place===place&&String(item.model||"")===String(source.model||"")&&String(item.spec||item.detail||"")===String(source.spec||source.detail||""))){showFeedback("error","이 창고에 같은 장비가 이미 있습니다");return;}
    state.equipment.push({id:uid(),cat:source.cat||"기타장비",name:source.name,spec:source.spec||source.detail||"",detail:source.detail||source.spec||"",model:source.model||"",qty,place,memo:"",etc:"",photo:"",photos:[],battery:source.battery||"",fuel:source.fuel||"",status:"정상",maintenance:[],moves:[],updatedAt:new Date().toISOString()});
    save();closeEntryModal();showFeedback("success","기존 장비 추가 완료");renderWarehouse();
  });
}

function saveSimpleResource(kind,id=null){
  const name = document.getElementById("resourceName")?.value.trim() || "";
  const spec = document.getElementById("resourceSpec")?.value.trim() || "";
  const qty = finiteQuantity(document.getElementById("resourceQty")?.value,kind==="material"?"개":"대");
  const place = document.getElementById("resourceWarehouse")?.value || warehouses[0];
  const memo = document.getElementById("resourceMemo")?.value.trim() || "";
  const category=document.getElementById("resourceCategory")?.value||(kind==="material"?"기타":"기타장비");
  if(!safeInventoryKey(name)){fieldError("#resourceName","올바른 품목명을 입력해주세요");return;}
  if(qty===null){ showFeedback("error","수량을 확인해주세요 · 개·대는 0 이상의 정수만 가능합니다"); return; }
  if(!warehouses.includes(place)){showFeedback("error","보관장소를 다시 선택해주세요");return;}
  const before=JSON.stringify(state);
  if(kind === "material"){
    if(state.catalog.some(item => item.name === name)){ showFeedback("error","이미 등록된 자재명입니다"); return; }
    const item = {cat:category,name,unit:"개",spec,kind:"consume",memo,photo:"",updatedAt:new Date().toISOString()};
    ensureCatalogItem(item,{persist:false});
    if(!state.stock[place]) state.stock[place] = {};
    state.stock[place][name] = qty;
    if(qty > 0) state.records.push({id:uid(),flow:"재고수정",type:"재고수정",title:`${name} 초기재고 등록`,date:todayISO(),warehouse:place,memo:memo ? `변경사유: 신규 자재 등록\\n${memo}` : "변경사유: 신규 자재 등록",status:"done",sourceId:null,items:[{cat:item.cat,name,qty,unit:item.unit,kind:item.kind,before:0,after:qty,diff:qty}]});
  }else{
    const equipment = id ? state.equipment.find(item => item.id === id) : null;
    if(!equipment && state.equipment.some(item => item.name === name && item.place === place)){ showFeedback("error","이 창고에 같은 장비명이 있습니다"); return; }
    if(equipment){
      const service=equipmentServiceState(equipment),using=equipmentAvailability(equipment).using;
      if(qty<using+service.unavailable||service.blocked&&qty!==Number(equipment.qty)){showFeedback("error","사용 중·운용 불가 수량을 먼저 확인해주세요");return;}
      if(place!==equipment.place&&using>0){showFeedback("error","사용 중 장비는 반납 후 보관장소를 변경해주세요");return;}
      const previousPlace=equipment.place;
      Object.assign(equipment,{cat:category,name,spec,detail:spec,model:equipment.model || spec,qty,place,memo,etc:memo,photo:"",photos:[],updatedAt:new Date().toISOString()});
      equipment.maintenance=equipment.maintenance || [];
      equipment.moves=equipment.moves || [];
      if(previousPlace && previousPlace!==place) equipment.moves.push({id:uid(),date:todayISO(),from:previousPlace,to:place,memo:"장비 정보 수정에서 보관창고 변경",createdAt:new Date().toISOString()});
    }else{
      state.equipment.push({id:uid(),cat:category,name,spec,detail:spec,model:spec,qty,place,memo,etc:memo,photo:"",photos:[],battery:"",fuel:"",status:"정상",maintenance:[],moves:[],updatedAt:new Date().toISOString()});
    }
  }
  if(!saveStateTransaction(before,"자원 저장 실패 · 입력은 유지됩니다"))return;
  closeEntryModal();
  selectedWarehouse = place;
  warehouseViewMode = "warehouses";
  warehouseTab = kind === "material" ? "material" : "equipment";
  renderWarehouse();
  showFeedback("success",`${kind === "material" ? "자재" : "장비"} 저장 완료`);
}

function openMaterialTransferForm(){
  const from=selectedWarehouse || warehouses[0] || "";
  const target="";
  applyRegisterDraft({mode:"normal",flow:"이송",type:"이송",warehouse:from,targetWarehouse:target,date:todayISO(),title:"창고 간 이동",memo:"",items:[],equipmentItems:[]});
  setPage("register");
}

function buildCloudResourceState(){
  return stripStoredPhotos(JSON.parse(JSON.stringify({
    warehouses:state.warehouses || [],
    removedWarehouses:state.removedWarehouses || [],
    removedEquipmentIds:state.removedEquipmentIds || [],
    catalog:state.catalog || [],
    stock:state.stock || {},
    warehouseInfos:state.warehouseInfos || {},
    warehouseKinds:state.warehouseKinds || {},
    equipment:state.equipment || [],
    equipmentCategories:state.equipmentCategories || [],
    assetOps:state.assetOps || {},
    logs:state.logs || []
  })));
}

function buildResourceSnapshot(place=""){
  const selectedWarehouses=place?[place]:[...warehouses];
  const cloudMeta=readCloudShareMeta();
  return {
    kind:"victor-resource-share",formatVersion:1,appVersion:VERSION,createdAt:new Date().toISOString(),scope:place || "전체",
    createdBy:victorDeviceLabel(),
    createdDeviceId:victorDeviceId(),
    uploadPinHash:currentCloudUploadPinHash(),
    uploadPinUpdatedAt:cloudMeta.uploadPinUpdatedAt || "",
    resourceState:place?"":buildCloudResourceState(),
    warehouses:selectedWarehouses,
    materials:selectedWarehouses.flatMap(warehouse=>catalog.map(item=>({warehouse,name:item.name,cat:item.cat,spec:item.spec || "",qty:Number(state.stock[warehouse]?.[item.name] || 0),unit:item.unit,memo:item.memo || "",archived:Boolean(item.archived)}))),
    equipment:(state.equipment || []).filter(item=>!place || item.place===place).map(item=>({id:item.id,name:item.name,cat:item.cat || "기타장비",spec:item.spec || item.detail || "",model:item.model || "",qty:Number(item.qty || 0),warehouse:item.place || "",memo:item.memo || item.etc || "",archived:Boolean(item.archived),maintenanceCount:(item.maintenance || []).length}))
  };
}

function snapshotSummary(snapshot){
  const resource=resourceStateFromSnapshot(snapshot);
  const materials=Array.isArray(snapshot?.materials)?snapshot.materials:[];
  const equipment=Array.isArray(snapshot?.equipment)?snapshot.equipment:[];
  const materialNames=new Set(materials.map(item=>item.name).filter(Boolean));
  const warehouseNames=new Set([...(resource?.warehouses || []),...(snapshot?.warehouses || [])].filter(Boolean));
  return {
    date:snapshot?.cloudUpdatedAt || snapshot?.cloudSharedAt || snapshot?.createdAt || "",
    warehouses:warehouseNames.size,
    materials:materialNames.size || (resource?.catalog || []).length,
    equipment:(equipment.length?equipment:(resource?.equipment||[])).reduce((sum,item)=>sum+Math.max(0,Number(item.qty)||0),0),
    title:snapshot?.title || "Victor 자원현황",
    device:snapshot?.cloudUploadedBy || snapshot?.createdBy || "기록 없음"
  };
}

function snapshotTotalQuantity(snapshot){
  const materialQty=(Array.isArray(snapshot?.materials)?snapshot.materials:[]).reduce((sum,item)=>sum+Math.max(0,Number(item.qty||0)),0);
  const equipmentQty=(Array.isArray(snapshot?.equipment)?snapshot.equipment:[]).reduce((sum,item)=>sum+Math.max(0,Number(item.qty||0)),0);
  return materialQty + equipmentQty;
}
function snapshotQuantitySummary(snapshot){
  const units=new Map();
  (snapshot?.materials||[]).forEach(item=>{const unit=item.unit||"개";units.set(unit,addQuantities(units.get(unit),Math.max(0,Number(item.qty||0))));});
  const gear=(snapshot?.equipment||[]).reduce((sum,item)=>addQuantities(sum,Math.max(0,Number(item.qty||0))),0);
  const parts=[...units].filter(([,qty])=>qty>0).map(([unit,qty])=>`${qty.toLocaleString("ko-KR",{maximumSignificantDigits:17})}${unit}`);
  if(gear>0)parts.push(`장비 ${gear.toLocaleString("ko-KR")}대`);
  return parts.join(" · ")||"보유 수량 없음";
}

function latestLocalResourceAt(){
  const dates=[];
  const add=value=>{if(value && dateMs(value))dates.push(value);};
  add(state.resourceUpdatedAt);
  (state.catalog||[]).forEach(item=>add(item.updatedAt));
  (state.equipment||[]).forEach(item=>{
    add(item.updatedAt);
    (item.maintenance||[]).forEach(log=>{add(log.createdAt||log.date);add(log.updatedAt);});
    (item.moves||[]).forEach(log=>{add(log.createdAt||log.date);add(log.updatedAt);});
  });
  Object.values(state.warehouseInfos||{}).forEach(info=>add(info.updated));
  Object.values(state.assetOps||{}).forEach(asset=>{
    [asset.logs,asset.maintenance,asset.fuelLogs,asset.operationCorrections].forEach(logs=>(logs||[]).forEach(log=>{add(log.createdAt||log.date);add(log.updatedAt);}));
  });
  (state.records||[]).filter(record=>record.status!=="pending").forEach(record=>{add(record.createdAt||record.date);add(record.updatedAt);add(record.editedAt);add(record.appliedAt);});
  (state.logs||[]).forEach(log=>{add(log.createdAt||log.date);add(log.updatedAt);});
  return dates.sort((a,b)=>dateMs(b)-dateMs(a))[0] || "";
}

function cloudSnapshotTime(snapshot){
  return snapshot?.cloudUpdatedAt || snapshot?.cloudSharedAt || snapshot?.createdAt || "";
}

function shareCanonical(value){
  return JSON.stringify(value,(_key,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
}
// Compact change indicator for the UI only; writes still check the server row version.
function shareFingerprint(resource){
  const str=shareCanonical(resource);let a=2166136261,b=5381;
  for(let i=0;i<str.length;i++){a=Math.imul(a^str.charCodeAt(i),16777619);b=Math.imul(b,33)^str.charCodeAt(i);}
  return [str.length,a,b].join(":");
}
function shareBaseline(snapshot,resource){
  return {scope:snapshot.cloudScope,version:snapshot.cloudRowVersion,id:snapshot.cloudRowId,local:shareFingerprint(resource)};
}
function cloudStatusLabel(latest){
  if(!latest) return "아직 확인 안 됨";
  const local=buildCloudResourceState(),remote=resourceStateFromSnapshot(latest);
  if(shareCanonical(local)===shareCanonical(remote))return "이미 최신";
  const base=readCloudShareMeta().shareBase;
  if(!base||!base.version||!latest.cloudRowVersion||base.scope!==latest.cloudScope)return "차이 확인 필요";
  const mine=base.local!==shareFingerprint(local),theirs=base.version!==latest.cloudRowVersion||base.id!==latest.cloudRowId;
  return mine&&theirs?"양쪽 자료 변경":mine?"내 자료가 최신":theirs?"클라우드 자료가 최신":"이미 최신";
}

function materialQtyMap(resource){
  const map=new Map();
  (resource?.warehouses||[]).forEach(warehouse=>{
    (resource?.catalog||[]).forEach(item=>{
      map.set(JSON.stringify([warehouse,item.name]),Number(resource?.stock?.[warehouse]?.[item.name]||0));
    });
  });
  return map;
}

function equipmentCompareMap(resource){
  const map=new Map();
  (resource?.equipment||[]).forEach(item=>{
    const key=item.id || `${item.name}|||${item.place||item.warehouse||""}|||${item.spec||item.detail||item.model||""}`;
    map.set(key,JSON.stringify({name:item.name||"",cat:item.cat||"",spec:item.spec||item.detail||"",model:item.model||"",qty:Number(item.qty||0),place:item.place||item.warehouse||"",memo:item.memo||item.etc||""}));
  });
  return map;
}

function resourceStateWithLocalWarehouses(resource){
  const merged=JSON.parse(JSON.stringify(resource || {}));
  merged.warehouses=Array.isArray(merged.warehouses)?merged.warehouses:[];
  merged.catalog=Array.isArray(merged.catalog)?merged.catalog:[];
  merged.stock=merged.stock && typeof merged.stock==="object" && !Array.isArray(merged.stock) ? merged.stock : {};
  merged.warehouseInfos=merged.warehouseInfos && typeof merged.warehouseInfos==="object" && !Array.isArray(merged.warehouseInfos) ? merged.warehouseInfos : {};
  merged.warehouseKinds=merged.warehouseKinds && typeof merged.warehouseKinds==="object" && !Array.isArray(merged.warehouseKinds) ? merged.warehouseKinds : {};
  merged.assetOps=merged.assetOps && typeof merged.assetOps==="object" && !Array.isArray(merged.assetOps) ? merged.assetOps : {};
  merged.equipment=Array.isArray(merged.equipment)?merged.equipment:[];
  const known=new Set(merged.warehouses);
  const removed=new Set(merged.removedWarehouses||[]);
  const carried=new Set();
  (state.warehouses||[]).forEach(name=>{
    if(!name || known.has(name)||(removed.has(name)&&!deletionBlock("warehouse",name))) return;
    known.add(name);
    carried.add(name);
    merged.warehouses.push(name);
    merged.stock[name]={};
    merged.catalog.forEach(item=>{merged.stock[name][item.name]=Number(state.stock?.[name]?.[item.name]||0);});
    merged.warehouseInfos[name]=state.warehouseInfos?.[name] || {memo:"",updated:""};
    merged.warehouseKinds[name]=state.warehouseKinds?.[name] || warehouseKind(name);
    if(state.assetOps?.[name]) merged.assetOps[name]=state.assetOps[name];
  });
  if(carried.size){
    const knownMaterials=new Set(merged.catalog.map(item=>item.name));
    (state.catalog||[]).forEach(item=>{
      if(knownMaterials.has(item.name))return;
      knownMaterials.add(item.name);merged.catalog.push(JSON.parse(JSON.stringify(item)));
      carried.forEach(place=>{merged.stock[place][item.name]=Number(state.stock?.[place]?.[item.name]||0);});
    });
    const nextEquipmentIds=new Set(merged.equipment.map(item=>item.id).filter(Boolean));
    (state.equipment||[]).forEach(item=>{
      if(!carried.has(item.place) || nextEquipmentIds.has(item.id)) return;
      merged.equipment.push(JSON.parse(JSON.stringify(item)));
    });
  }
  return merged;
}

function compareSharedSnapshot(snapshot){
  const current=buildCloudResourceState();
  const next=resourceStateWithLocalWarehouses(resourceStateFromSnapshot(snapshot));
  const currentWarehouses=new Set(current.warehouses||[]);
  const nextWarehouses=new Set(next.warehouses||[]);
  const addedWarehouses=[...nextWarehouses].filter(name=>!currentWarehouses.has(name));
  const removedWarehouses=[...currentWarehouses].filter(name=>!nextWarehouses.has(name));
  const currentMaterials=materialQtyMap(current);
  const nextMaterials=materialQtyMap(next);
  const materialKeys=new Set([...currentMaterials.keys(),...nextMaterials.keys()]);
  const units=new Map([...(current.catalog||[]),...(next.catalog||[])].map(item=>[item.name,item.unit||""]));
  let materialQtyChanges=0;const materialDiffs=[...addedWarehouses.map(name=>"보관장소 추가 · "+name),...removedWarehouses.map(name=>"보관장소 제외 · "+name)];
  const quantities=new Map();
  materialKeys.forEach(key=>{
    const before=currentMaterials.get(key)||0,after=nextMaterials.get(key)||0;
    if(before===after)return;
    const [warehouse,material]=JSON.parse(key),name=warehouse+" · "+material,unit=units.get(material)||"",line=`${name}: ${before} → ${after} ${unit}`.trim();
    materialQtyChanges++;materialDiffs.push(line);quantities.set(line,{name,before,after,unit,warehouse});
  });
  const currentEquipment=equipmentCompareMap(current);
  const nextEquipment=equipmentCompareMap(next);
  const equipmentKeys=new Set([...currentEquipment.keys(),...nextEquipment.keys()]);
  let equipmentChanges=0;
  equipmentKeys.forEach(key=>{if((currentEquipment.get(key)||"")!==(nextEquipment.get(key)||""))equipmentChanges++;});
  const localCatalog=new Map((current.catalog||[]).map(item=>[item.name,item])),remoteCatalog=new Map((next.catalog||[]).map(item=>[item.name,item]));
  for(const name of new Set([...localCatalog.keys(),...remoteCatalog.keys()])){
    if(!remoteCatalog.has(name))materialDiffs.push("이 기기에만 있는 자재 · "+name);
    else if(!localCatalog.has(name))materialDiffs.push("신규 자재 · "+name);
    else if(shareCanonical(localCatalog.get(name))!==shareCanonical(remoteCatalog.get(name)))materialDiffs.push("자재 정보 변경 · "+name);
  }
  const gearDiffs=[];
  const diffPlaces=new Map();
  const localGear=new Map((current.equipment||[]).map(item=>[item.id,item]));
  for(const item of next.equipment||[]){
    const prior=localGear.get(item.id);
    if(!prior||shareCanonical(prior)!==shareCanonical(item)){const label=(prior?"장비 변경 · ":"장비 추가 · ")+item.name+" · "+(item.place||"미지정")+" ["+item.id+"]"+(prior&&shareCanonical(prior.maintenance)!==shareCanonical(item.maintenance)?" · 정비내역 변경":"");gearDiffs.push(label);if(item.place)diffPlaces.set(label,item.place);}
    localGear.delete(item.id);
  }
  for(const item of localGear.values()){const label="장비 제외 · "+item.name+" · "+(item.place||"미지정")+" ["+item.id+"]";gearDiffs.push(label);if(item.place)diffPlaces.set(label,item.place);}
  equipmentChanges=Math.max(gearDiffs.length,equipmentChanges);
  materialDiffs.push(...gearDiffs);
  for(const place of nextWarehouses){
    if(currentWarehouses.has(place)&&shareCanonical(current.warehouseInfos?.[place])!==shareCanonical(next.warehouseInfos?.[place]))materialDiffs.push("창고 정보 변경 · "+place);
  }
  for(const place of new Set([...Object.keys(current.assetOps||{}),...Object.keys(next.assetOps||{})])){
    if(shareCanonical(current.assetOps?.[place])!==shareCanonical(next.assetOps?.[place]))materialDiffs.push("운용자료 변경 · "+place);
  }
  return {addedWarehouses,removedWarehouses,materialQtyChanges,materialDiffs,quantities,diffPlaces,equipmentChanges,next};
}

function shareApplyPreviewText(snapshot,changes=compareSharedSnapshot(snapshot)){
  const summary=snapshotSummary(snapshot);
  return [
    `자료: ${summary.title}`,
    ...Array.from(changes.quantities||[]).filter(([,q])=>q.before>0&&q.after===0).map(([line])=>"0재고로 변경 · "+line),
    `공유 기준: ${fmtDateTime(summary.date)}`,
    `새로 생기는 보관장소: ${changes.addedWarehouses.length}곳${changes.addedWarehouses.length?` (${changes.addedWarehouses.slice(0,3).join(", ")}${changes.addedWarehouses.length>3?" 외":""})`:""}`,
    `없어지는 보관장소: ${changes.removedWarehouses.length}곳${changes.removedWarehouses.length?` (${changes.removedWarehouses.slice(0,3).join(", ")}${changes.removedWarehouses.length>3?" 외":""})`:""}`,
    `수량이 바뀌는 자재: ${changes.materialQtyChanges}건`,
    `바뀌는 장비: ${changes.equipmentChanges}건`,
    ...(()=>{const totals=new Map();for(const line of changes.materialDiffs){const place=changes.quantities?.get(line)?.warehouse||changes.diffPlaces?.get(line);if(place)totals.set(place,(totals.get(place)||0)+1);}return totals.size?["창고별 변경: "+Array.from(totals,([name,n])=>name+" "+n+"건").join(" · ")]:[];})(),
    `전체 변경 내역: ${changes.materialDiffs.length}건`,
    `현재 장비 연결이 없어지는 과거 기록: ${sharedHistoricalLinkCount(changes.next)}건 (기록 내용 유지)`,
    "이 기기에 유지: 등록 이력·개인 메모",
    "적용 전 자동 안전지점이 생성됩니다."
  ].join("\n") + snapshotCautionText(snapshot);
}

function uploadWarningLines(snapshot,latest=null){
  const warnings=[];
  const summary=snapshotSummary(snapshot);
  if(snapshotTotalQuantity(snapshot)===0)warnings.push("총 보관량이 0입니다.");
  if(latest){
    const latestSummary=snapshotSummary(latest);
    if(latestSummary.materials>0 && summary.materials<=latestSummary.materials*0.5)warnings.push(`자재 ${latestSummary.materials}종 → ${summary.materials}종`);
    if(latestSummary.equipment>0 && summary.equipment<=latestSummary.equipment*0.5)warnings.push(`장비 ${latestSummary.equipment}대 → ${summary.equipment}대`);
    const cloudTime=dateMs(cloudSnapshotTime(latest));
    const localTime=dateMs(latestLocalResourceAt());
    const status=cloudStatusLabel(latest);
    if(status==="양쪽 자료 변경")warnings.push("양쪽에서 수정했습니다. 보내면 공유본의 변경 내용을 덮어씁니다.");
    else if(status==="클라우드 자료가 최신"||(status==="차이 확인 필요"&&cloudTime&&(!localTime||cloudTime>localTime+1000)))warnings.push("공유자료가 내 자료보다 최신일 수 있습니다.");
  }
  return warnings;
}

function uploadPreviewText(snapshot,latest=null){
  const summary=snapshotSummary(snapshot);
  const latestSummary=latest?snapshotSummary(latest):null;
  const warnings=uploadWarningLines(snapshot,latest);
  return [
    `공유자료: ${cloudReadConfig().title}`,
    ...((stamp)=>{const r=(state.records||[]).find(r=>r.status!=="pending"&&(r.items?.length||r.equipmentItems?.length)&&[r.appliedAt,r.createdAt].some(t=>t&&t===stamp));return r?["최근 자원 기록: "+(r.title||r.flow)]:[];})(latestLocalResourceAt()),
    `내 자료 기준: ${fmtDateTime(latestLocalResourceAt()||snapshot.createdAt)}`,
    `보관장소: ${summary.warehouses}곳`,
    `자재: ${summary.materials}종`,
    `장비: ${summary.equipment}개`,
    `보유 수량: ${snapshotQuantitySummary(snapshot)}`,
    latestSummary?`현재 공유본: ${fmtDateTime(latestSummary.date)} · 자재 ${latestSummary.materials}종 · 장비 ${latestSummary.equipment}대`:"첫 공유 · 아직 공유본이 없습니다",
    warnings.length?`주의: ${warnings.join(" / ")}`:"주의: 특별한 이상 없음",
    "이 작업은 다른 기기의 공유자료를 바꿉니다."
  ].join("\n");
}

function snapshotCautionText(snapshot){
  const meta=readCloudShareMeta();
  const incoming=snapshot?.cloudUpdatedAt || snapshot?.cloudSharedAt || snapshot?.createdAt || "";
  const previous=meta.lastAppliedCloudAt || "";
  if(incoming && previous && dateMs(incoming) < dateMs(previous)){
    return "\n주의: 이전에 적용한 공유자료보다 오래된 자료일 수 있습니다.";
  }
  return "";
}

function snapshotSummaryText(snapshot,{includeCaution=false}={}){
  const summary=snapshotSummary(snapshot);
  return [
    `자료: ${summary.title}`,
    ...Array.from(changes.quantities||[]).filter(([,q])=>q.before>0&&q.after===0).map(([line])=>"0재고로 변경 · "+line),
    `공유 기준: ${fmtDateTime(summary.date)}`,
    `보관장소: ${summary.warehouses}곳`,
    `자재: ${summary.materials}종`,
    `장비: ${summary.equipment}개`,
    "기존 이력과 메모는 유지됩니다."
  ].join("\n") + (includeCaution ? snapshotCautionText(snapshot) : "");
}

function resourceStateFromSnapshot(snapshot){
  if(snapshot?.resourceState && typeof snapshot.resourceState==="object") return snapshot.resourceState;
  const sourceWarehouses=[...(snapshot?.warehouses || []),...(snapshot?.materials || []).map(item=>item.warehouse),...(snapshot?.equipment || []).map(item=>item.warehouse)].filter(Boolean);
  const nextWarehouses=[...new Set(sourceWarehouses)];
  const materialMap=new Map();
  (snapshot?.materials || []).forEach(item=>{
    if(!item?.name) return;
    if(!materialMap.has(item.name)) materialMap.set(item.name,{cat:item.cat || "기타",name:item.name,unit:item.unit || "개",spec:item.spec || "",kind:item.kind || "consume",memo:item.memo || "",archived:Boolean(item.archived)});
  });
  const nextCatalog=[...materialMap.values()];
  const nextStock={};
  nextWarehouses.forEach(warehouse=>{nextStock[warehouse]={};nextCatalog.forEach(item=>nextStock[warehouse][item.name]=0);});
  (snapshot?.materials || []).forEach(item=>{if(item?.warehouse&&item?.name){nextStock[item.warehouse]=nextStock[item.warehouse]||{};nextStock[item.warehouse][item.name]=Number(item.qty||0);}});
  const nextEquipment=(snapshot?.equipment || []).map(item=>({
    id:item.id || uid(),
    cat:item.cat || "기타장비",
    name:item.name || "장비",
    spec:item.spec || item.model || "",
    detail:item.spec || item.model || "",
    model:item.model || item.spec || "",
    qty:Number(item.qty || 0),
    archived:Boolean(item.archived),
    place:item.warehouse || "",
    memo:item.memo || "",
    etc:item.memo || "",
    status:"정상",
    maintenance:[],
    moves:[]
  }));
  return {
    warehouses:nextWarehouses,
    catalog:nextCatalog,
    stock:nextStock,
    warehouseInfos:Object.fromEntries(nextWarehouses.map(name=>[name,{memo:"",updated:""}])),
    warehouseKinds:Object.fromEntries(nextWarehouses.map(name=>[name,name==="방제지휘차량"?"차량":name==="소형방제정"?"함정":"창고"])),
    equipment:nextEquipment,
    equipmentCategories:[...new Set(nextEquipment.map(item=>item.cat || "기타장비"))],
    assetOps:{},
    logs:[]
  };
}

async function applySharedSnapshot(snapshot,source="공유자료"){return runWorkflow("cloud-apply",()=>performApplySharedSnapshot(snapshot,source));}
async function performApplySharedSnapshot(snapshot,source){
  const sourceState=JSON.stringify(state),sourceDisk=localStorage.getItem(KEY);
  const next=resourceStateWithLocalWarehouses(validateSharedSnapshot(snapshot));
  if(!next?.warehouses?.length)throw new Error("적용할 보관 자료가 없습니다");
  const linkIssues=sharedResourceLinkIssues(next);
  if(linkIssues.length){showLinkedWork("공유자료 적용 보류",linkIssues.map(issue=>issue.message).slice(0,5).join("\n"),{records:linkIssues.map(issue=>issue.record)});return false;}
  const changesPreview=compareSharedSnapshot(snapshot);
  const keptNames=new Set(next.catalog.map(item=>item.name));
  const missing=(state.catalog||[]).filter(item=>!keptNames.has(item.name));
  if(missing.length){showFeedback("warning",`가져오기 보류 · 이 기기에만 있는 자재 ${missing.length}종: ${missing.slice(0,3).map(item=>item.name).join(", ")}`);return false;}
  if(!await askConfirm(`${source} 적용 미리보기`,`${shareApplyPreviewText(snapshot,changesPreview)}\n\n현재 앱의 보관·자재·장비 내용이 이 자료로 바뀝니다.\n계속할까요?`,"적용",false,changesPreview.materialDiffs))return false;
  if(source==="클라우드 공유자료"&&snapshot.cloudRowId){const head=await cloudShareHead(cloudReadConfig());if(!head||head.id!==snapshot.cloudRowId||head.updated_at!==snapshot.cloudRowVersion){showFeedback("warning","공유본이 변경되었습니다 · 새 자료를 다시 비교해주세요");return false;}}
  if(sourceState!==JSON.stringify(state)||sourceDisk!==localStorage.getItem(KEY)){showFeedback("warning","확인 중 자료가 바뀌었습니다 · 최신 자료를 다시 확인해주세요");return false;}
  const beforeState=JSON.stringify(state);
  let previousSafetyPoint=null;
  try{previousSafetyPoint=localStorage.getItem(CLOUD_APPLY_SAFETY_KEY);}catch(_){}
  if(!createCloudApplySafetyPoint(snapshot))return false;
  state=normalize({
    ...state,
    warehouses:next.warehouses,
    removedWarehouses:next.removedWarehouses || [],
    removedEquipmentIds:next.removedEquipmentIds || [],
    catalog:next.catalog,
    stock:next.stock,
    warehouseInfos:next.warehouseInfos || {},
    warehouseKinds:next.warehouseKinds || {},
    equipment:next.equipment || [],
    equipmentCategories:next.equipmentCategories || [],
    assetOps:next.assetOps || {},
    logs:next.logs || []
  });
  if(!saveStateTransaction(beforeState,"공유자료 저장에 실패했습니다. 현재 기기 자료는 변경 전 상태로 복원했습니다",{resourceAt:cloudSnapshotTime(snapshot)||new Date().toISOString()})){
    try{if(previousSafetyPoint===null)localStorage.removeItem(CLOUD_APPLY_SAFETY_KEY);else localStorage.setItem(CLOUD_APPLY_SAFETY_KEY,previousSafetyPoint);}catch(_){}
    return false;
  }
  refreshGlobals(state);
  finishGuardedSafetyPoint(CLOUD_APPLY_SAFETY_KEY);
  sharedSnapshot=null;
  page="home";
  updateBottomNav();
  render();
  scrollToTop();
  const pinPatch={};
  if(Object.prototype.hasOwnProperty.call(snapshot,"uploadPinHash")){
    const pinHash=typeof snapshot.uploadPinHash==="string"?snapshot.uploadPinHash:"";
    saveCloudUploadPinHash(pinHash);
    pinPatch.uploadPinHash=pinHash;
    pinPatch.uploadPinUpdatedAt=snapshot.uploadPinUpdatedAt || "";
  }
  saveCloudShareMeta({lastAppliedAt:new Date().toISOString(),lastAppliedSource:source,lastAppliedCloudAt:snapshot?.cloudUpdatedAt || snapshot?.cloudSharedAt || snapshot?.createdAt || "",lastAppliedDeviceName:victorDeviceLabel(),lastAppliedFromDevice:snapshot?.cloudUploadedBy || snapshot?.createdBy || "",...pinPatch});
  if(snapshot.cloudScope)saveCloudShareMeta({shareBase:shareBaseline(snapshot,buildCloudResourceState())});
  cloudShareNotice=null;
  showFeedback("success","공유자료를 현재 앱에 적용했습니다");
  return true;
}

function downloadBlob(blob,filename){
  const link=document.createElement("a"); link.href=URL.createObjectURL(blob); link.download=filename; link.click(); setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}

async function shareResourceSnapshot(place=""){
  const snapshot=buildResourceSnapshot(place);
  const filename=`victor_resource_${place?place.replace(/[^가-힣A-Za-z0-9_-]/g,"_"):"all"}_${todayISO()}.json`;
  const file=new File([JSON.stringify(snapshot,null,2)],filename,{type:"application/json"});
  try{
    if(storageLoadIssue)throw new Error(storageLoadIssue);
    if(navigator.share && (!navigator.canShare || navigator.canShare({files:[file]}))){
      await navigator.share({title:`Victor 자원현황 · ${snapshot.scope}`,text:`${snapshot.scope} 자재·장비 현황 (${todayISO()})`,files:[file]});
      showFeedback("success","공유파일 생성 완료"); return;
    }
  }catch(error){ if(error?.name==="AbortError") return; }
  downloadBlob(file,filename); showFeedback("info","공유파일을 저장했습니다");
}

function loadSharedResourceFile(file){
  if(!file) return;
  const reader=new FileReader();
  reader.onload=async()=>{
    try{
      const data=JSON.parse(reader.result);
      if(data?.kind!=="victor-resource-share" || !Array.isArray(data.materials) || !Array.isArray(data.equipment)) throw new Error("형식 오류");
      await applySharedSnapshot(data,"받은 자료");
    }catch(error){ showFeedback("error","올바른 Victor 공유자료가 아닙니다"); }
  };
  reader.onerror=()=>showFeedback("error","공유자료를 읽지 못했습니다");
  reader.readAsText(file);
}

function readCloudShareConfig(){
  try{return JSON.parse(localStorage.getItem(CLOUD_SHARE_CONFIG_KEY)||"{}")||{};}catch(_){return {};}
}

function normalizeCloudUrl(url){
  return String(url||"")
    .trim()
    .replace(/\/rest\/v1\/?$/i,"")
    .replace(/\/+$/,"");
}

function cloudErrorMessage(error){
  const raw=String(error?.message||error||"");
  const message=raw.toLowerCase();
  if(error?.cloudKind==="offline")return "인터넷 연결이 끊겼습니다 · 기기의 저장자료는 유지됩니다";
  if(error?.cloudUncertain)return "전송 결과를 확인하지 못했습니다 · 최신 확인 후 다시 시도해주세요";
  if(error?.cloudKind==="timeout")return "연결 시간이 초과되었습니다 · 잠시 후 최신 확인을 눌러주세요";
  if(error?.cloudKind==="network")return "서버에 연결할 수 없습니다 · 인터넷 연결과 Supabase 프로젝트 상태를 확인해주세요";
  if(error?.cloudKind==="cancelled")return "연결 확인을 취소했습니다 · 기존 자료는 유지됩니다";
  const status=Number(error?.cloudStatus)||0;
  if(status===401)return "공유 연결 인증에 실패했습니다 · 관리자에게 연결 설정을 확인해주세요";
  if(status===403)return "공유 권한이 없습니다 · 관리자에게 확인해주세요";
  if(status===429)return "요청이 많습니다 · 잠시 후 최신 확인을 눌러주세요";
  if(status===408||status>=500)return "공유 서버가 준비 중이거나 일시적으로 응답하지 않습니다 · 잠시 후 다시 확인해주세요";
  if(status===404)return "공유 테이블 또는 연결 경로를 찾지 못했습니다 · 관리자 확인이 필요합니다";
  if(error?.cloudKind==="response")return "서버 응답을 확인하지 못했습니다 · 잠시 후 최신 확인을 눌러주세요";
  if(status)return "공유 요청을 처리하지 못했습니다 · 관리자에게 확인해주세요";
  if(message.includes("공유자료 형식"))return "클라우드 자료 형식이 맞지 않습니다. 다시 내 자료 올리기를 해주세요";
  if(message.includes("401")||message.includes("invalid api key")||message.includes("jwt"))return "키가 맞지 않습니다. Publishable key 전체를 다시 복사해주세요";
  if(message.includes("403")||message.includes("permission")||message.includes("row-level")||message.includes("rls"))return "RLS 정책을 확인해주세요";
  if(message.includes("404"))return "공유 테이블 또는 연결 경로를 찾지 못했습니다 · 관리자 확인이 필요합니다";
  if(message.includes("failed to fetch")||message.includes("network")||message.includes("cors"))return "서버에 연결할 수 없습니다 · 인터넷 연결과 Supabase 프로젝트 상태를 확인해주세요";
  if(/^\s*</.test(raw))return "공유 서버 응답을 확인하지 못했습니다 · 잠시 후 다시 확인해주세요";
  return raw ? `클라우드 오류: ${raw.slice(0,90)}` : "클라우드 요청에 실패했습니다";
}

function cloudRequestError(message,details={}){
  return Object.assign(new Error(message),details);
}

function cloudShareConfig(){
  const config=readCloudShareConfig();
  return {
    url:normalizeCloudUrl(config.url),
    key:String(config.key||"").trim(),
    siteId:String(config.siteId||"victor-main").trim()||"victor-main",
    title:String(config.title||"Victor 자원현황").trim()||"Victor 자원현황"
  };
}

function cloudReadConfig(){
  const saved=cloudShareConfig();
  return cloudShareReady(saved)?saved:{...DEFAULT_CLOUD_SHARE_CONFIG};
}

function cloudWriteReady(config=cloudShareConfig()){
  return cloudShareReady(config);
}

function cloudShareReady(config=cloudShareConfig()){return Boolean(config.url&&config.key&&config.siteId);}

function openCloudShareSettings(){
  const config=cloudReadConfig();
  openEntryModal(`${entryHeader("공유 연결 설정","연결값이 바뀌었을 때만 수정하세요")}
    <button class="btn secondary cloud-back" id="cloudSettingsBack" type="button">‹ 자원연계</button>
    <div class="form">
      <div class="callout">기본 공유 연결값은 앱에 들어 있어 바로 올리기·가져오기를 사용할 수 있습니다. 값이 바뀌었을 때만 수정하세요. Secret key는 절대 넣지 마세요.</div>
      <label>Supabase URL<input id="cloudShareUrl" inputmode="url" placeholder="https://xxxx.supabase.co" value="${esc(config.url)}"></label>
      <label>Publishable key<textarea id="cloudShareKey" placeholder="sb_publishable_...">${esc(config.key)}</textarea></label>
      <label>공유 ID(site_id)<input id="cloudShareSiteId" placeholder="victor-main" value="${esc(config.siteId)}"></label>
      <label>공유 제목<input id="cloudShareTitle" placeholder="Victor 자원현황" value="${esc(config.title)}"></label>
      <div class="entry-actions"><button class="btn gray" id="testCloudShare" type="button">연결만 확인</button><button class="btn primary" id="saveCloudShareSettings" type="button">설정 저장</button></div>
    </div>`);
  document.getElementById("saveCloudShareSettings")?.addEventListener("click",()=>saveCloudShareSettings(true));
  document.getElementById("testCloudShare")?.addEventListener("click",async()=>{const config=saveCloudShareSettings(false,true);if(config)await testCloudShareConnection(config);});
  bindCloudSettingsBack();
}

function saveCloudShareSettings(close=false,inspectOnly=false){
  const config={
    url:normalizeCloudUrl(document.getElementById("cloudShareUrl")?.value),
    key:String(document.getElementById("cloudShareKey")?.value||"").trim(),
    siteId:String(document.getElementById("cloudShareSiteId")?.value||"victor-main").trim()||"victor-main",
    title:String(document.getElementById("cloudShareTitle")?.value||"Victor 자원현황").trim()||"Victor 자원현황"
  };
  if(!config.url||!config.key){showFeedback("error","URL과 Publishable key를 입력해주세요");return false;}
  if(!/^https:\/\/.+\.supabase\.co$/i.test(config.url)){showFeedback("warning","Supabase URL 형식을 확인해주세요");return false;}
  if(inspectOnly)return config;
  try{localStorage.setItem(CLOUD_SHARE_CONFIG_KEY,JSON.stringify(config));}catch(error){showFeedback("error","설정을 저장하지 못했습니다");return false;}
  showFeedback("success","공유 연결 설정 저장 완료");
  if(close)closeEntryModal();
  return true;
}

function openUploadPinSettings(){
  const hasPin=Boolean(currentCloudUploadPinHash());
  openEntryModal(`${entryHeader("올리기 PIN 설정",hasPin?"기존 PIN 확인 후 변경합니다":"최초 1회 PIN을 등록합니다")}
    <button class="btn secondary cloud-back" id="cloudSettingsBack" type="button">‹ 자원연계</button>
    <div class="form">
      <div class="callout">PIN은 내 자료 올리기 실수 방지용입니다. 공유자료 가져오기는 PIN 없이 가능하고, PIN 설정은 다음 내 자료 올리기 때 다른 기기에도 공유됩니다.</div>
      ${hasPin?`<label>현재 PIN<input id="currentUploadPin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="현재 PIN 4자리"></label>`:""}
      <label>새 PIN<input id="newUploadPin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="숫자 4자리"></label>
      <label>새 PIN 확인<input id="newUploadPin2" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="한 번 더 입력"></label>
      <button class="btn primary" id="saveUploadPin" type="button">${hasPin?"PIN 변경":"PIN 등록"}</button>
      ${hasPin?`<button class="btn danger" id="clearUploadPin" type="button">PIN 해제</button>`:""}
    </div>`);
  bindPinNumberInput("currentUploadPin");
  bindPinNumberInput("newUploadPin");
  bindPinNumberInput("newUploadPin2");
  bindCloudSettingsBack();
  document.getElementById("saveUploadPin")?.addEventListener("click",async()=>{
    try{
      if(hasPin && !await verifyCloudUploadPin(document.getElementById("currentUploadPin")?.value||"")){showFeedback("error","현재 PIN이 맞지 않습니다");return;}
      const next=document.getElementById("newUploadPin")?.value||"";
      const next2=document.getElementById("newUploadPin2")?.value||"";
      if(next!==next2){showFeedback("error","새 PIN 확인이 다릅니다");return;}
      const hash=await hashUploadPin(next);
      const updatedAt=new Date().toISOString();
      saveCloudUploadPinHash(hash);
      saveCloudShareMeta({uploadPinHash:hash,uploadPinUpdatedAt:updatedAt});
      closeEntryModal();
      showFeedback("success",hasPin?"PIN 변경 완료 · 다음 올리기 때 공유됩니다":"PIN 등록 완료 · 이제 클라우드 올리기가 가능합니다");
    }catch(error){showFeedback("error",error.message || "PIN 설정을 확인해주세요");}
  });
  document.getElementById("clearUploadPin")?.addEventListener("click",async()=>{
    if(!await verifyCloudUploadPin(document.getElementById("currentUploadPin")?.value||"")){showFeedback("error","현재 PIN이 맞지 않습니다");return;}
    const updatedAt=new Date().toISOString();
    saveCloudUploadPinHash("");
    saveCloudShareMeta({uploadPinHash:"",uploadPinUpdatedAt:updatedAt});
    closeEntryModal();
    showFeedback("success","PIN 해제 완료 · 다음 올리기 때 공유됩니다");
  });
}

function bindCloudSettingsBack(){
  document.getElementById("cloudSettingsBack")?.addEventListener("click",async()=>{
    if(entryFormBaseline&&entryFormFingerprint()!==entryFormBaseline && !await askConfirm("작성 중 내용 있음","저장하지 않은 입력을 닫고 공유 화면으로 돌아갈까요?","돌아가기"))return;
    openCloudShareActions();
  });
}

function cloudDashboardHtml(latest=null,{loading=false,error="",checkedAt=""}={}){
  const meta=readCloudShareMeta();
  const config=cloudReadConfig();
  const lastSuccessfulShareCheck=scopedShareCheck(config);
  const localSnapshot=buildResourceSnapshot();
  const localSummary=snapshotSummary(localSnapshot);
  const cloudSummary=latest?snapshotSummary(latest):null;
  const safety=readCloudApplySafetyPoint();
  const undo=guardedPointStatus(safety);
  const status=loading?"클라우드 확인 중":error?"확인 실패":cloudStatusLabel(latest);
  const offline=typeof navigator!=="undefined"&&navigator.onLine===false;const statusTitle=offline?"오프라인":loading?"확인 중":error?"확인 실패":!latest?"공유자료 없음":status==="클라우드 자료가 최신"?"새 자료 있음":status==="내 자료가 최신"?"올리기 가능":status==="이미 최신"?"최신 상태":"확인 필요";
  const statusHint=loading?"최신 상태를 확인하고 있습니다":error?"최신 확인을 다시 눌러주세요":!latest?"내 자료를 올려 공유하세요":status==="클라우드 자료가 최신"?"가져오면 반영됩니다":status==="내 자료가 최신"?"올리면 공유됩니다":status==="이미 최신"?"할 작업 없음":"최신 확인을 눌러주세요";
  const compareFirst=!!latest&&!loading&&!error&&["양쪽 자료 변경","차이 확인 필요"].includes(status);
  const sendFirst=!loading&&!error&&(!latest||status==="내 자료가 최신");
  const cloudLabel=loading||error?"이전 확인자료":"공유자료";
  const cloudLine=cloudSummary?`자재 ${cloudSummary.materials}종 · 장비 ${cloudSummary.equipment}대`:(loading?"확인 중":error?"미확인":"자료 없음");
  const localLine=`자재 ${localSummary.materials}종 · 장비 ${localSummary.equipment}대`;
  const lastAction=meta.lastAppliedAt&&(!meta.lastUploadedAt||dateMs(meta.lastAppliedAt)>=dateMs(meta.lastUploadedAt))?`마지막 가져옴 ${fmtShareTime(meta.lastAppliedAt)}`:meta.lastUploadedAt?`마지막 올림 ${fmtShareTime(meta.lastUploadedAt)}`:"공유 기록 없음";
  return `${entryHeader("자원연계","자재·장비·보관장소")}
    <div class="form cloud-share-form ${loading||status==="이미 최신"?"share-idle":status==="클라우드 자료가 최신"?"share-receive":""}">
      <div class="share-status-card ${latest&&!loading&&!error?"ready":""}" role="status" aria-live="polite">
        <div class="share-status-label">${esc(config.title)}</div>
        <div class="share-status-title">${esc(offline?"오프라인 · 최신 여부 미확인":status==="이미 최신"?"✓ 이미 최신이에요":compareFirst?status:statusTitle)}</div>
        <div class="share-status-brief">${esc(compareFirst?"보내거나 받기 전에 변경 내용을 확인하세요.":statusHint)}</div>
        <div class="share-time-note">${esc(offline?"마지막 확인 "+(lastSuccessfulShareCheck?fmtShareTime(lastSuccessfulShareCheck):"미기록"):status==="이미 최신"&&checkedAt?"마지막 확인 "+fmtShareTime(checkedAt):lastAction)}</div>
        ${cloudSummary?`<div class="share-copy-version">공유본 기준 ${esc(fmtShareTime(latest.cloudRowVersion||cloudSummary.date))}</div>`:""}
      </div>
      ${error?`<div class="callout">${esc(error)}</div>`:""}
      <div class="share-local-save"><strong>${state.savedAt?"이 기기 저장됨":"이 기기 자료"}</strong><span>${state.savedAt?esc(fmtShareTime(state.savedAt)):"첫 저장 전"} · 자동 전송 안 함</span></div>
      ${compareFirst?'<button class="btn primary" id="cloudCompareNow" type="button">차이 확인</button>':""}
      <div class="cloud-main-actions">
        <button class="btn ${sendFirst||compareFirst?"secondary":"primary"}" id="cloudApplyNow" type="button" ${loading||error||!latest||status==="이미 최신"?"disabled":""}><span aria-hidden="true">↓</span><strong>공유자료 받기</strong><small>이 기기에 반영</small></button>
        <button class="btn ${sendFirst?"primary":"secondary"}" id="cloudUploadNow" type="button" ${loading||error||status==="이미 최신"?"disabled":""}><span aria-hidden="true">↑</span><strong>내 자료 보내기</strong><small>공유자료 변경</small></button>
      </div>
      <div class="cloud-sub-actions">
        <button class="btn gray" id="cloudRefreshNow" aria-label="공유본 최신 확인" type="button" ${loading?"disabled":""}>${loading?"확인 중…":"공유본 확인"}</button>
      </div>
      ${safety&&undo.allowed?'<button class="btn gray cloud-restore" id="cloudUndoNow" type="button">최근 가져오기 되돌리기</button>':""}
      <div class="row-sub share-scope-note">공유: 재고·장비·창고 메모·운용자료<br>이 기기에 유지: 등록 이력·개인 메모</div>
      <details class="cloud-detail-fold">
        <summary>자료 비교·관리</summary>
        <div class="share-mini-summary"><span><strong>내 자료</strong><small>${esc(localLine)}</small></span><span><strong>${esc(cloudSummary?cloudLabel:"공유자료")}</strong><small>${esc(cloudLine)}</small></span></div>
        <div class="share-detail-group"><h4>자료 기준시각</h4><div class="cloud-action-summary">
          <span><strong>내 자료</strong><br>${esc(fmtShareTime(latestLocalResourceAt() || localSnapshot.createdAt))}</span>
          <span><strong>공유 자료</strong><br>${esc(cloudSummary?fmtShareTime(cloudSummary.date):loading?"확인 중":error?"미확인":"자료 없음")}</span>
        </div></div><div class="share-detail-group"><h4>최근 공유 작업</h4><div class="cloud-action-summary">
          <span><strong>올림</strong><br>${esc(fmtShareTime(meta.lastUploadedAt))}</span>
          <span><strong>가져옴</strong><br>${esc(fmtShareTime(meta.lastAppliedAt))}</span>
          <span><strong>올린 기기</strong><br>${esc(cloudSummary?.device || meta.lastUploadedDeviceName || "기록 없음")}</span>
          <span><strong>적용 기기</strong><br>${esc(meta.lastAppliedDeviceName || "기록 없음")}</span>
        </div></div><div class="share-detail-group"><h4>관리</h4><div class="cloud-action-summary">
          <span><strong>PIN</strong><br>${currentCloudUploadPinHash()?"설정됨":"미설정"}</span>
          <span><strong>되돌리기</strong><br>${esc(undo.label)}${safety?.createdAt?`<br>${esc(fmtShareTime(safety.createdAt))}`:""}</span>
        </div></div>
        <div class="cloud-settings-actions"><button class="btn gray" id="cloudPinNow" type="button">PIN 설정</button><button class="btn gray" id="cloudSettingsNow" type="button">연결 설정</button></div>
        ${safety&&!undo.allowed?`<div class="row-sub">${esc(undo.reason)}</div>`:""}
      </details>
    </div>`;
}

function bindCloudDashboard(latest){
  document.getElementById("cloudCompareNow")?.addEventListener("click",()=>{
    if(!latest)return;
    const diff=compareSharedSnapshot(latest);
    if(modalConfirmResolver)return;
    askConfirm("공유본과 비교","받을 경우 · 현재 기기 → 공유본","자원연계로 돌아가기",false,[],{readOnly:true});
    const box=document.querySelector("#entryDialog .confirm-message");
    const row=line=>{
      const q=diff.quantities.get(line);
      return q?`<div class="share-diff-row"><span>${esc(q.name)}</span><span class="share-diff-value">${esc(q.before)} → <strong>${esc(q.after)} ${esc(q.unit)}</strong></span></div>`:`<div class="share-diff-row"><span>${esc(line)}</span></div>`;
    };
    const zeros=Array.from(diff.quantities).filter(([,q])=>q.before>0&&q.after===0).map(([line])=>line);if(zeros.length)box.insertAdjacentHTML("beforeend",`<div class="callout"><strong>0재고로 변경 · ${zeros.length}건</strong>${zeros.slice(0,3).map(row).join("")}</div>`);
    const lines=diff.materialDiffs;
    if(lines.length){
      const groups=new Map(),places=[...new Set([...warehouses,...(diff.next?.warehouses||[])])];for(const line of lines){const place=diff.quantities.get(line)?.warehouse||diff.diffPlaces.get(line)||places.find(w=>["창고 정보 변경 · ","보관장소 추가 · ","보관장소 제외 · ","운용자료 변경 · "].some(prefix=>line===prefix+w))||"공통·기타";if(!groups.has(place))groups.set(place,[]);groups.get(place).push(line);}
      box.insertAdjacentHTML("beforeend",`<div class="share-diff-list"><small>창고별로 확인해도 가져오기는 전체 자료에 적용됩니다.</small>${Array.from(groups,([place,items])=>`<details><summary>${esc(place)} · ${items.length}건</summary>${items.map(row).join("")}</details>`).join("")}</div>`);
    }else box.insertAdjacentHTML("beforeend",`<div class="share-diff-list">${lines.slice(0,3).map(row).join("")||"표시할 자원 변경 내역이 없습니다."}${lines.length>3?`<details><summary>나머지 ${lines.length-3}건 보기</summary>${lines.slice(3).map(row).join("")}</details>`:""}</div>`);
  });
  for(const [id,action] of [["cloudApplyNow",loadCloudShareSnapshot],["cloudUploadNow",uploadCloudShareSnapshot]]){
    const button=document.getElementById(id);
    button?.addEventListener("click",async()=>{
      if(button.disabled)return;
      const active=()=>document.getElementById(id)===button;
      const controls=[...button.closest(".cloud-share-form").querySelectorAll("button")].filter(el=>!el.disabled);
      const label=button.querySelector("strong"),original=label.textContent;
      controls.forEach(el=>el.disabled=true);label.textContent="공유본 확인 중…";
      try{if(await action(active)&&active())closeEntryModal();}
      finally{controls.forEach(el=>el.disabled=false);label.textContent=original;}
    });
  }
  document.getElementById("cloudUndoNow")?.addEventListener("click",()=>{closeEntryModal();restoreCloudApplySafetyPoint();});
  document.getElementById("cloudRefreshNow")?.addEventListener("click",()=>refreshCloudShareWithPopup());
  document.getElementById("cloudPinNow")?.addEventListener("click",()=>openUploadPinSettings());
  document.getElementById("cloudSettingsNow")?.addEventListener("click",()=>openCloudShareSettings());
}

function renderCloudDashboard(latest,options={},preserve=false){
  const dialog=document.getElementById("entryDialog");
  const scroll=preserve?dialog.scrollTop:0;
  const expanded=preserve&&Boolean(dialog.querySelector(".cloud-detail-fold")?.open);
  const focusId=preserve&&dialog.contains(document.activeElement)?document.activeElement.id:"";
  openEntryModal(cloudDashboardHtml(latest,options),{refresh:preserve&&!!dialog.querySelector(".cloud-share-form")});
  const fold=dialog.querySelector(".cloud-detail-fold");if(fold)fold.open=expanded;
  dialog.scrollTop=scroll;
  bindCloudDashboard(latest);
  const focused=focusId&&document.getElementById(focusId);if(focused&&!focused.disabled&&dialog.contains(focused))focused.focus({preventScroll:true});
}

function openCloudShareActions(force=false){
  return refreshCloudDashboard(false,false);
}

async function refreshCloudShareWithPopup(){
  return refreshCloudDashboard(true,true);
}

async function refreshCloudDashboard(notify=false,preserve=false){
  const requestId=++cloudDashboardRequestId;
  const known=cloudShareNotice?.snapshot||null;
  const refreshButton=preserve&&document.getElementById("cloudRefreshNow");
  if(refreshButton){refreshButton.disabled=true;refreshButton.textContent="확인 중…";}else renderCloudDashboard(known,{loading:true},preserve);
  const revision=entryModalRevision;
  const isCurrent=()=>requestId===cloudDashboardRequestId&&revision===entryModalRevision&&document.getElementById("entryModal").classList.contains("show")&&Boolean(document.getElementById("cloudApplyNow"));
  try{
    const cfg=cloudReadConfig(),canReuse=known?.cloudScope===JSON.stringify([cfg.url,cfg.siteId])&&known.cloudRowVersion;
    const head=canReuse?await cloudShareHead(cfg):null;
    const snapshot=canReuse&&!head?null:canReuse&&head.id===known.cloudRowId&&head.updated_at===known.cloudRowVersion?known:await fetchLatestCloudShareSnapshot();
    if(requestId!==cloudDashboardRequestId)return;
    if(JSON.stringify(cloudReadConfig())!==JSON.stringify(cfg))return;
    scopedShareCheck(cfg,new Date().toISOString());cloudShareNotice=snapshot?{kind:isCloudSnapshotNewer(snapshot)?"new":"same",summary:snapshotSummary(snapshot),snapshot}:null;
    if(!isCurrent())return;
    renderCloudDashboard(snapshot,{checkedAt:new Date().toISOString()},true);
    if(notify){const note=document.querySelector(".cloud-share-form .share-time-note");if(note)note.textContent="마지막 확인 "+localTimeNow()+(snapshot&&cloudStatusLabel(snapshot)==="이미 최신"?" · 내 자료와 같음":"");}
  }catch(error){
    if(!isCurrent())return;
    console.warn("[Victor] 공유 현황 확인 실패",error);
    renderCloudDashboard(known,{error:cloudErrorMessage(error)},true);
    if(notify)showFeedback("error","확인 실패 · 기존 자료는 유지됩니다");
  }
}

async function supabaseRest(path,options={}){
  const {cloudConfig,timeoutMs=15000,signal,...fetchOptions}=options;
  const config=cloudConfig || cloudShareConfig();
  if(!cloudShareReady(config))throw new Error("공유 연결 설정이 필요합니다");
  const method=String(fetchOptions.method||"GET").toUpperCase(),readOnly=method==="GET";
  // A single deadline covers both attempts and the backoff; writes are never replayed.
  const deadline=Date.now()+timeoutMs;
  const controller=new AbortController();let timedOut=false;
  let requestStarted=false;
  const abort=()=>controller.abort();if(signal?.aborted)abort();else signal?.addEventListener("abort",abort,{once:true});
  const timer=setTimeout(()=>{timedOut=true;controller.abort();},timeoutMs);
  const cancelled=()=>cloudRequestError(timedOut?"연결 시간이 초과되었습니다":"연결 확인을 취소했습니다",{cloudKind:timedOut?"timeout":"cancelled",cloudUncertain:!readOnly&&requestStarted});
  try{
    for(let attempt=0;attempt<2;attempt++){
      if(controller.signal.aborted)throw cancelled();
      if(navigator.onLine===false)throw cloudRequestError("인터넷 연결이 끊겼습니다",{cloudKind:"offline"});
      try{
        requestStarted=true;
        const response=await fetch(`${config.url}/rest/v1/${path}`,{...fetchOptions,...(readOnly?{cache:"no-store"}:{}),method,signal:controller.signal,headers:{apikey:config.key,...(fetchOptions.headers||{})}});
        const text=await response.text();
        if(controller.signal.aborted)throw cancelled();
        if(!response.ok){
          let body;try{body=JSON.parse(text);}catch(_){}
          const retryable=[408,429,500,502,503,504,520,521,522,523,524].includes(response.status);
          const retryAfter=response.headers?.get("Retry-After");
          const retryDelay=retryAfter?Math.max(600,/^\d+(\.\d+)?$/.test(retryAfter)?Number(retryAfter)*1000:Date.parse(retryAfter)-Date.now()):600;
          // Never expose an HTML gateway page or arbitrary server text in the UI/log.
          throw cloudRequestError(`Supabase ${response.status}`,{cloudKind:"http",cloudStatus:response.status,cloudCode:typeof body?.code==="string"?body.code:"",cloudRetryable:retryable,cloudRetryDelay:Number.isFinite(retryDelay)?retryDelay:600,cloudUncertain:!readOnly&&retryable});
        }
        if(response.status===204)return null;
        if(!text.trim())throw cloudRequestError("서버의 응답이 비어 있습니다",{cloudKind:"response",cloudUncertain:!readOnly});
        try{return JSON.parse(text);}catch(_){throw cloudRequestError("서버 응답 형식을 확인할 수 없습니다",{cloudKind:"response",cloudUncertain:!readOnly});}
      }catch(error){
        if(controller.signal.aborted)throw cancelled();
        const network=error?.name==="TypeError"||/failed to fetch|fetch failed|networkerror|network request failed|load failed/i.test(String(error?.message||""));
        const failure=network?cloudRequestError("서버에 연결할 수 없습니다",{cloudKind:navigator.onLine===false?"offline":"network",cloudRetryable:true,cloudUncertain:!readOnly}):error;
        if(!readOnly||attempt>0||navigator.onLine===false||!(network||failure.cloudRetryable))throw failure;
        const retryDelay=failure.cloudRetryDelay||600;
        if(retryDelay>=deadline-Date.now())throw failure;
        // Backoff is cancellable, including while the shared request deadline expires.
        await new Promise((resolve,reject)=>{
          if(controller.signal.aborted){reject(cancelled());return;}
          const onAbort=()=>{clearTimeout(delay);reject(cancelled());};
          const delay=setTimeout(()=>{controller.signal.removeEventListener("abort",onAbort);resolve();},retryDelay);
          controller.signal.addEventListener("abort",onAbort,{once:true});
        });
      }
    }
  }catch(error){
    if(controller.signal.aborted)throw cancelled();
    throw error;
  }finally{clearTimeout(timer);signal?.removeEventListener("abort",abort);}
}

async function testCloudShareConnection(config=cloudShareConfig()){
  try{const head=await cloudShareHead(config);showFeedback("success",head?"읽기 연결됨 · 공유자료 있음":"읽기 연결됨 · 아직 첫 공유 전");}
  catch(error){console.warn("[Victor] Supabase 연결 실패",error);showFeedback("error",cloudErrorMessage(error));}
}

async function firstShareRowId(site){const bytes=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode("victor-share:"+site)));bytes[6]=(bytes[6]&15)|80;bytes[8]=(bytes[8]&63)|128;const h=Array.from(bytes.slice(0,16),b=>b.toString(16).padStart(2,"0")).join("");return [h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join("-");}
async function cloudShareHead(config){
  const rows=await supabaseRest(`resource_snapshots?select=id,updated_at&site_id=eq.${encodeURIComponent(config.siteId)}&snapshot->>kind=eq.victor-resource-share&order=updated_at.desc.nullslast,created_at.desc.nullslast,id.desc&limit=1`,{cloudConfig:config});
  if(!Array.isArray(rows))throw new Error("공유자료 형식 오류");
  return rows[0]||null;
}

async function fetchLatestCloudShareSnapshot(){
  const config=cloudReadConfig();
  const rows=await supabaseRest(`resource_snapshots?select=*&site_id=eq.${encodeURIComponent(config.siteId)}&snapshot->>kind=eq.victor-resource-share&order=updated_at.desc.nullslast,created_at.desc.nullslast,id.desc&limit=1`,{cloudConfig:config});
  if(!rows?.length) return null;
  const candidates=rows
    .filter(item=>String(item?.site_id||"")===config.siteId && item?.snapshot?.kind==="victor-resource-share")
    .sort((a,b)=>dateMs(b.updated_at||b.created_at)-dateMs(a.updated_at||a.created_at));
  const row=candidates[0];
  if(!row)throw new Error(`공유자료 형식 오류 · 받은 자료 ${rows.length}건`);
  const snapshot=row.snapshot || {};
  return {
    ...snapshot,
    materials:Array.isArray(snapshot.materials)?snapshot.materials:[],
    equipment:Array.isArray(snapshot.equipment)?snapshot.equipment:[],
    title:row.title||snapshot.title,
    cloudScope:JSON.stringify([config.url,config.siteId]),
    cloudRowId:typeof row.id==="string"?row.id:"",
    cloudRowVersion:row.updated_at??null,
    createdAt:snapshot.createdAt||row.updated_at||row.created_at,
    cloudUpdatedAt:row.updated_at||row.created_at
  };
}

function isCloudSnapshotNewer(snapshot){
  const meta=readCloudShareMeta();
  const incoming=dateMs(snapshot?.cloudUpdatedAt || snapshot?.cloudSharedAt || snapshot?.createdAt);
  const applied=dateMs(meta.lastAppliedCloudAt);
  const uploaded=dateMs(meta.lastUploadedAt);
  const known=Math.max(applied||0,uploaded||0);
  return Number.isFinite(incoming) && incoming > known + 1000;
}

async function checkCloudShareNotice({force=false,notify=false,silent=false}={}){
  const now=Date.now();
  if(cloudShareCheckInFlight || (!force && now-lastCloudShareCheckAt<120000)) return;
  cloudShareCheckInFlight=true;
  lastCloudShareCheckAt=now;
  try{
    const checkedConfig=cloudReadConfig();
    const snapshot=await fetchLatestCloudShareSnapshot();
    if(JSON.stringify(checkedConfig)!==JSON.stringify(cloudReadConfig()))return;
    scopedShareCheck(checkedConfig,new Date().toISOString());
    if(!snapshot){cloudShareNotice=null;if(notify)showFeedback("info","공유자료 없음");return;}
    const summary=snapshotSummary(snapshot);
    const kind=isCloudSnapshotNewer(snapshot) ? "new" : "same";
    cloudShareNotice={kind,summary,snapshot};
    if(notify) showFeedback(kind==="new"?"info":"success",kind==="new"?"새 공유자료 있음":"이미 최신");
    // The notice is read by the share screen; never rebuild an actively edited home search.
  }catch(error){
    console.warn("[Victor] 클라우드 공유 확인 실패",error);
    if(!silent) showFeedback("error",cloudErrorMessage(error));
  }finally{
    cloudShareCheckInFlight=false;
  }
}

async function uploadCloudShareSnapshot(active){return runWorkflow("cloud-upload",()=>performUploadCloudShareSnapshot(active));}
async function performUploadCloudShareSnapshot(active=()=>true){
  closeMenu();
  const config=cloudReadConfig();
  if(!cloudShareReady(config)){openCloudShareSettings();showFeedback("info","클라우드 설정을 확인해주세요");return;}
  try{
    if(!currentCloudUploadPinHash()){
      const synced=await syncCloudUploadPinFromLatest();
      if(!active())return;
      if(synced) showFeedback("info","클라우드 PIN 설정을 불러왔습니다");
    }
    if(!currentCloudUploadPinHash()){
      openUploadPinSettings();
      showFeedback("info","먼저 올리기 PIN을 설정해주세요");
      return;
    }
    const sourceState=JSON.stringify(state),sourceDisk=localStorage.getItem(KEY),sourceConfig=JSON.stringify(config);
    const sourceUnchanged=()=>sourceState===JSON.stringify(state)&&sourceDisk===localStorage.getItem(KEY)&&sourceConfig===JSON.stringify(cloudReadConfig());
    const snapshot=buildResourceSnapshot();validateSharedSnapshot(snapshot);
    snapshot.cloudSharedAt=new Date().toISOString();
    snapshot.cloudUploadedBy=victorDeviceLabel();
    snapshot.cloudUploadedDeviceId=victorDeviceId();
    if(snapshotTotalQuantity(snapshot)===0){
      showFeedback("error","총 보관량이 0이라 내 자료 올리기를 막았습니다");
      return;
    }
    // No write without a successful read: never overwrite an unknown remote state.
    const latest=await fetchLatestCloudShareSnapshot();
    if(!active())return;
    const warnings=uploadWarningLines(snapshot,latest);
    if(!await askConfirm(warnings.length?"변경사항 확인":"내 자료 보내기",uploadPreviewText(snapshot,latest),"확인 후 PIN 입력",!!warnings.length))return;
    const pin=await requestUploadPin();
    if(pin===null)return;
    if(!await verifyCloudUploadPin(pin)){showFeedback("error","PIN이 맞지 않습니다");return;}
    if(!sourceUnchanged()){showFeedback("warning","확인 중 내 자료나 연결 설정이 바뀌었습니다 · 다시 올려주세요");return;}
    const current=await fetchLatestCloudShareSnapshot();
    if(!active())return;
    if(JSON.stringify(current)!==JSON.stringify(latest)){showFeedback("warning","다른 기기의 공유자료가 바뀌었습니다 · 보내지 않았습니다");if(current&&typeof document!=="undefined"&&document.getElementById("cloudUploadNow")){renderCloudDashboard(current,{},true);const diff=compareSharedSnapshot(current);await askConfirm("바뀐 공유본 비교",shareApplyPreviewText(current,diff),"확인",false,diff.materialDiffs);}return;}
    const payload={site_id:config.siteId,title:config.title,snapshot,updated_at:new Date().toISOString()};
    const existing=await supabaseRest(`resource_snapshots?select=id,updated_at&site_id=eq.${encodeURIComponent(config.siteId)}&snapshot->>kind=eq.victor-resource-share&order=updated_at.desc.nullslast,created_at.desc.nullslast,id.desc&limit=1`,{cloudConfig:config});
    if(!active())return;
    if(!sourceUnchanged()){showFeedback("warning","확인 중 내 자료가 바뀌었습니다 · 다시 올려주세요");return;}
    let written;
    if(!current && existing?.length)throw new Error("다른 기기에서 첫 공유자료를 올렸습니다 · 다시 비교해주세요");
    snapshot.transferId=uid();
    try{
    if(existing?.[0]?.id){
      const row=existing[0],version=row.updated_at??null,expected=current&&Object.prototype.hasOwnProperty.call(current,"cloudRowVersion")?current.cloudRowVersion:current?.cloudUpdatedAt;
      if(current?.cloudRowId&&(current.cloudRowId!==row.id||expected!==version))throw new Error("다른 기기의 공유자료가 바뀌었습니다 · 최신 자료 확인 후 다시 올려주세요");
      const condition=version===null?"is.null":`eq.${encodeURIComponent(version)}`;
      // Even equal-millisecond/device-skewed clocks must produce a different row version.
      payload.updated_at=new Date((Date.now()===dateMs(version)?dateMs(version)+1:Date.now())).toISOString();
      written=await supabaseRest(`resource_snapshots?id=eq.${encodeURIComponent(row.id)}&updated_at=${condition}`,{cloudConfig:config,method:"PATCH",headers:{"Content-Type":"application/json","Prefer":"return=representation"},body:JSON.stringify(payload)});
      if(!Array.isArray(written)||written.length!==1||written[0].id!==row.id)throw new Error("공유자료 변경 또는 전송 결과 미확인 · 최신 자료를 다시 확인해주세요");
    }else{
      if(current)throw new Error("공유자료가 바뀌었습니다 · 최신 자료를 다시 확인해주세요");
      payload.id=await firstShareRowId(config.siteId);
      written=await supabaseRest("resource_snapshots",{cloudConfig:config,method:"POST",headers:{"Content-Type":"application/json","Prefer":"return=representation"},body:JSON.stringify(payload)});
      if(!Array.isArray(written)||written.length!==1||!written[0].id)throw new Error("전송 결과 미확인 · 최신 자료를 다시 확인해주세요");
    }
    }catch(error){
      if(!error.cloudUncertain && !String(error.message).includes("결과 미확인"))throw error;
      const confirmed=await fetchLatestCloudShareSnapshot().catch(()=>null);
      if(confirmed?.transferId!==snapshot.transferId)throw error;
      written=[{id:confirmed.cloudRowId,updated_at:confirmed.cloudUpdatedAt}];
    }
    const uploadedAt=written[0].updated_at||payload.updated_at;
    snapshot.cloudSharedAt=uploadedAt;snapshot.cloudUpdatedAt=uploadedAt;
    Object.assign(snapshot,{cloudScope:JSON.stringify([config.url,config.siteId]),cloudRowId:written[0].id,cloudRowVersion:uploadedAt});
    const savedLocally=saveCloudShareMeta({shareBase:shareBaseline(snapshot,snapshot.resourceState),lastUploadedAt:uploadedAt,lastUploadedSiteId:config.siteId,lastUploadedDeviceName:victorDeviceLabel()});
    cloudShareNotice={kind:"same",summary:snapshotSummary(snapshot),snapshot};
    if(savedLocally===false)showFeedback("warning","전송 완료 · 이 기기 상태 기록 실패 · 다시 보내지 말고 공유본을 확인해주세요");
    else showFeedback("success","클라우드에 올렸습니다 · 다른 기기에서 바로 적용 가능");
    if(page==="home") renderHome();
    return true;
  }catch(error){console.warn("[Victor] 클라우드 공유 업로드 실패",error);showFeedback("error",cloudErrorMessage(error));}
}

async function loadCloudShareSnapshot(active=()=>true){
  closeMenu();
  try{
    const sharedSnapshot=await fetchLatestCloudShareSnapshot();
    if(!active())return;
    if(!sharedSnapshot){showFeedback("info","아직 클라우드 공유자료가 없습니다");return;}
    return await applySharedSnapshot(sharedSnapshot,"클라우드 공유자료");
  }catch(error){console.warn("[Victor] 클라우드 공유 조회 실패",error);showFeedback("error",cloudErrorMessage(error));}
}

async function refreshVictorAppCache(){
  closeMenu();
  if(!navigator.onLine){showFeedback("info","오프라인입니다 · 기존 앱과 저장자료를 유지합니다");return;}
  return protectNavigation(async()=>{if(!createSafetyPoint("앱 새로고침 전",state)){showFeedback("error","자료를 보관하지 못해 새로고침을 보류했습니다");return;}await checkAppUpdate();if(!currentUpdateRegistration?.waiting&&!currentUpdateRegistration?.installing)location.reload();});
}

let inputViewportFrame=0,inputViewportBaselineHeight=0,inputViewportBaselineWidth=0;
function inputViewportMetrics({focused=false,touch=false,layoutHeight=0,height=0,top=0,baseline=0,scale=1}={}){
  const reference=Math.max(layoutHeight,baseline,height),lost=Math.max(0,reference-height-top);
  const keyboardOpen=Boolean(focused&&touch&&scale<=1.01&&lost>Math.max(90,reference*.15));
  return {keyboardOpen,space:keyboardOpen?lost:0};
}
function updateInputViewport(){
  const viewport=window.visualViewport;
  const height=viewport?.height || window.innerHeight;
  const top=viewport?.offsetTop || 0;
  const root=document.documentElement;
  root.style.setProperty("--input-viewport-height",height+"px");
  root.style.setProperty("--input-viewport-top",top+"px");
  const focused=document.activeElement?.matches?.("input,textarea,select");
  const width=window.innerWidth;
  if(!focused||Math.abs(width-inputViewportBaselineWidth)>80){inputViewportBaselineHeight=window.innerHeight;inputViewportBaselineWidth=width;}
  const metrics=inputViewportMetrics({focused,touch:!window.matchMedia?.("(hover: hover) and (pointer: fine)")?.matches,layoutHeight:window.innerHeight,height,top,baseline:inputViewportBaselineHeight,scale:viewport?.scale||1});
  root.classList.toggle("input-focused",Boolean(focused));document.body.classList.toggle("keyboard-open",metrics.keyboardOpen);
  const done=document.getElementById("numericInputDone");if(done)done.hidden=!needsNumericDone();
  root.style.setProperty("--keyboard-space",metrics.space+"px");
}
function ensureInputVisible(){
  const input=document.activeElement;
  if(!input?.matches?.("input,textarea,select"))return;
  const viewport=window.visualViewport;
  const top=(viewport?.offsetTop||0)+12,bottom=(viewport?.offsetTop||0)+(viewport?.height||window.innerHeight)-(document.getElementById("numericInputDone")?.hidden===false?64:16);
  const dialog=input.closest(".dialog");
  const bounds=input.getBoundingClientRect();
  const containerBounds=dialog?.getBoundingClientRect();
  const visibleTop=Math.max(top,containerBounds?containerBounds.top+12:top);
  let visibleBottom=Math.min(bottom,containerBounds?containerBounds.bottom-12:bottom);
  const surface=dialog||view;
  for(const action of surface.querySelectorAll(".sticky-action,.sticky-save,.entry-actions,#saveRecord")){
    if(action.contains(input))continue;
    const style=getComputedStyle(action),box=action.getBoundingClientRect();
    if(["sticky","fixed"].includes(style.position)&&box.height&&box.top>visibleTop&&box.top<visibleBottom&&box.right>bounds.left&&box.left<bounds.right)visibleBottom=Math.min(visibleBottom,box.top-12);
  }
  const delta=bounds.bottom>visibleBottom?Math.min(bounds.bottom-visibleBottom,bounds.top-visibleTop):bounds.top<visibleTop?bounds.top-visibleTop:0;
  if(Math.abs(delta)>1){
    if(dialog)dialog.scrollTop+=delta;
    else window.scrollBy({top:delta,behavior:"instant"});
  }
}
function scheduleInputVisibility(){
  cancelAnimationFrame(inputViewportFrame);
  inputViewportFrame=requestAnimationFrame(()=>{updateInputViewport();ensureInputVisible();});
}
function bindInputViewport(){
  updateInputViewport();
  window.visualViewport?.addEventListener("resize",scheduleInputVisibility);
  window.visualViewport?.addEventListener("scroll",updateInputViewport);
  window.addEventListener("resize",scheduleInputVisibility);
  document.addEventListener("focusin",()=>{scheduleInputVisibility();setTimeout(scheduleInputVisibility,300);});
  document.addEventListener("input",event=>{if(event.target?.matches?.("textarea"))scheduleInputVisibility();});
  document.addEventListener("change",event=>{
    if(event.target?.matches?.("#recWarehouse,#pendingWarehouse,#pendingFlow,select[data-name],select[data-equipment-name],select[id^=pendingName],select[id^=pendingItemWarehouse],select[id^=pendingEquipment],#registerMaterialName,#registerEquipmentName"))refreshResourceLocations();
  });
}
function materialLocationLabel(item,warehouse){
  return `${placeLabel(warehouse)} · ${item.name} · ${Number(state.stock[warehouse]?.[item.name]||0)}${item.unit||""}`;
}
function refreshPendingMaterialRow(select){
  const index=Number(select.id.replace("pendingName","")),item=itemOf(select.value),place=document.getElementById(`pendingItemWarehouse${index}`),input=document.getElementById(`pendingQty${index}`);
  const selected=place?.value||"",unit=item?.unit||"";
  Array.from(select.options).forEach(option=>{const material=itemOf(option.value);if(material)option.textContent=`${material.name}${material.archived?" · 보관 처리":""}`;});
  if(place){place.innerHTML=(selected&&!warehouses.includes(selected)?`<option value="${esc(selected)}">${esc(selected)} · 목록에 없음</option>`:"")+`<option value="">보관장소를 선택해주세요</option>`+warehouses.map(name=>`<option value="${esc(name)}">${esc(name)}${item?` · ${Number(state.stock[name]?.[item.name]||0)}${esc(unit)}`:""}</option>`).join("");place.value=selected;}
  if(input){input.step=integerUnit(unit)?"1":"any";input.inputMode=integerUnit(unit)?"numeric":"decimal";}
  const label=document.querySelector(`[data-pending-quantity-label="${index}"]`);
  if(label)label.textContent=`${pendingAmountLabel()}${unit?` (${unit})`:""}`;
  const container=select.closest("label");if(!container)return;
  let hint=container.querySelector(".resource-location");
  if(!item){hint?.remove();return;}
  if(!hint){hint=document.createElement("span");hint.className="resource-location";container.append(hint);}
  hint.textContent=selected?`${selected} · 현재 ${qtyText(state.stock[selected]?.[item.name]||0,unit)}`:"보관장소를 선택해주세요";
}
function refreshResourceLocations(){
  queueMicrotask(()=>enhanceResourceSelects());
  scheduleInputVisibility();
  document.querySelectorAll('select[data-name],select[data-equipment-name],select[id^="pendingName"],select[id^="pendingEquipment"],#registerMaterialName,#registerEquipmentName,#existingMaterialName,#existingEquipmentName').forEach(select=>{
    if(/^pendingName\d+$/.test(select.id)){refreshPendingMaterialRow(select);return;}
    const equipment=select.matches('select[data-equipment-name],select[id^="pendingEquipment"],#registerEquipmentName,#existingEquipmentName');
    const inlineMaterial=page==="register"&&select.matches('select[data-name]');
    const item=equipment?state.equipment.find(row=>row.id===select.value):itemOf(select.value);
    if(!item)return;
    const index=select.matches('[data-name]')?Number(select.dataset.name):Number(select.id.replace("pendingName",""));
    const perItem=select.matches('[data-name]')?draftItems[index]?.warehouse:document.getElementById(`pendingItemWarehouse${index}`)?.value;
    const warehouse=equipment?item.place:(select.id==="existingMaterialName"?selectedWarehouse:perItem||document.getElementById(select.id.startsWith("pending")?"pendingWarehouse":"recWarehouse")?.value||"");
    if(!equipment)Array.from(select.options).forEach(option=>{
      const material=itemOf(option.value);
      if(material)option.textContent=inlineMaterial||select.id==="existingMaterialName"?`${material.name}${material.archived?" · 보관 처리":""}`:materialLocationLabel(material,warehouse);
    });
    const pendingGear=/^pendingEquipment\d+$/.test(select.id);
    if(pendingGear){const amountLabel=select.closest(".item-box")?.querySelector("label:nth-of-type(2)");if(amountLabel&&amountLabel.firstChild?.nodeType===3)amountLabel.firstChild.textContent=`${pendingAmountLabel()} (대)`;}
    const text=equipment?(pendingGear?`${warehouse||"보관 미지정"} · 보유 ${Number(item.qty??0)}대`:`${item.name} · 저장위치: ${warehouse||"미지정"} · 등록 ${Number(item.qty??0)}대`):`${item.name} · ${warehouse?"저장위치: "+warehouse+" · 현재 "+Number(state.stock[warehouse]?.[item.name]||0)+(item.unit||""):"저장위치 미지정"}`;
    const label=select.closest("label");
    if(!label)return;
    // Inline registration already has a per-item warehouse and current-stock row.
    if(inlineMaterial){label.querySelector(".resource-location")?.remove();return;}
    let hint=label.querySelector(".resource-location");
    if(!hint){hint=document.createElement("span");hint.className="resource-location";label.append(hint);}
    hint.textContent=select.id==="existingEquipmentName"?equipmentAvailabilityText(item):text;
    if(equipment&&registerMode==="normal"&&registerFlow==="이송"&&select.matches("[data-equipment-name]")&&warehouse!==document.getElementById("recWarehouse")?.value){
      hint.textContent+=" · 출발 보관의 장비로 다시 선택해주세요";
    }
  });
}

function bindGlobal(){
  bindInputViewport();
  bindDetailPolish();
  document.addEventListener("touchstart",event=>{
    lockedTouchY = event.touches?.[0]?.clientY || 0;
    pageTouchY = lockedTouchY;
  },{passive:true});
  document.addEventListener("touchmove",preventPageRubberBand,{passive:false});
  document.addEventListener("touchmove",preventLockedBackgroundScroll,{passive:false});
  document.addEventListener("focusin",event=>{
    const input=event.target;
    if(input?.matches?.('input[type="number"]')&&Number(input.value)===0)input.value="";
    if(input?.matches?.("input, textarea, select")){
      lastInputFocusAt = Date.now();
      document.documentElement.classList.add("input-focused");
      scheduleInputVisibility();
    }
  });
  document.addEventListener("focusout",event=>{
    if(event.target?.matches?.("input, textarea, select"))setTimeout(()=>{
      if(document.activeElement?.matches?.("input, textarea, select"))return;
      document.documentElement.classList.remove("input-focused");
      document.body.classList.remove("keyboard-open");
      updateInputViewport();
    },120);
  });
  document.querySelectorAll(".nav").forEach(b => b.addEventListener("click", () => setPage(b.dataset.page,{resume:true})));

  document.getElementById("moreBtn")?.addEventListener("click", () => {if(page==="home"){menuReturn=null;setPage("menu",{resume:true});}});

  document.addEventListener("click", e => {
    const menu = document.getElementById("moreMenu");
    const btn = document.getElementById("moreBtn");
    if(e.target === menu || (!menu.contains(e.target) && !btn.contains(e.target))) closeMenu();
  });

  const menu = document.getElementById("moreMenu");
  const menuSheet = menu?.querySelector(".menu-sheet");
  let menuDragStartY = 0;
  let menuDragDistance = 0;
  let menuDragging = false;
  let menuPotentialDrag = false;
  menuSheet?.addEventListener("touchstart", event => {
    if(!menu.classList.contains("show")) return;
    menuPotentialDrag = menuSheet.scrollTop <= 0;
    menuDragging = false;
    menuDragStartY = event.touches[0].clientY;
    menuDragDistance = 0;
  }, {passive:true});
  menuSheet?.addEventListener("touchmove", event => {
    if(!menuPotentialDrag) return;
    const distance = event.touches[0].clientY - menuDragStartY;
    if(distance <= 0 || menuSheet.scrollTop > 0) return;
    if(distance < 7 && !menuDragging) return;
    event.preventDefault();
    menuDragging = true;
    menuDragDistance = Math.max(0, distance);
    menuSheet.classList.add("dragging");
    if(menuDragDistance > 0){
      menuSheet.style.transform = `translateY(${menuDragDistance}px)`;
    }
  }, {passive:false});
  menuSheet?.addEventListener("touchend", () => {
    if(!menuPotentialDrag) return;
    menuPotentialDrag = false;
    if(!menuDragging) return;
    menuDragging = false;
    menuSheet.classList.remove("dragging");
    if(menuDragDistance > 74) closeMenu();
    else resetMenuMotion();
  }, {passive:true});

  document.getElementById("backupBtn")?.addEventListener("click", () => { closeMenu(); backup(); });
  updateBackupLabel();
  document.getElementById("restoreBtn")?.addEventListener("click", () => { closeMenu(); document.getElementById("restoreFile").click(); });
  document.getElementById("restoreFile")?.addEventListener("change", e => { if(e.target.files[0]) restoreFile(e.target.files[0]); });
  document.getElementById("shareResourcesBtn")?.addEventListener("click",()=>{closeMenu();shareResourceSnapshot();});
  document.getElementById("openSharedResourcesBtn")?.addEventListener("click",()=>{closeMenu();const input=document.getElementById("sharedResourceFile");input.value="";input.click();});
  document.getElementById("cloudShareMenuBtn")?.addEventListener("click",()=>{closeMenu();openCloudShareActions();});
  document.getElementById("techniqueMenuBtn")?.addEventListener("click",()=>{closeMenu();setPage("technique");});
  document.getElementById("sharedResourceFile")?.addEventListener("change",event=>{const file=event.target.files?.[0];if(file)loadSharedResourceFile(file);});
  document.getElementById("resetBtn")?.addEventListener("click", () => { closeMenu(); resetAll(); });
  document.getElementById("trashBtn")?.addEventListener("click",openTrash);
  document.getElementById("bulkUndoBtn")?.addEventListener("click",restoreBulkSafetyPoint);
  document.getElementById("surveyUndoBtn")?.addEventListener("click",()=>{closeMenu();undoLastSurvey();});
  document.getElementById("fastSurveyMenuBtn")?.addEventListener("click",()=>{closeMenu();state.survey?.active?enterFastSurvey():openFastSurveySetup();});
  document.getElementById("themeSettingsBtn")?.addEventListener("click",()=>{closeMenu();openThemeSettings();});
  document.getElementById("appInfoBtn")?.addEventListener("click", () => {
    closeMenu();
    openAppInfoModal();
  });
  document.getElementById("refreshAppBtn")?.addEventListener("click",refreshVictorAppCache);
  document.getElementById("closeAppInfo")?.addEventListener("click", closeAppInfoModal);
  document.getElementById("appInfoModal")?.addEventListener("click", event => {
    if(event.target.id === "appInfoModal") closeAppInfoModal();
  });
  bindAppInfoDrag();
  document.getElementById("entryModal")?.addEventListener("click", event => {
    if(event.target.id === "entryModal") requestEntryClose();
  });

  window.addEventListener("popstate",event=>{
    const target=event.state||{page:"home"},approved=approvedBackTarget;
    approvedBackTarget=null;
    if(document.getElementById("entryModal").classList.contains("show")){pushNavigationState(currentNavigationState());requestEntryClose();return;}
    captureRegisterDraft();
    if(approved&&approved.depth===target.depth&&approved.page===target.page&&approved.fromDepth===navigationDepth){restoreNavigation(target);return;}
    if(pendingFormDirty()||(page==="register"&&isMeaningfulRegisterDraft(registerFormDraft))){pushNavigationState(currentNavigationState());protectNavigation(()=>restoreNavigation(target));}
    else restoreNavigation(target);
  });

  let lastTouchEnd = 0;
  document.addEventListener("touchend", e => {
    const now = Date.now();
    if(now - lastTouchEnd <= 300) e.preventDefault();
    lastTouchEnd = now;
  }, {passive:false});
  document.addEventListener("dragstart", event => event.preventDefault());
}

function openThemeSettings(){
  const current=readThemeMode();
  openEntryModal(`${entryHeader("화면 설정","부드럽고 빠르게 보기 좋게 조정합니다")}
    <div class="form">
      <label>화면 모드<select id="themeModeSelect">
        <option value="light" ${current==="light"?"selected":""}>밝게</option>
        <option value="dark" ${current==="dark"?"selected":""}>어둡게</option>
        <option value="system" ${current==="system"?"selected":""}>기기 설정 따라가기</option>
        <option value="auto" ${current==="auto"?"selected":""}>야간 자동 전환</option>
      </select></label>
      <div class="callout">야간 자동은 18시부터 06시까지 어두운 화면으로 전환합니다. 기본값은 현장 시인성을 위해 밝게입니다.</div>
      <button class="btn primary" id="saveThemeMode" type="button">저장</button>
    </div>`);
  document.getElementById("saveThemeMode")?.addEventListener("click",()=>{
    saveThemeMode(document.getElementById("themeModeSelect")?.value || "light");
    closeEntryModal();
  });
}

function openAppInfoModal(){
  const modal=document.getElementById("appInfoModal");
  if(!modal)return;
  cancelMenuDismissal();
  const chip=modal.querySelector(".version-chip");if(chip)chip.textContent=`${VERSION} · ${APP_BUILD} · 저장형식 ${SCHEMA_VERSION}`;
  clearTimeout(appInfoCloseTimer);
  modal.classList.remove("closing");
  lockPageScroll("appInfo");
  modal.classList.add("show");
}

function closeAppInfoModal(){
  const modal=document.getElementById("appInfoModal");
  if(!modal)return;
  resetAppInfoMotion();
  if(modal.classList.contains("show")){
    clearTimeout(appInfoCloseTimer);
    modal.classList.add("closing");
    modal.classList.remove("show");
    appInfoCloseTimer=setTimeout(()=>{modal.classList.remove("closing");unlockPageScroll("appInfo");},window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches?0:300);
  }else{
    unlockPageScroll("appInfo");
  }
}

function bindAppInfoDrag(){
  const modal=document.getElementById("appInfoModal");
  const dialog=modal?.querySelector(".dialog");
  if(!modal||!dialog||dialog.dataset.dragBound==="1")return;
  dialog.dataset.dragBound="1";
  bindPullToDismiss(dialog,{enabled:()=>modal.classList.contains("show"),dismiss:closeAppInfoModal});
}

function resetAppInfoMotion(){
  const modal=document.getElementById("appInfoModal");
  const dialog=modal?.querySelector(".dialog");
  if(dialog){
    surfaceAnimations.get(dialog)?.cancel();
    dialog.classList.remove("dragging");
    dialog.style.transform="";
  }
  if(modal)modal.style.backgroundColor="";
}

function openMenu(push=true){
  const menu=document.getElementById("moreMenu");
  if(!menu) return;
  updateUndoAvailability();
  clearTimeout(menuCloseTimer);
  menu.classList.remove("closing");
  if(menu.classList.contains("show")) return;
  lockMenuBackground();
  requestAnimationFrame(()=>menu.classList.add("show"));
  if(push && !restoringNavigation){
    menuHistoryOpen=true;
    pushNavigationState(currentNavigationState({menu:true}));
  }
}

function closeMenu(fromPop=false){
  const menu=document.getElementById("moreMenu");
  resetMenuMotion();
  if(menu && menu.classList.contains("show")){
    clearTimeout(menuCloseTimer);
    menu.classList.add("closing");
    menu.classList.remove("show");
    menuCloseTimer=setTimeout(()=>{
      menu.classList.remove("closing");
      unlockMenuBackground();
    },340);
  }else{
    unlockMenuBackground();
  }
  menuHistoryOpen=false;
}

function lockMenuBackground(){
  lockPageScroll("menu");
}

function unlockMenuBackground(){
  unlockPageScroll("menu");
}

function lockPageScroll(reason="app"){
  if(reason) scrollLockReasons.add(reason);
  if(document.body.classList.contains("menu-open")) return;
  lockedMenuScrollY = window.scrollY || document.documentElement.scrollTop || 0;
  document.body.style.top = `-${lockedMenuScrollY}px`;
  document.documentElement.classList.add("scroll-locked");
  document.body.classList.add("menu-open");
}

function unlockPageScroll(reason="app"){
  if(reason) scrollLockReasons.delete(reason);
  if(scrollLockReasons.size) return;
  if(!document.body.classList.contains("menu-open")) return;
  document.body.classList.remove("menu-open");
  document.documentElement.classList.remove("scroll-locked");
  document.body.style.top = "";
  window.scrollTo(0, lockedMenuScrollY || 0);
  lockedMenuScrollY = 0;
}

function preventLockedBackgroundScroll(event){
  if(!document.body.classList.contains("menu-open")) return;
  const container=event.target?.closest?.(".menu.show .menu-sheet,.modal.show .dialog");
  if(!container){
    event.preventDefault();
    return;
  }
  if(event.touches?.length !== 1) return;
  const currentY=event.touches[0].clientY;
  const deltaY=currentY-lockedTouchY;
  lockedTouchY=currentY;
  let nested=event.target;
  while(nested&&nested!==container){
    if(nested.scrollHeight>nested.clientHeight+1 && /auto|scroll/.test(getComputedStyle(nested).overflowY)){
      if((deltaY>0&&nested.scrollTop>0)||(deltaY<0&&nested.scrollTop+nested.clientHeight<nested.scrollHeight-1))return;
    }
    nested=nested.parentElement;
  }
  const canScroll=container.scrollHeight>container.clientHeight+1;
  if(!canScroll){
    event.preventDefault();
    return;
  }
  const atTop=container.scrollTop<=0;
  const atBottom=container.scrollTop+container.clientHeight>=container.scrollHeight-1;
  if((atTop&&deltaY>0)||(atBottom&&deltaY<0)) event.preventDefault();
}

function preventPageRubberBand(event){
  if(document.body.classList.contains("menu-open")) return;
  if(event.touches?.length !== 1) return;
  const target=event.target;
  if(target?.closest?.(".menu.show,.modal.show")) return;
  if(target?.closest?.("input,textarea,select"))return;
  const currentY=event.touches[0].clientY;
  const deltaY=currentY-pageTouchY;
  pageTouchY=currentY;
  const root=document.scrollingElement || document.documentElement;
  const top=window.scrollY || root.scrollTop || 0;
  const max=Math.max(0, root.scrollHeight - window.innerHeight);
  if((top<=0 && deltaY>0) || (top>=max-1 && deltaY<0)){
    event.preventDefault();
  }
}

function resetMenuMotion(){
  const menu=document.getElementById("moreMenu");
  const sheet=menu?.querySelector(".menu-sheet");
  if(sheet){
    sheet.classList.remove("dragging");
    sheet.style.transform="";
  }
  if(menu) menu.style.backgroundColor="";
}

function restoreNavigation(nav,options={}){
  if(Number.isFinite(nav?.depth)&&navigationPositions.get(nav.depth)?.page===nav.page)nav=navigationPositions.get(nav.depth);
  // History entries can outlive equipment removed locally or by shared data.
  // Replace the dead destination as well as the in-memory cache, so Forward
  // and bottom-tab resume cannot bring an unrenderable detail page back.
  const missingEquipment=nav?.page==="equipmentDetail"&&(!nav.equipmentId||!state.equipment.some(item=>item.id===nav.equipmentId));
  const missingRecord=nav?.recordId&&!state.records.some(record=>record.id===nav.recordId);
  if(missingEquipment||missingRecord){
    const oldPage=nav.page;
    nav={...nav,page:missingEquipment?"warehouse":"history",scrollY:0};
    delete nav.equipmentId;delete nav.recordId;delete nav.warehouse;delete nav.stockQuery;
    if(missingEquipment)nav.view="equipment";
    pagePositions.delete(oldPage);
    if(Number.isFinite(nav.depth))navigationPositions.set(nav.depth,nav);
    if(history.state?.page===oldPage&&history.state?.depth===nav.depth){
      try{window.history.replaceState(nav,"");}catch(_){}
    }
  }
  const previousPage=page;
  const direction=options.direction||(Number(nav?.depth||0)<navigationDepth?"back":"forward");
  navigationDepth=Number(nav?.depth||0);
  restoringNavigation = true;
  try{
    if(typeof nav?.globalSearchQuery==="string")globalSearchQuery=nav.globalSearchQuery;
    if(nav?.historyFilters){const f=nav.historyFilters;historyFilter=f.status||"all";historyDateFilter=f.date||"all";historyFlowFilter=f.flow||"all";historyPlaceFilter=f.place||"all";historyTypeFilter=f.type||"all";historySearchQuery=f.query||"";historyCustomFrom=f.from||"";historyCustomTo=f.to||"";historyFiltersOpen=Boolean(f.open);}
    if(nav?.menu){
      page="menu";
      updateBottomNav();
      render();
      return nav;
    }
    closeMenu(true);
    document.getElementById("entryModal")?.classList.remove("show");
    closeAppInfoModal();
    if(nav?.recordId && state.records.some(record => record.id === nav.recordId)){
      openDetail(nav.recordId,{push:false,remember:false});
      scrollToSavedPosition(Number(nav.scrollY)||0);
      return nav;
    }
    if(nav?.equipmentId && state.equipment.some(item => item.id === nav.equipmentId)){
      openEquipment(nav.equipmentId,{push:false,remember:false});
      scrollToSavedPosition(Number(nav.scrollY)||0);
      return nav;
    }
    page = nav?.page || "home";
    selectedWarehouse = null;
    editingMemoId = nav?.memoId || null;
    if(page === "warehouse"){
      if(nav.resourceFilters){allResourceQuery=nav.resourceFilters.query||"";allResourceCategory=nav.resourceFilters.category||"all";allResourceWarehouse=nav.resourceFilters.warehouse||"all";}
      warehouseViewMode = ["materials","equipment"].includes(nav?.view) ? nav.view : "warehouses";
      if(nav?.warehouse && warehouses.includes(nav.warehouse)){
        selectedWarehouse = nav.warehouse;
        warehouseTab = nav.tab === "equipment" ? "equipment" : "material";
      }
    }
    if(page === "register"){
      registerMode = nav.mode === "quick" ? "quick" : "normal";
      registerFlow = ["출고","입고","이송"].includes(nav.flow) ? nav.flow : "출고";
    }
    updateBottomNav();
    render();
    if(page==="warehouse"&&selectedWarehouse&&warehouseTab==="material"&&typeof nav?.stockQuery==="string"){
      const search=document.getElementById("stockSearch");if(search){search.value=nav.stockQuery;renderStockList();}
    }
    if(Number.isFinite(nav?.scrollY))scrollToSavedPosition(nav.scrollY);
    if(page==="warehouse"&&nav.materialReturn&&itemOf(nav.materialReturn.name)){const m=nav.materialReturn;openAllMaterialDetail(m.name,m.full);document.getElementById("entryDialog").scrollTop=m.y;}
    return nav;
  }finally{
    restoringNavigation = false;
    animatePageChange(previousPage,page,{direction,detail:true});
  }
}

let appStarted = false;

function hideSplash(){
  document.getElementById("splash")?.classList.add("hide");
}

function showStartupError(error){
  console.error("[Victor] 시작 실패", error);
  hideSplash();
  const message = error?.message || "알 수 없는 오류";
  view.innerHTML = `
    <div class="card startup-error">
      <div class="section-title">앱을 안전하게 시작하지 못했습니다.</div>
      <div class="row-sub" style="margin-top:8px">저장된 데이터는 삭제되지 않았습니다.</div>
      <div class="error-message">${esc(message)}</div>
      <button class="btn primary" id="retryApp" type="button" style="width:100%;margin-top:14px">다시 시작</button>
      <button class="btn secondary" id="refreshAppCache" type="button" style="width:100%;margin-top:10px">앱 캐시 새로 받기</button>
      <button class="btn secondary" id="saveRawRecovery" type="button" style="width:100%;margin-top:10px">저장자료 원본 백업</button>
      <button class="btn secondary" id="startupSafety" type="button" style="width:100%;margin-top:10px">자동 안전지점</button>
      <button class="btn secondary" id="startupRollback" type="button" style="width:100%;margin-top:10px">이전 앱 버전</button>
    </div>`;
  document.getElementById("retryApp")?.addEventListener("click", () => location.reload());
  document.getElementById("refreshAppCache")?.addEventListener("click", refreshVictorAppCache);
  document.getElementById("saveRawRecovery")?.addEventListener("click",()=>{try{const raw=localStorage.getItem(KEY);if(!raw){showFeedback("info","백업할 원본이 없습니다");return;}downloadBlob(new Blob([raw],{type:"application/json"}),`victor_recovery_${todayISO()}.json`);}catch{showFeedback("error","저장소 접근이 차단되어 백업할 수 없습니다");}});
  document.getElementById("startupSafety")?.addEventListener("click",openSafetyPoints);
  document.getElementById("startupRollback")?.addEventListener("click",rollbackAppVersion);
}

function lockPortraitOrientation(){
  try{
    const orientation = screen?.orientation;
    if(orientation?.lock) orientation.lock("portrait-primary").catch(() => orientation.lock("portrait").catch(() => {}));
  }catch(error){
    // iOS PWA 등 미지원 환경에서는 조용히 무시한다.
  }
}

function init(){
  // 렌더링 오류가 발생해도 시작 화면이 영구적으로 남지 않게 먼저 안전 타이머를 건다.
  setTimeout(hideSplash, 1800);
  lockPortraitOrientation();

  window.addEventListener("error", event => {
    if(!appStarted) showStartupError(event.error || new Error(event.message));
    else showSnack("처리 중 오류가 발생했습니다");
  });
  window.addEventListener("unhandledrejection", event => {
    if(!appStarted) showStartupError(event.reason);
    else showSnack("처리 중 오류가 발생했습니다");
  });

  try{
    if(storageLoadIssue)throw new Error(storageLoadIssue);
    applyThemeMode();
    startThemeWatcher();
    bindGlobal();
    render();
    replaceNavigationState({page:"home"});
    appStarted = true;
    const refreshWhenActive=()=>{if(!document.hidden&&navigator.onLine)checkCloudShareNotice({silent:true});};
    document.addEventListener("visibilitychange",refreshWhenActive);window.addEventListener("online",refreshWhenActive);
    setTimeout(hideSplash, 500);
  }catch(error){
    showStartupError(error);
  }

  if("serviceWorker" in navigator){
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js")
        .then(registration => {bindUpdateRegistration(registration);return registration.update();})
        .catch(error => console.warn("[Victor] 오프라인 캐시 등록 실패", error));
    });
  }
}

// Small, presentation-only helpers. Inventory mutations stay transactional below.
function motionReduced(){return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);}
const surfaceAnimations=new WeakMap();
let dismissalLayer=null;
function cancelDismissal(){dismissalLayer?.remove();dismissalLayer=null;}
function animateSurface(element,kind="open"){
  surfaceAnimations.get(element)?.cancel();
  element.style.transform="";element.classList.remove("dragging");
  if(motionReduced()||!element.animate)return;
  const offset=kind==="replace"?"translateX(7px)":"translateY(20px)";
  const animation=element.animate([{transform:offset,opacity:.88},{transform:"none",opacity:1}],{duration:kind==="replace"?145:210,easing:"cubic-bezier(.2,.75,.25,1)"});
  surfaceAnimations.set(element,animation);
}
function animateEntryDismissal(){
  cancelDismissal();
  const modal=document.getElementById("entryModal"),dialog=document.getElementById("entryDialog");
  if(motionReduced()||!modal?.classList.contains("show")||!dialog?.animate)return;
  const bounds=dialog.getBoundingClientRect(),scroll=dialog.scrollTop;
  if(!bounds.height)return;
  // A non-interactive paint copy lets logical close remain immediate and race-free.
  const layer=document.createElement("div"),copy=dialog.cloneNode(true);layer.className="motion-dismiss-layer";layer.inert=true;layer.setAttribute("aria-hidden","true");
  [copy,...copy.querySelectorAll("[id]")].forEach(element=>element.removeAttribute("id"));
  copy.querySelectorAll("button,input,select,textarea,a,[tabindex]").forEach(element=>{element.tabIndex=-1;element.removeAttribute("autofocus");});
  copy.style.cssText=`position:fixed;left:${bounds.left}px;top:${bounds.top}px;width:${bounds.width}px;height:${bounds.height}px;max-height:none;margin:0;transform:none;overflow:hidden;pointer-events:none`;
  const style=getComputedStyle(dialog);
  for(const prop of ["backgroundColor","color","border","borderRadius","boxShadow","padding","boxSizing"])copy.style[prop]=style[prop];
  layer.style.backgroundColor=getComputedStyle(modal).backgroundColor;layer.append(copy);document.body.append(layer);copy.scrollTop=scroll;dismissalLayer=layer;
  const distance=innerWidth<600?innerHeight-bounds.top+24:24;
  copy.animate([{transform:"translateY(0)"},{transform:`translateY(${distance}px)`}],{duration:210,easing:"cubic-bezier(.32,0,.67,0)",fill:"forwards"});
  const fade=layer.animate([{opacity:1},{opacity:0}],{duration:220,fill:"forwards"});
  fade.finished.then(()=>{layer.remove();if(dismissalLayer===layer)dismissalLayer=null;}).catch(()=>layer.remove());
}

function bindPullToDismiss(element,{enabled,dismiss,atTop=()=>element.scrollTop<=0}={}){
  if(!element||element.dataset.pullBound)return;
  element.dataset.pullBound="true";
  let gesture=null,settling=null;
  const reset=()=>{
    const transform=element.style.transform;gesture=null;element.classList.remove("dragging");element.style.transform="";
    settling?.cancel();if(transform&&!motionReduced()){settling=element.animate([{transform},{transform:"translateY(0)"}],{duration:240,easing:"cubic-bezier(.22,1,.36,1)"});surfaceAnimations.set(element,settling);}
  };
  const start=(x,y,target)=>{
    if(!enabled()||target.closest?.("input,select,textarea,button,a,summary"))return;
    const handle=Boolean(target.closest?.(".sheet-grip,.entry-modal-head,.dialog-title"));
    if(!handle&&!atTop())return;
    if(!handle){for(let node=target;node&&node!==element;node=node.parentElement)if(node.scrollHeight>node.clientHeight+1&&node.scrollTop>0)return;}
    settling?.cancel();surfaceAnimations.get(element)?.cancel();
    gesture={x,y,lastY:y,lastTime:performance.now(),distance:0,speed:0,active:false,handle};
  };
  const move=(x,y,event)=>{
    if(!gesture)return;
    if(!enabled()){reset();return;}
    const dx=x-gesture.x,dy=y-gesture.y;
    if(!gesture.active){
      if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)){reset();return;}
      if(dy<0||(!gesture.handle&&!atTop())){reset();return;}
      if(dy<7)return;
      gesture.active=true;element.classList.add("dragging");
    }
    event.preventDefault();const now=performance.now();gesture.speed=(y-gesture.lastY)/Math.max(1,now-gesture.lastTime);gesture.lastY=y;gesture.lastTime=now;
    gesture.distance=Math.max(0,dy);element.style.transform=`translateY(${Math.min(gesture.distance,innerHeight*.9)}px)`;
  };
  const end=cancel=>{
    if(!gesture)return;
    const close=!cancel&&gesture.active&&(gesture.distance>Math.min(100,element.clientHeight*.25)||(gesture.distance>28&&gesture.speed>.65));
    if(!close){reset();return;}
    gesture=null;element.classList.remove("dragging");dismiss();
  };
  element.addEventListener("touchstart",event=>{if(event.touches.length!==1){reset();return;}const touch=event.touches[0];start(touch.clientX,touch.clientY,event.target);},{passive:true});
  element.addEventListener("touchmove",event=>{if(event.touches.length!==1){reset();return;}move(event.touches[0].clientX,event.touches[0].clientY,event);},{passive:false});
  element.addEventListener("touchend",()=>end(false),{passive:true});element.addEventListener("touchcancel",()=>end(true),{passive:true});
  element.addEventListener("pointerdown",event=>{if(event.pointerType!=="mouse"||event.button!==0||!event.target.closest?.(".sheet-grip"))return;start(event.clientX,event.clientY,event.target);if(gesture)element.setPointerCapture(event.pointerId);});
  element.addEventListener("pointermove",event=>{if(event.pointerType==="mouse")move(event.clientX,event.clientY,event);});
  element.addEventListener("pointerup",event=>{if(event.pointerType==="mouse")end(false);});element.addEventListener("pointercancel",event=>{if(event.pointerType==="mouse")end(true);});
}

function bindContextBack(){
  const button=document.createElement("button");button.type="button";button.id="contextBack";button.hidden=true;document.body.append(button);
  let frame=0;
  const source=()=>view.querySelector(".back");
  const sync=()=>{
    frame=0;const back=source();
    const blocked=scrollLockReasons.size||document.body.classList.contains("keyboard-open");
    if(back){back.classList.add("persistent-back");back.classList.toggle("back-blocked",Boolean(blocked));if(["backWh","backEquip","backHist","backMemoHome","menuBackHome","techniqueBack"].includes(back.id)){if(back.textContent!=="‹ 뒤로")back.textContent="‹ 뒤로";back.setAttribute("aria-label","이전 화면으로 돌아가기");}}
    button.hidden=Boolean(back||blocked||page==="home");
    const canBack=history.state?.returnTo||page==="menu";button.textContent=canBack?"‹ 뒤로":"‹ 홈";button.setAttribute("aria-label",canBack?"이전 화면으로 돌아가기":"홈으로 돌아가기");
    const nav=document.querySelector(".bottom").getBoundingClientRect();
    document.body.classList.toggle("has-context-back",page!=="home");
    const height=`${nav.height}px`,rootStyle=document.documentElement.style;
    if(rootStyle.getPropertyValue("--app-nav-height")!==height)rootStyle.setProperty("--app-nav-height",height);
    let top=nav.top-12;
    for(const action of view.querySelectorAll(".sticky-action,#saveRecord")){const box=action.getBoundingClientRect();if(box.height&&box.top<top&&box.bottom>0)top=Math.min(top,box.top-12);}
    const backBottom=`${nav.height+10}px`;
    if((back||button).style.bottom!==backBottom)(back||button).style.bottom=backBottom;
    if(!blocked){const box=(back||button).getBoundingClientRect();if(box.height&&box.top>0)top=Math.min(top,box.top-12);}
    const snack=document.getElementById("snackbar");
    const snackBottom=blocked?"":`${Math.max(82,innerHeight-top)}px`;
    if(snack&&snack.style.bottom!==snackBottom)snack.style.bottom=snackBottom;
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(sync);};
  button.addEventListener("click",()=>{if(!scrollLockReasons.size)goBackInApp();});
  let lastScrollCapture=0,captureTimer=0,scrollUiTimer=0,lastTouchPoint=null;
  const markUiScrolling=()=>{
    schedule();document.documentElement.classList.add("is-scrolling-ui");document.body.classList.add("is-scrolling-ui");
    clearTimeout(scrollUiTimer);scrollUiTimer=setTimeout(()=>{document.documentElement.classList.remove("is-scrolling-ui");document.body.classList.remove("is-scrolling-ui");},150);
    const now=performance.now();if(now-lastScrollCapture>150){rememberListPosition();lastScrollCapture=now;}clearTimeout(captureTimer);captureTimer=setTimeout(rememberListPosition,100);
  };
  const seenScroll=new WeakSet();
  const onScroll=event=>{if(scrollLockReasons.size||seenScroll.has(event))return;seenScroll.add(event);markUiScrolling();};
  // iOS standalone PWA may dispatch root scroll on window rather than through
  // document capture. Keep both root and nested-scroll coverage.
  window.addEventListener("scroll",onScroll,{passive:true});
  document.addEventListener("scroll",onScroll,{passive:true,capture:true});
  view.addEventListener("touchstart",event=>{const touch=event.touches?.[0];lastTouchPoint=touch?{x:touch.clientX,y:touch.clientY}:null;},{passive:true,capture:true});
  view.addEventListener("touchmove",event=>{
    const touch=event.touches?.[0];if(!touch||!lastTouchPoint)return;
    const dx=touch.clientX-lastTouchPoint.x,dy=touch.clientY-lastTouchPoint.y;lastTouchPoint={x:touch.clientX,y:touch.clientY};
    if(Math.abs(dy)>3&&Math.abs(dy)>Math.abs(dx)*1.15&&document.documentElement.scrollHeight>innerHeight+1)markUiScrolling();
  },{passive:true,capture:true});
  const clearTouchPoint=()=>{lastTouchPoint=null;};
  view.addEventListener("touchend",clearTouchPoint,{passive:true,capture:true});view.addEventListener("touchcancel",clearTouchPoint,{passive:true,capture:true});
  window.addEventListener("resize",schedule,{passive:true});
  const observer=new MutationObserver(schedule);observer.observe(view,{childList:true,subtree:true});observer.observe(document.body,{attributes:true,attributeFilter:["class"]});
  observer.observe(document.getElementById("snackbar"),{attributes:true,attributeFilter:["class"]});
  bindPullToDismiss(view,{enabled:()=>page==="menu"&&!scrollLockReasons.size,dismiss:dismissMenuPage,atTop:()=>window.scrollY<=0});
  schedule();
}

function dismissMenuPage(){
  if(page!=="menu"||scrollLockReasons.size||menuDismissAnimation)return;
  const depth=navigationDepth;
  const finish=()=>{if(page!=="menu"||navigationDepth!==depth||scrollLockReasons.size)return;goBackInApp();};
  pageChangeAnimation?.cancel();
  if(motionReduced()||!view.animate){finish();return;}
  pageChangeAnimation=view.animate([{transform:view.style.transform||"translateY(0)"},{transform:`translateY(${innerHeight}px)`}],{duration:180,easing:"cubic-bezier(.32,0,.67,0)",fill:"forwards"});
  const animation=pageChangeAnimation;menuDismissAnimation=animation;
  animation.finished.then(()=>{if(menuDismissAnimation===animation)finish();},()=>{});
}

function resourceFiltersActive(){return Boolean(allResourceQuery.trim()||allResourceCategory!=="all"||allResourceWarehouse!=="all");}

function rememberListPosition(){
  const nav=window.history.state;
  if(restoringNavigation||!nav?.victor||!["home","warehouse","equipmentDetail","history","memo","technique","menu"].includes(page)||nav.page!==page)return;
  const saved={...nav,...currentNavigationState(),scrollY:scrollLockReasons.size?lockedMenuScrollY:window.scrollY,resourceFilters:{query:allResourceQuery,category:allResourceCategory,warehouse:allResourceWarehouse},globalSearchQuery};
  if(page==="warehouse"&&selectedWarehouse)saved.stockQuery=document.getElementById("stockSearch")?.value||"";
  if(page==="history")saved.historyFilters={status:historyFilter,date:historyDateFilter,flow:historyFlowFilter,place:historyPlaceFilter,type:historyTypeFilter,query:historySearchQuery,from:historyCustomFrom,to:historyCustomTo,open:historyFiltersOpen};
  pagePositions.set(page,saved);
  if(Number.isFinite(saved.depth))navigationPositions.set(saved.depth,saved);
  try{window.history.replaceState(saved,"");}catch(_){}
}
function scrollToSavedPosition(top){
  cancelAnimationFrame(scrollRestoreFrame);
  const apply=()=>window.scrollTo({top:Math.max(0,top),behavior:"instant"});apply();
  scrollRestoreFrame=requestAnimationFrame(()=>{scrollRestoreFrame=0;apply();});
}

let fieldHintSerial=0;
function clearFieldError(input){
  if(!input?.dataset?.fieldHint)return;
  const id=input.dataset.fieldHint;document.getElementById(id)?.remove();
  const described=(input.getAttribute("aria-describedby")||"").split(/\s+/).filter(value=>value&&value!==id);
  if(described.length)input.setAttribute("aria-describedby",described.join(" "));else input.removeAttribute("aria-describedby");
  input.removeAttribute("aria-invalid");delete input.dataset.fieldHint;
}
function fieldError(target,message){
  const input=typeof target==="string"?document.querySelector(target):target;
  if(input){
    clearFieldError(input);const hint=document.createElement("span");hint.id=`field-hint-${++fieldHintSerial}`;hint.className="field-error";hint.textContent=message;
    (input.closest(".quantity-control")||input).insertAdjacentElement("afterend",hint);
    input.dataset.fieldHint=hint.id;input.setAttribute("aria-invalid","true");input.setAttribute("aria-describedby",[input.getAttribute("aria-describedby"),hint.id].filter(Boolean).join(" "));
    input.focus({preventScroll:true});scheduleInputVisibility();
  }
  showFeedback("error",message);return false;
}

function detailInputs(root,selector){return [...(root.matches?.(selector)?[root]:[]),...root.querySelectorAll(selector)];}
function enhanceDetailControls(root=document){
  detailInputs(root,"input.search:not([data-detail-polished])").forEach(input=>{
    input.dataset.detailPolished="true";
    if(input.closest(".search-control"))return;
    const focused=document.activeElement===input,wrap=document.createElement("div");wrap.className="search-control";input.before(wrap);wrap.append(input);if(focused)input.focus({preventScroll:true});
    if(!input.getAttribute("aria-label"))input.setAttribute("aria-label",input.placeholder||"검색");
    input.setAttribute("enterkeyhint","search");
    input.addEventListener("keydown",event=>{if(event.key==="Enter"&&!event.isComposing){event.preventDefault();input.blur();}});
    const button=document.createElement("button");button.type="button";button.className="search-clear";button.setAttribute("aria-label","검색어 지우기");button.textContent="×";wrap.append(button);
    const sync=()=>{button.hidden=!input.value;};sync();input.addEventListener("input",sync);
    button.addEventListener("click",()=>{input.value="";input.dispatchEvent(new Event("input",{bubbles:true}));input.focus({preventScroll:true});});
  });
  detailInputs(root,'input[type="number"]:not([data-detail-polished])').forEach(input=>{
    input.dataset.detailPolished="true";
    if(input.closest(".quantity-control"))return;
    const label=input.closest("label");if(!label)return;
    const text=[...label.childNodes].filter(node=>node.nodeType===3).map(node=>node.textContent).join("");
    const match=text.match(/(?:\(|（)\s*(kg|km|NM|L|h|m|원|개|대|세트|캔)(?:\s*[·)）])/i);
    const unit=input.hasAttribute("data-qty")?draftItems[Number(input.dataset.qty)]?.unit:input.hasAttribute("data-equipment-qty")?"대":input.hasAttribute("data-can-qty")?"캔":match?.[1];
    if(!unit)return;
    const focused=document.activeElement===input,wrap=document.createElement("span");wrap.className="quantity-control";input.before(wrap);wrap.append(input);if(focused)input.focus({preventScroll:true});
    const suffix=document.createElement("span");suffix.className="quantity-unit";suffix.setAttribute("aria-hidden","true");suffix.textContent=unit;wrap.append(suffix);
  });
}

function isIOSDevice(){const ua=navigator.userAgent||"";return /iPhone|iPad|iPod/i.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);}
function needsNumericDone(){return !isIOSDevice()&&document.body.classList.contains("keyboard-open")&&Boolean(document.activeElement?.matches?.('input[type="number"],input[inputmode="numeric"],input[inputmode="decimal"]'));}
function bindDetailPolish(){
  if("scrollRestoration" in history)history.scrollRestoration="manual";
  bindContextBack();
  bindPullToDismiss(document.getElementById("entryDialog"),{enabled:()=>document.getElementById("entryModal").classList.contains("show"),dismiss:requestEntryClose});
  const toolbar=document.createElement("div");toolbar.id="numericInputDone";toolbar.hidden=true;toolbar.innerHTML='<button type="button">입력 완료</button>';document.body.append(toolbar);
  const numeric=input=>input?.matches?.('input[type="number"],input[inputmode="numeric"],input[inputmode="decimal"]');
  const sync=()=>{toolbar.hidden=!needsNumericDone();};
  toolbar.addEventListener("pointerdown",event=>event.preventDefault());
  toolbar.querySelector("button").addEventListener("click",()=>{if(numeric(document.activeElement))document.activeElement.blur();sync();});
  document.addEventListener("focusin",sync);document.addEventListener("focusout",()=>setTimeout(sync,0));
  document.addEventListener("input",event=>clearFieldError(event.target));document.addEventListener("change",event=>clearFieldError(event.target));
  document.addEventListener("invalid",event=>{event.preventDefault();fieldError(event.target,"입력값을 확인해주세요");},true);
  document.addEventListener("keydown",event=>{
    if(event.isComposing)return;
    const dialog=document.getElementById("entryDialog"),open=document.getElementById("entryModal").classList.contains("show");
    if(event.key==="Escape"){
      if(open){event.preventDefault();requestEntryClose();}
      else if(document.getElementById("appInfoModal").classList.contains("show")){event.preventDefault();closeAppInfoModal();}
      return;
    }
    if(event.key!=="Tab"||!open)return;
    const targets=[...dialog.querySelectorAll('button,a[href],input:not([type="hidden"]),select,textarea,summary,[tabindex]:not([tabindex="-1"])')].filter(e=>!e.disabled&&e.getClientRects().length),first=targets[0],last=targets[targets.length-1];
    if(!first){event.preventDefault();dialog.focus({preventScroll:true});}
    else if(!dialog.contains(document.activeElement)||(event.shiftKey&&(document.activeElement===first||document.activeElement===dialog))){event.preventDefault();(event.shiftKey?last:first).focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  });
  document.addEventListener("click",event=>{if(event.target.closest?.("button,a"))rememberListPosition();},true);
  // Only new, unfinished inputs need enhancement; ordinary result rows need no form scan.
  const observer=new MutationObserver(records=>{
    const selector='input.search:not([data-detail-polished]),input[type="number"]:not([data-detail-polished])';
    records.forEach(record=>record.addedNodes.forEach(node=>{if(node.nodeType===1&&(node.matches(selector)||node.querySelector(selector)))enhanceDetailControls(node);}));
  });
  observer.observe(document.getElementById("view"),{childList:true,subtree:true});
  observer.observe(document.getElementById("entryDialog"),{childList:true,subtree:true});
  enhanceDetailControls();
}

function recordMatchesResource(record,kind,id){
  if(kind==="material")return (record.items||[]).some(item=>item.name===id);
  if(kind==="equipment")return (record.equipmentItems||[]).some(item=>item.id===id||item.toEquipmentId===id);
  return record.warehouse===id||record.targetWarehouse===id||(record.items||[]).some(item=>item.warehouse===id||item.targetWarehouse===id)||(record.equipmentItems||[]).some(item=>[item.place,item.warehouse,item.fromPlace,item.toPlace].includes(id));
}
function showLinkedWork(title,message,{records=[],equipmentIds=[],draft=false}={}){
  const unique=[...new Map(records.filter(Boolean).map(record=>[record.id,record])).values()].sort((a,b)=>dateMs(b.updatedAt||b.createdAt||b.date)-dateMs(a.updatedAt||a.createdAt||a.date));
  const gear=[...new Set(equipmentIds)].map(id=>state.equipment.find(item=>item.id===id)).filter(Boolean);
  openEntryModal(`${entryHeader(title,"관련 기록을 먼저 확인해주세요")}<div class="callout">${esc(message)}</div><div class="linked-work-list">${unique.slice(0,10).map(record=>`<button class="list-row" data-linked-record="${esc(record.id)}" type="button"><span><strong>${esc(record.title||"제목 없음")}</strong><small>${esc(recordStateLabel(record))} · ${esc(fmtDate(record.date))}</small></span><span aria-hidden="true">›</span></button>`).join("")}${gear.slice(0,5).map(item=>`<button class="btn secondary" data-linked-equipment="${esc(item.id)}" type="button">${esc(item.name)} · ${esc(item.place)} 보기</button>`).join("")}${draft?'<button class="btn secondary" id="openLinkedDraft" type="button">작성 중 입력 확인</button>':""}${unique.length>10?'<div class="row-sub">최근 관련 기록 10건 표시</div>':""}</div>`);
  const dialog=document.getElementById("entryDialog");
  dialog.querySelectorAll("[data-linked-record]").forEach(button=>button.onclick=()=>protectNavigation(()=>{const record=state.records.find(item=>item.id===button.dataset.linkedRecord);if(!record){showFeedback("warning","현재 목록에 없는 기록입니다");return;}closeEntryModal();openDetail(record.id);}));
  dialog.querySelectorAll("[data-linked-equipment]").forEach(button=>button.onclick=()=>protectNavigation(()=>{if(!state.equipment.some(item=>item.id===button.dataset.linkedEquipment)){showFeedback("warning","현재 목록에 없는 장비입니다");return;}closeEntryModal();openEquipment(button.dataset.linkedEquipment);}));
  document.getElementById("openLinkedDraft")?.addEventListener("click",()=>protectNavigation(()=>{const saved=readRegisterDraft();closeEntryModal();if(saved)applyRegisterDraft(saved);setPage("register",{skipGuard:true});}));
}
function showResourceBlock(kind,id,message){
  const uses=record=>kind==="warehouse"?warehouseRecordInUse(record,id):recordMatchesResource(record,kind,id);
  const rows=state.records.filter(record=>record.status==="pending"&&uses(record));
  if(kind==="equipment")outstandingEquipmentRows(id).forEach(row=>rows.push(row.record));
  const draft=readRegisterDraft(),hasDraft=Boolean(draft&&uses(draft));
  if(rows.length||hasDraft)showLinkedWork("연결된 업무 있음",message,{records:rows,draft:hasDraft});else showFeedback("error",message);
}
function showTransferBlock(record,message){
  const ids=[...new Set((record.equipmentItems||[]).flatMap(item=>[item.id,item.toEquipmentId]).filter(Boolean))];
  const records=state.records.filter(row=>row.id!==record.id&&ids.some(id=>recordMatchesResource(row,"equipment",id)));
  showLinkedWork("이송 취소 보류",message,{records,equipmentIds:ids});
}
function sharedResourceLinkIssues(next){
  const places=new Set(next.warehouses||[]),materials=new Set((next.catalog||[]).map(item=>item.name)),gear=new Map((next.equipment||[]).map(item=>[item.id,item])),issues=[];
  const pending=state.records.filter(record=>record.status==="pending");
  pending.forEach(record=>{
    const materialMissing=(record.items||[]).some(item=>!materials.has(item.name)||!places.has(itemWarehouse(item,record.warehouse))||(record.pendingFlow==="이송"&&!places.has(item.targetWarehouse||record.targetWarehouse)));
    const equipmentMissing=(record.equipmentItems||[]).some(item=>{const incoming=gear.get(item.id);return !incoming||!places.has(incoming.place)||(item.place&&incoming.place!==item.place);});
    if(materialMissing||equipmentMissing)issues.push({record,message:`${record.title||"진행 중 기록"} · 품목 또는 보관장소 연결 변경`});
  });
  const active=outstandingEquipmentRows(),totals=new Map();active.forEach(row=>totals.set(row.item.id,addQuantities(totals.get(row.item.id),row.remaining)));
  active.forEach(row=>{const incoming=gear.get(row.item.id),current=state.equipment.find(item=>item.id===row.item.id);if(!incoming||Number(incoming.qty||0)<totals.get(row.item.id)||(current&&current.place!==incoming.place))issues.push({record:row.record,message:`${row.item.name||"사용 중 장비"} · 사용 ${totals.get(row.item.id)}대의 연결·보유 수량 확인 필요`});});
  return [...new Map(issues.map(issue=>[issue.record.id,issue])).values()];
}
function sharedHistoricalLinkCount(next){
  const ids=new Set((next.equipment||[]).map(item=>item.id));
  return state.records.filter(record=>record.status!=="pending"&&(record.equipmentItems||[]).some(item=>!ids.has(item.toEquipmentId||item.id))).length;
}
function warehouseRecordInUse(record,name){
  const transfer=(record.pendingFlow||record.flow)==="이송";
  return (record.items||[]).some(item=>item.name&&(itemWarehouse(item,record.warehouse)===name||(transfer&&(item.targetWarehouse||record.targetWarehouse)===name)))||
    (record.equipmentItems||[]).some(item=>item.id&&[item.place,item.warehouse,item.fromPlace,state.equipment.find(gear=>gear.id===item.id)?.place,(!item.place&&!item.warehouse&&!item.fromPlace&&!state.equipment.some(gear=>gear.id===item.id))?record.warehouse:"",transfer?(item.toPlace||record.targetWarehouse):""].includes(name));
}
function warehouseSurveyInUse(name){
  return surveyUsesWarehouse(state.survey,name);
}
function openWarehouseManagement(name){
  if(!warehouses.includes(name))return;
  const reasons=warehouseDeletionReasons(name),reason=reasons[0]||"",inSurvey=warehouseSurveyInUse(name),zeroCount=state.equipment.filter(item=>item.place===name&&Number(item.qty||0)===0).length;
  openEntryModal(`${entryHeader("창고 관리",name)}<div class="form"><button class="btn secondary" id="manageWarehouseEdit" type="button">이름·보관장소 정보 수정</button><div class="warehouse-delete-status" id="warehouseDeleteReason"><strong>${reason?"삭제 전 확인 필요":"삭제 가능"}</strong>${reasons.length?`<ul>${reasons.map(text=>`<li>${esc(text)}</li>`).join("")}</ul>`:'<p>과거 이력은 그대로 유지됩니다.</p>'}${zeroCount?`<p>삭제 시 0수량 장비 ${zeroCount}건은 창고와 함께 임시 보관함에 보관합니다.</p>`:""}</div>${inSurvey?'<button class="btn secondary" id="continueWarehouseSurvey" type="button">이 창고 실사 계속하기</button><button class="btn danger" id="stopWarehouseSurvey" type="button">이 창고 실사 중단</button>':""}${reason&&reasons.some(text=>!text.startsWith("진행 중 실사"))?'<button class="btn secondary" id="reviewWarehouseDeletion" type="button">연결된 재고·업무 확인</button>':""}<button class="btn danger" id="deleteWarehouse" type="button" aria-describedby="warehouseDeleteReason" ${reason?'disabled aria-disabled="true"':""}>보관장소 삭제</button></div>`);
  document.getElementById("manageWarehouseEdit").onclick=()=>editWarehouseInfo(name);
  document.getElementById("deleteWarehouse").onclick=()=>deleteManagedWarehouse(name);
  document.getElementById("stopWarehouseSurvey")?.addEventListener("click",()=>stopFastSurvey({warehouse:name}));
  document.getElementById("continueWarehouseSurvey")?.addEventListener("click",()=>{closeEntryModal();enterFastSurvey(name);});
  document.getElementById("reviewWarehouseDeletion")?.addEventListener("click",()=>{
    const rows=state.records.filter(record=>record.status==="pending"&&warehouseRecordInUse(record,name)),draft=readRegisterDraft();
    if(rows.length||(draft&&warehouseRecordInUse(draft,name)))showLinkedWork("삭제 전 연결 확인",reason,{records:rows,draft:Boolean(draft&&warehouseRecordInUse(draft,name))});
    else{closeEntryModal();selectedWarehouse=name;warehouseViewMode="warehouses";warehouseTab=state.equipment.some(item=>item.place===name&&Number(item.qty||0)>0)?"equipment":"material";renderWarehouse();showFeedback("info",reasons.filter(text=>!text.startsWith("진행 중 실사")).join(" · "));}
  });
}
function warehouseDeletionReasons(name){
  const reasons=[];
  if(warehouseSurveyInUse(name))reasons.push("진행 중 실사에 포함돼 있습니다 · 계속하거나 이 창고 실사를 중단해주세요");
  const draft=page==="register"?(captureRegisterDraft(),registerFormDraft):readRegisterDraft();
  if(state.records.some(record=>record.status==="pending"&&warehouseRecordInUse(record,name))||(draft&&warehouseRecordInUse(draft,name)))reasons.push("작성 중 기록이나 진행 중 사건에 연결되어 있습니다 · 품목을 먼저 정리해주세요");
  if(warehouses.length<=1)reasons.push("보관장소는 최소 1곳이 필요합니다");
  if(Object.values(state.stock[name]||{}).some(qty=>Number(qty)!==0))reasons.push("재고가 남아 있습니다 · 다른 보관장소로 옮긴 뒤 삭제해주세요");
  if(state.equipment.some(item=>item.place===name&&(Number(item.qty||0)!==0||outstandingEquipmentRows(item.id).length)))reasons.push("보유·사용 중 장비가 있습니다 · 이동하거나 반납한 뒤 진행해주세요");
  if(Number(state.assetOps?.[name]?.fuelBase||0)>0)reasons.push("연료 재고가 남아 있습니다 · 연료 재고를 먼저 정리해주세요");
  return reasons;
}
function deletionBlock(kind,id){
  if(kind==="warehouse")return warehouseDeletionReasons(id)[0]||"";
  if(state.survey?.active)return "진행 중 실사를 중단하거나 마친 뒤 삭제해주세요";
  const draft=page==="register"?(captureRegisterDraft(),registerFormDraft):readRegisterDraft();
  const uses=record=>recordMatchesResource(record,kind,id);
  if(state.records.some(record=>record.status==="pending"&&uses(record))||(draft&&uses(draft)))return "작성 중 기록이나 진행 중 사건에 연결되어 있습니다 · 품목을 먼저 정리해주세요";
  if(kind==="equipment"&&outstandingEquipmentRows(id).length)return "사용 중인 장비입니다 · 반납 기록을 먼저 정리해주세요";
  return "";
}
function deleteManagedResource(kind,id){
  return runWorkflow(`delete-${kind}:${id}`,async()=>{
    const item=kind==="material"?itemOf(id):state.equipment.find(row=>row.id===id);if(!item)return;
    const blocked=deletionBlock(kind,id);if(blocked){showResourceBlock(kind,id,blocked);return;}
    const before=JSON.stringify(state),qty=kind==="material"?warehouses.reduce((sum,w)=>sum+Number(state.stock[w]?.[id]||0),0):Number(item.qty||0);
    const quantity=kind==="material"?materialQtyText(qty,item.unit,item):`${qty}대`;
    if(!await askConfirm(kind==="material"?"자재 삭제":"장비 삭제",`${item.name} · 현재 ${quantity}\n현재 목록과 보유 합계에서 제외됩니다. 과거 이력은 유지되며 임시 보관함에서 복원할 수 있습니다.`,"삭제",true))return;
    if(JSON.stringify(state)!==before||deletionBlock(kind,id)){showFeedback("warning","자료가 바뀌어 삭제를 보류했습니다 · 다시 확인해주세요");return;}
    state.trash=state.trash||[];
    if(kind==="material"){
      const stock={};warehouses.forEach(w=>{stock[w]=Number(state.stock[w]?.[id]||0);delete state.stock[w]?.[id];});
      state.trash.push({id:uid(),kind,data:{item:JSON.parse(JSON.stringify(item)),stock},deletedAt:new Date().toISOString()});state.catalog=state.catalog.filter(row=>row.name!==id);
    }else{
      state.trash.push({id:uid(),kind,data:JSON.parse(JSON.stringify(item)),deletedAt:new Date().toISOString()});state.equipment=state.equipment.filter(row=>row.id!==id);
      state.removedEquipmentIds=[...new Set([...(state.removedEquipmentIds||[]),id])];
    }
    if(!saveStateTransaction(before,"삭제 저장 실패 · 기존 자료 유지"))return;
    closeEntryModal();if(kind==="equipment"){page="warehouse";warehouseViewMode="equipment";selectedWarehouse=null;updateBottomNav();replaceNavigationState({page:"warehouse",view:"equipment"});}render();showFeedback("success",`${item.name} 삭제 · 이력 유지`);
  });
}
function deleteManagedWarehouse(name){
  return runWorkflow(`delete-warehouse:${name}`,async()=>{
    if(!warehouses.includes(name))return;
    const blocked=deletionBlock("warehouse",name);if(blocked){showResourceBlock("warehouse",name,blocked);return;}
    const before=JSON.stringify(state);
    const zeroEquipment=state.equipment.filter(item=>item.place===name&&Number(item.qty||0)===0);
    if(!await askConfirm("보관장소 삭제",`${name}\n${warehouseImpactText(name)}\n과거 이력은 유지합니다. 0수량 장비 ${zeroEquipment.length}건, 차량·함정 관리자료와 메모는 임시 보관함에 함께 보관됩니다.`,"삭제",true))return;
    if(JSON.stringify(state)!==before||deletionBlock("warehouse",name)){showFeedback("warning","자료가 바뀌어 삭제를 보류했습니다 · 다시 확인해주세요");return;}
    state.trash=state.trash||[];state.trash.push({id:uid(),kind:"warehouse",data:{name,stock:state.stock[name],info:state.warehouseInfos[name],warehouseKind:warehouseKind(name),assetOps:state.assetOps?.[name],equipment:zeroEquipment},deletedAt:new Date().toISOString()});
    const zeroIds=new Set(zeroEquipment.map(item=>item.id));state.equipment=state.equipment.filter(item=>!zeroIds.has(item.id));
    state.removedEquipmentIds=[...new Set([...(state.removedEquipmentIds||[]),...zeroIds])];
    state.removedWarehouses=[...new Set([...(state.removedWarehouses||[]),name])];state.warehouses=state.warehouses.filter(w=>w!==name);
    delete state.stock[name];delete state.warehouseInfos[name];delete state.warehouseKinds[name];delete state.assetOps?.[name];
    if(!saveStateTransaction(before,"삭제 저장 실패 · 기존 보관장소 유지"))return;
    closeEntryModal();selectedWarehouse=null;warehouseViewMode="warehouses";render();replaceNavigationState({page:"warehouse",view:"warehouses"});scrollToTop();showFeedback("success","보관장소 삭제 · 이력 유지");
  });
}

init();

