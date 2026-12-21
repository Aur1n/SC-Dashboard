<p align="center">
  <img src="docs/screens/pilot.jpg" alt="Az SC-Dashboard Pilóta képernyője: a hajó hologramja a pajzsgyűrűjében, sebesség és magasság, a reaktor energiaegységei, repülésvezérlők" width="100%">
</p>

<p align="center">
  <a href="https://github.com/Aur1n/SC-Dashboard/releases/latest"><img alt="Legújabb kiadás" src="https://img.shields.io/github/v/release/Aur1n/SC-Dashboard?style=for-the-badge&label=download&color=4fb3ff&labelColor=0b1726"></a>
  <img alt="Windows 10 és 11" src="https://img.shields.io/badge/Windows-10%20%7C%2011-4fb3ff?style=for-the-badge&labelColor=0b1726">
  <a href="https://github.com/Aur1n/SC-Dashboard/releases"><img alt="Letöltések" src="https://img.shields.io/github/downloads/Aur1n/SC-Dashboard/total?style=for-the-badge&color=4fb3ff&labelColor=0b1726"></a>
  <a href="LICENSE"><img alt="MIT licenc" src="https://img.shields.io/github/license/Aur1n/SC-Dashboard?style=for-the-badge&color=4fb3ff&labelColor=0b1726"></a>
</p>

<h1 align="center">SC-Dashboard</h1>

<h3 align="center">Egy tablet vagy telefon, mint a Star Citizen vezérlőpultja.</h3>

<p align="center">
  Egy HUD-stílusú gombpult a tablet böngészőjében, amelynek minden gombja a játék gépén nyom le valódi billentyűket,
  és a játék telemetriájából élőben mutatja a hajód állapotát.<br>
  Ingyenes és nyílt forráskódú. A felület magyar, angol, spanyol, francia és német.
</p>

<p align="center">
  <a href="https://github.com/Aur1n/SC-Dashboard/releases/latest"><b>⬇&nbsp;Letöltés Windowsra</b></a>
</p>

<p align="center">
  🇬🇧 <a href="README.md">English description: README.md</a>
</p>

## Képernyők

Hat képernyő, mindegyik egy tabletre szabva, alul egy sávval váltasz köztük. A lámpák, a pajzsok, az energia és a
hajó neve a játék élő telemetriájából jönnek, ha beállítod a játékban (lásd [A játék saját állapota](#a-játék-saját-állapota-telemetria)),
különben a gombok csak azt mutatják, amit megnyomtál. A telepítő 230 hajó és jármű 3D modelljét tartalmazza.

<table>
<tr>
<td width="50%"><img src="docs/screens/fight.jpg" alt="Harc képernyő: a hajó felülnézetből azzal az oldallal, ahonnan találat ér, célkerék, kitűzött célpontok, fegyverek és rakéták típussal és hatótávval"><br><b>Harc</b>: honnan lőnek, célpontok, fegyverek, a rakéta típusa és hatótávja (a felszerelést te jelölöd be)</td>
<td width="50%"><img src="docs/screens/industry.jpg" alt="Ipar képernyő: bányászati és roncsfeldolgozási vezérlők a lézer erejének csúszkájával"><br><b>Ipar</b>: bányászat és roncsfeldolgozás, lézer ereje, modulok</td>
</tr>
<tr>
<td width="50%"><img src="docs/screens/systems.jpg" alt="Rendszer képernyő: figyelmeztető lámpák, áram, repülőgép-számítógép, a hajód és a játék teljesítménye"><br><b>Rendszer</b>: figyelmeztető lámpák, áram, repülőgép-számítógép, a gép és a szerver adatai</td>
<td width="50%" valign="top"><b>Pilóta, Gyalog, Beszéd</b><br><br>A <b>Pilóta</b> képernyő a fenti kép. A <b>Gyalog</b> képernyőn az életed, az oxigénod és a készleted látszik, a <b>Beszéd</b> képernyőn a hangcsatornák, a gesztusok és a követett küldetés.<br><br>Tizenkét gyártói téma (RSI, Drake, Anvil, Origin és a többi) és éjszakai mód.</td>
</tr>
</table>

> [!NOTE]
> SC-Dashboard eredetileg a [SpoolUp](https://github.com/xattribution/SpoolUp) forkja volt (MIT licenc), de azóta saját projekt: saját képernyők, a játék telemetriájának használata, magyar felület, és a frissítések ebből a tárolóból jönnek. Az alábbi dokumentáció egy része a SpoolUpból származik; a változásokat a [CHANGELOG](CHANGELOG.md) sorolja.
>
> Rajongói projekt. Nem áll kapcsolatban a Cloud Imperium Games-szel, és nem is támogatja őket. A Star Citizen és a gyártók nevei a tulajdonosaiké; az itt látható emblémák saját tervek, nem a cégek logói. A hajómodellek a játék saját fájljaiból készültek, és a Cloud Imperium Games tulajdonai; külön telepítőben érkeznek, `SC-Dashboard-Ships-Setup-<version>.exe` néven, minden kiadásban a fő telepítő mellett.


**Tartalom:** [Funkciók](#funkciók) · [Első lépések](#első-lépések) ·
[Hibaelhárítás](#hibaelhárítás) · [Az SC-Dashboard használata](#az-sc-dashboard-használata) ·
[Beállítások](#beállítások) · [Hogyan működik](#hogyan-működik) ·
[Párosítás és hálózat](#párosítás-és-hálózat) · [Fejlesztőknek](#fejlesztőknek)

## Funkciók

<table>
<tr>
<td width="50%" valign="top">

### 🛸 HUD a tabletedre
Leszállás, energiaelosztás, quantum, operátor módok, pajzsok, célzás,
roncsfeldolgozás, bányászat, ajtók, kommunikáció, gesztusok és még sok más, olyan HUD-on, amely
illeszkedik a képernyődhöz: telefonon egyszerre egy panel, tableten két fél, emellett széles
dashboardok. Hat teljes képernyő a vízszintesen tartott tabletre: Pilóta, Harc, Ipar, Gyalog, Beszéd
és Rendszer. Magyarul, angolul, spanyolul, franciául vagy németül.

</td>
<td width="50%" valign="top">

### 🎨 12 gyártói téma
RSI, Drake, Aegis, Anvil, Origin, MISC, Crusader, Banu, Aopoa, Argo,
Consolidated Outland és Esperia, mindegyik saját dizájnnal a tárcsákig,
kapcsolókig és világító gombokig: a Drake szegecselt, veszélyjelzős csíkos fémje, az Origin krémszínű
és fekete fényes felülete, az Argo biztonsági sárga munkapaneljei, a Banu lakkozott
faragott fája. Plusz éjszakai mód. Gombnyomás-animációk a
futómű-rudakhoz, a quantum töltőgyűrűhöz, a csali-szikrákhoz, a tolóajtókhoz és
másokhoz, HUD-hangokkal a tableten vagy a headsetedben.

</td>
</tr>
<tr>
<td valign="top">

### 🎙️ Hangparancsok nyomva tartva
„Landing gear", „engage quantum", „shields up": tartsd nyomva a mikrofon gombot, és
beszélj. A Windows beépített beszédfelismerése, internet nélkül. A mikrofon melletti **?**
felsorol mindent, amit mondhatsz.

</td>
<td valign="top">

### ⌨️ Követi a billentyűkiosztásodat
Beolvassa a Star Citizen billentyűkiosztásodat, bármelyik meghajtón és bármelyik csatornában, így ha
a játékban átállítasz valamit, a gomb követi. Egy opcionális billentyűkiosztás-profil
lefedi azokat a műveleteket, amelyeknek nincs alapértelmezett billentyűje, és megtartja a már meglévő kiosztásodat.

</td>
</tr>
<tr>
<td valign="top">

### ✏️ Elrendezés-szerkesztő és kezdő elrendezések
Húzd a gombokat és a pilótafülke-csoportokat egy rácsra, amely minden képernyőhöz igazodik,
építs saját dashboardokat, változtass billentyűket, feliratokat, ikonokat és animációkat, és
oszd meg az elrendezéseidet fájlként. Vagy válassz egy kezdő elrendezést: **Combat**, **Mining &
Salvage** vagy **Hauling & Exploration**, esetleg egyet a **Prospectorhoz** vagy a
**Vulture-höz**, tabletenként külön-külön.

</td>
<td valign="top">

### 🖥️ Rendes Windows-alkalmazás
Egyetlen telepítő. Egy ablak a QR-kóddal és a párosítókóddal, tálcaikon, beállítások,
indulás a Windowszal, és frissítés egy kattintással.

</td>
</tr>
<tr>
<td colspan="2" valign="top">

### 📡 Élő adatok a játékból
A játék saját telemetriájával a deck azt mutatja, amit a Star Citizen mond, nem azt, amit megnyomtál: mely
rendszerek kapnak áramot, futómű, ajtók, repülési asszisztensek, NAV vagy Quantum, a pajzsok töltöttsége minden oldalon, sebesség,
magasság, G-terhelés, üzemanyag és törzs, minden fegyver a méretével, a megmaradt csalik, a közeledő rakéta, az
életed és az oxigénszinted gyalogosan, valamint a PC-d és a szerver számai. A hajó hologramja és
színei követik azt a hajót, amelyben ülsz. A harci riasztások (találatok, ki lőtt, a te kilövéseid) a
játék naplójából jönnek. [Bővebben](#a-játék-saját-állapota-telemetria)

</td>
</tr>
</table>

## Első lépések

Kell hozzá egy **Windows 10 vagy 11** a játékgépen, és egy **tablet vagy telefon ugyanazon a
Wi-Fi-n**.

1. **Töltsd le** az `SC-Dashboard-Setup-<version>.exe` fájlt a
   [legújabb kiadásból](https://github.com/Aur1n/SC-Dashboard/releases/latest),
   és futtasd. (A Windows figyelmeztethet az ismeretlen kiadóra; lásd
   [Hibaelhárítás](#hibaelhárítás).)
2. **Telepítsd.** A telepítő felveszi az SC-Dashboardot a Start menübe, és átengedi
   a Windows tűzfalán a magánhálózatokon. Pipáld be a **Star Citizen billentyűkiosztás-profil
   telepítése** lehetőséget, ha a telepítő megtalálja a játékot.
3. **Nyisd meg az SC-Dashboardot** a Start menüből. Az ablakában egy QR-kód, egy
   `http://192.168.1.20:8765` formájú cím és egy párosítókód látszik.
4. **Párosítsd a tableted:** olvasd be a QR-kódot a kamerájával, vagy nyisd meg a címet,
   és írd be a kódot. Az „Add to Home Screen" (Hozzáadás a kezdőképernyőhöz) funkcióval teljes képernyős alkalmazást kapsz. (Az
   `android/` és `ios/` mappában lévő Android- és iPhone-alkalmazások az eredeti
   projektből származnak, ez a projekt nem adja ki őket; a böngésző elég.)
5. **Repülj.** Kattints bele a Star Citizenbe. A gombok csak akkor nyomnak billentyűket, ha a játék
   az előtérben lévő ablak; különben a tableten az „A Star Citizen nincs előtérben" felirat jelenik meg,
   és a gomb pirosan villan.

A Star Citizenben töltsd be egyszer az **SC-Dashboard Keyboard** profilt (lásd
[Billentyűkiosztás](#billentyűkiosztás)), hogy az alapértelmezett billentyű nélküli műveletek gombjai is működjenek.

## Hibaelhárítás

<details>
<summary><b>A Windows azt írja: „A Windows megvédte a számítógépet" vagy „ismeretlen kiadó"</b></summary>

Ennek a projektnek a kiadásai nincsenek kódaláírással ellátva, ezért a Windows „ismeretlen
kiadót" mutat: kattints a **További információ**, majd a **Futtatás mindenképpen** gombra. A böngésződ is jelezheti,
hogy a fájlt ritkán töltik le; válaszd a **Megtartás** lehetőséget. Minden kiadásban ott van
a telepítő SHA-256 ellenőrző összege (a mellette lévő `.sha256` fájl), ha ellenőrizni szeretnéd a letöltésedet,
és az összes forráskód itt van.
</details>

<details>
<summary><b>A tablet nem tud csatlakozni</b></summary>

- Győződj meg róla, hogy a tablet ugyanazon a Wi-Fi-n vagy hálózaton van, mint a PC.
- Nézd meg, hogy a Windows **Magán** hálózatnak veszi-e a hálózatodat (Beállítások → Hálózat és
  internet → a te hálózatod). A tűzfalszabály csak a magánhálózatokra vonatkozik.
  Az SC-Dashboard ezt maga is ellenőrzi: ha a hálózat nyilvános, az ablak tetején egy borostyánszínű sáv
  szól erről, és a **Hálózati beállítások megnyitása**
  gomb megnyitja a Windows oldalát az adott hálózathoz, ahol a **Magánhálózat**
  lehetőséget választod. A sáv eltűnik, amint magánhálózat lesz.
- A címet pontosan úgy írd be, ahogy az SC-Dashboard ablaka mutatja, a porttal együtt
  (`:8765`).
- **A QR-kód nem nyit meg semmit:** VPN, WSL vagy virtuális gép mellett a PC-nek
  több címe van, és a QR-kód olyat használhat, amelyet a tablet nem ér el. Az SC-Dashboard kihagyja a felismert VPN- és virtuális adaptereket, és a
  forrásból futtatva minden címet kiír az adapter nevével. Ha magad szeretnéd
  kiválasztani, nyisd meg a **Beállítások mappát**, állítsd be a `"host"` értékét a `config.json` fájlban a
  Wi-Fi vagy az Ethernet címére (pl. `"host": "192.168.1.20"`), és indítsd újra az
  SC-Dashboardot. Az `ipconfig` egy Parancssorban megmutatja, melyik cím melyik
  adapterhez tartozik.
- **„Too many wrong codes" (túl sok hibás kód):** ha egy percen belül 5 hibás párosítókódot írsz be, az SC-Dashboard
  egy percig figyelmen kívül hagyja az eszközt. Várj, aztán írd be újra a kódot.
</details>

<details>
<summary><b>A gombok nem csinálnak semmit a játékban</b></summary>

- Előbb kattints bele a Star Citizenbe: a billentyűk csak akkor mennek el, ha az az
  előtérben lévő ablak.
- Ha a Star Citizen rendszergazdaként fut, futtasd az SC-Dashboardot is rendszergazdaként.
  A Windows blokkolja a billentyűleütéseket egy normál programból egy emelt jogosultságú programba.
- Az alapértelmezett billentyű nélküli műveletekhez töltsd be az **SC-Dashboard Keyboard** profilt
  a játékban (lásd [Billentyűkiosztás](#billentyűkiosztás)).
</details>

<details>
<summary><b>A hangparancsok nem működnek</b></summary>

A parancsok angolul vannak, és a Windows angol beszédfelismerőjét igénylik. Ha
az ablak azt írja, hogy „no en-US speech recognizer installed", add hozzá itt:
**Beállítások → Idő és nyelv → Beszéd**, majd indítsd újra az SC-Dashboardot. Ha
a parancsokat gyakran nem érti vagy rosszul érti, próbálj headset-mikrofont, vagy állítsd a **hangfelismerés
szigorúságának** csúszkáját az ablakban.
</details>

<details>
<summary><b>„Port 8765 is already in use" (a 8765-ös port már foglalt)</b></summary>

Egy másik program (vagy az SC-Dashboard egy másik példánya) használja azt a portot. Nyisd meg a
**Beállításokat** az SC-Dashboard ablakában, és válassz másik portot.
</details>

<details>
<summary><b>Az SC-Dashboard bezárul „ran into a problem" (hibába ütközött) üzenettel</b></summary>

A részletek a Beállítások mappában lévő `crash.log` fájlba kerülnek
(`%APPDATA%\SC-Dashboard`). Kérlek,
[nyiss egy hibajelentést](https://github.com/Aur1n/SC-Dashboard/issues), és csatold
azt a fájlt. Addig is az előző verzió telepítője a
[kiadások oldalán](https://github.com/Aur1n/SC-Dashboard/releases) újra
működésbe hoz; a beállításaid megmaradnak.
</details>

## Az SC-Dashboard használata

### Az alkalmazás ablaka

<img src="docs/app-window.png" alt="Az SC-Dashboard ablaka: a QR-kód, a cím és a párosítási kód, a tabletek és a gombnyomások telemetriája, a hang állapota és a beállítások" width="460" align="right">


Az ablakban látod a QR-kódot, a címet és a párosítási kódot, alatta pedig élő
telemetriát: hány tablet csatlakozik, hová mennek a billentyűk, és mennyi gombnyomás
volt az utolsó percben, ebből mennyit tartott vissza a program, mert a Star Citizen
nem volt előtérben. Lejjebb a hang állapota és egy napló következik. Minden tömör
panelen ül, nyugodt grafitszürke megjelenéssel; szín csak az állapotpontokon, az
állapotjelzőn és a sávokon van. Amíg az ablak előtérben van, vékony csillagsáv
sodródik a címsorban (ha a Windowsban ki van kapcsolva az „Animációk megjelenítése”,
akkor megáll).

- **Kicsinyítsd** le, hogy az SC-Dashboard a tálcán fusson tovább; a tálcaikonra
  duplán kattintva hozhatod vissza. Az ablak **bezárásakor** a program kilép.
- **Beállítások:** párosítási kód, port, az „csak akkor, ha a Star Citizen van
  előtérben” ellenőrzés, a koppintás hossza, a hang be- és kikapcsolása és nyelve,
  mit tegyen a program Nyilvános hálózaton, a [Star Citizen mappája](#a-star-citizen-mappája),
  az ablak [nyelve](#nyelvek), és a **Keybind profil telepítése**.
- Az **Elrendezés szerk.** megnyitja az [elrendezés-szerkesztőt](#elrendezés-szerkesztő).
- Az **Indítás a Windowszal** a bejelentkezéskor a tálcán indítja el. A
  **Beállítások mappa** megnyitja azt a mappát, ahol a `config.json` és a saját
  elrendezéseid vannak.
- **Frissítések:** az SC-Dashboard induláskor, majd naponta egyszer megnézi, van-e új
  verzió, és megmutatja az **Újdonságok** és a **Frissítés most** gombot; utóbbi
  telepíti, a beállításaidat pedig megtartja. A [CHANGELOG.md](CHANGELOG.md) minden
  verzió változásait felsorolja.

<br clear="right">

### Billentyűkiosztás

A deck a Star Citizen alapértelmezett billentyűit használja, ahol vannak. Azokhoz a
műveletekhez, amelyeknek nincs alapértelmezett billentyűzetes kiosztásuk (operátor
módok, pajzsirányok, ajtók, gesztusok, célzás és így tovább), az **SC-Dashboard
Keyboard** profil ad billentyűket. Így telepítheted:

1. Pipáld be a Setupban, vagy használd az ablak **Beállítások → Keybind profil
   telepítése...** menüpontját. Kilistázza a játék LIVE, PTU és egyéb példányait a
   [Star Citizen mappádban](#a-star-citizen-mappája), vagy választhatsz másikat.
2. A játékban nyisd meg az **Options → Keybindings → Control Profiles** részt, és
   töltsd be azt a profilt, amelyet az ablak megnevez:
   - **SC-Dashboard Keyboard (your binds)** azon a játékpéldányon, ahol már
     beállítottad a saját kiosztásodat. Mindet megtartja (billentyűzet, egér,
     joystick és gamepad), és csak azokhoz a deck-műveletekhez ad billentyűt,
     amelyeket még nem kötöttél ki; ahol a tiéd már használja a deck szokásos
     billentyűit, szabadot választ. Telepítés után azonnal töltsd be: ha előbb
     módosítasz a játékban a kiosztáson, telepítsd újra.
   - **SC-Dashboard Keyboard** azon a példányon, ahol még nincs saját kiosztásod.
     Betöltése felülír minden egyéni kiosztást.

Az SC-Dashboard a saját `actionmaps.xml` fájlodat is beolvassa, és a te kiosztásod
nyer: ha a játékban átkötsz egy műveletet, a gombja követi. Amíg a játék fut,
annak a példánynak a kiosztását olvassa, különben a LIVE-ét. Ha a játékban törölsz
egy kiosztást, a gombja halvány marad, rajta egy **KIOSZT** jelvénnyel: addig nem nyom
le semmit, amíg újra ki nem kötöd (utána csatlakoztasd újra a deckot, vagy töltsd
újra az oldalt).

Amíg nyomva tartasz egy gombot, az SC-Dashboard elengedi a hozzá tartozó billentyűket,
ha a Star Citizen elveszti a fókuszt, de legfeljebb 2 perc után.

#### A Star Citizen mappája

Az SC-Dashboard magától megtalálja a Star Citizent: először a futó játék mappáját,
bárhol is van, aztán ezeket a mappákat minden meghajtón C-től Z-ig, mindegyiket a
csatornáival (LIVE, PTU, EPTU, TECH-PREVIEW, HOTFIX):

- `Program Files\Roberts Space Industries\StarCitizen`
- `Roberts Space Industries\StarCitizen`
- `RSI\StarCitizen`
- `Games\Roberts Space Industries\StarCitizen`
- `Games\StarCitizen`
- `StarCitizen`

Az alkalmazás ablakában a **Beállítások → Star Citizen** mutatja a használt példányt
(például `LIVE: C:\Program Files\Roberts Space Industries\StarCitizen\LIVE`). A
**Módosítás...** másik mappát választ (a `StarCitizen` mappát, egy csatorna mappáját,
vagy azt a mappát, amelyben a `StarCitizen` van), a **Vissza automatikusra** pedig
visszaállítja az automatikus keresést. A billentyűkiosztásod, a **Keybind profil
telepítése** és a harci riasztások Game.log fájlja mind ebből a mappából jön. A
tableten a Deck beállítások is megmutatja, a **PC** oldalon.

<details>
<summary>Gombok, amiket érdemes újra ellenőrizni</summary>

A gombok billentyűit a Star Citizen 4.10 saját alapértelmezett kiosztásához
hasonlítottuk. Néhányat még meg kell nézni a játékban:

- **Engage Quantum, Fire Laser, Fracture/Extract, Laser Power + és Speed
  Range + / −**: a profil ezekhez billentyűzetes kiosztást ad (RAlt+J, RCtrl+F,
  RCtrl+T, RCtrl+W, LAlt+PgUp / PgDn), de a játék saját alapértelmezése mindegyikhez
  az egéren van (a quantum indításához a bal egérgomb nyomva tartása, a bányászlézer
  lövéséhez a bal egérgomb, a sebességkorláthoz LAlt+egérgörgő). A profil betöltése
  után nézd meg a kiosztás képernyőjén, hogy az egeres kötés megvan-e még; ha eltűnt,
  kösd vissza a billentyű mellé.
- A **Launch Missile** 0,4 másodpercig tartja a RAlt+\ kombinációt, mert a játék
  nyomva tartott gombot vár a kilövéshez.
- A **szerkesztőben készített elrendezéseid** megtartják azokat a billentyűket,
  amikkel mentetted őket. Az ott lévő, Star Citizen-művelet nélküli gombok a régi
  billentyűket nyomják (Decoy G, Noise H, Flight Ready R, Request Docking LAlt+N,
  gyors koppintás az SCM/NAV-hoz és a dokkolókamerához, Engage Quantum B nyomva
  tartva). A Look Behind (LAlt+.), a Speed Range + / − (LAlt+Y / LCtrl+Y) és a Launch
  Missile (gyors koppintás) ott szintén nem működik. Szerkeszd át ezeket a gombokat,
  vagy kezdd újra az elrendezést egy beépítettből.
</details>

### Elrendezések

A tableten koppints a csúszkák gombra (jobb felül) a **Deck beállítások**
megnyitásához, és válassz az **Elrendezés** alatt. Minden tablet és telefon megjegyzi
a saját választását:

| Elrendezés | Ezzel nyílik |
|---|---|
| **SC-Dashboard HUD** (alapértelmezett) | Balra: Power/Landing, Flight Assist, Shields, Targeting, Salvage és Mining; jobbra: QT/Systems, Operator Modes, Combat, Crew/Doors, On Foot, Comms és Emotes; az egypaneles nézetben a Pilot, Combat és Industry dashboardok |
| **Dashboards** | Csak a széles dashboardok: Pilot, Combat, Industry és Hauling |
| **Combat** | Elöl a Power/Landing, Shields, Targeting és Flight Assist; utána a Combat, QT/Systems, Operator Modes és Crew |
| **Mining & Salvage** | Elöl a Mining és Salvage; utána az Operator Modes, QT/Systems, Crew és On Foot |
| **Hauling & Exploration** | Elöl a Power/Landing, Flight Assist és Targeting; utána a QT/Systems, Crew, On Foot és Emotes |
| **Prospector** | Elöl egy Prospector panel (lézer, modulok, flight ready, futómű, fények, quantum), utána a Mining; elöl az Operator Modes |
| **Vulture** | Elöl egy Vulture panel (roncsfeldolgozás, flight ready, futómű, VTOL, quantum, ajtók), utána a Salvage; elöl az Operator Modes |
| **Left MFD** / **Right MFD** | Egy tablet egy pilótafülke-képernyőhöz. Bal: az az MFD öt oldalon (Power a pajzsgyűrűvel, Weapons, Targets, Comms, Scan / Config); a lapozás a játék képernyőjét is ugyanarra az oldalra viszi. Jobb: Flight és Landing repülési műszerekkel, Combat, Shields a hajó hologramjával, Ship, Industry, On Foot/Comms és Emotes |
| **Pilóta képernyő** | Egy oldalra fordított tablet repüléshez, egyetlen képernyőn: a hajó hologramja az iránytűjén sebességgel, magassággal és pajzsokkal, balra a reaktor energiaegységei, jobbra a Flight Ready, a futómű és a többi. Koppints egy pajzsfalra, hogy az az oldal erősebb legyen, a hajóra, hogy kiegyenlítsd őket; húzással elforgathatod |
| **Harc képernyő** | A Pilóta képernyő társa egy második tabletre: a hajó felülről a pajzsaiban, azzal az oldallal, ahonnan találat ér, célkerék és a kitűzött célpontok, ki talált el utoljára és honnan, az ellenintézkedések a megmaradt mennyiséggel, rakéták, és minden fegyver a méretével és azzal, hogy élesítve van-e. A képernyők alján lévő fülek váltanak köztük, így egy tablet is elég |
| **Ipar képernyő** | Újabb a második tablethez. Bányászat: egy kar, amely húzás közben változtatja a lézer erejét, a lézer, a fracture vagy extract, a három modul, a scan (a játék saját szkennelés üzemmódja világítja meg) és a ping. Roncsfeldolgozás: a követett szerződés a haladásával és a hátralévő idővel, az egyenleged változása (a teljes egyenleged nem látszik), mindkét fej a célzásával és módosítóival, a sugarak távolsága, a törés és a bontás |
| **Gyalog képernyő** | Amikor kiszálltál a hajóból: az életerőd, a vér oxigénszintje, a pulzusod, az éhség, a szomjúság és a kinti levegő, körülötte a fegyvereid, a készleteid, a sisakod és a tárgyaid |
| **Beszéd képernyő** | Push to talk, meghívók és hívások a gesztustábla mellett, a követett szerződéseddel és azzal, hogy hol vagy |
| **Rendszer képernyő** | Minden más, amit a játék telemetriája elmond: a figyelmeztető panel, minek van áramellátása, a repülési számítógép és a célkereszt minden beállítása kapcsolóként, a PC-d és a szerver számai |
| **SC-Dashboard HUD 2.0** | A 2.0-s HUD olyan, amilyen volt, szabad elhelyezéssel |
| **Star Citizen** | Egyszerűbb, füles gombrács |

A kezdő és a hajós elrendezésekben is minden panel megvan; csak azokat teszik előre,
amelyek az adott repüléstípushoz kellenek, így az Emotes és a többi mindig csak pár
nyílkoppintásra van. A hajópanelek a deck saját gombjait használják újra, így a
billentyűik és a hangparancsaik ugyanazok, mint máshol. A szerkesztőben készített
elrendezéseid is megjelennek a listában.

**A képernyődhöz igazodó elrendezések.** Az elrendezések minden panelt egy rácson
helyeznek el, amely követi a képernyődet, így a telefonok és a tabletek ugyanazokat
használják. A telefon egyszerre egy panellel nyílik, a tablet két féllel egymás
mellett, és az oldalnyilak melletti nézetgomb vált köztük; az álló telefon mindig
egy panelt mutat. Forgasd el a képernyőt, vagy válts leszállás és dokkolás között,
és minden elmozdul, hogy a helyén maradjon. A Deck beállítások **Gombméret**
beállítása képernyőméretenként Tömör, Alapértelmezett vagy Tágas közül választ. Az
egypaneles nézet végén széles **dashboardok** vannak, amelyek egyfajta repüléshez
tartozó vezérlőket tesznek egy képernyőre; telefonon mindegyik megtartja a fő
csoportjait, hogy görgetés nélkül elférjen.

**Elhúzások.** Két ujjal húzz oldalra a panelek lapozásához (a Deck beállítások
**Lapozás** oldalán a **Kétujjas húzás** kapcsoló, alapból be van kapcsolva). A koppintás
akkor megy el, amikor felemeled az ujjad (a nyomva tartott gomb, például az
Engage Quantum, egy pillanatot, 120 ms-ot vár), és ha egy második ujj leér, vagy az
ujjad lecsúszik a gombról, megszakad. Az az ujj, amely már nyomva tart egy gombot,
például a nyomva tartott beszédet, tovább működik, miközben egy másik nyom valamit.
Először egy kártya az oldalnyilak fölött megmutatja, mit tesz a két ujj. Ha inkább
egy ujjal csinálnád, kapcsold be az **Egyujjas húzás** kapcsolót: ekkor bárhol
oldalra húzva lapoz a panelek között, kivéve a csúszkákon, a futóműkaron, a tárcsákon
és a húzható csoportokon. Az oldalnyilak a régi módon működnek tovább.

**Fel- és lehúzás.** Két ujjal felfelé vagy lefelé húzva az történik, amit a Deck
beállításokban kiválasztasz (minden tablet és telefon megjegyzi a sajátját): a mobiGlas
megnyitása (a gombjának egy koppintása, ez az alap felfelé), a **Gyorsműveletek**
(ez az alap lefelé: egy lap a felső sáv gombjaival, a sürgős dolgokkal és a megjelölt
gesztusaiddal), az **elsődleges panelod** (a szerkesztőben állítod be) vagy bármelyik
panel, amit kiválasztasz.

### Pilótafülke-vezérlők

Néhány vezérlő hardverként van megrajzolva, a gyártók saját stílusában. Mindegyik
továbbra is egyszerre egy billentyűt nyom, ugyanazzal a fókuszellenőrzéssel, mint egy
gomb.

A **pilótafülke-csoportok** az összetartozó vezérlőket egyetlen műszerbe teszik, amit
bármelyik panelre vagy dashboardra elhelyezhetsz:

- A **Shields** szavak nélküli: a hajó felülről, minden lapján egy ívvel, oldalnézet
  a felsőnek és az alsónak, és egy külső gyűrű. Csúsztasd az ujjad egy lap felé, hogy
  ott erősítsd a pajzsot (lépésenként egy koppintás, csúsztatásonként legfeljebb
  öt), koppints egy lapra egy lépésért, koppints a hajóra a visszaállításhoz, a
  gyűrűre koppintva pedig a Shields On/Off kapcsolható.
- A **Targeting** egy célkereszt a gombjai között: Attacker, Friendly, Any és
  In view, oldalt pedig a Previous és Next Hostile. Koppints a célkereszt közepére
  (vagy húzz át rajta jobbra) a következő ellenségért, húzz balra az előzőért, és
  koppints a belső gyűrűre az alcélpontokhoz. Alatta a Cycle forward sorban vannak az
  előre léptetések (Next Attacker, Friendly, Any, In view és Subtarget), a Pins sorban
  pedig a Pin Target 1–3 és az Unlock Target.
- Az **ellenintézkedések** két csoportban ülnek: felül a védelem (a Decoy és a Noise a
  Panic Decoys két oldalán, egy billenő fedél alatt, amelyet az első koppintás csak
  felemel), alul a fegyverek (Launch Missile, majd a Fewer, More és Reset Missiles és
  az elöl- / hátulvezetés jelzői). A Decoy Burst − és + a csoport alatt van.
- **Fények és ajtók**: Lights, Lock és Unlock, az ajtók pedig két szárnyként
  rajzolva, amelyek nyitás közben szétcsúsznak. Koppints az ajtókra a váltáshoz, vagy
  az Open vagy Close gombra.
- A **lövegtornyok** egyszerű T1, T2 és T3 gombok a lövegtorony ikonjával; a
  **quantum spool** az Engage nyomva tartása közben telik; a **bányász- és
  mentőfejek** és a **kapcsolósorok** ugyanígy gyűjtik össze a gombjaikat.
- A **QT/Systems** azzal kezdődik, amit induláskor egyszer megnyomsz: a Flight Ready a
  PWR, WEP, THR és SHLD kapcsolók mellett, a panel többi részét pedig a quantum spool
  kapja. A Pilot, az Industry és a Hauling dashboard ugyanezzel a csoporttal indul.
- A világító gombokhoz hasonlóan a csoportok is azt mutatják, amit az SC-Dashboard
  megnyomott.

A 2.0-s vezérlők:

- **Futóműkar** (Power/Landing): húzd le a gombot a kinyitáshoz, told fel a
  behúzáshoz. Minden húzás vagy tolás egyszer koppintja a futómű billentyűjét. A három
  lámpa pirosan villog, amíg a futómű úton van, és zöldre vált, amikor lent van; a
  világító gombokhoz hasonlóan azt követik, amit az SC-Dashboard megnyomott.
- **Energiacsúszkák** (Power/Landing): Weapons, Thrusters és Shields. Húzd a gombot
  fel vagy le: minden lépés egyszer koppintja az adott rendszer fel vagy le
  billentyűjét, húzásonként legfeljebb ötször. Koppints a pályára a gomb mellett egy
  lépésért. A Max és a Min fent és lent van. A csúszkák a középponttól elküldött
  lépéseket számolják (a játékból nem tudnak olvasni), ezért a **Csúszkák középre**
  gomb középre állítja őket anélkül, hogy bármit megnyomna; a Max, a Min és a **Mind
  alaphelyzet** is mozgatja őket.
- **Sebességtartomány-csúszka** (Flight Assist): ugyanez, fekvő kivitelben, a Speed
  Range + és − billentyűire.
- **Operátormód-tárcsa** (Operator Modes): koppints egy módra, vagy húzz a lapján az
  egyik felé, és engedd el. Az SCM/NAV a középső gomb. Minden gyártó a saját formájára
  rajzolja: gyűrű, hatszögű anya, V, nyolcszög, ovális, virág...
- **A felek átméretezése:** a **Deck beállítások → Elrendezés szerkesztése**
  feloldja a két fél közötti varratot. Húzd, hogy az egyik szélesebb legyen, aztán
  **Zárolás**; az **Alaphelyzet** visszaállítja. Minden tablet megtartja a sajátját.

A csúszkák, a fader, a kar, a tárcsa és a csoportok billentyűzettel is működnek
(nyílbillentyűk, Enter).

**Gesztusok.** Az Emotes panelen minden Star Citizen gesztus megvan. Koppints egyre a
lejátszásához. Tartsd nyomva fél másodpercig, hogy megjelöld csillaggal; a megjelölt
gesztusok a ★ Kedvencek alatt gyűlnek, és a tábla ott nyílik meg, ha már van
néhány. Koppints a + gombra egy csoport készítéséhez (mondjuk „Üdvözlések”), aztán
**Rendezés**: húzz gesztusokat egy fülre, hogy odakerüljenek, húzz a Kedvencek vagy
egy csoport belsejében a sorrend megváltoztatásához, és koppints a × gombra az
eltávolításhoz. Egy csoport fülét nyomva tartva átnevezheted vagy törölheted. Minden
eszköz megtartja a saját kedvenceit és csoportjait.

### Harci riasztások

Játék közben az SC-Dashboard beolvassa a Star Citizen Game.log fájlját, azt a
szöveges naplót, amelyet a játék a telepítése mellé ír, és megmutatja a hajódat
érő találatokat (és hogy ki lőtt), a hajód letiltását vagy megsemmisülését, a
halálodat és a kilövéseidet: a deck tetején egy vékony sávban, valamint a Combat
panel **Utolsó találatok** kijelzőjén (bármelyik panelre vagy dashboardra
felteheted az elrendezés-szerkesztőben). A játék nem naplózza a pajzs és a törzs
szintjét, ezért az SC-Dashboard azokat nem tudja megmutatni. Az SC-Dashboard a
Game.log fájlt ugyanabban a Star Citizen mappában keresi, mint a billentyűkiosztásodat
(lásd: [A Star Citizen mappája](#a-star-citizen-mappája)). Kikapcsolhatod a Deck
beállítások **Harci riasztások** kapcsolójával (eszközönként), vagy a `config.json`
fájlban a `"gameLog": false` beállítással.

### A játék saját állapota (telemetria)

A Star Citizen képes az állapotát ugyanazon a PC-n futó programoknak továbbítani.
Az SC-Dashboard beolvassa, ha beállítottad (lásd: [Játéktelemetria](#játéktelemetria)
a Beállítások alatt), és ekkor a deck azt mutatja, amit a játék mond, nem azt, amit az
SC-Dashboard megnyomott. Csak olvasás: az SC-Dashboard ezen keresztül semmilyen
műveletet nem küld a játéknak, és ha kikapcsolod, vagy egy javítás megváltoztatja,
a deck a régi módon működik, abból, amit megnyomtál.

**Amit mutat:**

- **A hajó:** neve és osztálya (a hologram és a felülnézeti kép, a gyártó témája **A
  hajó színei** mellett), melyik rendszernek van áramellátása (power, weapons,
  thrusters, shields, coolers, radar, life support), futómű, VTOL, fények, ajtók,
  repülési asszisztensek és a repülési számítógép meg a célkereszt többi beállítása,
  NAV vagy Quantum mód, a quantum hajtómű (töltés, célzár), boost és a figyelmeztető
  lámpák. Ezek a fények akkor is a játékot követik, ha valamit egérrel vagy
  joystickkel kapcsolsz.
- **Repülés:** sebesség, irány, magasság, függőleges sebesség, G-terhelés, boost,
  üzemanyag, törzs, és minden pajzslap töltöttsége (5 %-ra kerekítve). Quantum
  utazásban a cél és a hátralévő idő. A rácsos elrendezések felső sávja megmutatja,
  hol vagy, kinek a törvénye érvényes ott, és a fegyverszüneti zónákat.
- **Fegyverek:** minden fegyver a nevével és méretével, és hogy élesítve van-e, a
  megmaradt decoy és noise, a rögzített gimbalok és a váltott tüzelés, valamint egy
  közeledő rakéta (minden képernyőn látszik).
- **Te:** gyalogosan az életerőd, az oxigén, a pulzus, az éhség, a szomjúság, a test-
  és a külső hőmérséklet, hogy belélegezhető-e a levegő, a sugárzás és a CrimeStat-od;
  az ülésed és a szereped; a követett szerződésed és a hátralévő ideje; és az
  egyenleged, néhány másodpercig, miután lekérted.
- **A játék és a szerver:** képkocka/mp, képkockaidő, videomemória, ping,
  csomagvesztés és a szerver saját számai, a Rendszer képernyőn.
- **A módod:** gyalog, az ülésben, bányászat vagy roncsfeldolgozás, az alábbi **Kövesse, mit
  csinálok** számára.

**Amit a játék nem mond meg**, ezért a deck ezt kimondja, vagy kihagyja: mennyi töltése
vagy lőszere maradt egy fegyvernek (a lámpája csak azt mondja, hogy élesítve van-e),
milyen rakétákat viszel, bányászás vagy roncsfeldolgozás közben melyik fejek lőnek, be van-e
kapcsolva a Flight Ready, és hány kitűzött célpont van beállítva. Ezeken a részeken azt
látod, amit a deckon koppintottál. A deck a nevedet is kihagyja a streamből, mert egy
tablet gyakran kamera előtt van.

Az **ATC** gomb az MFD tableteken **Felszállás kérése** feliratú, amíg leszállva
állsz, és **Leszállás kérése** repülés közben. A saját elrendezéseidben add hozzá a
**Repülési műszerek** elemet az elrendezés-szerkesztőben, hogy megkapd a repülési
számokat.

A **Pilóta képernyő** elrendezés energiaoszlopaiban annyi blokk van, ahány
energiaegységet a hajó rendszerei fel tudnak venni, ahogy a hajót eladják.
Koppints a szint fölé vagy alá egy egységért, vagy húzd. A játék nem mondja meg,
hány egysége van az egyes rendszereknek, ezért egyszer be kell állítanod:
koppints az **Összehangolás** gombra, állíts be minden oszlopot arra, amit a játék
energiaképernyője mutat (ez nem nyom le semmilyen billentyűt), aztán **Kész**.
Csináld meg újra az **Alapértelmezett** után, vagy ha a pilótafülkében módosítottad az
energiát. A coolerekhez, a radarhoz és az életfenntartáshoz nincs billentyű a
játékban, ezért ezek az oszlopok csak a reaktorba számítanak bele. Az oszlopok a hajót úgy mutatják,
ahogy eladják: ha modulokat cseréltél, koppints az **Összehangolás** gombra, és a **−** és
**+** gombokkal az oszlopok fölött és a reaktor egységei mellett állítsd be, hány blokkjuk van.
A pult megjegyzi ezt az adott hajóra, és megosztja a többi tableteddel; a **Gyári határok** gomb
visszaállítja az eladott felszerelés szerintieket.

A **Harc képernyőn** a játék nem mondja meg a kitűzött célpontjaidat és azt, hány
rakéta van élesítve, ezért azok azt mutatják, amit itt koppintottál, a decoy burst
pedig annyi, ahány decoyt az utolsó kilövésed elvitt. Egy fegyver lámpája azt mondja,
élesítve van-e; a játék nem küldi, mennyi töltése vagy lőszere maradt. Azt sem
mondja meg, milyen rakétákat viszel, ezért a rakétakártya azokkal indul, amelyekkel
a hajót eladják. Ha mást szereltél fel, koppints a kártyára, és jelöld meg, mit
viszel; a deck hajónként megjegyzi, a nyilak pedig lapoznak köztük. Nem nyom le
semmit a játékban. A célkerék **Closest** gombjához az SC-Dashboard keybind profil
kell.

A játék a bányászatról és a roncsfeldolgozásról semmit nem küld azon kívül, hogy melyik módban
vagy, ezért az **Ipar képernyő** azt világítja, amit erről a tabletről indítottál. Ha
ez már nem egyezik a játékkal, koppints újra a **Bányászat** vagy a **Roncsfeldolgozás**
gombra: a lámpák kialszanak, és újrakezded. Ha a játék a másik lézertípust mutatja,
koppints a világítóra. A mentőfejek célzásához, a **Törés**, a **Bontás** és az **Irány**
gombhoz az SC-Dashboard keybind profil kell, ezért a frissítés után telepítsd újra.

A Deck beállítások két kapcsolója használja a telemetriát: **A hajó színei** a deck
számára azt a témát adja, amelyik annak a gyártónak felel meg, akinek a hajójában
ülsz, a **Kövesse, mit csinálok** pedig a Gyalog vagy az Ipar képernyőre vált,
amikor kiszállsz, bányászol vagy mentesz, és vissza. Egy közeledő rakéta minden
képernyőn látszik. Az egyenleged a Rendszer képernyőn csak néhány másodpercig
látszik, miután rákoppintottál.

A Star Citizen 5.0 óta a játék jelmondatot (passphrase) kér. A beállítás lépései,
egyszeri alkalommal, a Beállításoknál találhatók a [Játéktelemetria](#játéktelemetria)
részben.

A mező melletti sor megmondja, hogy él-e a kapcsolat a hajód nevével, vagy a játék
visszautasította-e a jelmondatot. A jelmondat ugyanaz marad, amíg a játékban a
**Regenerate** gombra nem kattintasz; akkor illeszd be az újat. Az SC-Dashboard a
Windows-fiókodhoz titkosítva tárolja, csak az ezen a PC-n futó játéknak küldi el, és
soha nem mutatja és nem naplózza. Az **Eltávolítás** törli, és az SC-Dashboard
abbahagyja a játék olvasását. Az `SC_TELEMETRY_PASSPHRASE` változó adja át egy ablak
nélkül futtatott szervernek. A `config.json` fájlban a `"telemetry": false`
megakadályozza, hogy az SC-Dashboard olvassa.

### Világító gombok

Azok a gombok, amelyek bekapcsolnak valamit, addig világítanak, amíg ki nem kapcsolod:
az **Open Doors** addig világít, amíg meg nem nyomod a **Close Doors** gombot, a
**Landing Gear** DEPLOYED feliratot mutat, az energiakapcsolók, a fények, a VTOL, a
flight ready, a sebességkorlátozó, a decoupled, az ESP, a G-safety és az ajtózárak
pedig világítanak, amíg be vannak kapcsolva. Minden tablet ugyanazt mutatja, a
hangparancsok is számítanak, és az a gombnyomás, amelyet a fókuszellenőrzés kihagy,
semmit nem változtat.

A fények azt követik, amit az SC-Dashboard megnyomott. Ha billentyűzetet használsz,
a játék magától változtat valamit, vagy újraéledsz, tévedhetnek: a Deck beállítások
**Megjelenés** részében a **Gombfények nullázása** mindet kikapcsolja. Az SC-Dashboard
indulásakor is mind kikapcsolva kezdenek. Ha be van kapcsolva a játék telemetriája
(lásd: [A játék saját állapota](#a-játék-saját-állapota-telemetria)), az általa
lefedett fények a játékot követik, és nem csúszhatnak el.

### Weboldalak megnyitása a PC-n

A tableten a **Deck beállítások** között van egy **Megnyitás a PC-n** rész: koppints az **UEX**
(kereskedelem), **Erkul** (felszerelések), **SPViewer** vagy **SCMDB** (küldetések, crafting
és bányászat) gombra, és az adott oldal megnyílik a PC böngészőjében.
A listát a **Beállítások → Linkek** (Settings → Links) alatt módosíthatod, soronként egyet, `Név | https://cím` formában.
A tablet megkapja a neveket, a PC pedig megnyitja a hozzájuk tartozó címet. A
böngésző előre kerül, ezért ez leginkább második monitorral kényelmes.

### Elrendezés-szerkesztő

<p align="center">
  <img src="docs/screens/editor.jpg" alt="Az elrendezés-szerkesztő: középen az elrendezés a paneleivel, balra a gombok és panelek listája, jobbra a kijelölt panel beállításai" width="100%">
</p>

Kattints az ablakban az **Elrendezés szerkesztése** gombra. A PC böngészőjében nyílik meg, és pontosan úgy
mutatja a deck-et, ahogy a tableten látod, de a kattintás itt kijelöl, nem nyom gombot:

- **Minden panel egy rács.** Az elemek sorrendben követik egymást és kitöltik a sorokat; kevesebb oszlopú
  képernyőn összébb húzódnak és sortörnek, így minden telefonon és tableten szépen rendezett marad
  minden. **Húzással** átrendezheted őket (a többi félreáll), vagy tartsd lenyomva a **Shift**
  billentyűt (esetleg válaszd a **Pin** lehetőséget), hogy egy adott cellához rögzítsd.
  A sárga sarkánál fogva húzva egész cellányit méretezheted át. A nyílbillentyűk mozgatják.
- **A hat képernyő részekből áll.** A Pilóta, Harc, Ipar, Gyalog, Beszéd és Rendszer képernyőn minden gomb,
  számláló, sáv, felirat és kártya külön elem egy finom, 24 oszlopos rácson: bármelyiket húzhatod,
  átméretezheted vagy törölheted, és a kijelölt gombok billentyűit is beállíthatod.
- **Minden képernyőméretet ellenőrizhetsz** a tetején: **Kicsi** vagy **Nagy** képernyő (vagy **Ablakhoz
  igazít**), **Két fél** vagy **Egy panel**, a gombméret, és a feliratok
  **Látszik** vagy **Csak ikonok** (ahogy egy csak ikonokra állított tablet látja).
- A **Hozzáadás** (balra) kategóriák szerint listázza az új gombokat, csoportokat és fejléceket, valamint az elrendezésben már meglévő
  összes klasztert és gombot. Kattints egyre, és hozzáadódik
  az éppen megnyitott panelhez, vagy húzd egy cellára. A másodszor hozzáadott klaszter
  másolat: ugyanazok a gombok, két helyen megjelenítve.
- A **Panelek** (balra) panelt ad hozzá, nevez át, rendez át és töröl, beállítja,
  melyik felében jelenjenek meg, és melyik az az **elsődleges panel**, amelyre egy elhúzás ugorhat,
  továbbá előbeállításokból épít dashboardokat (Pilot, Gunner, Miner, Salvager, Hauler).
- Jobb oldalon a kijelölt gomb **feliratát** (és egy opcionális
  **rövid feliratot** a gomb felületére), **billentyűit, a nyomás módját, színét, ikonját, nyomásanimációját
  és hangparancs-kifejezéseit** módosíthatod. Egy panelen, klaszteren vagy gombon a **Feliratok: Örökli / Mutat / Elrejt**
  felülírja az egyes tabletek Gombfeliratok beállítását. A billentyűket listából
  választod, így mindig érvényesek, és figyelmeztet, ha egy másik gomb ugyanazokat
  a billentyűket vagy kifejezéseket használja. A klaszter felsorolja a gombjait; nyiss meg egyet a módosításhoz.
- A Star Citizen billentyűkiosztásához kötött gombok követik a játékbeli kiosztásodat; vedd ki a pipát a
  **Follow game keybind** mellől, ha saját billentyűt akarsz beállítani.
- **A hat képernyő olyan részekből áll, amiket úgy mozgatsz, mint bármi mást:** a Pilóta képernyőn az
  energia-oszlopok, a repülési segédek, az iránytű, a Flight Ready, az Engage Quantum és a vezérlők;
  a többin a kártyáik és oszlopaik (Harc: célpont, kitűzött célok, utolsó találatok, hajó, védelem,
  rakéták, segédek; Ipar: a két oldal és a hajó; Gyalog, Beszéd és Rendszer: a kártyáik). Állítsd a
  **Drop** értékét **Pin**-re, húzd a részt egy cellára, és a sarkát húzva méretezd át (megtartja
  az arányait, a többi összezárul körülötte); ha egy rész nem férne el a magasságában, kisebbre
  veszi magát. A Pilóta képernyőn a **Controls** kijelölésével átnevezheted a lapjait, törölhetsz
  egyet (például a Landing lapot), és gombokat tehetsz át a lapok között. Egy képernyő gombjai az
  első részéhez tartoznak, ott szerkeszted őket. Mentsd el a saját elrendezésedként; a beépítettek
  nem változnak.
- A **Duplicate**, **Delete**, **Undo** és **Redo** az eszköztáron van.

Az SC-Dashboard 2.0-val készült elrendezések megtartják a szabad elhelyezést, és a régi módon nyílnak meg;
a **Convert to grid** egy rácsos másolatot készít belőlük új néven.

A **Mentés** a saját példányodat (pl. `my-hud`) a beépített elrendezések mellé menti. Ha be van pipálva a **Use on tablets and phones**, a csatlakoztatott tabletek és
telefonok átváltanak rá, és maguktól újratöltenek. A szerkesztő csak azon a PC-n működik, amelyen az SC-Dashboard fut.

**Oszd meg az elrendezésedet:** az **Export** a megnyitott elrendezést `.json` fájlba menti,
amit elküldhetsz a barátaidnak. Az **Import…** egy ilyen fájlt nyit meg a szerkesztőben, még mentés nélkül,
így előbb megnézheted a gombjait és billentyűit; a **Mentés** ezután ugyanazokkal az ellenőrzésekkel adja hozzá
az elrendezéseidhez, mint a saját módosításaidat. Az elrendezés azokat a billentyűket nyomja meg, amiket a
gombjai előírnak, ezért csak olyanoktól importálj fájlt, akikben megbízol. Készítettél valamit, ami másoknak is
tetszhet? Oszd meg egy
[elrendezés-ötlettel](https://github.com/Aur1n/SC-Dashboard/issues/new?template=layout_idea.yml).

### Hangparancsok

Tartsd lenyomva a deck tetején a mikrofon gombot, mondj egy parancsot, és engedd el. A PC
az alapértelmezett mikrofonodon hallgat, és megnyomja az adott gomb billentyűit. A
tablet kiírja, mit hallott, vagy azt, hogy „Didn't catch that" (nem értettem).

**Push-to-talk a PC-n:** a **Beállításokban** válassz egy billentyűt vagy egérgombot (egy egér-oldalgomb
jól működik), és azt nyomva tartva beszélhetsz, vagy nyomd meg egyszer az indításhoz
és még egyszer a leállításhoz. Halk hang jelzi, amikor elkezd és abbahagyja a hallgatást, és a
tablet mikrofonja kigyullad. Olyan billentyűt válassz, amit a Star Citizen nem használ, mert a billentyű
továbbra is eljut a játékhoz.

- Minden gomb a nevére hallgat („landing gear", „fire laser", „max
  shields"; a `+` és a `−` jelet „up" és „down" néven mondd, tehát „shields up").
- A gyakori parancsoknak további kifejezései is vannak: „engines on", „gear up", „flight ready",
  „engage quantum", „lights on", „flares", „guns mode", „full power to
  shields", „previous hostile", „turret one", „open star map" és más.
- Az emote-ok az „emote" szóval kezdődnek: „emote wave", „emote dance". Így egy véletlen
  „wait" vagy „point" nem indít el egyet. Ha az egyszavas változatokat is használnád, pipáld be
  az **Emotes also answer to one word** beállítást a **Beállításokban**.
- A legtöbb Star Citizen-vezérlő kapcsoló, ezért az „engines on" és az „engines off"
  ugyanazt a billentyűt nyomja.
- A kilökés (eject), az önmegsemmisítés és a hátratekintés nem reagál hangra.

A tableten a mikrofon melletti **?**, az ablakban pedig a **Hangparancsok...** keresőmezővel
listázza az összes kifejezést. Az ablak **Voice strictness** csúszkája azt állítja, mennyire kell
biztosnak lennie a felismerőnek, és megmutatja az utoljára hallottat
és azt, hogy mennyire volt biztos benne, így finomhangolhatod.

### Témák

Koppints a csúszkák gombra (jobb felül), és a **Deck beállítások** **Téma** részében válassz egy gyártói témát.
Minden tablet megjegyzi a sajátját. Minden gyártónak saját
dizájnja van, nem csak saját színei: saját felületei, gombformái, műszerei,
kapcsolói, valamint saját világító, lenyomott és offline megjelenése.

| téma | így néz ki |
|---|---|
| RSI | sötétkék üveg HUD-sarokjelekkel és arany szakaszcímekkel |
| Drake | karcos, fegyverfém lapok szegecsekkel, figyelmeztető csíkokkal és stencil betűkkel |
| Aegis | grafit szénszálas mintán, éles vágott sarkok, piros taktikai jelölések |
| Anvil | olajzöld páncéllemezek csavarokkal, kigyúló jelzőlámpák |
| Origin | krém és arany, fekete fényes gombokkal és krémszínű tárcsával |
| MISC | türkiz zománc szürke keretben, narancs fülek, mérőórák |
| Crusader | nyílt ég, matt üveges panelek és gyöngyfehér kapszulagombok |
| Banu | szilvaszínű lakk faragott fán, lágy magformák, meleg ragyogás |
| Aopoa | jáde fény, áramló panelek, mélyzöld formák élő peremmel |
| Argo | biztonsági sárga munkapanelek fekete segédgombokkal és figyelmeztető sávokkal |
| Consolidated Outland | sivatagi homok és naplemente-csíkok, meleg barna felszerelés |
| Esperia | szilvakék éjszaka, hátrafelé ívelő pengeformák, korallszínű fény prizmás éllel |

A **Megjelenés** alatt:

- Az **Éjszakai mód** elsötétíti az egész deck-et sötét szobához.
- A **Nagy betűk** nagyobbá és vastagabbá teszi a feliratokat, így egy pillantásra is jól olvashatók.
- A **Nagy kontraszt** bármelyik témát fekete-fehérré változtatja erős színekkel, egyszerű
  betűtípusokkal és ragyogás nélkül.
- A **Képernyő ébren tartása** (alapból be van kapcsolva) megakadályozza, hogy a tablet elsötétüljön vagy
  zárolódjon, amíg a deck nyitva van; a zárolt tablet megszakítja a kapcsolatot. Az alatta lévő sor
  megmondja, hogyan: a böngésző wake lockjával, vagy egy néma, rejtett videóval, ha a
  böngészőben nincs wake lock (sima http a hálózatodon). Ha egyik sem működik, ezt
  kiírja, és azt is, mit kell átállítani azon az eszközön: iPaden vagy iPhone-on
  a **Beállítások → Kijelző és fényerő → Automatikus zárolás → Soha** (Settings → Display & Brightness → Auto-Lock → Never), vagy a Vezetett hozzáférés;
  Androidon hosszabb képernyő-időkorlát, vagy a fejlesztői beállításokban a **Stay awake** töltés közben.
- **Gombfeliratok**: **Ikonok és feliratok**, vagy **Csak ikonok** egy nyugodtabb
  deck-hez. Az ikon nélküli gombok megtartják a feliratukat, és az elrejtett felirat továbbra is
  a gomb neve a képernyőolvasóknak és a hangparancs-kifejezése. Az elrendezés-szerkesztőben
  bármelyik panelt, klasztert vagy gombot be lehet állítani úgy, hogy mutassa vagy elrejtse a feliratait
  attól függetlenül (**Feliratok: Örökli / Mutat / Elrejt**); a legkonkrétabb beállítás nyer.
- A **Billentyűfeliratok** a gombok sarkában megmutatják, melyik billentyűt nyomják meg, a te
  billentyűkiosztásodból (így a játékbeli átállítás itt is látszik). Jól jön a
  kiosztás tanulásához, vagy ha egy gomb nem azt csinálja, amit várnál, és ellenőrizni akarod.
- A **Gombfények** kikapcsolhatók. A világító gombok a koppintásaidat követik; ha
  billentyűzetet vagy HOTAS-t is használsz, elcsúszhatnak a valóságtól, hacsak nem
  be van kapcsolva a játék telemetriája (lásd: [A játék saját állapota](#a-játék-saját-állapota-telemetria)). A **Gombfények nullázása** törli őket, amíg be vannak kapcsolva.

<p align="center">
  <img src="docs/themes.jpg" alt="A 2.x deck mind a 12 gyártói témában (a régebbi HUD-megjelenés)" width="100%">
</p>

### Hangok

A deck halk HUD-hangokat játszik: csipogást minden nyomásra (fegyvereknél mélyebbet,
navigációnál magasabbat), a quantum drive felpörgését és beindítását, az önmegsemmisítő
riasztást, a panelváltásokat, a hangparancsok eredményét, és berregést, ha egy nyomás nem ment át.
Ezeket a helyszínen állítja elő néhány hangból, nem hangfájlokból. A **Deck beállítások** **Hangok**
részében módosíthatod őket, minden tableten és telefonon külön:

- A **Gombhangok** be- vagy kikapcsolja őket.
- A **Kapcsolódási hangok** csak azt a csengőt kapcsolja ki, amikor a deck csatlakozik a
  PC-hez, és azt a hangot, amikor megszakad a kapcsolat.
- A **Lejátszás itt** azt választja ki, hol hallod őket: **Ez az eszköz**, vagy a PC valamelyik
  kimenete, például a **headset**, így a játék felett is hallod. A PC
  ugyanezeket a hangokat játssza le ott; a lista a Windows minden kimenetét mutatja, és
  a **PC: alapértelmezett kimenet** a Windows alapértelmezettjét követi. Ha a kiválasztott kimenetet
  kihúzod, az alapértelmezetten szólalnak meg, amíg vissza nem kerül.
- A **Hangerő** azt állítja be, milyen hangosak, bárhol is szólnak. Minden módosítás lejátszik egy csipogást,
  hogy halld.

A tablet kiválasztja a PC egyik kimenetét, és rövid hangokat küld neki, a PC pedig
maga állítja elő a hangokat. Amíg a tablet nincs csatlakozva, a hangjai a tableten szólnak.

### Nyelvek

A deck és az alkalmazás ablaka **magyarul, angolul, spanyolul, franciául és németül** érhető el (Magyar, English, Español, Français, Deutsch).

- **A tableten:** a **Deck beállítások** tetején, az **Általános** lapon választhatsz. Minden
  tablet és telefon a saját nyelvén indul (ha az az öt között van), és
  megjegyzi a választásodat.
- **Az ablakban:** a Windows megjelenítési nyelvét követi; másikat a **Beállítások** **Nyelv**
  részében választhatsz.
- **Az elrendezés-szerkesztőben:** az ablakból megnyitva az ablak nyelvén indul. Egyelőre magyarul
  és angolul van meg; a többi nyelven angol marad.

A gombfeliratok, panelcímek, állapotszavak és a deck üzenetei le vannak
fordítva. Néhány dolog változatlan marad: a Star Citizen saját kifejezései (Quantum,
SCM, NAV, VTOL, mobiGlas), a hangparancsok (a Windows beszédfelismerése
angolul figyel), a saját készítésű elrendezéseid feliratai és az ablakban lévő napló. A fordítások MI-vel készültek; ha valami rosszul
hangzik a te nyelveden, jelezd a [GitHubon](https://github.com/Aur1n/SC-Dashboard/issues/new/choose).

## Beállítások

A legtöbb beállítás az ablak **Beállítások** párbeszédablakában van. Ezek ide kerülnek:
`%APPDATA%\SC-Dashboard\config.json` (a **Beállítások mappa** gomb megnyitja).
Eltávolításkor megmaradnak, hacsak nem választod a törlésüket.

### Játéktelemetria

A lámpákhoz, a hajó nevéhez, a pajzsokhoz és a többi képernyőhöz, amelyek azt mutatják, amit maga a játék
közöl, az SC-Dashboardnak szüksége van a játék telemetria-jelmondatára. Egyszer kell beállítani (további részletek:
[A játék saját állapota](#a-játék-saját-állapota-telemetria)):

1. A Star Citizenben nyisd meg az **Options > Comms, FOIP, VR & Head Tracking** menüt, görgess a végére, és állítsd a
   **Game Telemetry** értékét **Yes**-re.
2. Kattints a **Game Telemetry Passphrase** gombra a másolásához.
3. Az SC-Dashboard ablakában kattints a **Beállítások** gombra, nyisd meg a **Star Citizen** lapot, illeszd be a **Játéktelemetria jelszava**
   mezőbe, és kattints a **Mentés** gombra.

<p align="center">
  <img src="docs/screens/settings-telemetry.png" alt="Az SC-Dashboard beállítások ablaka a Star Citizen lapon: automatikusan megtalált játékmappa, és a Játéktelemetria jelszava mező beillesztett jelmondattal, alatta a 'Click Save to use it.' megjegyzés" width="560">
</p>

A Mentés után a mező alatti sor azt írja: **Live: reading** a hajód nevével, amint a játék fut. A
jelmondatot a program a Windows-fiókodhoz titkosítva tárolja, és soha nem jeleníti meg. Az **Eltávolítás** törli.

<details>
<summary>A <code>config.json</code> összes beállítása</summary>

| beállítás | mit csinál | alapértelmezett |
|---|---|---|
| `port` | a szerver portja | `8765` |
| `token` | a párosítókód; töröld, ha újat akarsz véletlenszerűen | véletlen |
| `layout` | az elrendezés, amelyet a tabletek mutatnak, hacsak nem választanak sajátot; amíg ez a telepítéskori HUD, a tabletek a Pilóta képernyővel indulnak | `layouts/hud.json` |
| `phoneLayout` | ugyanez telefonokra | `layouts/hud-phone.json` |
| `actionmaps` | beolvasandó billentyűkiosztás-fájlok sorrendben (a későbbiek győznek); az `"auto"` a te `actionmaps.xml` fájlod a futó játék csatornájából, egyébként a LIVE-ból | `["keybinds/SC-Dashboard-StarCitizen.xml", "auto"]` |
| `gameFolders` | a használandó Star Citizen mappa az automatikus keresés helyett: egy `StarCitizen` mappa, az azt tartalmazó mappa, vagy egy csatorna mappája (`D:\Games\StarCitizen\PTU`); a Beállítások → Star Citizen → **Módosítás...** gombbal állítható | `[]` (automatikus) |
| `gameLog` | a `false` leállítja a Star Citizen Game.log fájljának olvasását a harci riasztásokhoz | be |
| `telemetry` | a `false` leállítja a Star Citizen helyi telemetria-adatfolyamának olvasását (lásd: [A játék saját állapota](#a-játék-saját-állapota-telemetria)) | be |
| `telemetryPorts` | a portok, amelyeken az adatfolyamot keresi (a jelmondatot az elsőnek küldi el, amelyik válaszol) | `[2942, 29420]` |
| `discovery` | válaszol a SpoolUp alkalmazásoknak a helyi hálózaton, hogy fel tudják sorolni ezt a PC-t (mDNS, `_spoolup._tcp`, UDP 5353), a nevével, portjával és verziójával; a `false` kikapcsolja (Beállítások → Hálózat → Let the SpoolUp app find this PC) | be |
| `tapMs` | meddig tartja lenyomva a billentyűt egy koppintás, ezredmásodpercben (20-tól 200-ig: a Star Citizen hosszabb nyomást vesz tartásnak) | `60` |
| `onlyWhenGameFocused` | csak akkor nyom billentyűt, ha a Star Citizen van elöl; a `false` bármelyik előtérben lévő ablaknak elküldi | `true` |
| `voice` | hangparancsok be- vagy kikapcsolva | `true` |
| `voiceLanguage` | a használandó Windows-beszédfelismerő | `en-US` |
| `shortEmotes` | az emote-ok egy szóra is válaszolnak („wave"), nem csak az „emote wave"-re | `false` |
| `voiceConfidence` | mennyire kell biztosnak lennie a felismerőnek, 0-tól 1-ig (a Voice strictness csúszka) | `0.6` |
| `autoUpdate` | új verziók keresése a GitHubon | `true` |
| `pttKey`, `pttKeyName`, `pttMode`, `pttSound` | a push-to-talk billentyű a PC-n (Windows-billentyűkód, `0` = nincs), a neve, `hold` vagy `toggle`, és a hang | nincs, `hold`, `true` |
| `links` | a weboldalak, amelyeket a tablet megnyithat a PC-n: `[{ "name": "UEX", "url": "https://..." }]`, csak https, legfeljebb 12 | UEX, Erkul, SPViewer, SCMDB |
| `host` | a cím, amelyet a tabletek használjanak (a QR-kód), ha az automatikus választás VPN-t vagy virtuális adaptert talál; üresen automatikus | automatikus |

A fájlútvonalak lehetnek abszolútak vagy relatívak: a `layouts/my.json` fájlt először a
beállítások mappában keresi, aztán a beépített fájlok között.
</details>

## Hogyan működik

```mermaid
flowchart LR
    tablet["📱 Tablet or phone<br/>any browser"]
    mic["🎙️ PC microphone"]
    subgraph pc["Gaming PC"]
        server["SC-Dashboard"]
        voice["Voice listener<br/>Windows speech recognition"]
        keys["Key sender"]
    end
    game["🚀 Star Citizen"]

    tablet -- "button press<br/>over Wi-Fi" --> server
    tablet -. "hold mic button" .-> server
    mic -.-> voice
    server <-. "listen / heard phrase" .-> voice
    server -- "keys, only while<br/>the game is in front" --> keys
    keys -- "keyboard<br/>scancodes" --> game

    classDef box fill:#0b1726,stroke:#4fb3ff,stroke-width:2px,color:#e8eef5
    classDef ends fill:#12253b,stroke:#4fb3ff,stroke-width:2px,color:#ffffff
    class server,voice,keys,mic box
    class tablet,game ends
    style pc fill:transparent,stroke:#4fb3ff,stroke-dasharray:6 4,color:#4fb3ff
```

A tablet mutatja a gombokat, a többit a PC végzi. Egy nyomás
végigmegy az otthoni hálózatodon az SC-Dashboardig, amely ellenőrzi, hogy a Star Citizen
van-e elöl, és a billentyűküldővel beüti a gomb billentyűit, mint egy
második billentyűzet, koppintásonként egy nyomással. Az SC-Dashboard a Star Citizen mappádból olvassa a billentyűkiosztásodat és a játék
naplóját, és telepítéskor oda másolja a billentyűkiosztás-profilt.

## Párosítás és hálózat

- Csak a párosítókóddal rendelkező eszközök nyomhatnak billentyűket. Percenként 5 hibás kód után az
  eszközt egy percig figyelmen kívül hagyja. A kód megváltoztatása a **Beállításokban** leválaszt minden, a régi kóddal
  párosított eszközt. Tartsd az SC-Dashboardot az otthoni hálózatodon; ne tedd ki a portját
  az internetre.
- A tablet sima `http`-n beszél a PC-vel, így a kapcsolat nincs
  titkosítva. Az otthoni Wi-Fin ez rendben van, de megosztott hálózatokon (LAN-partik, kollégiumok,
  szállodák) az ugyanazon a Wi-Fin lévők láthatják a párosítókódodat
  és a koppintásaidat. A tűzfalszabály csak a privát hálózatokat engedi, így az SC-Dashboard
  le van tiltva azokon a hálózatokon, amelyeket a Windows nyilvánosnak jelöl.
- A lenyomva tartott billentyűk azonnal felengedődnek, ha a tablet lecsatlakozik (vagy 5 másodperc után,
  ha elnémul), ha a Star Citizen elveszíti a fókuszt, és legfeljebb 2 perc után, és
  egy lenyomva tartott gomb felengedése mindig átmegy.
- A nyomások nem keverednek. Az egyszerre koppintott gombok, akár egy tabletről, akár
  többről, sorban követik egymást, ha a billentyűik összeadódhatnának (a Weapons + az F5-ön, ha a
  Shields − LAlt-ja alatt nyomnák meg, LAlt+F5-ként jutna el a játékhoz, vagyis Weapons −). És amíg
  egy olyan gombot tartasz, amely módosítóbillentyűt tart (a Proximity PTT az LAlt-ot, az Engage
  Quantum az RAlt-ot, a Laser Power az RCtrl-t), a többi gomb, amely nem ezt a módosítót használja,
  kimarad és pirosan villan. A sima Push to Talk tartása semmit nem blokkol. A
  tablet fordítva is ellenőriz: ha a PC nem válaszol, azt írja, hogy
  Reconnecting… ahelyett, hogy csatlakozottnak látszana. Csatlakozva megmutatja a
  PC-vel való körbeérési időt („Csatlakozva · 8 ms").
- Az alkalmazás ablaka frissítéseket keres a GitHubon (a Beállításokban kikapcsolható), és
  a tablet a téma betűtípusait a Google Fontsról tölti be. Bekapcsolt felderítés mellett
  az SC-Dashboard multicast DNS-en válaszol az alkalmazásoknak a PC nevével, a deck
  portjával és az SC-Dashboard verziójával.
- Ötleted, problémád van, vagy megosztanál egy elrendezést? A **Visszajelzés, ötletek** az ablak
  Rendszer paneljén (System), a tableten a Deck beállítások alján, vagy az
  [issue-űrlapok](https://github.com/Aur1n/SC-Dashboard/issues/new/choose).
- Biztonsági problémát találtál? Kérjük, privátban jelezd; lásd:
  [SECURITY.md](SECURITY.md).

## Fejlesztőknek

A forrásból futtatás, a tesztkörnyezet, az elrendezések kézi szerkesztése, a telepítő
építése, a kiadás és a kódaláírás a
**[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)** fájlban van (angolul). A verziónkénti változások a
[CHANGELOG.md](CHANGELOG.md) fájlban vannak.

Az `android/` és az `ios/` az eredeti projekt telefon- és tabletalkalmazásait tartalmazza
([docs/ANDROID.md](docs/ANDROID.md), [docs/IOS.md](docs/IOS.md)). Ugyanazt a
deck-et nyitják meg, amelyet a böngésző kap, és ez a projekt nem építi és nem adja ki őket.

Az SC-Dashboard [MIT licencű](LICENSE); a vele szállított harmadik féltől származó szoftverek a
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) fájlban vannak felsorolva. A hozzájárulásokat és az
elrendezés-ötleteket szívesen fogadjuk; nagyobb változtatásoknál kérjük, előbb
[nyiss egy issue-t](https://github.com/Aur1n/SC-Dashboard/issues/new/choose).

<p align="center"><sub>Rajongói projekt. Nem áll kapcsolatban a Cloud Imperium Games-szel, és nem támogatja azt.</sub></p>
