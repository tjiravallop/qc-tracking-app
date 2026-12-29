# PixelPal — Amazfit Balance 2 Virtual Pet

เกมเลี้ยงทามากอทจิ Pixel Art 24×24 สำหรับนาฬิกา **Amazfit Balance 2** (Zepp OS v3 / API Level 3.0–4.2, จอกลม AMOLED 480×480) พร้อม **Web Simulator จอกลม 480×480** ในโฟลเดอร์ `docs/` (เปิดบน GitHub Pages ได้ทันที)

---

## จุดเด่น (Features)

- **ไข่ 3 สาย · รวม 24 ร่าง (3 Eggs + 21 Hatched Forms) + ออร่าเฉพาะสาย 3 แบบ**
  - โต 5 ขั้น: `Egg → Baby → Child → Teen (Active / Calm) → Adult (Fitness / Gentle / Secret)`
  - อัปเกรด **Aura Ascension** เมื่อ `Bond = 100%`
  - **24×24 Pixel Art** โทน Vibrant Pop เส้นขอบสว่าง บนพื้นดำสนิทประหยัดแบต AMOLED
- **7 ท่าทางแอนิเมชันทุกร่าง:** Idle (2 เฟรม), Happy, Eating, Sleeping (Zzz), Sick/Sad, Training, Runaway + ฉากแฟลชวิวัฒนาการ
- **ผูกข้อมูลสุขภาพจริงจาก Amazfit Balance 2:**
  - `Steps`: ทุก 500 ก้าว → เหรียญ + แต้ม `Fitness` + `Bond` (+ ฟักไข่ / ตามน้องกลับบ้าน 500 ก้าว)
  - `Calories`: ทุก 100 kcal → เหรียญ + แต้ม `Fitness`
  - `Sleep`: นอน ≥ 7 ชม. หรือ Sleep Score ≥ 75 → ฟื้น `Energy` 100% + แต้ม `Gentle` + `Bond` + เหรียญ (วันพักผ่อนไม่โดนหักแต้ม)
- **ระบบดูแลสมดุล ไม่ตายถาวร:**
  - นอนอัตโนมัติช่วงดึก (ค่าเริ่มต้น `22:00–07:00`, ปรับได้)
  - กินขนม (`Candy`) ติดกัน ≥ 3 ชิ้นใน 4 ชม. จะปวดท้อง ต้องใช้ `Medicine` รักษา
  - ลืมดูแลนานน้องจะหนีไปพักชั่วคราว — เดินจริง **500 ก้าว** หรือวางขนมล่อ (`60C`) เพื่อตามกลับมาได้
- **มินิเกม 3 เกม:** `Crown Catch` (หมุนเม็ดมะยมรับผลไม้), `RPS Duel` (เป่ายิ้งฉุบ Best of 3), `Tap Train` (แตะจังหวะโซนสีเขียว)
- **ร้านค้า & ฉากหลัง:** `Basic Meal (Free)`, `Protein`, `Salad`, `Candy`, `Medicine` + 4 ธีม (`Meadow`, `Cozy Room`, `Beach`, `Space`)
- **Pet Dex & Garden:** สะสมร่างครบ 21 แบบ + ตราดาวทอง Aura (ทุกร่างใหม่ให้โบนัสถาวร `+5% Coins` และลดก้าวฟักไข่) + ส่งร่าง Adult ไปพักใน Garden แล้วฟักไข่ใบใหม่ได้
- **Zepp OS Native Features:** `AppWidget` Shortcut Card (ดูสถานะ + `FEED` ด่วน) และ Background `AppService` + `@zos/alarm` + `@zos/notification` (เคารพช่วง Quiet Hours)

---

## ตารางสายพันธุ์ทั้ง 3 สาย (Creature Roster)

| สายไข่ | Baby | Child | Active Teen | Calm Teen | Fitness Adult | Gentle Adult | Secret Adult *(เงื่อนไขลับ)* | Aura Ascension |
|---|---|---|---|---|---|---|---|---|
| **Monster** *(RPG Fantasy)* | `Slimelet` | `Impkin` | `Sparkimp` | `Jellybo` | **`Pyroknight`** | **`Slimeking`** | **`Phantomim`** *(Candy ≥ 2 + ชนะมินิเกม ≥ 3)* | Runic Crown |
| **Pet** *(Companion)* | `Kittipaw` | `Pawlet` | `Dashpup` | `Fluffkit` | **`Boltshiba`** | **`Cloudcat`** | **`Moonfox`** *(Bond ≥ 85 + Good Sleep ≥ 2 + Care Mistakes ≤ 1)* | Seraph Halo |
| **Dino** *(Dino & Dragon)* | `Piprex` | `Chompy` | `Raptoro` | `Leafy` | **`MechaRex`** | **`FloraSaur`** | **`AstroDrake`** *(5,000 ก้าว + 300 kcal + ฝึก ≥ 2)* | Nebula Halo |

---

## ลองเล่นบน Web Simulator (GitHub Pages)

เปิดไฟล์ผ่านเซิร์ฟเวอร์ในเครื่องหรือเปิดใช้งาน **GitHub Pages** โดยชี้ไปที่:
- Branch: `main`
- Folder: `/docs`

ฟีเจอร์ในหน้า Simulator:
- จอกลม 480×480 พร้อมกรอบ **Amazfit Balance 2** + เม็ดมะยมหมุนได้ (Scroll Wheel หรือปุ่ม `▲/▼`, คลิกปุ่ม `CROWN` หรือกด `Enter` เพื่อเลือกเมนู) + ปุ่ม `BACK`
- สลับมุมมองระหว่าง **Watch App** และ **Shortcut Card Preview**
- แผงจำลองเวลา (`+1h / +6h / +24h / Night / Morning`) และเซนเซอร์ (`Steps / kcal / Sleep`) + Log การแจ้งเตือน + แกลเลอรี่รวม 24 ร่าง

```bash
# รันลองในเครื่อง
python3 -m http.server 8765 --directory docs
# เปิด http://localhost:8765
```

---

## วิธีติดตั้งลง Amazfit Balance 2 จริง

1. ติดตั้ง **Zeus CLI** และล็อกอินบัญชี Zepp Developer (ฟรี):
   ```bash
   npm install -g @zeppos/zeus-cli
   zeus login
   ```
2. เปิด **Developer Mode** ในแอป Zepp บนมือถือ:
   - ไปที่ `Profile → Settings → About`
   - แตะโลโก้ **Zepp** รัวๆ **7 ครั้ง** จนขึ้นเปิด Developer Mode
3. คอมไพล์และสร้าง QR Code สำหรับลงเครื่องจริง:
   ```bash
   npm run gen-assets   # (มี assets/balance2/ สร้างไว้ให้แล้วใน repo)
   zeus preview --target "Amazfit Balance 2"
   ```
4. ในแอป Zepp ไปที่ `Profile → Amazfit Balance 2 → Developer Mode → Scan` แล้วสแกน QR Code จากเทอร์มินัล แอป `PixelPal` จะถูกติดตั้งลงนาฬิกาทันที!

*(หมายเหตุ: ถ้าต้องการส่งขึ้น Zepp Store ให้เปลี่ยน `app.appId` ใน `app.json` เป็น App ID จากบัญชี Developer ของคุณเอง)*

---

## คำสั่งพัฒนา & ทดสอบ (Scripts)

```bash
npm run gen-assets     # สร้าง PNG ทั้งหมดใน assets/balance2/ และซิงก์ docs/shared/
npm run render-sheet   # เรนเดอร์ตารางรวม 24 ร่างไว้ตรวจสอบงานภาพ
npm test               # รัน Unit Tests ทั้งหมดของ shared/engine.js
npm run build          # บิลด์แพ็กเกจ Zepp OS ด้วย Zeus CLI
```
