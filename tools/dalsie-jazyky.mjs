// Slovíčka v šiestich jazykoch: význam, preklad a rozpoznanie jazyka.
const J = [['nemčine', 'nemecké', 'po nemecky', 'nemčina'], ['francúzštine', 'francúzske', 'po francúzsky', 'francúzština'], ['taliančine', 'talianske', 'po taliansky', 'taliančina'], ['španielčine', 'španielske', 'po španielsky', 'španielčina'], ['maďarčine', 'maďarské', 'po maďarsky', 'maďarčina'], ['poľštine', 'poľské', 'po poľsky', 'poľština']];
const W = `dom=Haus/maison/casa/casa/ház/dom
voda=Wasser/eau/acqua/agua/víz/woda
chlieb=Brot/pain/pane/pan/kenyér/chleb
mačka=Katze/chat/gatto/gato/macska/kot
pes=Hund/chien/cane/perro/kutya/pies
kniha=Buch/livre/libro/libro/könyv/książka
škola=Schule/école/scuola/escuela/iskola/szkoła
stôl=Tisch/table/tavolo/mesa/asztal/stół
okno=Fenster/fenêtre/finestra/ventana/ablak/okno
dievča=Mädchen/fille/ragazza/chica/lány/dziewczyna
chlapec=Junge/garçon/ragazzo/chico/fiú/chłopiec
mlieko=Milch/lait/latte/leche/tej/mleko
syr=Käse/fromage/formaggio/queso/sajt/ser
jablko=Apfel/pomme/mela/manzana/alma/jabłko
slnko=Sonne/soleil/sole/sol/nap/słońce
mesiac na oblohe=Mond/lune/luna/luna/hold/księżyc
strom=Baum/arbre/albero/árbol/fa/drzewo
kvet=Blume/fleur/fiore/flor/virág/kwiat
červený=rot/rouge/rosso/rojo/piros/czerwony
modrý=blau/bleu/blu/azul/kék/niebieski
zelený=grün/vert/verde/verde/zöld/zielony
biely=weiß/blanc/bianco/blanco/fehér/biały
čierny=schwarz/noir/nero/negro/fekete/czarny
jeden=eins/un/uno/uno/egy/jeden
päť=fünf/cinq/cinque/cinco/öt/pięć
desať=zehn/dix/dieci/diez/tíz/dziesięć
pondelok=Montag/lundi/lunedì/lunes/hétfő/poniedziałek
nedeľa=Sonntag/dimanche/domenica/domingo/vasárnap/niedziela
priateľ=Freund/ami/amico/amigo/barát/przyjaciel
láska=Liebe/amour/amore/amor/szerelem/miłość
srdce=Herz/cœur/cuore/corazón/szív/serce
ruka=Hand/main/mano/mano/kéz/ręka
noc=Nacht/nuit/notte/noche/éj/noc
deň=Tag/jour/giorno/día/nap/dzień
auto=Auto/voiture/macchina/coche/autó/samochód
vlak=Zug/train/treno/tren/vonat/pociąg
ulica=Straße/rue/strada/calle/utca/ulica
ryba=Fisch/poisson/pesce/pescado/hal/ryba
vajce=Ei/œuf/uovo/huevo/tojás/jajko
víno=Wein/vin/vino/vino/bor/wino`.split('\n').map(l => { const [a, b] = l.split('='); return [a, b.split('/')]; });
export default function (S) {
  const T = (g, f, q, ok, w) => S.add(g, f, q, ok, S.shuffle([...new Set(w)].filter(x => x !== ok)));
  J.forEach(([v, prid, po, meno], j) => W.forEach(([sk, t], i) => {
    const s = t[j], f = 'sl' + j + '/' + i, rovn = W.filter(x => x[1][j] === s).map(x => x[0]);
    if (s !== sk) { if (rovn.length === 1) T('vyz' + j, f, `Čo znamená ${prid} slovo „${s}“?`, sk, W.filter(x => x !== W[i]).map(x => x[0])); T('pre' + j, f, `Ako sa ${po} povie „${sk}“?`, s, W.map(x => x[1][j])); }
    if (t.filter(x => x === s).length === 1 && s !== sk) T('jaz', f, `V ktorom jazyku znamená slovo „${s}“ to isté čo slovenské „${sk}“?`, meno, J.map(x => x[3]));
  }));
}
