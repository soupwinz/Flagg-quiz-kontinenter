/**********************
  Flagg-quiz – delt opp i kontinenter (som hovedsteder)
  - Rektangulære SVG-flagg (FlagCDN)
  - Skriv land (med aliaser)
  - Kontinentkort på forsiden + "Alle"
  - Start fortsetter per kontinent
  - Egen toppscore per kontinent + "Alle"
  - Tilbake, Pass, Hoppet over, Avslutt runde, Fullfør, Nullstill
  - Fasit alfabetisk for det valgte kontinentet
**********************/

const FLAG_URL = (iso2) => `https://flagcdn.com/${iso2.toLowerCase()}.svg`;

// bump disse hvis du endrer datasett senere
const LS_STATE_PREFIX = "flagquiz_cont_state_v1_";
const LS_TOP_PREFIX   = "flagquiz_cont_top_v1_";

// ---------- Normalisering ----------
function normalize(s) {
  return String(s).toLowerCase().trim()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Land per kontinent (198) + ISO2 ----------
const DATA = {
  EUROPA: {
    label: "Europa",
    countries: [
      "Albania","Andorra","Belarus","Belgia","Bosnia-Hercegovina","Bulgaria","Danmark","Estland","Finland","Frankrike",
      "Hellas","Irland","Island","Italia","Kosovo","Kroatia","Latvia","Liechtenstein","Litauen","Luxembourg","Malta",
      "Moldova","Monaco","Montenegro","Nederland","Nord-Makedonia","Norge","Polen","Portugal","Romania","Russland",
      "San Marino","Serbia","Slovakia","Slovenia","Spania","Storbritannia","Sveits","Sverige","Tsjekkia","Tyskland",
      "Ukraina","Ungarn","Vatikanstaten","Østerrike","Kypros"
    ]
  },
  ASIA: {
    label: "Asia",
    countries: [
      "Afghanistan","Armenia","Aserbajdsjan","Bahrain","Bangladesh","Bhutan","Brunei","De forente arabiske emirater",
      "Filippinene","Georgia","India","Indonesia","Irak","Iran","Israel","Japan","Jordan","Kambodsja","Kasakhstan","Kina",
      "Kirgisistan","Kuwait","Laos","Libanon","Malaysia","Maldivene","Mongolia","Myanmar","Nepal","Nord-Korea","Oman",
      "Pakistan","Palestina","Qatar","Saudi-Arabia","Singapore","Sri Lanka","Sør-Korea","Syria","Tadsjikistan","Thailand",
      "Timor-Leste","Turkmenistan","Tyrkia","Usbekistan","Vietnam","Yemen","Taiwan"
    ]
  },
  AFRIKA: {
    label: "Afrika",
    countries: [
      "Algerie","Angola","Benin","Botswana","Burkina Faso","Burundi","Den sentralafrikanske republikk",
      "Den demokratiske republikken Kongo","Djibouti","Egypt","Ekvatorial-Guinea","Elfenbenskysten","Eritrea","Eswatini",
      "Etiopia","Gabon","Gambia","Ghana","Guinea","Guinea-Bissau","Kamerun","Kapp Verde","Kenya","Komorene","Kongo",
      "Lesotho","Liberia","Libya","Madagaskar","Malawi","Mali","Marokko","Mauritania","Mauritius","Mosambik","Namibia",
      "Niger","Nigeria","Rwanda","São Tomé og Príncipe","Senegal","Seychellene","Sierra Leone","Somalia","Sudan",
      "Sør-Afrika","Sør-Sudan","Tanzania","Togo","Tsjad","Tunisia","Uganda","Vest-Sahara","Zambia","Zimbabwe"
    ]
  },
  AMERIKA: {
    label: "Amerika",
    countries: [
      "Antigua og Barbuda","Argentina","Bahamas","Barbados","Belize","Bolivia","Brasil","Canada","Chile","Colombia",
      "Costa Rica","Cuba","Den dominikanske republikk","Dominica","Ecuador","El Salvador","Grenada","Guatemala","Guyana",
      "Haiti","Honduras","Jamaica","Mexico","Nicaragua","Panama","Paraguay","Peru","Saint Kitts og Nevis","Saint Lucia",
      "Saint Vincent og Grenadinene","Surinam","Trinidad og Tobago","Uruguay","USA","Venezuela"
    ]
  },
  OSEANIA: {
    label: "Oseania",
    countries: [
      "Australia","Fiji","Kiribati","Marshalløyene","Mikronesia","Nauru","New Zealand","Palau","Papua Ny-Guinea",
      "Salomonøyene","Samoa","Tonga","Tuvalu","Vanuatu"
    ]
  }
};

const ALL = []
  .concat(DATA.EUROPA.countries, DATA.ASIA.countries, DATA.AFRIKA.countries, DATA.AMERIKA.countries, DATA.OSEANIA.countries);

DATA.ALLE = { label: "Alle", countries: ALL };

const ISO2 = {
  // EUROPA
  "Albania":"AL","Andorra":"AD","Belarus":"BY","Belgia":"BE","Bosnia-Hercegovina":"BA","Bulgaria":"BG","Danmark":"DK","Estland":"EE",
  "Finland":"FI","Frankrike":"FR","Hellas":"GR","Irland":"IE","Island":"IS","Italia":"IT","Kosovo":"XK","Kroatia":"HR","Latvia":"LV",
  "Liechtenstein":"LI","Litauen":"LT","Luxembourg":"LU","Malta":"MT","Moldova":"MD","Monaco":"MC","Montenegro":"ME","Nederland":"NL",
  "Nord-Makedonia":"MK","Norge":"NO","Polen":"PL","Portugal":"PT","Romania":"RO","Russland":"RU","San Marino":"SM","Serbia":"RS",
  "Slovakia":"SK","Slovenia":"SI","Spania":"ES","Storbritannia":"GB","Sveits":"CH","Sverige":"SE","Tsjekkia":"CZ","Tyskland":"DE",
  "Ukraina":"UA","Ungarn":"HU","Vatikanstaten":"VA","Østerrike":"AT","Kypros":"CY",

  // ASIA
  "Afghanistan":"AF","Armenia":"AM","Aserbajdsjan":"AZ","Bahrain":"BH","Bangladesh":"BD","Bhutan":"BT","Brunei":"BN",
  "De forente arabiske emirater":"AE","Filippinene":"PH","Georgia":"GE","India":"IN","Indonesia":"ID","Irak":"IQ","Iran":"IR",
  "Israel":"IL","Japan":"JP","Jordan":"JO","Kambodsja":"KH","Kasakhstan":"KZ","Kina":"CN","Kirgisistan":"KG","Kuwait":"KW","Laos":"LA",
  "Libanon":"LB","Malaysia":"MY","Maldivene":"MV","Mongolia":"MN","Myanmar":"MM","Nepal":"NP","Nord-Korea":"KP","Oman":"OM","Pakistan":"PK",
  "Palestina":"PS","Qatar":"QA","Saudi-Arabia":"SA","Singapore":"SG","Sri Lanka":"LK","Sør-Korea":"KR","Syria":"SY","Tadsjikistan":"TJ",
  "Thailand":"TH","Timor-Leste":"TL","Turkmenistan":"TM","Tyrkia":"TR","Usbekistan":"UZ","Vietnam":"VN","Yemen":"YE","Taiwan":"TW",

  // AFRIKA
  "Algerie":"DZ","Angola":"AO","Benin":"BJ","Botswana":"BW","Burkina Faso":"BF","Burundi":"BI","Den sentralafrikanske republikk":"CF",
  "Den الديمقратиske republikken Kongo":"CD", // sikkerhetsnett hvis noen redigerer – (ikke brukt)
  "Den demokratiske republikken Kongo":"CD","Djibouti":"DJ","Egypt":"EG","Ekvatorial-Guinea":"GQ","Elfenbenskysten":"CI","Eritrea":"ER",
  "Eswatini":"SZ","Etiopia":"ET","Gabon":"GA","Gambia":"GM","Ghana":"GH","Guinea":"GN","Guinea-Bissau":"GW","Kamerun":"CM",
  "Kapp Verde":"CV","Kenya":"KE","Komorene":"KM","Kongo":"CG","Lesotho":"LS","Liberia":"LR","Libya":"LY","Madagaskar":"MG","Malawi":"MW",
  "Mali":"ML","Marokko":"MA","Mauritania":"MR","Mauritius":"MU","Mosambik":"MZ","Namibia":"NA","Niger":"NE","Nigeria":"NG","Rwanda":"RW",
  "São Tomé og Príncipe":"ST","Senegal":"SN","Seychellene":"SC","Sierra Leone":"SL","Somalia":"SO","Sudan":"SD","Sør-Afrika":"ZA",
  "Sør-Sudan":"SS","Tanzania":"TZ","Togo":"TG","Tsjad":"TD","Tunisia":"TN","Uganda":"UG","Vest-Sahara":"EH","Zambia":"ZM","Zimbabwe":"ZW",

  // AMERIKA
  "Antigua og Barbuda":"AG","Argentina":"AR","Bahamas":"BS","Barbados":"BB","Belize":"BZ","Bolivia":"BO","Brasil":"BR","Canada":"CA",
  "Chile":"CL","Colombia":"CO","Costa Rica":"CR","Cuba":"CU","Den dominikanske republikk":"DO","Dominica":"DM","Ecuador":"EC",
  "El Salvador":"SV","Grenada":"GD","Guatemala":"GT","Guyana":"GY","Haiti":"HT","Honduras":"HN","Jamaica":"JM","Mexico":"MX",
  "Nicaragua":"NI","Panama":"PA","Paraguay":"PY","Peru":"PE","Saint Kitts og Nevis":"KN","Saint Lucia":"LC",
  "Saint Vincent og Grenadinene":"VC","Surinam":"SR","Trinidad og Tobago":"TT","Uruguay":"UY","USA":"US","Venezuela":"VE",

  // OSEANIA
  "Australia":"AU","Fiji":"FJ","Kiribati":"KI","Marshalløyene":"MH","Mikronesia":"FM","Nauru":"NR","New Zealand":"NZ","Palau":"PW",
  "Papua Ny-Guinea":"PG","Salomonøyene":"SB","Samoa":"WS","Tonga":"TO","Tuvalu":"TV","Vanuatu":"VU"
};

// Aliaser for innskriving (samme ide som før)
const ALIASES = new Map([
  ["hviterussland","Belarus"],
  ["uk","Storbritannia"], ["united kingdom","Storbritannia"], ["great britain","Storbritannia"], ["britain","Storbritannia"],
  ["usa","USA"], ["us","USA"], ["united states","USA"], ["united states of america","USA"],
  ["uae","De forente arabiske emirater"], ["united arab emirates","De forente arabiske emirater"],
  ["south korea","Sør-Korea"], ["north korea","Nord-Korea"],
  ["turkey","Tyrkia"], ["turkiye","Tyrkia"], ["türkiye","Tyrkia"],
  ["east timor","Timor-Leste"], ["timor leste","Timor-Leste"],
  ["palestine","Palestina"],
  ["ivory coast","Elfenbenskysten"], ["cote d ivoire","Elfenbenskysten"], ["côte d ivoire","Elfenbenskysten"],
  ["cape verde","Kapp Verde"], ["cabo verde","Kapp Verde"],
  ["swaziland","Eswatini"],
  ["drc","Den demokratiske republikken Kongo"], ["dr congo","Den demokratiske republikken Kongo"],
  ["democratic republic of the congo","Den demokratiske republikken Kongo"],
  ["republic of the congo","Kongo"],
  ["dominican republic","Den dominikanske republikk"],
  ["suriname","Surinam"],
  ["new zealand","New Zealand"],
  ["papua new guinea","Papua Ny-Guinea"],
  ["solomon islands","Salomonøyene"],
  ["marshall islands","Marshalløyene"],
  ["micronesia","Mikronesia"], ["federated states of micronesia","Mikronesia"],
  ["western sahara","Vest-Sahara"],
  ["vatican","Vatikanstaten"], ["vatican city","Vatikanstaten"], ["holy see","Vatikanstaten"],
  ["russia","Russland"], ["russian federation","Russland"],
  ["macedonia","Nord-Makedonia"], ["north macedonia","Nord-Makedonia"],
  ["czechia","Tsjekkia"], ["czech republic","Tsjekkia"]
]);

function buildAnswerIndexForScope(scopeCountries){
  const idx = new Map();
  for(const c of scopeCountries) idx.set(normalize(c), c);
  for(const [a, canon] of ALIASES.entries()){
    if(scopeCountries.includes(canon)) idx.set(normalize(a), canon);
  }
  return idx;
}

// ---------- UI ----------
const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const resultScreen = document.getElementById("resultScreen");

const continentGrid = document.getElementById("continentGrid");

const progressText = document.getElementById("progressText");
const correctText  = document.getElementById("correctText");
const modeBadge    = document.getElementById("modeBadge");
const skippedInfo  = document.getElementById("skippedInfo");
const contextLine  = document.getElementById("contextLine");

const flagImg = document.getElementById("flagImg");
const answerInput = document.getElementById("answerInput");
const feedback = document.getElementById("feedback");

const backBtn = document.getElementById("backBtn");
const passBtn = document.getElementById("passBtn");
const goSkippedBtn = document.getElementById("goSkippedBtn");
const exitRoundBtn = document.getElementById("exitRoundBtn");
const finishBtn = document.getElementById("finishBtn");
const resetBtnGame = document.getElementById("resetBtnGame");
const backHomeBtn = document.getElementById("backHomeBtn");

const resultTitle = document.getElementById("resultTitle");
const scoreLine = document.getElementById("scoreLine");
const remainLine = document.getElementById("remainLine");
const topScores = document.getElementById("topScores");
const topScope = document.getElementById("topScope");
const showAnswerKeyBtn = document.getElementById("showAnswerKeyBtn");
const answerKey = document.getElementById("answerKey");
const continueBtn = document.getElementById("continueBtn");
const backToHomeBtn = document.getElementById("backToHomeBtn");

// ---------- State ----------
let scopeKey = null;
let game = null;
let answerIndex = null;

function lsStateKey(k){ return LS_STATE_PREFIX + k; }
function lsTopKey(k){ return LS_TOP_PREFIX + k; }

// ---------- Top score ----------
function loadTop(k){
  try{
    const raw = localStorage.getItem(lsTopKey(k));
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  }catch{ return []; }
}
function saveTop(k, arr){
  localStorage.setItem(lsTopKey(k), JSON.stringify(arr));
}
function addTop(k, score, total){
  const arr = loadTop(k);
  arr.push({score, total, at: Date.now()});
  arr.sort((a,b)=> (b.score-a.score) || (b.at-a.at));
  const top10 = arr.slice(0,10);
  saveTop(k, top10);
  return top10;
}
function renderTop(arr){
  topScores.innerHTML = "";
  if(!arr.length){
    topScores.textContent = "Ingen toppscore ennå.";
    return;
  }
  arr.forEach((r,i)=>{
    const row = document.createElement("div");
    row.className = "topRow";
    const left = document.createElement("div");
    left.textContent = `#${i+1}  ${r.score}/${r.total}`;
    const right = document.createElement("div");
    right.className = "mini muted";
    right.textContent = new Date(r.at).toLocaleDateString("no-NO");
    row.appendChild(left);
    row.appendChild(right);
    topScores.appendChild(row);
  });
}

function loadState(k){
  try{
    const raw = localStorage.getItem(lsStateKey(k));
    if(!raw) return null;
    const s = JSON.parse(raw);
    if(!s || !Array.isArray(s.deck)) return null;
    s.correct = Array.isArray(s.correct) ? s.correct : [];
    s.skipped = Array.isArray(s.skipped) ? s.skipped : [];
    s.history = Array.isArray(s.history) ? s.history : [];
    s.mode = (s.mode === "skipped") ? "skipped" : "round";
    return s;
  }catch{ return null; }
}
function saveState(k){
  localStorage.setItem(lsStateKey(k), JSON.stringify(game));
}

function bestScoreText(k){
  const tops = loadTop(k);
  if(!tops.length) return "Beste: –";
  return `Beste: ${tops[0].score}/${tops[0].total}`;
}
function stateProgressText(k){
  const s = loadState(k);
  if(!s) return "Fremdrift: –";
  const total = s.total || DATA[k].countries.length;
  const seen = Math.min(s.deckPos || 0, total);
  return `Fremdrift: ${seen}/${total}`;
}

function buildHome(){
  continentGrid.innerHTML = "";
  const order = ["EUROPA","ASIA","AFRIKA","AMERIKA","OSEANIA","ALLE"];

  for(const k of order){
    const meta = DATA[k];
    const tile = document.createElement("div");
    tile.className = "tile";

    const top = document.createElement("div");
    top.className = "tileTop";

    const title = document.createElement("div");
    title.className = "tileTitle";
    title.textContent = `${meta.label} (${meta.countries.length})`;

    const right = document.createElement("div");
    right.className = "mini muted";
    right.textContent = bestScoreText(k);

    top.appendChild(title);
    top.appendChild(right);

    const metaLine = document.createElement("div");
    metaLine.className = "tileMeta";
    metaLine.textContent = stateProgressText(k);

    const btnRow = document.createElement("div");
    btnRow.className = "tileBtnRow";

    const btn = document.createElement("button");
    btn.textContent = "Start";
    btn.addEventListener("click", ()=> startScope(k));
    btnRow.appendChild(btn);

    const resetBtn = document.createElement("button");
    resetBtn.className = "secondary";
    resetBtn.textContent = "Nullstill";
    resetBtn.addEventListener("click", ()=> resetScope(k));
    btnRow.appendChild(resetBtn);

    tile.appendChild(top);
    tile.appendChild(metaLine);
    tile.appendChild(btnRow);

    continentGrid.appendChild(tile);
  }
}

// ---------- Game engine ----------
function freshGame(scopeCountries){
  const deck = shuffle(scopeCountries.slice());
  return {
    scopeKey,
    total: scopeCountries.length,
    deck,
    deckPos: 0,
    mode: "round",
    current: null,
    correct: [],
    skipped: [],
    history: [],
    createdAt: Date.now()
  };
}

function pushHistory(){
  game.history.push({
    deckPos: game.deckPos,
    mode: game.mode,
    current: game.current,
    skipped: game.skipped.slice(),
    correct: game.correct.slice()
  });
  if(game.history.length>900) game.history.shift();
}

function nextFromDeck(){
  while(game.deckPos < game.deck.length){
    const c = game.deck[game.deckPos];
    game.deckPos += 1;
    if(!game.correct.includes(c)) return c;
  }
  return null;
}

function nextFromSkipped(){
  let guard = 0;
  while(game.skipped.length>0 && guard < game.skipped.length+2){
    const c = game.skipped.shift();
    guard++;
    if(!game.correct.includes(c)){
      game.skipped.push(c);
      return c;
    }
  }
  return null;
}

function isAllDone(){
  const roundDone = game.deckPos >= game.deck.length;
  const noSkipped = game.skipped.length === 0;
  return roundDone && noSkipped && game.current === null;
}

function setFeedback(msg, ok){
  feedback.textContent = msg || "";
  feedback.className = "feedback " + (msg ? (ok ? "ok" : "bad") : "");
}

function updateUI(){
  const total = game.total;
  const seen = Math.min(game.deckPos, total);
  progressText.textContent = `${seen}/${total}`;
  correctText.textContent = `Godkjent: ${game.correct.length}`;
  skippedInfo.textContent = `Hoppet over: ${game.skipped.length}`;
  modeBadge.textContent = (game.mode==="round") ? "Runde" : "Hoppet over";
  contextLine.textContent = `${DATA[scopeKey].label} • ${total} land`;

  goSkippedBtn.hidden = (game.skipped.length===0);
  backBtn.disabled = (game.history.length===0);

  const done = isAllDone();
  finishBtn.hidden = !done;
  exitRoundBtn.hidden = done;
}

function showCurrent(){
  updateUI();

  if(!game.current){
    flagImg.src = "";
    answerInput.disabled = true;
    passBtn.disabled = true;

    if(isAllDone()) setFeedback("Ferdig! Trykk Fullfør.", true);
    else setFeedback("Ingen flere her. Trykk Avslutt runde eller Hoppet over.", true);
    return;
  }

  const iso2 = ISO2[game.current];
  if(!iso2){
    setFeedback(`Mangler ISO2 for ${game.current} – hopper videre.`, false);
    setTimeout(()=> moveNext(), 200);
    return;
  }

  flagImg.src = FLAG_URL(iso2);
  answerInput.disabled = false;
  passBtn.disabled = false;
  answerInput.value = "";
  answerInput.focus();
}

function moveNext(){
  pushHistory();

  if(game.mode==="round"){
    game.current = nextFromDeck();
    if(!game.current) game.current = null;
  }else{
    game.current = nextFromSkipped();
    if(!game.current) game.current = null;
  }

  saveState(scopeKey);
  setFeedback("", true);
  showCurrent();
}

function goBack(){
  if(game.history.length===0) return;
  const prev = game.history.pop();
  game.deckPos = prev.deckPos;
  game.mode = prev.mode;
  game.current = prev.current;
  game.skipped = prev.skipped;
  game.correct = prev.correct;

  saveState(scopeKey);
  setFeedback("", true);
  showCurrent();
}

function pass(){
  if(!game.current) return;
  if(!game.correct.includes(game.current) && !game.skipped.includes(game.current)){
    game.skipped.push(game.current);
  }
  saveState(scopeKey);
  setFeedback("", true);
  moveNext();
}

function goSkipped(){
  if(game.skipped.length===0) return;
  pushHistory();
  game.mode = "skipped";
  game.current = nextFromSkipped();
  saveState(scopeKey);
  setFeedback("Hoppet over", true);
  showCurrent();
}

function submit(){
  if(!game.current) return;
  const raw = answerInput.value;
  const ans = normalize(raw);
  if(!ans) return;

  const canonical = answerIndex.get(ans);
  if(canonical && canonical === game.current){
    if(!game.correct.includes(game.current)) game.correct.push(game.current);
    game.skipped = game.skipped.filter(x=>x!==game.current);

    saveState(scopeKey);
    setFeedback("Godkjent ✅", true);
    setTimeout(()=> moveNext(), 250);
    return;
  }

  if(canonical && canonical !== game.current){
    setFeedback("Det er et land, men ikke dette flagget.", false);
  }else{
    setFeedback("Ikke riktig. Prøv igjen, eller trykk Pass.", false);
  }
}

// ---------- Result / fasit ----------
function missedAlphabetical(){
  const correctSet = new Set(game.correct);
  return DATA[scopeKey].countries
    .filter(c => !correctSet.has(c))
    .slice()
    .sort((a,b)=> a.localeCompare(b, "no"));
}

function renderAnswerKey(){
  answerKey.innerHTML = "";
  const missed = missedAlphabetical();

  if(missed.length===0){
    answerKey.hidden = false;
    answerKey.textContent = "Du klarte alle! 🎉";
    return;
  }

  for(const country of missed){
    const iso2 = ISO2[country];
    if(!iso2) continue;

    const card = document.createElement("div");
    card.className = "answerCard";

    const img = document.createElement("img");
    img.src = FLAG_URL(iso2);
    img.alt = `Flagg: ${country}`;

    const t = document.createElement("div");
    t.className = "answerTitle";
    t.textContent = country;

    card.appendChild(img);
    card.appendChild(t);
    answerKey.appendChild(card);
  }

  answerKey.hidden = false;
}

function showResult(){
  answerKey.hidden = true;
  answerKey.innerHTML = "";

  const score = game.correct.length;
  const total = game.total;

  const top10 = addTop(scopeKey, score, total);
  renderTop(top10);

  resultTitle.textContent = `Resultat – ${DATA[scopeKey].label}`;
  topScope.textContent = `Kategori: ${DATA[scopeKey].label}`;

  scoreLine.textContent = `Du fikk ${score} av ${total} riktig.`;

  const remaining = Math.max(0, total - score);
  remainLine.textContent = isAllDone()
    ? "Alt er godkjent!"
    : `Du har fortsatt ${remaining} igjen (inkl. hoppet over). Trykk Fortsett for å fortsette.`;

  homeScreen.hidden = true;
  gameScreen.hidden = true;
  resultScreen.hidden = false;
}

function exitRound(){ showResult(); }
function finish(){ showResult(); }

function continueGame(){
  resultScreen.hidden = true;
  homeScreen.hidden = true;
  gameScreen.hidden = false;

  if(!game.current){
    if(game.skipped.length>0){
      game.mode = "skipped";
      game.current = nextFromSkipped();
    }else{
      game.mode = "round";
      game.current = nextFromDeck();
    }
    saveState(scopeKey);
  }

  setFeedback("", true);
  showCurrent();
}

// ---------- Start / reset / home ----------
function startScope(k){
  scopeKey = k;

  const scopeCountries = DATA[scopeKey].countries;
  answerIndex = buildAnswerIndexForScope(scopeCountries);

  const saved = loadState(scopeKey);
  if(saved){
    game = saved;
  }else{
    game = freshGame(scopeCountries);
    game.current = nextFromDeck();
    saveState(scopeKey);
  }

  homeScreen.hidden = true;
  resultScreen.hidden = true;
  gameScreen.hidden = false;

  if(!game.current){
    if(game.skipped.length>0){
      game.mode = "skipped";
      game.current = nextFromSkipped();
    }else{
      game.mode = "round";
      game.current = nextFromDeck();
    }
    saveState(scopeKey);
  }

  setFeedback("", true);
  showCurrent();
}

function resetScope(k){
  const ok = confirm(`Nullstille fremdrift for ${DATA[k].label}?`);
  if(!ok) return;
  localStorage.removeItem(lsStateKey(k));
  buildHome();
}

function resetAllGame(){
  if(!scopeKey) return;
  const ok = confirm("Nullstille alt for denne kategorien? (Fremdrift slettes)");
  if(!ok) return;
  localStorage.removeItem(lsStateKey(scopeKey));
  game = null;
  scopeKey = null;
  answerIndex = null;

  gameScreen.hidden = true;
  resultScreen.hidden = true;
  homeScreen.hidden = false;

  buildHome();
}

function backHome(){
  gameScreen.hidden = true;
  resultScreen.hidden = true;
  homeScreen.hidden = false;
  buildHome();
}

// ---------- Events ----------
answerInput.addEventListener("keydown", (e)=>{
  if(e.key==="Enter") submit();
});

backBtn.addEventListener("click", goBack);
passBtn.addEventListener("click", pass);
goSkippedBtn.addEventListener("click", goSkipped);

exitRoundBtn.addEventListener("click", exitRound);
finishBtn.addEventListener("click", finish);

resetBtnGame.addEventListener("click", resetAllGame);
backHomeBtn.addEventListener("click", backHome);

showAnswerKeyBtn.addEventListener("click", ()=>{
  if(!answerKey.hidden){
    answerKey.hidden = true;
    return;
  }
  renderAnswerKey();
  answerKey.scrollIntoView({behavior:"smooth", block:"start"});
});

continueBtn.addEventListener("click", continueGame);
backToHomeBtn.addEventListener("click", backHome);

// ---------- Init ----------
(function init(){
  homeScreen.hidden = false;
  gameScreen.hidden = true;
  resultScreen.hidden = true;
  buildHome();
})();