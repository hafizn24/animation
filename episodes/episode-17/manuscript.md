# EPISOD 17 — SUNGAI MAS

Matchday 10 · Sungai Mas FC · result 0-1 (Buluh-opponent) Target runtime 80–95s.

## Story intake
- Beat: Buluh lose away. Second place is not safe yet.
- Handoff: Everything comes down to the final day.

## SCENE 1 — BAS KE SUNGAI MAS, PAGI

VISUAL: set `bus` · angles: bus.aisle, bus.seatRow, bus.rearWide, bus.aisleLow, bus.front · opening `bus.aisle` (42f)
HUD: hook "TERGELINCIR DI SUNGAI MAS" (0–1.5s) · status strip · location card "JALANRAYA · PAGI / PERJALANAN KE SUNGAI MAS"
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Bas bergerak ke Sungai Mas. Suasana lain.

NARATOR (V.O.)
Perjalanan kali ni senyap. Tak ada usik.

JURULATIH
Kita kedua dalam liga. Tapi belum selamat.

PEMILIK
Menang lagi, kita kunci tempat.

NARATOR (V.O.)
Semua orang angguk. Tapi muka diorang tak selamba.

## SCENE 2 — STADION SUNGAI MAS, PETANG

VISUAL: set `away_stadium` · angles: away_stadium.touchline, away_stadium.wide, away_stadium.pitchLevel, away_stadium.farStand
HUD: hook "TERGELINCIR DI SUNGAI MAS" (0–1.5s) · status strip · scorebug · location card "STADION SUNGAI MAS · PETANG / TERGELINCIR"
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Stadion Sungai Mas kecil, penuh penyokong tuan rumah.

NARATOR (V.O.)
Penyokong nyanyi kuat. Diorang tahu satu mata pun berharga.

JURULATIH
Diorang perlukan mata untuk selamat. Diorang akan lawan habis-habisan.

NARATOR (V.O.)
Wisel mula. Buluh pegang bola, tapi sukar menembusi benteng rapat.

PEMILIK
Sabar. Cari ruang.

## SCENE 3 — BENTENG RAPAT

VISUAL: set `away_stadium` · angles: away_stadium.goalSide, away_stadium.pitchLevel, away_stadium.wide, away_stadium.celebrationFar
HUD: hook "TERGELINCIR DI SUNGAI MAS" (0–1.5s) · status strip · scorebug · location card "STADION SUNGAI MAS · PETANG / BENTENG RAPAT"
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Sungai Mas bertahan dalam, kemudian serang balas cepat.

NARATOR (V.O.)
Hantaran panjang, penyerang diorang lari ke belakang Azam.

NARATOR (V.O.)
Zul keluar dari gawang, tapi bola melepasi dia.

NARATOR (V.O.)
Buluh cuba sabar, tapi hantaran mudah mula tersasar.

## SCENE 4 — GOL SUNGAI MAS

VISUAL: set `away_stadium` · angles: away_stadium.goalSide
HUD: hook "TERGELINCIR DI SUNGAI MAS" (0–1.5s) · status strip · scorebug
GOAL: scorer cast#0 · atLocalFrame 16 · ball [28.5, 0.11, -1.8] -> [35.0, 0.6, -0.4] · away_stadium.goalSide / away_stadium.celebration
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Sungai Mas mendahului! Rembatan rendah, Buluh terkejut.

## SCENE 5 — MENGEJAR

VISUAL: set `away_stadium` · angles: away_stadium.pitchLevel, away_stadium.wide, away_stadium.goalSide, away_stadium.farStand
HUD: hook "TERGELINCIR DI SUNGAI MAS" (0–1.5s) · status strip · scorebug · location card "STADION SUNGAI MAS · PETANG / MENGEJAR"
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Buluh bangkit, Rizal dan Aiman mula dapat bola.

NARATOR (V.O.)
Tapi setiap rembatan kena badan atau keluar.

NARATOR (V.O.)
Tiang gol pun menolak rezeki Buluh.

NARATOR (V.O.)
Aiman dapat satu peluang, tapi rembatannya melebar.

PEMILIK
Teruskan! Satu gol saja untuk samakan!

## SCENE 6 — TEKANAN AKHIR

VISUAL: set `away_stadium` · angles: away_stadium.goalSide, away_stadium.wide, away_stadium.pitchLevel, away_stadium.celebrationFar
HUD: hook "TERGELINCIR DI SUNGAI MAS" (0–1.5s) · status strip · scorebug · location card "STADION SUNGAI MAS · PETANG / TEKANAN AKHIR"
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Masa makin suntuk. Buluh naik semua ke depan.

NARATOR (V.O.)
Zul pun masuk ke kotak lawan bila ada sepakan penjuru.

NARATOR (V.O.)
Rizal cuba dari jauh, bola melebar sikit dari tiang.

NARATOR (V.O.)
Tapi hantaran tinggi disambut baik pertahanan Sungai Mas.

NARATOR (V.O.)
Wisel akhir makin hampir.

## SCENE 7 — WISEL AKHIR

VISUAL: set `away_stadium` · angles: away_stadium.wide, away_stadium.touchline, away_stadium.pitchLevel, away_stadium.farStand
HUD: hook "TERGELINCIR DI SUNGAI MAS" (0–1.5s) · status strip · scorebug · standings card
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Wisel akhir. Buluh FC kalah kosong-satu di Sungai Mas.

JURULATIH
Mereka lebih berhajat. Kita kurang tajam.

PEMILIK
Kita masih kedua, tapi tak selamat lagi.

NARATOR (V.O.)
Pemilik turun ke tepi padang, muka tak puas hati.

NARATOR (V.O.)
Sembilan belas mata. Semua bergantung pada hari terakhir.

## Reveal / insert beats (EpisodeComposition)

- `reveal-setback` at scene 7 line 3, 73f
- `reveal-chase` at scene 6 line 0, 73f
