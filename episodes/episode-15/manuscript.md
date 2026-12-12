# EPISOD 15 — BALAS DENDAM

Matchday 8: Buluh FC vs Metro Selatan FC — 3–1 (Rizal buka, Metro samakan, Azam gol kedua, #11 gol ketiga).
Selepas MD8: Buluh tempat pertama, P8, 17 mata — satu mata depan Sri Anggerik (16), tiga mata depan Menara Gading (15).
Baki 3 perlawanan (MD9–11). Target 60–75s.

Bentuk episod: tepi padang → bilik persalinan → empat babak gol/wisel → teres (press) → teres (malam).
Tiada pejabat dalam episod ini. Gaya siri kekal: tableaux pegang, satu sudut TV per baris (~5s),
hanya babak gol bergerak. ~80% narasi / ~20% dialog; Azam dapat satu baris (guest voice, `voice_3`).
Hutang kekal RM326,500. Lilitan kapten kekal di bangku bilik persalinan — visual sahaja,
vacant sampai Ep21.

Nota canon:
- Jadual terjana MD8 (`standings.json`): Buluh 1st 17pts, Sri Anggerik 16, Menara 15.
  Jangan ikut ayat lapuk CONTINUATION "level on points with Menara".
- Karim tidak muncul. Tiada CTA.
- Khabar angin hanya pada mulut Jurulatih; narator kata "cerita".
- Gol ketiga: sudut kedua sengaja tinggalkan penjaring dan potong kepada pemilik —
  dia tidak rai. Itu beat episod, bukan kamera penjaring.

---

## SCENE 1 — TEPI PADANG, SEBELUM PERLAWANAN

VISUAL: Pemilik dan Jurulatih berdiri di tepi padang, depan dugout dan stand utama, menghadap
ke arah satu sama lain. Wartawan di luar frame (suara sahaja). Kamera dari sisi padang —
muka mereka diterangi lampu stand, stand dan penyokong di belakang.
HUD: Hook "KITA JAWAB DI PADANG" (0–1.5s) · kad keratan khabar angin (baris 1) · hutang RM326,500
SFX/BGM: kertas pada frame 0 · bed stadium perlahan

NARATOR (V.O.)
Hari match tu, wartawan dah tunggu kat luar. Dia tak berhenti. Tak cakap apa-apa.

PEMILIK
Aku nak cakap pasal cerita tu. Depan skuad.

JURULATIH
Jangan lawan khabar angin dengan khabar angin, anak muda.

---

## SCENE 2 — BILIK PERSALINAN, SEBELUM PERLAWANAN

VISUAL: Pemilik berdiri depan bangku, Jurulatih di sebelah. Azam dan #11 di barisan loker,
menghadap room — bukan membelakangkan kamera. Lilitan kapten emas di atas tuala, tengah bangku.
HUD: hutang RM326,500
SFX/BGM: bed bilik persalinan

PEMILIK
Salah aku. Aku yang besarkan cerita tu. Hari ni kita jawab kat padang.

JURULATIH
Cukup. Main bola.

NARATOR (V.O.)
Azam jawab pendek je.

AZAM (#7)
Kita main je. Cerita kosong tak menang match.

NARATOR (V.O.)
Skuad diam. Semua dengar.

---

## SCENE 3 — STADIUM, GOL PEMBUKA RIZAL

VISUAL: Kamera rendah dari depan kiri penjaring. Rizal (#10) rembat; bola masuk jaring kanan.
Selepas jaring, potong ke sudut sisi — Rizal rai, Azam dan #11 datang.
HUD: skor 0–0 → 1–0 · SFX: kick, net
GOAL: scorer = Rizal (tanpa club), atLocalFrame 24, ballFrom [24.5, 0.11, -2] → ballTo [35.0, 0.6, 0.6];
      GK Metro dejected di luar lane bola

NARATOR (V.O.)
Rizal buka skor dulu. Satu kosong — cerita kat luar tadi senyap sekejap.

---

## SCENE 4 — STADIUM, METRO SAMAKAN

VISUAL: Sudut rendah dari depan, penyerang Metro (#9, kit jingga) samakan. Kamera tidak sahkan
dia "striker asing" — itu hanya khabar angin. Selepas jaring, potong ke belakang: Metro rai,
Buluh tunduk.
HUD: skor 1–1 · SFX: kick, net
GOAL: scorer = penyerang Metro (club), atLocalFrame 36, ballFrom [23.5, 0.11, -1.2] → ballTo [35.0, 0.7, 0.2];
      GK Buluh dejected di luar lane bola

NARATOR (V.O.)
Tapi Metro samakan kedudukan. Satu sama. Stadium terus senyap — khabar angin tu tiba-tiba bunyi macam betul.

---

## SCENE 5 — STADIUM, GOL KEDUA AZAM

VISUAL: Sudut tinggi lebar dari depan kanan. Azam (#7) rembat gol kedua — jawapan pada ayat
dia dalam bilik persalinan. Rizal & #11 rai, Metro tunduk.
HUD: skor 2–1 · SFX: kick, net
GOAL: scorer = Azam (tanpa club), atLocalFrame 12, ballFrom [23.5, 0.11, 1.6] → ballTo [35.0, 0.5, -0.8]

NARATOR (V.O.)
Azam pula yang jawab. Dua satu — ringkas, sama macam cakap dia dalam bilik persalinan tadi.

---

## SCENE 6 — STADIUM, GOL KETIGA #11

VISUAL: Sudut sisi rendah. #11 tutup perlawanan. Selepas jaring, kamera potong ke pemilik
di kawasan teknikal — dia tidak rai. Beat episod: cerita belum habis.
HUD: skor 3–1 · SFX: kick, net, crowd besar
GOAL: scorer = #11 (tanpa club), atLocalFrame 30, ballFrom [23.5, 0.11, -1.2] → ballTo [35.0, 0.7, 0.2];
      goalSecondCamera = pemilik di kawasan teknikal, bukan penjaring

NARATOR (V.O.)
Nombor sebelas tutup perlawanan. Tiga satu — tak ada drama, cuma bola sepak.

---

## SCENE 7 — STADIUM, WISEL AKHIR

VISUAL: Lebar dari sisi teres utara — pemain Buluh rai di tengah padang, stand utama bernyala
di belakang. Metro tunduk. Kamera perlahan push.
HUD: skor 3–1 sehingga wisel · kedudukan selepas MD8 (Buluh 1st, 17 mata) · SFX: wisel, crowd
WHISTLE: true — wisel pada hujung scene ini, bukan hujung episod

NARATOR (V.O.)
Tiga mata masuk. Buluh naik tempat pertama — 17 mata, satu mata je depan Sri Anggerik.

---

## SCENE 8 — TERES UTARA, SELEPAS WISEL

VISUAL: Pemilik di pagar teres, menghadap wartawan (kamera sebagai POV press). Teres kayu
dan penyokong di belakang. Tiada HUD — biar jawapan bersih.
HUD: tiada
SFX/BGM: bed stadium (crowd perlahan)

NARATOR (V.O.)
Lepas wisel, dia tak elak. Dia pergi kat wartawan tu.

PEMILIK
Tak ada striker asing.

---

## SCENE 9 — TERES UTARA, MALAM

VISUAL: Kamera pertama medium dari sisi padang — pemilik di celah papan iklan, teres dan
penyokong di belakang. Kamera kedua potong ke padang kosong dari teres utara: stand utama
masih bernyala, tiada pemain. Lilitan kapten tidak kelihatan — ia masih di bilik persalinan.
HUD: hutang RM326,500
SFX/BGM: bed malam (`tense`), bukan triumph

NARATOR (V.O.)
Tapi hutang RM326,500 tu masih sama.

NARATOR (V.O.)
Lepas ni Kota Tua. Diorang belum kalah kat rumah. Itu cerita lain.

---

KAD TAMAT: latar hitam bersih — "Buluh FC" / "EPISOD 15". Tiada CTA.
