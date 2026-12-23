# Stash — License Setup (Email-based) 🔑

Buyer wahi email daalta hai jisse usne kharida → Stash unlock. Koi key generate/deliver nahi.
Backend = Google Sheet (database) + Apps Script (API). **Free, no server.**

---

## STEP 1 — Google Sheet banao
1. https://sheets.google.com → blank sheet.
2. Neeche tab ka naam **`Buyers`** rakho (exactly).
3. Row 1 me headers daalo:

| A: email | B: devices | C: max_devices |
|----------|-----------|----------------|

`devices` aur `max_devices` khaali chhod do — wo khud bhar jate hain (default 2 machines).

## STEP 2 — Apps Script paste karo
1. Sheet me upar **Extensions → Apps Script**.
2. Jo code hai usse delete karke `AppsScript.gs` ka pura code paste karo.
3. Upar `SECRET = "CHANGE_ME_SECRET"` me apna koi **random string** daalo
   (e.g. `cb_9xK2p7Qm`). Isse yaad rakho.
4. Save (💾).

## STEP 3 — Web app deploy karo
1. Upar right **Deploy → New deployment**.
2. Gear icon → type **Web app**.
3. Settings:
   - **Execute as:** Me
   - **Who has access:** **Anyone**
4. **Deploy** → Google permission maangega → Allow.
5. Jo **Web app URL** milega (`.../exec` pe khatam) usse **copy** karo.

## STEP 4 — Extension me 2 cheezein daalo
`Stash/client/js/main.js` kholo, upar `LICENSE` block me:
```js
var LICENSE = {
    url: "YAHAN_APNA_EXEC_URL_PASTE_KARO",
    secret: "CHANGE_ME_SECRET"   // STEP 2 wala same secret
};
```
Save karo, phir **After Effects restart** karo.

## STEP 5 — Sales ko Sheet se jodo (automatic)
Pabbly Connect (ya Zapier) me:
- **Trigger:** SuperProfile → "New Sale / Purchase Successful"
- **Action:** Google Sheets → "Add Row" → buyer ka **email** column A me.

Ab har sale pe email apne aap Sheet me aa jayega.
> **Manual option:** Abhi automation nahi karna? Har sale ke baad buyer email khud
> Sheet me paste kar do — low volume ke liye bilkul theek.

---

## Test kaise karein
1. Apna email Sheet ke column A me daalo.
2. Stash kholo → wahi email daalo → **Activate** → unlock ho jana chahiye.
3. Galat email daalo → "not found" error aana chahiye.

## Customer ka device badalna (limit full ho gayi)
Sheet me us email ki **devices** cell khaali kar do → uska count reset. Bas.

## Note
- Jab tak `LICENSE.url` me asli URL nahi daala, extension **bina lock ke** chalega (dev mode) — taaki tu test kar sake.
- Internet na ho aur user pehle se activated hai → wo phir bhi kaam kar sakta hai (offline grace).
- Device ID har machine pe locally save hota hai; ek email default **2 machines** tak.
