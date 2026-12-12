# EPISOD 15 — BALAS DENDAM

Matchday 8: Buluh FC vs Metro Selatan FC — 3–1 (Rizal buka, Metro samakan, Azam gol kedua, Haikal #11 gol ketiga).
Selepas MD8: Buluh tempat pertama, P8, 17 mata — satu mata depan Sri Anggerik (16), tiga mata depan Menara Gading (15).
Baki 3 perlawanan (MD9–11). Runtime 67.2s.

Bentuk episod: tepi padang → bilik persalinan → mulut terowong → empat babak gol (dua sudut) →
teres (press) → pejabat, bil atas meja. Tiada lagi babak teres malam: penutup episod ialah bil hutang.
Gaya siri kekal: tableaux pegang, satu sudut TV per baris (~5s), hanya babak gol bergerak.
~80% narasi / ~20% dialog; Azam dapat satu baris (guest voice, `voice_3`).
Hutang RM326,500 pada awal episod. Kek Maju bayar ansuran pertama di penghujung, jadi baki
turun ke RM310,000. Lilitan kapten kekal di bangku bilik persalinan — visual sahaja,
vacant sampai Ep21.

Nota canon:
- Jadual terjana MD8 (`standings.json`): Buluh 1st 17pts, Sri Anggerik 16, Menara 15.
  Jangan ikut ayat lapuk "level on points with Menara".
- Karim tidak muncul. Tiada CTA.
- Khabar angin hanya pada mulut Jurulatih; narator kata "cerita".
- Gol ketiga: nama penjaring (#11, Haikal) disebut dalam narasi, dan selepas reaksi pemilik
  kamera potong dekat kepadanya 1s. Itu bayaran hutang cerita D8.
- Penutup: bil hutang di meja pejabat. Jumlah pada kad datang dari `canon.debtRm`, bukan ditaip.
  Baris hutang lama ("Tapi hutang RM326,500 tu masih sama") sudah dibuang.

---

## SCENE 1 — TEPI PADANG, SEBELUM PERLAWANAN

VISUAL: Pemilik dan Jurulatih berdiri di kawasan teknikal, depan dugout dan stand utama,
menghadap ke arah satu sama lain. Wartawan di luar frame (suara sahaja). Kamera dari sisi
padang — muka mereka diterangi lampu stand, stand dan penyokong di belakang.
PRESET: `stadium.techAreaWide` (opening) → `stadium.ownerThreeQuarter` → `stadium.ownerClose` → `stadium.coachClose`.
HUD: Hook "KITA JAWAB DI PADANG" (0–1.5s) · kad keratan khabar angin (baris 1) · tiada ticker hutang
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
Ini satu-satunya babak bilik persalinan: Azam bercakap di terowong, bukan di sini.
PRESET: `dressing.ownerThreeQuarter`, `dressing.coachThreeQuarter`.
HUD: tiada ticker (duit penaja belum masuk)
SFX/BGM: bed bilik persalinan

PEMILIK
Salah aku. Aku yang besarkan cerita tu. Hari ni kita jawab kat padang.

JURULATIH
Cukup. Main bola.

---

## SCENE 3 — MULUT TEROWONG, SEBELUM KELUAR

VISUAL: Azam (#7), Haikal (#11) dan Rizal (#10) beratur di mulut terowong, menghadap padang.
Kamera dari sisi padang: muka mereka diterangi lampu padang, terowong gelap di belakang.
Ini babak baru — pemilik tidak ada di sini. Skuad dengar, bukan pemilik.
PRESET: `stadium.tunnelMouthWide`, `stadium.tunnelMouth`, kamera ketiga dari belakang skuad.
HUD: tiada
SFX/BGM: bed stadium perlahan

NARATOR (V.O.)
Azam jawab pendek je.

AZAM (#7)
Kita main je. Cerita kosong tak menang match.

NARATOR (V.O.)
Skuad diam. Semua dengar.

---

## SCENE 4 — STADIUM, GOL PEMBUKA RIZAL

VISUAL: Sudut rendah dari depan kiri penjaring (`stadium.goalLow`). Rizal (#10) rembat; bola masuk
jaring kanan. Selepas jaring, potong ke `stadium.celebrationSide` — Rizal rai, Azam dan #11 datang.
HUD: skor 0–0 → 1–0 · SFX: kick, net
GOAL: scorer = Rizal (tanpa club), atLocalFrame 24, ballFrom [24.5, 0.11, -2] → ballTo [35.0, 0.6, 0.6];
      GK Metro dejected di luar lane bola

NARATOR (V.O.)
Rizal buka skor dulu. Satu kosong — cerita kat luar tadi senyap sekejap.

---

## SCENE 5 — STADIUM, METRO SAMAKAN

VISUAL: Sudut tinggi lebar (`stadium.goalHigh`), penyerang Metro (#9, kit jingga) samakan. Kamera
tidak sahkan dia "striker asing" — itu hanya khabar angin. Selepas jaring, potong ke
`stadium.celebrationFar`: Metro rai, Buluh tunduk.
HUD: skor 1–1 · SFX: kick, net
GOAL: scorer = penyerang Metro (club), atLocalFrame 36, ballFrom [23.5, 0.11, -1.2] → ballTo [35.0, 0.7, 0.2];
      GK Buluh dejected di luar lane bola

NARATOR (V.O.)
Tapi Metro samakan kedudukan. Satu sama. Stadium terus senyap — khabar angin tu tiba-tiba bunyi macam betul.

---

## SCENE 6 — STADIUM, GOL KEDUA AZAM

VISUAL: Sudut songsang dari belakang jaring (`stadium.goalReverse`). Azam (#7) rembat gol kedua —
jawapan pada ayat dia di mulut terowong. Rizal & #11 rai, Metro tunduk.
HUD: skor 2–1 · SFX: kick, net
GOAL: scorer = Azam (tanpa club), atLocalFrame 12, ballFrom [23.5, 0.11, 1.6] → ballTo [35.0, 0.5, -0.8];
      kamera kedua `stadium.celebrationSide`

NARATOR (V.O.)
Azam pula yang jawab. Dua satu — ringkas, sama macam cakap dia dalam bilik persalinan tadi.

---

## SCENE 7 — STADIUM, GOL KETIGA HAIKAL #11

VISUAL: Sudut rendah (`stadium.goalLow`). Haikal (#11) tutup perlawanan. Selepas jaring, kamera
potong ke pemilik di kawasan teknikal (`stadium.ownBenchStill`) — dia tidak rai. Kemudian potong
dekat 1s kepada Haikal (`goalCloseCamera`): pemain bangku yang menjaringkan gol penentu.
HUD: skor 3–1 · SFX: kick, net, crowd besar
GOAL: scorer = #11 (tanpa club), atLocalFrame 30, ballFrom [23.5, 0.11, -1.2] → ballTo [35.0, 0.7, 0.2];
      goalSecondCamera = pemilik, goalCloseCamera = muka Haikal, 30f

NARATOR (V.O.)
Haikal, nombor sebelas, tutup perlawanan. Tiga satu — tak ada drama, cuma bola sepak.

---

## SCENE 8 — STADIUM, WISEL AKHIR

VISUAL: Lebar dari sisi teres utara (`stadium.fullTimeWide`) — pemain Buluh rai di tengah padang,
stand utama bernyala di belakang. Metro tunduk. Kamera perlahan push.
HUD: skor 3–1 sehingga wisel · kedudukan selepas MD8 (Buluh 1st, 17 mata) · SFX: wisel, crowd
WHISTLE: true — wisel pada hujung scene ini, bukan hujung episod

NARATOR (V.O.)
Tiga mata masuk. Buluh naik tempat pertama — 17 mata, satu mata je depan Sri Anggerik.

---

## SCENE 9 — TERES UTARA, SELEPAS WISEL

VISUAL: Pemilik di pagar teres, menghadap wartawan (kamera sebagai POV press). Teres kayu
dan penyokong di belakang. Tiada HUD — biar jawapan bersih.
PRESET: `stadium.terracePress`, `stadium.terracePressClose`.
HUD: tiada
SFX/BGM: bed stadium (crowd perlahan)

NARATOR (V.O.)
Lepas wisel, dia tak elak. Dia pergi kat wartawan tu.

PEMILIK
Tak ada striker asing.

---

## SCENE 10 — PEJABAT, MALAM — BIL ATAS MEJA

VISUAL: Pemilik berdiri di belakang meja kayu, melihat bil hutang di atas meja. Kamera dari atas
meja (`office.overDeskClose`) perlahan push masuk. Kad bil (2D insert) duduk di kanan atas frame:
"PENYATA HUTANG · KELAB BOLA SEPAK BULUH", baki RM310,000, cop "BELUM SELESAI".
Bukan babak azab — babak sejuk. Tiada lilitan kapten di sini.
HUD: ticker RM310,000 sahaja — jumlah ikut `canon.debtRm`, bukan ditaip
SFX/BGM: bed malam (`tense`), bukan triumph

NARATOR (V.O.)
Lepas match, Kek Maju hantar ansuran pertama. Nombor kat bil terus turun.

NARATOR (V.O.)
Bil tu masih atas meja. Cuma nombornya dah kurang.

NARATOR (V.O.)
Lepas ni Kota Tua. Diorang belum kalah kat rumah. Itu cerita lain.

---

KAD TAMAT: latar hitam bersih — "Buluh FC" / "EPISOD 15". Tiada CTA.
