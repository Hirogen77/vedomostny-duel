// Slovenský jazyk: úlohy, ktoré sa dajú odvodiť zo zoznamov slov (slabiky, pravopis i/y, tvary slov, vetné členy).
const W = s => s.trim().split(/\s+/);
const SAM = 'aáäeéiíoóuúyý', SLAB = 'lĺrŕ';
export const slabiky = w => { // počet slabík; dvojhlásky ia, ie, iu, ô a slabikotvorné l, r
  const s = w.toLowerCase().replace(/ô/g, 'O').replace(/i[aeu]/g, 'O'); let n = 0;
  for (let i = 0; i < s.length; i++) { const c = s[i], v = x => x && (SAM + 'O').includes(x); if (v(c)) n++; else if (SLAB.includes(c) && i > 0 && !v(s[i - 1]) && !v(s[i + 1])) n++; }
  return n;
};
const SLOVA1 = W(`mama otec dom les pes mačka lopta vlak lietadlo strom kvet slnko mesiac hviezda voda more rieka hora lúka krava koza ovca husa sliepka kohút zajac líška medveď vlk jeleň srna ježko mravec motýľ pavúk ryba kapor žaba had slimák kniha pero ceruzka zošit taška lavica tabuľa škola trieda učiteľka žiak kamarát sestra brat dedko babka teta ujo dieťa jablko hruška slivka čerešňa jahoda malina banán citrón paprika mrkva zemiak cibuľa kapusta uhorka chlieb maslo syr mlieko múka cukor soľ vajce polievka koláč torta med čaj stôl stolička posteľ skriňa okno dvere strecha komín záhrada plot brána cesta most bicykel kolobežka loď raketa hodiny telefón rádio lampa sviečka zápalka oheň dym vietor dážď sneh mráz búrka blesk hrom dúha oblak jeseň zima jar leto oko ucho nos ústa zub ruka noha prst hlava brucho srdce kabát čiapka šál topánka ponožka sukňa košeľa nohavice gombík ihla niť bubon husle gitara píšťala bábika kocka vláčik šarkan sánky korčule balón`);
const TVR = 'hchkgdtnl', IY2 = W(`hýbať chyba chytiť hynúť hymna kyslý kyvadlo kytica kytara dym dýchať dýka tyč týždeň   motyka lyže lysý plyn mlyn týčka vysoký hlboký ticho dieťa žiť šiť čistý čižma ryžový šidlo šípka džíp cisár cibuľa citrón ježko žirafa živý čítať čin šialený liek list líška divadlo diviak tisíc nič nitka kohúty stromy hrady ploty mosty hady kruhy vlaky zuby duby lesy kvety knihy ryby ženy lopty mačky muchy nohy ruky hračky jahody hodiny    páni hrdina cintorín cirkus cicavec čiapka šikovný žihľava džínsy tíško  ľudia chytrý kysnúť gymnasta kýchať kýbeľ dynastia tyran tykadlo  lyko plyš slimák klinec malina hlina klišé dolina dedina rodina pravidlo nízky nikto ďatlíky lístok prasiatko huby medvedíky otázky škatuľky ceruzky rúčky odchýliť uchýliť pochybovať nadýchať oddych dýnka týrať kvetiny  sladký horký mäkký ľahký suchý tichý drahý dlhý tvrdý zlatý žltý biely zelený čierny plný malý veselý cudzí svieži rýdzi líščí vtáčí hovädzí domáci horúci spiaci budúci ležiaci písací`);
const VYB = { b: W(`by aby  bývať byvol bylina bystrý býk obyčaj kobyla bydlisko bytosť obyvateľ dobytok nábytok zvyk bič biely  obilie bicykel biskup bieda nebies hrabivý babička ryba rybička zubiť robiť obidve bitka biológ biografia bižutéria bibliotéka zabiť pribiť ubiť ozubie zábava zabivak`).filter(w => /b[iíyý]/.test(w) && !['nebies', 'zubiť', 'ozubie', 'zabivak', 'hrabivý', 'ryba', 'zvyk'].includes(w)),
  m: W(`my mykať myslieť myseľ umývať mydlo myš hmyz žmýkať priemysel zmysel mýliť mýlka omyl zamyslený šmýkať šmykľavka mýto premýšľať mihať milý minca minúta mier miera miska misa milión míľa milovať miesto miešať dymiť kŕmiť kŕmidlo zima zimný omietka mikrofón minister milimeter mínus smiech umieť primitívny`),
  p: W(`pýcha pýšiť pýtať  kopyto prepych pýr pytliak pyžamo pyré pyramída pýšny opýtať kopýtko pytačky pyrotechnik piť písať pivo píla piecť piesok pieseň piliny pištoľ písmeno pionier pilot pilník pivnica pivonka pichať pilný kopija opica opitý kúpiť lepidlo špina špinavý napísať topiť`),
  r: W(`ryba rýchly ryť rýpať hrýzť kryť korytnačka korýtko strýko ryčať rys kryha Korytnica brýzgať trýzniť rytier trysk bryndza ryža rýľ rytmus rýdzik koryto prikryť skryť Rysy rýpadlo gorila riaditeľ rieka riedky riad rias krieda krik kričať krídlo tri tisíc trieda strihať prijať príroda prísť príbeh korisť skriňa hriech otriasť varič dvorisko`).filter(w => /r[iíyý]/.test(w)),
  s: W(`syn syr sýty  sýpka sypký syseľ syčať sychravý vysychať sýkorka sykavka presýpať nasypať osýpky synček sýrovar synovec sivý sila silný sirota sito sieť sieň signál sirup sídlisko sídlo situácia sitko silueta siréna kosiť hasiť nosiť prosiť`).filter(w => /s[iíyý]/.test(w)),
  v: W(`vy vysoký zvyk    vyžla výživa vykladať vyhrať výhra vyrobiť vydra vyšší zvykať povýšenec vysvedčenie výlet výklad vychádzka vysávač vinič víno vietor vidlička vidieť vidina  víchrica višňa vitamín víťaz vírus  vinný sviatok sviečka svietiť zviera kvitnúť hviezda dvihnúť navinúť`).filter(w => /v[iíyý]/.test(w)),
  z: W(`jazyk prezývať nazývať pozývať vyzývať ozývať prezývka jazykoveda jazýček zima zisk zívať ziapať zips zimomriavky brzičko koziar zinok zisťovať ziskový múzic mrzieť voziť raziť`).filter(w => /z[iíyý]/.test(w) && !['brzičko', 'múzic'].includes(w)) };
const swap = c => ({ i: 'y', y: 'i', í: 'ý', ý: 'í' }[c]);
function iy(S, words, po, celok) {
  if (celok) S.celok(celok);
  const list = [...new Set(words)].map(w => { const m = w.match(new RegExp(`(ch|[${po}])([iíyý])(?![aeu])`)); if (!m) return null; const k = m.index + m[1].length; return { w, k, c: w[k], zle: w.slice(0, k) + swap(w[k]) + w.slice(k + 1) }; }).filter(Boolean);
  const zoz = new Set(words);
  for (const { w, k, c, zle } of list) {
    S.add('iy', 'iy:' + w, `Doplňte chýbajúce písmeno: ${w.slice(0, k)}_${w.slice(k + 1)}`, c, S.shuffle(['i', 'í', 'y', 'ý']));
    if (zoz.has(zle)) continue;
    const o = S.shuffle(list.filter(x => x.w !== w && !zoz.has(x.zle)));
    S.add('iys', 'iy:' + w, 'Ktoré slovo je napísané správne?', w, o.slice(0, 3).map(x => x.zle)); S.add('iyn', 'iy:' + w, 'Ktoré slovo je napísané NEsprávne?', zle, o.slice(3, 6).map(x => x.w));
  }
}
const pism = w => w.replace(/ch/g, 'X').replace(/dz/g, 'X').replace(/dž/g, 'X').length;
const prve = w => /^ch/.test(w) ? 'ch' : w[0];
function hlasky(S, words, o) {
  for (const w of words) {
    if (o.slab) S.num('slab', `Koľko slabík má slovo „${w}“?`, slabiky(w), [1, 2, 3], String, 1);
    if (o.pis) S.num('pis', `Koľko písmen má slovo „${w}“?`, pism(w), [1, 2, 3], String, 1);
    if (o.prve) S.add('prve', 'h:' + w, `Na ktoré písmeno sa začína slovo „${w}“?`, prve(w), S.shuffle(words).map(prve).filter(x => x !== prve(w)));
    if (o.posl) S.add('posl', 'h:' + w, `Na ktoré písmeno sa končí slovo „${w}“?`, w.at(-1), S.shuffle(words).map(x => x.at(-1)));
    if (o.zac) S.add('zac', 'h:' + w, `Ktoré slovo sa začína na ${prve(w).toUpperCase()}?`, w, S.shuffle(words.filter(x => prve(x) !== prve(w))));
    if (o.nslab) S.add('nslab', 'h:' + w, `Ktoré slovo má ${slabiky(w)} ${slabiky(w) === 1 ? 'slabiku' : slabiky(w) < 5 ? 'slabiky' : 'slabík'}?`, w, S.shuffle(words.filter(x => slabiky(x) !== slabiky(w))));
  }
}
const ABC = 'a á ä b c č d ď dz dž e é f g h ch i í j k l ĺ ľ m n ň o ó ô p q r ŕ s š t ť u ú v w x y ý z ž'.split(' ');
const kol = new Intl.Collator('sk');
function abeceda(S, words, n) {
  for (let i = 0; i < ABC.length - 1; i++) { const near = d => ABC[i + d]; S.add('abc', 'abc' + i, `Ktoré písmeno nasleduje v abecede hneď po ${ABC[i]}?`, ABC[i + 1], [near(2), near(-1), near(3), near(-2), near(4), near(-3)].filter(x => x && x !== ABC[i + 1])); S.add('abcp', 'abc' + i, `Ktoré písmeno je v abecede hneď pred ${ABC[i + 1]}?`, ABC[i], [near(-1), near(2), near(-2), near(3), near(4), near(5)].filter(x => x && x !== ABC[i])); }
  for (let k = 0; k < n; k++) { const s = S.shuffle(words).slice(0, 4).sort(kol.compare); S.add('prvea', 'pa:' + s.join(), `Ktoré zo slov ${S.shuffle(s).join(', ')} je v abecede prvé?`, s[0], s.slice(1)); if (k % 2) S.add('posla', 'pa:' + s.join(), `Ktoré zo slov ${S.shuffle(s).join(', ')} je v abecede posledné?`, s[3], s.slice(0, 3)); }
}
// podstatné mená: rod, vzor, tvary jednotného čísla (N, G, D, A, L, I) a N, G množného čísla
const SKL = `chlap|m|chlapa|chlapovi|chlapa|chlapovi|chlapom|chlapi|chlapov
žiak|m|žiaka|žiakovi|žiaka|žiakovi|žiakom|žiaci|žiakov
učiteľ|m|učiteľa|učiteľovi|učiteľa|učiteľovi|učiteľom|učitelia|učiteľov
hrdina|m|hrdinu|hrdinovi|hrdinu|hrdinovi|hrdinom|hrdinovia|hrdinov
dub|m|duba|dubu|dub|dube|dubom|duby|dubov
strom|m|stromu|stromu|strom|strome|stromom|stromy|stromov
hrad|m|hradu|hradu|hrad|hrade|hradom|hrady|hradov
stroj|m|stroja|stroju|stroj|stroji|strojom|stroje|strojov
kľúč|m|kľúča|kľúču|kľúč|kľúči|kľúčom|kľúče|kľúčov
koláč|m|koláča|koláču|koláč|koláči|koláčom|koláče|koláčov
žena|ž|ženy|žene|ženu|žene|ženou|ženy|žien
škola|ž|školy|škole|školu|škole|školou|školy|škôl
kniha|ž|knihy|knihe|knihu|knihe|knihou|knihy|kníh
ulica|ž|ulice|ulici|ulicu|ulici|ulicou|ulice|ulíc
ruža|ž|ruže|ruži|ružu|ruži|ružou|ruže|ruží
stanica|ž|stanice|stanici|stanicu|stanici|stanicou|stanice|staníc
dlaň|ž|dlane|dlani|dlaň|dlani|dlaňou|dlane|dlaní
pieseň|ž|piesne|piesni|pieseň|piesni|piesňou|piesne|piesní
posteľ|ž|postele|posteli|posteľ|posteli|posteľou|postele|postelí
kosť|ž|kosti|kosti|kosť|kosti|kosťou|kosti|kostí
radosť|ž|radosti|radosti|radosť|radosti|radosťou|radosti|radostí
noc|ž|noci|noci|noc|noci|nocou|noci|nocí
mesto|s|mesta|mestu|mesto|meste|mestom|mestá|miest
okno|s|okna|oknu|okno|okne|oknom|okná|okien
jablko|s|jablka|jablku|jablko|jablku|jablkom|jablká|jabĺk
srdce|s|srdca|srdcu|srdce|srdci|srdcom|srdcia|sŕdc
pole|s|poľa|poľu|pole|poli|poľom|polia|polí
vysvedčenie|s|vysvedčenia|vysvedčeniu|vysvedčenie|vysvedčení|vysvedčením|vysvedčenia|vysvedčení
cvičenie|s|cvičenia|cvičeniu|cvičenie|cvičení|cvičením|cvičenia|cvičení
dievča|s|dievčaťa|dievčaťu|dievča|dievčati|dievčaťom|dievčatá|dievčat
zviera|s|zvieraťa|zvieraťu|zviera|zvierati|zvieraťom|zvieratá|zvierat`.split('\n').map(l => l.split('|'));
const PAD = ['nominatív', 'genitív', 'datív', 'akuzatív', 'lokál', 'inštrumentál'], PRED = { 1: 'bez', 2: 'k', 3: 'vidím', 4: 'o', 5: 's' };
function tvary(S, o) {
  for (const w of SKL) {
    const T = [w[0], ...w.slice(2, 7)];
    if (o.urci) for (let i = 1; i < 6; i++) { const p = i === 2 && /^[kg]/.test(T[2]) ? 'ku' : i === 5 && /^[szšž]/.test(T[5]) ? 'so' : PRED[i]; S.add('pad', `p:${w[0]}`, `V ktorom páde je podstatné meno v spojení „${p} ${T[i]}“?`, `v ${PAD[i] === 'lokál' ? 'lokáli' : PAD[i] + 'e'}`, S.shuffle([0, 1, 2, 3, 4, 5].filter(j => j !== i)).map(j => `v ${PAD[j] === 'lokál' ? 'lokáli' : PAD[j] + 'e'}`)); }
    if (o.tvor) for (let i = 1; i < 6; i++) S.add('tvar', `p:${w[0]}`, `Aký je ${PAD[i]} jednotného čísla slova „${w[0]}“?`, T[i], S.shuffle([...new Set([...T, w[7], w[8]])].filter(x => x !== T[i])));
    if (o.mn) { S.add('mn', `p:${w[0]}`, `Aký je nominatív množného čísla slova „${w[0]}“?`, w[7], S.shuffle([...new Set([...T, w[8]])].filter(x => x !== w[7]))); S.add('mng', `p:${w[0]}`, `Aký je genitív množného čísla slova „${w[0]}“?`, w[8], S.shuffle([...new Set([...T, w[7]])].filter(x => x !== w[8]))); }
    if (o.rod) S.add('rod', `p:${w[0]}`, `Akého rodu je podstatné meno „${w[0]}“?`, { m: 'mužského', ž: 'ženského', s: 'stredného' }[w[1]], ['mužského', 'ženského', 'stredného', 'nemá rod'].filter(x => x !== { m: 'mužského', ž: 'ženského', s: 'stredného' }[w[1]]));
  }
}
// vety so známymi vetnými členmi
const V = { m: { s: ['otec', 'sused', 'brat', 'kuchár', 'žiak', 'dedko', 'tréner'], a: ['starý', 'mladý', 'veselý', 'šikovný', 'unavený', 'vysoký'], v: ['priniesol', 'našiel', 'kúpil', 'stratil', 'opravil', 'odložil'] }, ž: { s: ['mama', 'suseda', 'sestra', 'kuchárka', 'žiačka', 'babka', 'trénerka'], a: ['stará', 'mladá', 'veselá', 'šikovná', 'unavená', 'vysoká'], v: ['priniesla', 'našla', 'kúpila', 'stratila', 'opravila', 'odložila'] },
  o: ['loptu', 'knihu', 'hodinky', 'dáždnik', 'bicykel', 'mapu', 'stoličku', 'kľúče'], c: ['včera', 'ráno', 'večer', 'v pondelok', 'v lete', 'dnes'], p: ['v záhrade', 'na dvore', 'v škole', 'pri dome', 'na trhu', 'v pivnici'] };
function vety(S, n, ot) {
  for (let i = 0, k = 0; i < n * 4 && k < n; i++) {
    const g = V[S.one(['m', 'ž'])], s = S.one(g.s), a = S.one(g.a), v = S.one(g.v), o = S.one(V.o), c = S.one(V.c), p = S.one(V.p), cc = c[0].toUpperCase() + c.slice(1), veta = `${cc} ${a} ${s} ${v} ${p} ${o}.`, m = { podmet: s, prísudok: v, predmet: o, 'príslovkové určenie miesta': p, 'príslovkové určenie času': c, 'zhodný prívlastok': a };
    const q = S.one(ot), ok = q.f(m, { s, a, v, o, c, p }); if (S.add(q.g, 'v:' + veta, q.t.replace('{}', veta), ok.ok, S.shuffle(ok.w))) k++;
  }
}
const clen = x => ({ g: 'clen', t: `Čo je vo vete „{}“ ${x}?`, f: m => ({ ok: m[x], w: Object.entries(m).filter(([k]) => k !== x).map(e => e[1]) }) });
const urc = (x, k) => ({ g: 'urc', t: `Určte vetný člen „${''}@“ vo vete „{}“`, f: m => ({ ok: x, w: Object.keys(m).filter(y => y !== x) }), k });

const SLOV = `písať|píšem píšeš píše píšeme píšete píšu
čítať|čítam čítaš číta čítame čítate čítajú
robiť|robím robíš robí robíme robíte robia
niesť|nesiem nesieš nesie nesieme nesiete nesú
spať|spím spíš spí spíme spíte spia
volať|volám voláš volá voláme voláte volajú
kresliť|kreslím kreslíš kreslí kreslíme kreslíte kreslia
pracovať|pracujem pracuješ pracuje pracujeme pracujete pracujú
cestovať|cestujem cestuješ cestuje cestujeme cestujete cestujú
hrať|hrám hráš hrá hráme hráte hrajú
variť|varím varíš varí varíme varíte varia
bežať|bežím bežíš beží bežíme bežíte bežia
sedieť|sedím sedíš sedí sedíme sedíte sedia
ležať|ležím ležíš leží ležíme ležíte ležia
hovoriť|hovorím hovoríš hovorí hovoríme hovoríte hovoria
piť|pijem piješ pije pijeme pijete pijú
žiť|žijem žiješ žije žijeme žijete žijú
umývať|umývam umývaš umýva umývame umývate umývajú
brať|beriem berieš berie berieme beriete berú
vedieť|viem vieš vie vieme viete vedia
chcieť|chcem chceš chce chceme chcete chcú
jesť|jem ješ je jeme jete jedia
tancovať|tancujem tancuješ tancuje tancujeme tancujete tancujú
spievať|spievam spievaš spieva spievame spievate spievajú`.split('\n').map(l => { const [i, t] = l.split('|'); return [i, t.split(' ')]; });
const OS = ['1. osoba jednotného čísla', '2. osoba jednotného čísla', '3. osoba jednotného čísla', '1. osoba množného čísla', '2. osoba množného čísla', '3. osoba množného čísla'];
function slovesa(S, tvor) {
  for (const [inf, t] of SLOV) t.forEach((x, i) => {
    if (x !== 'je') S.add('osoba', `sl:${inf}`, `Ktorú osobu a číslo vyjadruje sloveso „${x}“?`, OS[i], S.shuffle(OS.filter((_, j) => j !== i)));
    if (tvor) S.add('tvarsl', `sl:${inf}`, `Aký je tvar slovesa „${inf}“ (${OS[i]}, prítomný čas)?`, x, S.shuffle(t.filter(y => y !== x)));
    S.add('neur', `sl:${inf}`, `Aký je neurčitok slovesa „${x}“?`, inf, S.shuffle(SLOV.map(y => y[0])));
  });
}
const STUP = `dobrý lepší|zlý horší|veľký väčší|malý menší|pekný krajší|mladý mladší|starý starší|vysoký vyšší|nízky nižší|ďaleký ďalší|blízky bližší|krátky kratší|dlhý dlhší|široký širší|úzky užší|hlboký hlbší|ťažký ťažší|ľahký ľahší|rýchly rýchlejší|pomalý pomalší|silný silnejší|slabý slabší|teplý teplejší|studený studenší|múdry múdrejší|hlúpy hlúpejší|bohatý bohatší|chudobný chudobnejší|čistý čistejší|tichý tichší|hlasný hlasnejší|drahý drahší|lacný lacnejší|sladký sladší|tmavý tmavší|svetlý svetlejší|tvrdý tvrdší|mäkký mäkší|zdravý zdravší|veselý veselší`.replace('ďaleký ďalší|', '').split('|').map(x => x.split(' '));
function stupne(S) {
  STUP.forEach(([a, b], i) => { const c = 'naj' + b, o = S.shuffle(STUP.filter((_, j) => j !== i)), zl = [a.slice(0, -1) + 'ejší', a.slice(0, -1) + 'ší', a.slice(0, -1) + 'ovší'].filter(x => x !== b);
    S.add('st2', 'st:' + a, `Aký je druhý stupeň prídavného mena „${a}“?`, b, [c, ...zl, o[0][1]]); S.add('st3', 'st:' + a, `Aký je tretí stupeň prídavného mena „${a}“?`, c, [b, 'naj' + a, o[1][1], ...zl.map(x => 'naj' + x)]);
    S.add('st1', 'st:' + a, `Aký je prvý stupeň prídavného mena „${c}“?`, a, o.map(x => x[0]));
    S.add('stk', 'st:' + a, `V ktorom stupni je prídavné meno „${b}“?`, 'v druhom', ['v prvom', 'v treťom', 'nedá sa stupňovať']); S.add('stk3', 'st:' + a, `V ktorom stupni je prídavné meno „${c}“?`, 'v treťom', ['v prvom', 'v druhom', 'nedá sa stupňovať']);
  });
}
export default function sjl(S, r) {
  if (r === 1) { S.celok('Hlásky a písmená'); hlasky(S, SLOVA1, { prve: 1, posl: 1, zac: 1 }); hlasky(S, SLOVA1.filter(w => pism(w) < 7 && !/ch|dz|dž/.test(w)), { pis: 1 }); S.celok('Slabiky'); hlasky(S, SLOVA1, { slab: 1, nslab: 1 }); }
  if (r === 2) { S.celok('Abeceda'); abeceda(S, SLOVA1, 160); iy(S, IY2, 'hkgdtnlžščcďťňľjz', 'Písanie i, í, y, ý'); S.celok('Slabiky'); hlasky(S, SLOVA1.filter(w => slabiky(w) > 1), { slab: 1 }); }
  if (r === 3) { for (const k of Object.keys(VYB)) iy(S, VYB[k], k, `Vybrané slová po ${k}`); }
  if (r === 4) { S.celok('Podstatné mená'); tvary(S, { rod: 1, urci: 1, mn: 1 }); S.celok('Vybrané slová'); iy(S, Object.values(VYB).flat(), 'bmprsvz'); }
  if (r === 5) { S.celok('Skloňovanie podstatných mien'); tvary(S, { urci: 1, tvor: 1, mn: 1 }); S.celok('Pravopis i, y'); iy(S, Object.values(VYB).flat(), 'bmprsvz'); }
  if (r === 4) { S.celok('Slovesá'); slovesa(S, false); }
  if (r === 6) { S.celok('Slovesá'); slovesa(S, true); S.celok('Stupňovanie prídavných mien'); stupne(S); }
  if (r === 7) { S.celok('Vetné členy'); vety(S, 420, ['podmet', 'prísudok', 'predmet', 'príslovkové určenie miesta', 'príslovkové určenie času', 'zhodný prívlastok'].map(clen)); }
  if (r === 8 || r === 9) { S.celok('Vetné členy a sklady'); vety(S, r === 8 ? 300 : 200, [{ g: 'prisk', t: 'Ktoré slová tvoria vo vete „{}“ prisudzovací sklad?', f: (_, x) => ({ ok: `${x.s} ${x.v}`, w: [`${x.a} ${x.s}`, `${x.v} ${x.o}`, `${x.v} ${x.p}`, `${x.v} ${x.c}`] }) }, { g: 'zhodsk', t: 'Ktoré slová tvoria vo vete „{}“ určovací sklad s prívlastkom?', f: (_, x) => ({ ok: `${x.a} ${x.s}`, w: [`${x.s} ${x.v}`, `${x.v} ${x.o}`, `${x.v} ${x.p}`] }) }, { g: 'predsk', t: 'Ktoré slová tvoria vo vete „{}“ určovací sklad s predmetom?', f: (_, x) => ({ ok: `${x.v} ${x.o}`, w: [`${x.s} ${x.v}`, `${x.a} ${x.s}`, `${x.v} ${x.p}`] }) }, { g: 'miestsk', t: 'Ktoré slová tvoria vo vete „{}“ sklad s príslovkovým určením miesta?', f: (_, x) => ({ ok: `${x.v} ${x.p}`, w: [`${x.s} ${x.v}`, `${x.a} ${x.s}`, `${x.v} ${x.o}`] }) }, ...['podmet', 'zhodný prívlastok', 'predmet'].map(clen)]); }
}
