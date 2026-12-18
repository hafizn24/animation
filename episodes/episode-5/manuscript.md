# EPISOD 5 — GOL PERTAMA

Matchday 2 · Puncak Perak FC · result 2-1 (Buluh-opponent) Target runtime 80–95s.

## Story intake
- Beat: Aiman scores his first league goal. First win for Buluh.
- Handoff: The new boys start to believe.

## SCENE 1 — NEXUS ARENA, PETANG

VISUAL: set `stadium` · angles: stadium.techAreaWide, stadium.ownerThreeQuarter, stadium.ownerClose, stadium.coachClose, stadium.tunnelMouthWide · opening `stadium.techAreaWide` (42f)
HUD: hook "GOL PERTAMA BULUH" (0–1.5s) · status strip
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Petang di Nexus Arena, Buluh FC kembali main di depan penyokong sendiri.

NARATOR (V.O.)
Lepas kalah di Kota Baja, satu mata pun belum ada. Semua orang mahu bukti.

PEMILIK
Main untuk penyokong kita. Jangan takut.

JURULATIH
Diorang suka tekan awal. Kita lawan balik.

## SCENE 2 — PUNCAK PERAK MENEKAN

VISUAL: set `stadium` · angles: stadium.goalLow, stadium.goalSidelineLow, stadium.techAreaWide, stadium.goalHigh
HUD: hook "GOL PERTAMA BULUH" (0–1.5s) · status strip · scorebug · location card "NEXUS ARENA · PETANG / PUNCAK PERAK MENEKAN"
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Wisel mula, Puncak Perak terus menekan ke kawasan penalti Buluh.

NARATOR (V.O.)
Zul terpaksa menjerit arahan, benteng Buluh bersesak di depan dia.

JURULATIH
Rapat! Jangan bagi nombor sembilan tu ruang!

## SCENE 3 — GOL PUNCAK PERAK

VISUAL: set `stadium` · angles: stadium.goalLow
HUD: hook "GOL PERTAMA BULUH" (0–1.5s) · status strip · scorebug
GOAL: scorer cast#0 · atLocalFrame 18 · ball [28.9, 0.11, 1.2] -> [35.0, 0.62, -0.5] · stadium.goalLow / stadium.celebrationSide
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Awal-awal lagi Puncak Perak buka skor. Satu tembakan padu dari dalam kotak.

## SCENE 4 — BULUH BANGKIT

VISUAL: set `stadium` · angles: stadium.goalSidelineLow, stadium.goalHigh, stadium.celebrationFar, stadium.goalLow
HUD: hook "GOL PERTAMA BULUH" (0–1.5s) · status strip · scorebug · location card "NEXUS ARENA · PETANG / BULUH BANGKIT"
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Buluh tak mahu tunduk di depan sendiri. Rizal tarik rakan-rakan naik.

NARATOR (V.O.)
Azam hantar bola ke ruang kosong, Aiman lari laju ke belakang pertahanan. Puncak Perak terpaksa berundur.

PEMILIK
Bagus! Terus macam tu, jangan berhenti!

NARATOR (V.O.)
Penyokong bangun. Serangan Buluh makin lama makin tajam.

## SCENE 5 — GOL PERTAMA AIMAN

VISUAL: set `stadium` · angles: stadium.goalLow
HUD: hook "GOL PERTAMA BULUH" (0–1.5s) · status strip · scorebug
GOAL: scorer cast#0 · atLocalFrame 16 · ball [28.5, 0.11, -1.8] -> [35.0, 0.55, 0.3] · stadium.goalLow / stadium.celebrationFar
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Aiman sambut hantaran Azam, rembat rendah. Satu-satu, gol pertama dia dalam liga!

## SCENE 6 — MENGEJAR KEMENANGAN

VISUAL: set `stadium` · angles: stadium.goalHigh, stadium.goalSidelineLow, stadium.goalReverse, stadium.techAreaWide
HUD: hook "GOL PERTAMA BULUH" (0–1.5s) · status strip · scorebug · location card "NEXUS ARENA · PETANG / MENGEJAR KEMENANGAN"
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Kedudukan sama. Buluh terus menyerang, tapi Puncak Perak tak bagi mudah. Diorang mula bertahan dalam.

JURULATIH
Rizal, cari ruang. Aiman, buka lebar!

NARATOR (V.O.)
Masa makin suntuk. Satu serangan lagi boleh ubah malam ni.

## SCENE 7 — GOL KEDUA RIZAL

VISUAL: set `stadium` · angles: stadium.goalLow
HUD: hook "GOL PERTAMA BULUH" (0–1.5s) · status strip · scorebug
GOAL: scorer cast#0 · atLocalFrame 16 · ball [28.5, 0.11, -1.8] -> [35.0, 0.6, -0.4] · stadium.goalLow / stadium.celebrationSide
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Rizal ambil bola di tepi kotak, lepaskan rembatan deras ke sudut kanan! Dua-satu!

## SCENE 8 — WISEL AKHIR

VISUAL: set `stadium` · angles: stadium.championLow, stadium.fullTimeWide, stadium.techAreaWide, stadium.celebrationTerraceLow
HUD: hook "GOL PERTAMA BULUH" (0–1.5s) · status strip · scorebug · standings card
SFX/BGM: paper at frame 0 · whoosh on scene cuts · set bed

NARATOR (V.O.)
Wisel akhir berbunyi. Nexus Arena pecah dengan sorakan pertama musim ni.

JURULATIH
Itu baru betul! Ini baru pasukan aku kenal!

PEMILIK
Kemenangan pertama. Tiga mata, dan budak akademi tu dah pecah telur.

NARATOR (V.O.)
Buluh menang dua-satu. Aiman dapat gol pertama, dan pasukan mula percaya. Dua gol, tiga mata, satu harapan baru.

## Reveal / insert beats (EpisodeComposition)

- `reveal-first-goal` at scene 5 line 0, 78f
- `reveal-win` at scene 8 line 3, 80f
- `pitch-winner` at scene 6 line 2, 78f
