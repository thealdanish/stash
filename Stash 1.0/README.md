# Stash 2.0 — After Effects Extension

Comps ko 1-click templates banao aur kisi bhi project me reuse karo.

---

## 🔧 INSTALL (one time, 3 steps)

### Step 1 — Unsigned extensions allow karo
Ye extension abhi signed nahi hai, isliye AE ko bolna padega ki allow kare.

- **Windows:** `INSTALL_Windows.bat` pe right-click → **Run as administrator**
- **Mac:** Terminal kholo → ye paste karo → Enter:
  ```
  defaults write com.adobe.CSXS.11 PlayerDebugMode 1
  defaults write com.adobe.CSXS.12 PlayerDebugMode 1
  ```
  (ya `INSTALL_Mac.command` ko double-click karo)

### Step 2 — `Stash` folder ko CEP extensions me daalo
Poora **Stash** folder yahan copy karo:

- **Windows:** `C:\Users\<your-name>\AppData\Roaming\Adobe\CEP\extensions\`
- **Mac:** `~/Library/Application Support/Adobe/CEP/extensions/`

> Tip (Win): File Explorer me address bar me `%APPDATA%\Adobe\CEP\extensions` likh ke Enter. Agar `CEP` ya `extensions` folder na ho to bana lo.

### Step 3 — AE me file-write allow karo
After Effects → **Edit/AE menu → Preferences → Scripting & Expressions** →
**"Allow Scripts to Write Files and Access Network"** = ON.

Ab After Effects **restart** karo.
→ **Window → Extensions → Stash** 🎉

---

## ▶️ USE KAISE KAREIN

1. Pehli baar **Choose Folder** → ek folder select karo jahan saare templates save honge.
2. **+ New** se category banao (jaise "Lower Thirds", "Intros").
3. Project panel me ek **comp select** karo → **+ Add Comp** → category choose → save. Thumbnail khud ban jayega.
4. Kisi bhi naye project me → template ka **Import** dabao. AE khud uske naam ka folder bana dega. Done!

## 🛠 TOOLS TAB (sab functional)
- **Anchor Point Grid** — 9 positions me anchor set karo (layer hilta nahi). Center button smart: 1 layer = center anchor; multiple = har layer ka anchor center + ek CTRL Null bana ke sabko parent.
- **Quick Create** — Null / Adjust / Solid / Camera, selected layer ki timing+position se match.
- **Time Offset** — layers ko stagger karo: Down / Up / Center / Reverse / Random, custom Step (frames) + Group control.
- **Pre-Comp Tools** — PreComp, **Decomp** (layers wapas parent timeline me original timing pe), **Multi PreComp** (count + prefix se groups), **Independent** (precomp source duplicate).
- **Auto Captions** — .srt import karke styled timed text layers (size/color/stroke customizable).
- **Quick Create** — **Null** (agar layers selected hain to sabko us null pe parent kar deta hai, warna sirf null), **Adjust**, **Solid** (white solid), **Camera** (neeche dekho).
- **Project Tools** — **Organize Files** (Comps/Solids/Audio/Video/Images folders me sort), **Text Exploder** (chars/words/lines me todo).
- **Camera** — non-destructive: pehle "Camera Controller" null (3D enabled, centered) banata hai, phir camera, phir camera ko null pe parent. Existing layers ki koi property touch nahi hoti. Relative Position 0,0,-2666.7 + POI 0,0,0 (AE defaults) automatically aate hain. Ek Ctrl+Z me sab undo.

## 🔋 RAM Widget (top-right header)
Theme button ke left me live **system RAM usage (GB)** + battery dikhta hai (har ~1.5s update). Battery fill usage % se bharta hai. Widget pe **click karo = AE RAM cache purge**.
> Live GB ke liye Node.js manifest me enable hai (os.totalmem - os.freemem). Agar "--" dikhe to bhi click se purge hoga.

## 🎨 OTHER TAB
- **IconKit** — apna icon folder set karo, click se active comp me import (PNG/JPG/SVG), centered.
- **Presetify** — apna .ffx presets folder set karo, click se selected layer pe apply.

---

## ⚠️ Notes
- Add Comp ke time project saved hona chahiye (Ctrl+S). Original file safe reopen ho jati hai.
- Thumbnail comp ke current frame (playhead) ka banta hai.
- Decomp simple precomps pe best — agar precomp layer pe time-stretch/trim hai to thoda adjust karna pad sakta hai.
- Text Exploder: Lines mode exact position deta hai; Characters/Words approx (proportional fonts me thoda shift, centered text pe best).
- Presetify abhi sirf **apply** karta hai (save .ffx AE script se possible nahi — woh manually save karke folder me daal do).
