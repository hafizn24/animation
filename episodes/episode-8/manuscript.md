# EPISOD 8 — BALAS DENDAM

Matchday 4 · Gemilang FC · result 2-0 (Buluh-opponent) Target runtime 80–95s.

## Story intake
- Beat: Zul keeps a clean sheet. Rizal and Aiman score.
- Handoff: First away win.

## SCENE 1 — STADION GEMILANG, PETANG

VISUAL: set `away_stadium` · angles: away_stadium.touchline, away_stadium.wide, away_stadium.pitchLevel, away_stadium.farStand · opening `away_stadium.touchline` (42f)
HUD: hook "BALAS DENDAM DI GEMILANG" (0–1.5s) · status strip
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Stadion Gemilang, petang. Buluh FC datang dengan satu misi: balas kekalahan dua perlawanan lepas.

NARATOR (V.O.)
Diorang belum pernah menang di luar rumah musim ni. Semua orang tahu tu.

PEMILIK
Kita dah kena dua kali. Malam ni kita balik dengan tiga mata.

JURULATIH
Rapat belakang. Zul, jaga benteng kau.

## SCENE 2 — GEMILANG MENEKAN

VISUAL: set `away_stadium` · angles: away_stadium.pitchLevel, away_stadium.goalSide, away_stadium.wide, away_stadium.celebration
HUD: hook "BALAS DENDAM DI GEMILANG" (0–1.5s) · status strip · scorebug · location card "STADION GEMILANG · PETANG / GEMILANG MENEKAN"
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Wisel mula, Gemilang terus menyerang. Zul terpaksa bekerja awal.

NARATOR (V.O.)
Satu rembatan dari dalam kotak ditepis Zul, bola keluar ke tepi.

NARATOR (V.O.)
Benteng Buluh rapat. Azam dan rakannya tak bagi ruang mudah.

## SCENE 3 — GOL RIZAL

VISUAL: set `away_stadium` · angles: away_stadium.goalSide
HUD: hook "BALAS DENDAM DI GEMILANG" (0–1.5s) · status strip · scorebug
GOAL: scorer cast#0 · atLocalFrame 16 · ball [28.5, 0.11, -1.8] -> [35.0, 0.55, 0.3] · away_stadium.goalSide / away_stadium.celebration
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Rizal buka skor! Dia potong hantaran lawan dan lepaskan rembatan rendah ke sudut.

## SCENE 4 — ZUL BERDIRI TEGUH

VISUAL: set `away_stadium` · angles: away_stadium.goalSide, away_stadium.pitchLevel, away_stadium.wide, away_stadium.celebrationFar
HUD: hook "BALAS DENDAM DI GEMILANG" (0–1.5s) · status strip · scorebug · location card "STADION GEMILANG · PETANG / ZUL BERDIRI TEGUH"
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Selepas gol, Zul tak bagi rakan-rakan leka. Dia terus bagi arahan.

ZUL
Fokus! Satu gol belum cukup untuk balik dari sini!

NARATOR (V.O.)
Gemilang cuba bangkit, tapi setiap hantaran ke kotak dipotong awal.

## SCENE 5 — MASA KEDUA

VISUAL: set `away_stadium` · angles: away_stadium.wide, away_stadium.pitchLevel, away_stadium.celebrationFar, away_stadium.goalSide
HUD: hook "BALAS DENDAM DI GEMILANG" (0–1.5s) · status strip · scorebug · location card "STADION GEMILANG · PETANG / MASA KEDUA"
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Masa kedua, Buluh makin yakin. Iqbal masuk dan mengatur serangan dari tengah.

NARATOR (V.O.)
Aiman dapat bola di kanan, lari laju, tapi rembatannya masih ke atas.

JURULATIH
Terus ke depan! Diorang dah mula gelabah!

## SCENE 6 — GOL AIMAN

VISUAL: set `away_stadium` · angles: away_stadium.goalSide
HUD: hook "BALAS DENDAM DI GEMILANG" (0–1.5s) · status strip · scorebug
GOAL: scorer cast#0 · atLocalFrame 16 · ball [28.5, 0.11, -1.8] -> [35.0, 0.62, -0.3] · away_stadium.goalSide / away_stadium.celebrationFar
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Iqbal hantar ke ruang, Aiman lari dan tenang menolak bola ke jaring. Dua-kosong!

## SCENE 7 — PERTAHANAN AKHIR

VISUAL: set `away_stadium` · angles: away_stadium.goalSide, away_stadium.pitchLevel, away_stadium.wide, away_stadium.celebration
HUD: hook "BALAS DENDAM DI GEMILANG" (0–1.5s) · status strip · scorebug · location card "STADION GEMILANG · PETANG / PERTAHANAN AKHIR"
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Gemilang tak mahu kalah di rumah sendiri. Diorang serang habis-habisan.

NARATOR (V.O.)
Tapi Zul tetap tenang. Dia tepis satu rembatan, kemudian tangkap hantaran silang.

NARATOR (V.O.)
Azam buang bola jauh ke atas. Wisel akhir hampir berbunyi.

## SCENE 8 — WISEL AKHIR

VISUAL: set `away_stadium` · angles: away_stadium.wide, away_stadium.touchline, away_stadium.pitchLevel, away_stadium.celebration
HUD: hook "BALAS DENDAM DI GEMILANG" (0–1.5s) · status strip · scorebug · standings card
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Wisel akhir. Buluh FC menang di luar rumah buat pertama kali musim ni.

PEMILIK
Inilah yang saya nak tengok. Kemenangan pertama di tempat orang!

JURULATIH
Zul jaga pintu, Rizal dan Aiman buat gol. Itu resipi kita.

NARATOR (V.O.)
Dua-kosong. Tiga mata dibawa balik, dan Buluh naik ke tangga kelima.

## Reveal / insert beats (EpisodeComposition)

- `reveal-clean-sheet` at scene 7 line 1, 78f
- `pitch-away-win` at scene 5 line 0, 78f
- `reveal-away-win` at scene 8 line 3, 80f
