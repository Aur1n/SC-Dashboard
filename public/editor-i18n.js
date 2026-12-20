// The layout editor's language: the one set in the app (the window passes ?lang=; else the
// deck's own choice or the browser's). The editor builds its text in code, so this watches
// the page and translates what appears: exact texts first, then patterns with {0}, {1}...
// for the parts that change. The deck preview in the middle is drawn by the deck and
// translated by it (i18n.js). A text with no entry stays English.
(function () {
  "use strict";
  const I = window.DeckI18n;
  if (!I) return;
  const asked = new URLSearchParams(location.search).get("lang");
  if (asked && I.languages.some(([code]) => code === asked)) I.set(asked, false);

  const HU = {
    '"{0}" also shows on {1} as a copy. Delete those copies too?': '„{0}” másolatként itt is látszik: {1}. A másolatokat is törlöd?',
    '"{0}" is already on this panel.': '„{0}” már rajta van ezen a panelen.',
    "- can't be edited here yet": "- itt még nem szerkeszthető",
    'A copy of "{0}" from "{1}": the same buttons, so a press here is the same press. Its own size and place are set here.': '„{0}” másolata ebből: „{1}”: ugyanazok a gombok, így az itteni lenyomás ugyanaz a lenyomás. A saját méretét és helyét itt állítod.',
    "A copy: the same buttons as the original": "Másolat: ugyanazok a gombok, mint az eredetin",
    "A group can't go inside a group.": "Csoport nem kerülhet csoportba.",
    "A phone, or a small tablet turned sideways": "Telefon, vagy oldalra fordított kis tablet",
    "A tablet": "Tablet",
    "Add": "Hozzáadás",
    "Add (on the left) puts new buttons, groups and headers on the panel in focus, and shows clusters and buttons already in the layout again as copies.": "A Hozzáadás (balra) új gombokat, csoportokat és fejléceket tesz a megnyitott panelre, és a már meglévő csoportokat és gombokat másolatként újra megmutatja.",
    "Add a button to the panel you're looking at": "Gomb hozzáadása a most nézett panelhez",
    "Add a button…": "Gomb hozzáadása…",
    "Add a key…": "Billentyű hozzáadása…",
    "Add a page": "Lap hozzáadása",
    "Add a {0}": "{0} hozzáadása",
    "Add and panels": "Hozzáadás és panelek",
    "Add button": "Gomb hozzáadása",
    'Added "{0}". It flows into place; drag it to move it.': 'Hozzáadva: „{0}”. A helyére folyik; húzással mozgathatod.',
    "Added a button. Set its label and keys on the right.": "Gomb hozzáadva. A feliratát és billentyűit jobbra állíthatod.",
    "Added a copy: it shows the same buttons, so a press on either is the same press.": "Másolat hozzáadva: ugyanazokat a gombokat mutatja, így bármelyik lenyomása ugyanaz.",
    'Added the panel "{0}".': 'Panel hozzáadva: „{0}”.',
    "Added {0}. Set it up on the right.": "Hozzáadva: {0}. Jobbra állíthatod be.",
    'Adds to "{0}"': 'Ide ad hozzá: „{0}”',
    'Adds to the group "{0}"': 'A „{0}” csoportba ad hozzá',
    "Already on this panel": "Már rajta van ezen a panelen",
    "Also used by other buttons, so voice ignores: {0}": "Más gombok is használják, ezért a hang figyelmen kívül hagyja: {0}",
    "Automatic": "Automatikus",
    "Back to the default": "Vissza az alaphelyzetre",
    "Button": "Gomb",
    "Button grid": "Gombrács",
    'Buttons in automatic grids and menus keep their place in the grid; move them with "Earlier" and "Later".': 'Az automatikus rácsokban és menükben a gombok a rácsban kapják a helyüket; mozgasd őket az „Előbbre” és „Hátrébb” gombbal.',
    "Can't open the editor": "A szerkesztő nem nyitható meg",
    "Caption": "Felirat",
    "Center": "Közép",
    "Center sliders": "Csúszkák középre",
    "Check both screen sizes and both views at the top. Saving makes your own copy; the built-in layouts never change.": "Nézd meg mindkét képernyőméretet és mindkét nézetet felül. A mentés saját másolatot készít; a beépített elrendezések soha nem változnak.",
    "Click a button to select it, then drag it to move it, or drag the yellow corner to resize it. Arrow keys nudge it (hold Shift for bigger steps).": "Kattints egy gombra a kijelöléséhez, aztán húzással mozgasd, vagy a sárga sarkát húzva méretezd át. A nyílbillentyűk finoman tolják (Shiftel nagyobb lépésekkel).",
    "Click a part on the preview, or here, to edit it. While the group is selected, Add puts things in it.": "Kattints egy részre az előnézeten vagy itt a szerkesztéséhez. Amíg a csoport ki van jelölve, a Hozzáadás ebbe teszi az új dolgokat.",
    "Click something to select it. Drag it to reorder (the rest moves out of the way), or hold Shift (or pick Pin) to pin it to a cell. Drag its corner to resize it by whole cells.": "Kattints valamire a kijelöléséhez. Húzd az átrendezéshez (a többi arrébb megy), vagy tartsd nyomva a Shiftet (vagy válaszd a Pin-t), hogy egy cellához rögzítsd. A sarkát húzva egész cellákkal méretezheted.",
    "Click to add at the end, or drag onto a cell. Things already in the layout come in as copies: the same buttons, shown again.": "Kattints a végére adáshoz, vagy húzd egy cellára. Ami már az elrendezésben van, másolatként jön be: ugyanazok a gombok, újra megmutatva.",
    "Cockpit controls (the gear lever, the level sliders, the speed fader and the mode dial) move and resize the same way; their buttons are listed when you select one.": "A pilótafülke vezérlői (a futómű-kar, a szintcsúszkák, a sebességfader és az üzemmód-tárcsa) ugyanígy mozognak és méreteződnek; a gombjaik listázva vannak, ha kijelölsz egyet.",
    "Color": "Szín",
    "Columns it's made on": "Oszlopok, amelyeken készült",
    "Combat": "Harc",
    "Comms": "Kommunikáció",
    "Compact": "Kompakt",
    "Connecting…": "Csatlakozás…",
    "Controls and their parts can't be duplicated: their buttons would share ids.": "A vezérlők és részeik nem kettőzhetők: a gombjaik azonos azonosítón osztoznának.",
    "Convert to grid": "Átalakítás rácsra",
    "Converted. This is a new layout, not saved yet; the 2.0 one stays as it was. Check it on both screen sizes, then Save.": "Átalakítva. Ez egy új, még el nem mentett elrendezés; a 2.0-s marad, ahogy volt. Nézd meg mindkét képernyőméreten, aztán Mentés.",
    "Converting opens a new, unsaved copy. Discard your unsaved changes to this one?": "Az átalakítás új, nem mentett másolatot nyit. Elveted ennek a nem mentett módosításait?",
    "Copy": "Másolat",
    "Copy the selected button, or add a copy of the selected cluster (Ctrl+D)": "A kijelölt gomb másolása, vagy a kijelölt csoport másolatának hozzáadása (Ctrl+D)",
    "Couldn't convert it: {0}": "Nem sikerült átalakítani: {0}",
    "Couldn't open the layout: {0}": "Az elrendezés nem nyitható meg: {0}",
    "Couldn't read that file: {0}": "A fájl nem olvasható: {0}",
    "Crew": "Legénység",
    "Danger (hazard stripes)": "Veszély (figyelmeztető csíkok)",
    "Danger zone": "Veszélyzóna",
    "Deck settings: icons and labels": "A pult beállításai: ikonok és feliratok",
    "Deck settings: icons only; the layout's own Labels settings still win": "A pult beállításai: csak ikonok; az elrendezés saját Feliratok beállítása erősebb",
    "Default": "Alapértelmezett",
    "Delete": "Törlés",
    "Delete page": "Lap törlése",
    "Delete panel": "Panel törlése",
    'Delete the panel "{0}" and everything on it?': 'Törlöd a „{0}” panelt és mindent rajta?',
    "Delete the selected item (Delete)": "A kijelölt elem törlése (Delete)",
    'Deleted "{0}". Undo brings it back.': 'Törölve: „{0}”. A Visszavonás visszahozza.',
    'Deleted the panel "{0}". Undo brings it back.': 'A „{0}” panel törölve. A Visszavonás visszahozza.',
    "Density ({0} screens)": "Sűrűség ({0} képernyők)",
    "Discard your unsaved changes?": "Elveted a nem mentett módosításaidat?",
    "Drag the corner on the preview to resize. Min {0} × {1}, max {2} × {3}.": "Húzd az előnézeten a sarkát az átméretezéshez. Legalább {0} × {1}, legfeljebb {2} × {3}.",
    "Drag to resize": "Húzd az átméretezéshez",
    "Drag to resize by whole cells": "Húzd az átméretezéshez egész cellákkal",
    "Drop": "Ejtés",
    "Drop it on a panel's grid.": "Ejtsd egy panel rácsára.",
    "Duplicate": "Kettőzés",
    "Each panel is a grid. Things flow in order and fill the rows; on a screen with fewer columns they shrink and wrap, so they always stay lined up.": "Minden panel egy rács. A dolgok sorrendben folynak, és kitöltik a sorokat; kevesebb oszlopú képernyőn összébb húzódnak és tördelődnek, így mindig egymáshoz igazodnak.",
    "Each step of the fader taps Step up or Step down once, at most 5 per drag. It shows the steps sent, not the game.": "A fader minden lépése egyszer koppint a Lépés fel vagy Lépés le gombra, húzásonként legfeljebb 5-ször. Az elküldött lépéseket mutatja, nem a játékot.",
    "Each step of the slider taps Step up or Step down once, at most 5 per drag. It shows the steps sent, not the game.": "A csúszka minden lépése egyszer koppint a Lépés fel vagy Lépés le gombra, húzásonként legfeljebb 5-ször. Az elküldött lépéseket mutatja, nem a játékot.",
    "Earlier": "Előbbre",
    "Edit the layout": "Az elrendezés szerkesztése",
    "Edit the original": "Az eredeti szerkesztése",
    "Editing": "Szerkesztés",
    "Eject slider": "Kilökés-csúszka",
    "Emotes": "Gesztusok",
    "Empty panel": "Üres panel",
    "Empty panel. Click or drag something from Add on the left.": "Üres panel. Kattints vagy húzz rá valamit a bal oldali Hozzáadásból.",
    "Empty. With the group selected, things from Add go into it.": "Üres. Ha a csoport ki van jelölve, a Hozzáadásból jövő dolgok ide kerülnek.",
    "Export": "Exportálás",
    "Exported as {0}.json. Send that file to share the layout.": "Exportálva: {0}.json. Küldd el a fájlt az elrendezés megosztásához.",
    "Fader": "Fader",
    "Find a button or cluster": "Gomb vagy csoport keresése",
    "Fit window": "Ablakhoz igazít",
    "Flight": "Repülés",
    "Flow": "Folyás",
    "Follow game keybind": "Követi a játék billentyűkötését",
    "From a preset: a wide dashboard of the clusters this layout has (any it lacks are left out).": "Előbeállításból: az elrendezés csoportjaiból álló széles műszerfal (amik hiányoznak, kimaradnak).",
    "Gear lever": "Futómű-kar",
    "Group": "Csoport",
    "Gunner": "Lövész",
    "Halves show in the two-halves view and, in order, in the one-panel view too. One-panel-only panels are for wide dashboards.": "A felek a kétfeles nézetben látszanak, és sorrendben az egypaneles nézetben is. A csak-egypaneles panelek a széles műszerfalaknak valók.",
    "Has its own size on {0} screens. Untick to use its size for every screen.": "Saját mérete van a(z) {0} képernyőkön. Vedd ki a pipát, hogy a mérete minden képernyőre érvényes legyen.",
    "Hauler": "Szállító",
    "Header": "Fejléc",
    "Height": "Magasság",
    "Height in cells": "Magasság cellákban",
    "Hidden on {0} screens": "Rejtve a(z) {0} képernyőkön",
    "Hidden on {0} screens; the rest flows into its place there. The panel's settings on a {1} screen can bring it back.": "Rejtve a(z) {0} képernyőkön; a többi a helyére folyik. A panel beállításai egy {1} képernyőn visszahozhatják.",
    "Hide (icons only)": "Elrejt (csak ikonok)",
    "Higher": "Feljebb",
    "Hold (held while your finger is down)": "Tartás (amíg az ujjad lent van)",
    "Hold time (milliseconds)": "Tartási idő (ezredmásodperc)",
    "How it presses": "Hogyan nyom",
    "How it works": "Hogyan működik",
    "Icon": "Ikon",
    "Icons only": "Csak ikonok",
    "Import…": "Importálás…",
    "In layout pixels. You can also drag in the preview.": "Elrendezés-képpontban. Az előnézetben húzhatod is.",
    "In layout pixels. You can also drag it, or drag the yellow corner, in the preview.": "Elrendezés-képpontban. Az előnézetben húzhatod, vagy a sárga sarkát húzhatod.",
    "In the layout but on no list. Pick one and choose where it shows.": "Az elrendezésben van, de egyik listán sincs. Válassz egyet, és add meg, hol látszik.",
    "Inherit": "Örökli",
    "Inherit follows Button labels in each tablet's Deck settings. Clusters and buttons can set their own.": "Az Örökli a Gombfeliratok beállítást követi az egyes tabletek pult-beállításaiban. A csoportok és gombok saját beállítást is adhatnak.",
    "Inherit follows its cluster or group, else the panel. A button without an icon always shows its label; hidden, it still has its name for screen readers and voice.": "Az Örökli a csoportját vagy a panelt követi. Az ikon nélküli gomb mindig mutatja a feliratát; elrejtve is megvan a neve a képernyőolvasóknak és a hangnak.",
    "Inherit follows the group it's in, else the panel. Its buttons can set their own.": "Az Örökli a csoportját követi, különben a panelt. A gombjai saját beállítást adhatnak.",
    "Inside it": "Benne",
    "It flows in order with the rest. Drag it to reorder, or hold Shift while dropping to pin it to a cell.": "A többivel együtt sorrendben folyik. Húzd az átrendezéshez, vagy tartsd nyomva a Shiftet ejtéskor, hogy cellához rögzítsd.",
    "Its buttons": "Gombjai",
    'Its label ("{0}") always works too.': 'A felirata („{0}”) mindig működik.',
    "Keep it on the cell it's on now": "Maradjon azon a cellán, ahol most van",
    "Keys": "Billentyűk",
    "Label": "Felirat",
    "Labels": "Feliratok",
    "Landing": "Leszállás",
    "Large": "Nagy",
    "Large screens": "Nagy képernyők",
    "Later": "Hátrébb",
    "Later ▶": "Hátrébb ▶",
    "Layout": "Elrendezés",
    "Layout editor": "Elrendezés-szerkesztő",
    "Layout to edit": "Szerkesztendő elrendezés",
    "Left": "Bal",
    "Left half": "Bal fél",
    "Left, top, width, height": "Bal, felső, szélesség, magasság",
    "Level slider": "Szintcsúszka",
    "Long press (held for a set time)": "Hosszú nyomás (megadott ideig tartva)",
    "Look": "Kinézet",
    "Lower": "Lejjebb",
    "Menu": "Menü",
    "Miner": "Bányász",
    "Mining": "Bányászat",
    "Missing: {0}": "Hiányzik: {0}",
    "Mode": "Mód",
    "Mode dial": "Üzemmód-tárcsa",
    "Mode header": "Üzemmód-fejléc",
    "Mode switch": "Üzemmód-kapcsoló",
    "Move a part to the other side, up or down, or hide it. Engage Quantum starts inside Controls: give it a side to take it out.": "Tegyél egy részt a másik oldalra, feljebb vagy lejjebb, vagy rejtsd el. Az Engage Quantum a Controls belsejében indul: adj neki oldalt, hogy kivedd onnan.",
    "Move to…": "Áthelyezés…",
    "Name": "Név",
    "New button": "Új gomb",
    "New panel": "Új panel",
    "No icon": "Nincs ikon",
    "No layouts to edit.": "Nincs szerkeszthető elrendezés.",
    "No panel to add to": "Nincs panel, amihez hozzáadhatnál",
    "No panels.": "Nincsenek panelek.",
    "None": "Nincs",
    "Not saved: {0}": "Nincs mentve: {0}",
    "Not shown": "Nem látszik",
    "Nothing matches.": "Semmi nem egyezik.",
    'Nothing on "{0}" is pinned.': 'A „{0}” panelen semmi nincs rögzítve.',
    "On foot": "Gyalog",
    "On the grid": "A rácson",
    "One panel": "Egy panel",
    "One panel only": "Csak egy panel",
    "One phrase per line, e.g. gear up": "Soronként egy kifejezés, pl. gear up",
    "Open a grid copy of this layout that fits every screen. The original stays as it is.": "Megnyitja az elrendezés rácsos másolatát, ami minden képernyőre illik. Az eredeti marad, ahogy volt.",
    "Open a layout file someone shared, to look at it and save it as yours": "Megosztott elrendezésfájl megnyitása, hogy megnézd és sajátként mentsd",
    "Open one to change its label, keys or voice phrases.": "Nyiss meg egyet a feliratának, billentyűinek vagy hangkifejezéseinek módosításához.",
    "Open one to change its label, keys, color or voice phrases.": "Nyiss meg egyet a feliratának, billentyűinek, színének vagy hangkifejezéseinek módosításához.",
    "Opened {0}, not saved yet. Check its buttons and keys, then Save to add it to your layouts.": "Megnyitva: {0}, még nincs mentve. Nézd meg a gombjait és billentyűit, aztán Mentés, hogy az elrendezéseid közé kerüljön.",
    "Opens a built-in layout to change and save as your own.": "Megnyit egy beépített elrendezést, hogy módosítsd és saját néven mentsd.",
    "Order in its list": "Sorrend a listájában",
    "Page {0}": "{0}. lap",
    "Pages": "Lapok",
    "Panel": "Panel",
    "Panel · id: {0}": "Panel · azonosító: {0}",
    "Panels": "Panelek",
    "Parts": "Részek",
    "Pick an icon": "Válassz ikont",
    "Pilot": "Pilóta",
    "Pin": "Rögzít",
    "Pin here": "Rögzítés ide",
    "Pinned at column {0}, row {1}": "Rögzítve: {0}. oszlop, {1}. sor",
    "Pinned things keep their cell; the rest flow around them. Arrow keys move it one cell.": "A rögzített dolgok megtartják a celláikat; a többi körülöttük folyik. A nyílbillentyűk egy cellát mozgatják.",
    "Pinned to this cell": "Ehhez a cellához rögzítve",
    "Place": "Hely",
    "Place in its list": "Hely a listájában",
    "Plain frame": "Sima keret",
    "Power": "Energia",
    "Press animation": "Nyomás-animáció",
    "Primary panel": "Elsődleges panel",
    "Pull or push": "Húzás vagy tolás",
    "Pulling the knob down or pushing it up taps its button once. Its lamps follow the button's state.": "A gomb lehúzása vagy felnyomása egyszer koppint a gombján. A lámpái a gomb állapotát követik.",
    "Quantum": "Kvantum",
    "Redo": "Újra",
    "Redo (Ctrl+Y)": "Újra (Ctrl+Y)",
    "Reflow panel": "Panel újratördelése",
    "Remove this key": "A billentyű eltávolítása",
    "Removes the page; its buttons stay available to add": "Eltávolítja a lapot; a gombjai továbbra is hozzáadhatók",
    "Responds to voice commands": "Válaszol a hangparancsokra",
    "Right half": "Jobb fél",
    "Roomy": "Tágas",
    "SC-Dashboard layout editor": "SC-Dashboard elrendezés-szerkesztő",
    "Salvage": "Roncsfeldolgozás",
    "Salvager": "Roncsfeldolgozó",
    "Same keys as: {0}": "Ugyanazok a billentyűk, mint: {0}",
    "Save": "Mentés",
    "Save as": "Mentés másként",
    "Save this layout as a file to share": "Az elrendezés mentése megosztható fájlként",
    "Saved as {0}.": "Mentve: {0}.",
    "Saved as {0}. {1} now use it and reload by themselves.": "Mentve: {0}. A(z) {1} mostantól ezt használja, és magától újratölt.",
    "Saving makes your own copy of the layout. The built-in layouts never change.": "A mentés saját másolatot készít az elrendezésről. A beépítettek soha nem változnak.",
    "Screen": "Képernyő",
    "Shields": "Pajzsok",
    "Shields +": "Pajzsok +",
    "Short label (optional)": "Rövid felirat (nem kötelező)",
    "Show": "Mutat",
    'Show "{0}" here too': 'A(z) „{0}” itt is látsszon',
    "Show here too": "Itt is látsszon",
    "Show on {0} screens too": "A(z) {0} képernyőkön is látsszon",
    "Shown": "Látszik",
    "Shown on the button instead of its label; the label stays its name for voice and screen readers.": "A gombon a felirata helyett látszik; a felirat marad a neve a hangnak és a képernyőolvasóknak.",
    "Shown only on {0} screens.": "Csak a(z) {0} képernyőkön látszik.",
    'Shows "{0}", which isn\'t in the layout any more. Delete this copy.': 'A(z) „{0}” elemet mutatja, ami már nincs az elrendezésben. Töröld ezt a másolatot.',
    "Shows in": "Itt látszik",
    "Shows only while {0} is {1}; hidden, the rest reflows into its place.": "Csak akkor látszik, amíg a(z) {0} értéke {1}; rejtve a többi a helyére tördelődik.",
    "Size in cells (of {0} across)": "Méret cellákban (a {0} oszlopból)",
    "Small": "Kicsi",
    "Small screens": "Kis képernyők",
    "Spans count in these columns. On a screen with fewer, everything shrinks to match; with more, more fits on a row.": "A méretek ezekben az oszlopokban értendők. Kevesebb oszlopú képernyőn minden összébb húzódik; többel több fér egy sorba.",
    "Start from a layout": "Indulás egy elrendezésből",
    "Start-up and landing, quantum, lights and doors, modes and comms": "Indítás és leszállás, kvantum, lámpák és ajtók, üzemmódok és kommunikáció",
    "Start-up, landing, modes, quantum, power and the flight assists": "Indítás, leszállás, üzemmódok, kvantum, energia és a repülési segédek",
    "Step down": "Lépés le",
    "Step up": "Lépés fel",
    "Steps each way from the center": "Lépések mindkét irányba a középtől",
    "Switch bank": "Kapcsolósor",
    "Systems": "Rendszer",
    "Tablets and phones": "Tabletek és telefonok",
    "Take it off this page": "Levétel erről a lapról",
    "Tap (quick press)": "Koppintás (gyors nyomás)",
    "Targeting": "Célzás",
    "Targeting and countermeasures side by side, shields, power and the turret seats": "A célzás és az ellenintézkedések egymás mellett, pajzsok, energia és a lövegülések",
    "Text": "Szöveg",
    "That file is too big to be a layout.": "Ez a fájl túl nagy ahhoz, hogy elrendezés legyen.",
    "That file isn't a layout (it isn't JSON).": "Ez a fájl nem elrendezés (nem JSON).",
    "That file isn't a layout this editor can open (it needs a HUD-style or grid layout).": "Ez a fájl nem olyan elrendezés, amit a szerkesztő megnyithat (HUD-stílusú vagy rácsos elrendezés kell).",
    "The PC didn't answer.": "A gép nem válaszolt.",
    "The arrows under each half flip through panels, and mode switches (like Landing / Docking) work, so you can reach every button.": "Az egyes felek alatti nyilak lapoznak a panelek között, és az üzemmód-kapcsolók (például Leszállás / Dokkolás) működnek, így minden gombot elérsz.",
    "The mining head, operator modes, power and shields": "A bányászfej, az üzemmódok, az energia és a pajzsok",
    'The panel a deck gesture set to "Go to the primary panel" jumps to (Deck settings on each tablet or phone).': 'Az a panel, ahová a pult „Ugrás az elsődleges panelre” mozdulata ugrik (a pult beállításai minden tableten vagy telefonon).',
    "The salvage head, operator modes, power, lights and doors": "A roncsfej, az üzemmódok, az energia, a lámpák és az ajtók",
    "The tabs of this part. Rename a page, move buttons between pages, or delete a page.": "Ennek a résznek a fülei. Nevezz át egy lapot, tegyél gombokat lapok között, vagy törölj egy lapot.",
    "Theme color": "Téma színe",
    "Things keep their order and fill the rows": "A dolgok megtartják a sorrendjüket, és kitöltik a sorokat",
    'Things on "{0}" also show on {1}. Deleting the panel deletes those copies too. Go ahead?': 'A „{0}” panelen lévő dolgok itt is látszanak: {1}. A panel törlése ezeket a másolatokat is törli. Mehet?',
    "Things stay on the cell you drop them on (or hold Shift)": "A dolgok azon a cellán maradnak, ahová ejted őket (vagy tartsd nyomva a Shiftet)",
    "This button is part of a control; select the control to delete it.": "Ez a gomb egy vezérlő része; a törléséhez jelöld ki a vezérlőt.",
    "This is a 2.0 layout: buttons sit at fixed spots for one screen shape.": "Ez egy 2.0-s elrendezés: a gombok rögzített helyen vannak egyetlen képernyőalakhoz.",
    "This layout has none of the {0} clusters.": "Ebben az elrendezésben nincs egy {0} csoport sem.",
    "This size on {0} screens only": "Ez a méret csak a(z) {0} képernyőkön",
    "This version can't convert layouts.": "Ez a verzió nem tud elrendezést átalakítani.",
    "This window's size": "Ennek az ablaknak a mérete",
    "Title": "Cím",
    "Title on the deck (empty for none)": "Cím a pulton (üresen nincs)",
    "To the left side": "A bal oldalra",
    "To the right side": "A jobb oldalra",
    "Top": "Felül",
    "Try animation": "Animáció kipróbálása",
    "Try it": "Kipróbál",
    "Turning the dial to a mode, or tapping the mode, taps that mode's button once. The center is its own button.": "Az üzemmód-tárcsa egy üzemmódra fordítása vagy az üzemmód megkoppintása egyszer koppint annak a gombján. A közepe külön gomb.",
    "Two halves": "Két fél",
    "Undo": "Visszavonás",
    "Undo (Ctrl+Z)": "Visszavonás (Ctrl+Z)",
    "Unpin": "Rögzítés oldása",
    "Unpin everything on the panel in focus, so it all flows in order": "Minden rögzítés oldása a megnyitott panelen, hogy minden sorrendben folyjon",
    'Unpinned {0} on "{1}"; everything flows in order.': '{0} rögzítés feloldva a „{1}” panelen; minden sorrendben folyik.',
    "Use letters, numbers and dashes for the name.": "A névhez betűket, számokat és kötőjeleket használj.",
    "Use on large screens": "Használat nagy képernyőkön",
    "Use on small screens": "Használat kis képernyőkön",
    "Use on tablets": "Használat tableteken",
    "Use on tablets and phones": "Használat tableteken és telefonokon",
    'Uses its own keys below instead of your Star Citizen keybind for "{0}".': 'Az alábbi saját billentyűit használja a Star Citizen „{0}” billentyűkötése helyett.',
    'Uses your Star Citizen keybind for "{0}". To change its key, rebind it in the game, or untick this to set your own.': 'A Star Citizen „{0}” billentyűkötését használja. A billentyűje módosításához kösd át a játékban, vagy vedd ki ezt a pipát, hogy sajátot adj meg.',
    "View": "Nézet",
    "Voice": "Hang",
    "Wide dashboards shown only in the one-panel view.": "Széles műszerfalak, csak az egypaneles nézetben látszanak.",
    "Wide: only in the one-panel view": "Széles: csak az egypaneles nézetben",
    "Width": "Szélesség",
    "Width in cells": "Szélesség cellákban",
    "copy": "másolat",
    "id: {0}": "azonosító: {0}",
    "in use on {0} screens": "használatban a(z) {0} képernyőkön",
    "it isn't a HUD-style or grid layout, so the editor can't show it": "nem HUD-stílusú vagy rácsos elrendezés, ezért a szerkesztő nem tudja megmutatni",
    "{0} (built-in) - can't be edited here yet": "{0} (beépített) - itt még nem szerkeszthető",
    "{0}: {1} · id: {2}": "{0}: {1} · azonosító: {2}",
    "new": "új",
    "{0} cols": "{0} oszlop",
    "{0} cols · wide · {1}": "{0} oszlop · széles · {1}",
    "{0} cols · {1}": "{0} oszlop · {1}",
    "{0} (a half)": "{0} (egy fél)",
    "{0} (wide)": "{0} (széles)",
    "large": "nagy",
    "small": "kis",
    "{0} (beside the lever)": "{0} (a kar mellett)",
    "{0} (built-in)": "{0} (beépített)",
    "{0} (built-in, in use)": "{0} (beépített, használatban)",
    "{0} (built-in, in use on {1})": "{0} (beépített, használatban: {1})",
    "{0} (built-in, 2.0)": "{0} (beépített, 2.0)",
    "{0} (built-in, 2.0, in use)": "{0} (beépített, 2.0, használatban)",
    "{0} (change)": "{0} (módosítás)",
    "{0} (mine)": "{0} (saját)",
    "{0} (mine, in use)": "{0} (saját, használatban)",
    "{0} - SC-Dashboard layout editor": "{0} - SC-Dashboard elrendezés-szerkesztő",
    "{0} copy": "{0} másolat",
    "{0} · id: {1}": "{0} · azonosító: {1}",
    "◀ Earlier": "◀ Előbbre",
    '◀ In the group "{0}"': '◀ A „{0}” csoportban',
    '◀ Part of {0} "{1}"': '◀ Része: {0} „{1}”',
  };
  const TABLES = { hu: HU };
  const table = TABLES[I.lang];
  const deck = (s) => { const t = I.t(s); return t === s ? null : t; };

  // Exact texts, and patterns for the keys with {0}, {1}...
  const patterns = [];
  const exact = new Map();
  for (const [key, text] of Object.entries(table || {})) {
    if (!/\{\d\}/.test(key)) { exact.set(key, text); continue; }
    const parts = key.split(/\{\d\}/).map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    patterns.push({ re: new RegExp(`^${parts.join("(.+?)")}$`), text, raw: (/id: \{(\d)\}/.exec(key) || [])[1] });
  }
  patterns.sort((a, b) => b.re.source.length - a.re.source.length);

  // The text a piece of English becomes, or null. Captured parts (a ship's name, a panel's
  // name) are translated too when they're words the deck knows.
  function translate(s, depth = 0) {
    if (!s || depth > 3) return null;
    const key = s.trim();
    if (!key) return null;
    if (exact.has(key)) return s.replace(key, exact.get(key));
    // A lowercase word the editor made from a name ("Add a center sliders").
    if (/^[a-z]/.test(key) && exact.has(key[0].toUpperCase() + key.slice(1))) {
      const t = exact.get(key[0].toUpperCase() + key.slice(1));
      return s.replace(key, t[0].toLowerCase() + t.slice(1));
    }
    for (const p of patterns) {
      const m = p.re.exec(key);
      if (m) return s.replace(key, p.text.replace(/\{(\d)\}/g, (_, i) => { const c = m[Number(i) + 1] || ""; return i === p.raw ? c : translate(c, depth + 1) || c; }));
    }
    // "Flight (7)": a name with a count after it.
    const counted = /^(.+?) (\(\d+\))$/.exec(key);
    if (counted) { const base = translate(counted[1], depth + 1); if (base) return s.replace(key, `${base.trim()} ${counted[2]}`); }
    const d = deck(key);
    return d ? s.replace(key, d) : null;
  }

  const SKIP = "textarea, script, style, #canvas, [data-keep-english]";
  const ATTRS = ["title", "placeholder", "aria-label"];
  function fix(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const el = node.parentElement;
      if (!el || el.closest(SKIP)) return;
      const t = translate(node.nodeValue);
      if (t && t !== node.nodeValue) node.nodeValue = t;
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE || node.closest("#canvas, [data-keep-english]") || node.matches("script, style")) return;
    for (const a of ATTRS) {
      if (!node.hasAttribute(a)) continue;
      const t = translate(node.getAttribute(a));
      if (t && t !== node.getAttribute(a)) node.setAttribute(a, t);
    }
    for (const child of node.childNodes) fix(child);
  }
  function start() {
    if (I.lang === "en" || !table) return;
    document.documentElement.lang = I.lang;
    fix(document.body);
    const retitle = () => { const t = translate(document.title); if (t && t !== document.title) document.title = t; };
    retitle();
    new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === "characterData" || m.type === "attributes") fix(m.target);
        else m.addedNodes.forEach(fix);
      }
      retitle();
    }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
