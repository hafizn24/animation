# EPISOD 12 — SATU GOL CUKUP

Matchday 6 · Tanjung Permai FC · result 1-0 (Buluh-opponent) Target runtime 80–95s.

## Story intake
- Beat: Early Aiman goal. Zul holds the clean sheet.
- Handoff: Third win in a row.

## SCENE 1 — NEXUS ARENA, PETANG

VISUAL: set `stadium` · angles: stadium.tunnelMouthWide, stadium.techAreaWide, stadium.ownerThreeQuarter, stadium.coachClose, stadium.ownerClose · opening `stadium.tunnelMouthWide` (42f)
HUD: hook "SATU GOL CUKUP" (0–1.5s) · status strip · location card "NEXUS ARENA · PETANG / SATU GOL CUKUP"
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Tanjung Permai datang ke Nexus Arena dengan mata lebih banyak dari Buluh.

NARATOR (V.O.)
Diorang di atas kita di carta. Malam ni bukan sekadar perlawanan biasa.

NARATOR (V.O.)
Penyokong tuan rumah penuh sejak awal. Diorang mahu kemenangan ketiga.

PEMILIK
Diorang akan tekan kita dari awal. Kena sabar.

JURULATIH
Satu gol boleh cukup malam ni. Tapi kita kena kebal belakang.

## SCENE 2 — TEKANAN AWAL

VISUAL: set `stadium` · angles: stadium.goalLow, stadium.goalSidelineLow, stadium.goalHigh, stadium.techAreaWide
HUD: hook "SATU GOL CUKUP" (0–1.5s) · status strip · scorebug · location card "NEXUS ARENA · PETANG / ZUL BERTAHAN"
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Wisel mula, Tanjung Permai terus menekan. Zul dah kena bekerja awal.

NARATOR (V.O.)
Satu rembatan dari tepi kotak ditepis Zul ke tiang, kemudian keluar.

ZUL
Aku tengok bola! Tutup belakang aku!

NARATOR (V.O.)
Benteng Buluh rapat. Azam dan rakan-rakan tak bagi ruang mudah.

## SCENE 3 — GOL AIMAN

VISUAL: set `stadium` · angles: stadium.goalLow
HUD: hook "SATU GOL CUKUP" (0–1.5s) · status strip · scorebug
GOAL: scorer cast#0 · atLocalFrame 16 · ball [28.5, 0.11, -1.8] -> [35.0, 0.56, 0.4] · stadium.goalLow / stadium.celebrationFar
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Satu serangan pantas, Rizal hantar ke ruang, Aiman tenang tolak! Satu-kosong!

## SCENE 4 — PERTAHANAN SATU GOL

VISUAL: set `stadium` · angles: stadium.goalSidelineLow, stadium.goalHigh, stadium.goalLow, stadium.celebrationFar
HUD: hook "SATU GOL CUKUP" (0–1.5s) · status strip · scorebug · location card "NEXUS ARENA · PETANG / PERTAHANAN SATU GOL"
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Lepas gol, Buluh tak mengalah. Diorang bertahan dengan sabar.

JURULATIH
Rapat! Biar diorang pegang bola, jangan bagi ruang dalam kotak!

NARATOR (V.O.)
Tanjung Permai serang bertali arus, tapi setiap hantaran silang dipotong.

NARATOR (V.O.)
Masa terus berlalu. Setiap minit terasa panjang.

NARATOR (V.O.)
Aiman pun turun bantu bertahan. Budak akademi tu lari tanpa henti.

## SCENE 5 — ZUL TIDAK BOLOS

VISUAL: set `stadium` · angles: stadium.goalLow, stadium.goalHigh, stadium.goalSidelineLow, stadium.goalReverse
HUD: hook "SATU GOL CUKUP" (0–1.5s) · status strip · scorebug · location card "NEXUS ARENA · PETANG / ZUL TIDAK BOLOS"
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Masa makin suntuk. Tanjung Permai naik semua ke depan.

NARATOR (V.O.)
Satu rembatan kuat dari sudut, Zul terbang dan tepis ke atas.

NARATOR (V.O.)
Kemudian hantaran silang, dia capai bola depan kepala penyerang.

NARATOR (V.O.)
Tanjung Permai terus cuba, tapi Buluh tetap rapat.

PEMILIK
Zul! Itu penyelamat malam ni!

## SCENE 6 — WISEL AKHIR

VISUAL: set `stadium` · angles: stadium.championLow, stadium.fullTimeWide, stadium.techAreaWide, stadium.celebrationTerraceLow
HUD: hook "SATU GOL CUKUP" (0–1.5s) · status strip · scorebug · standings card
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Wisel akhir! Buluh FC menang satu-kosong, jaringan bersih pertama di rumah.

PEMILIK
Satu gol cukup. Zul dan benteng buat kerja malam ni.

JURULATIH
Tiga kemenangan berturut-turut. Ini baru pasukan yang tahu menang.

NARATOR (V.O.)
Tiga mata masuk. Buluh naik ke tangga keempat dengan dua belas mata.

## Reveal / insert beats (EpisodeComposition)

- `reveal-zul-wall` at scene 5 line 1, 78f
- `reveal-md6` at scene 6 line 3, 80f
