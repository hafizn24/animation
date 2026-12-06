import json
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[2]
PROJECT = Path(__file__).resolve().parents[1]
ENV_FILE = ROOT / ".env"
OUT_DIR = PROJECT / "public" / "audio" / "tts"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
API = "https://api.ilmu.ai/v1/audio/speech"
FPS = 30

VOICES = {
    "narrator": "voice_5",
    "peguam": "voice_2",
    "pemilik": "voice_3",
    "jurulatih": "voice_2",
    "pengerusi": "voice_5",
    "penaja": "voice_4",
    "kekmaju": "voice_1",
    "penaja1": "voice_2",
    "penaja2": "voice_5",
    # Episode 3 — distinct voices for the match cast.
    "rizal": "voice_3",
    "kapten": "voice_2",
    "peminat": "voice_4",
    # Episode 4 — Boss and Coach reuse the established Owner/Jurulatih voices;
    # Karim gets a distinct, grounded lower-pitched male voice.
    "bos": "voice_3",
    "coach": "voice_2",
    "karim": "voice_4",
    # Episode 5 — Azam is a bright, fast young defender; teammates get two
    # other distinct voices so the locker-room rumour has real separation.
    "azam": "voice_5",
    "teammate1": "voice_4",
    "teammate2": "voice_1",
    # Episode 9 — Menara Gading captain: distinct measured, tactical voice.
    "gading": "voice_4",
    # Episode 10 — separate narrator key so Azam keeps his canonical voice_5
    # without the two ever colliding on adjacent lines. The global `narrator`
    # (voice_5) is left untouched for Episodes 1-9.
    "narrator10": "voice_1",
    "narrator11": "voice_1",
    "narrator12": "voice_1",
    "padangPlayer": "voice_4",
}

VOICE_STYLE = {
    "penaja1": {"speed": 1.04, "pitch": 1.0},
    "penaja2": {"speed": 0.96, "pitch": 0.94},
    "rizal": {"speed": 1.06, "pitch": 1.06},
    "kapten": {"speed": 0.97, "pitch": 0.94},
    "peminat": {"speed": 1.03, "pitch": 1.02},
    "bos": {"speed": 0.99, "pitch": 0.97},
    "coach": {"speed": 1.04, "pitch": 1.0},
    "karim": {"speed": 0.95, "pitch": 0.9},
    "azam": {"speed": 1.06, "pitch": 1.06},
    "teammate1": {"speed": 1.06, "pitch": 1.05},
    "teammate2": {"speed": 1.08, "pitch": 1.05},
    "gading": {"speed": 0.98, "pitch": 0.94},
    "narrator10": {"speed": 1.0, "pitch": 1.0},
    "narrator11": {"speed": 1.0, "pitch": 1.0},
    "padangPlayer": {"speed": 1.0, "pitch": 1.0},
    # Episode 12 captaincy discussion
    "narrator12": {"speed": 1.0, "pitch": 1.0},
}

# Episode 5 is generated at natural speed only. No fit-to-budget pass and no
# time-stretching: the shot timeline is rebuilt from these measured durations.
E5_NATURAL_SPEEDS = {
    "bos": 1.0,
    "coach": 1.0,
    "karim": 1.0,
    "teammate1": 1.0,
    "teammate2": 1.0,
    "azam": 1.0,
}

# Episode 7 — same natural-speed contract. Rizal and Azam keep the slightly
# quicker, brighter delivery they had in Episodes 3 and 5.
E7_NATURAL_SPEEDS = {
    "narrator": 1.0,
    "coach": 1.0,
    "bos": 1.0,
    "rizal": 1.06,
    "azam": 1.06,
}

# Episode 8 — preserve natural delivery; re-lock the JSON timeline to measured clips.
E8_NATURAL_SPEEDS = {
    "narrator": 1.0,
    "coach": 1.0,
    "rizal": 1.06,
    "azam": 1.06,
}

# Episode 9 — tail-preserving contract as Episode 8, with a snappier delivery
# so the 12 longer colloquial beats still land inside the 36-42s target. The
# speed is applied at synthesis time (not a post-hoc atempo), so the casual
# Malay phrasing stays natural and every final consonant keeps its tail.
E9_NATURAL_SPEEDS = {
    "narrator": 1.17,
    "coach": 1.15,
    "rizal": 1.15,
    "azam": 1.18,
    "gading": 1.12,
}

# Episode 10 — snappy presentation-speech speeds applied at synthesis time.
# narrator10 uses voice_1 so it never collides with Azam's canonical voice_5.
E10_NATURAL_SPEEDS = {
    "narrator10": 1.15,
    "coach": 1.14,
    "rizal": 1.14,
    "azam": 1.16,
    "padangPlayer": 1.12,
}

# Episode 12 — Siapa Ketua? (captaincy discussion, extended full match)
E12_NATURAL_SPEEDS = {
    "narrator12": 1.0,
    "coach": 1.06,
    "azam": 1.08,
    "rizal": 1.05,
}

# Spoken variants for the TTS engine only. Subtitles keep the real text from
# audio-script.json; the engine reads numbers and ellipses more cleanly this way.
E12_TTS_TEXT = {
    "e12_06": "Kan aku dah cakap, Coach. Kanan ni selamat punya!",
    "e12_09": "Bila tiada ketua bagi arahan, pertahanan mula celaru!",
    "e12_12": "Hantaran rendah Azam, Rizal tak silap! Dua-satu Buluh FC!",
    "e12_13": "Wisel penuh masa! Buluh FC dua-satu Rimba Raya. Tiga mata masuk kantung!",
    "e12_14": "Kata bukan jenis bagi arahan. Satu stadium dengar suara kau tadi weh!",
    "e12_15": "Lilitan ni aku simpan dulu. Malam ni korang buktikan. Ketua sebenar hidup atas padang.",
    "e12_16": "Tiga mata dalam tangan, tapi bil hutang tiga ratus dua puluh enam ribu lima ratus ringgit tak pernah tidur.",
}

MANIFEST = [
    ("b1_narrator", "narrator", 0, 196, "Malam ni, dalam bilik kerja yang sejuk, satu folder merah kena ketuk atas meja. Nampak macam biasa... tapi ada yang nak berakhir."),
    ("b1_peguam", "peguam", 196, 340, "RM450,000 tertunggak. Tiga puluh hari. Atau stadium ini milik kami."),
    ("b2_narrator", "narrator", 340, 580, "Padang dah gelap, tapi lampu stadium masih terang. Buluh FC... kelab yang dulu pernah ada harapan."),
    ("b3_narrator", "narrator", 580, 749, "Dia jalan dari gelap ke terang. Sepuluh tahun duit simpanan, orang kata ni kerja gila... tapi dia tak peduli."),
    ("b3_pemilik", "pemilik", 749, 820, "Tapi ni rumah saya."),
    ("b4_narrator", "narrator", 820, 942, "Bilik ganti sunyi, lampu berkelip. Dia masuk, dan terus rasa tekanan tu."),
    ("b4_pemilik", "pemilik", 945, 1030, "Saya tahu ni berat. Tapi semuanya berubah hari ini."),
    ("b4_jurulatih", "jurulatih", 1033, 1187, "Maaf bos, tapi kata-kata tak bagi pampasan untuk bayar bil elektrik. Atau gaji pemain."),
    ("b5_narrator", "narrator", 1220, 1375, "Meja kayu, lampu meja, sepasang kunci. Pengerusi tak banyak cakap — tapi dia tahu beban yang dia serahkan."),
    ("b5_pengerusi", "pengerusi", 1378, 1475, "Sekarang ni masalah awak, anak muda. Jangan sampai tenggelam."),
    ("b5_pemilik", "pemilik", 1478, 1569, "Saya akan cuba bina semula kelab ni. Apa pun jadinya."),
    ("b6_narrator", "narrator", 1610, 1762, "Bilik dah gelap. Satu dokumen dengan cop merah muncul — klausul yang tersorok daripada dia sejak awal."),
    ("b6_pemilik", "pemilik", 1765, 1832, "Wang simpanan saya hanya beli hutangnya."),
    ("b7_narrator", "narrator", 1910, 2035, "Bilik kerja yang sama. Folder ditutup perlahan. Satu perkiraan dah bermula."),
    ("b7_peguam", "peguam", 2038, 2119, "Tiga puluh hari. Hari pertama bermula sekarang."),
    # Episode 2 — mirrors episodes/episode-2/audio-script.json (42s / 1260 frames).
    ("e2_s1_narrator", "narrator", 15, 120, "Hutang empat ratus lima puluh ribu ringgit. Masa makin suntuk."),
    ("e2_s2_narrator", "narrator", 135, 225, "Satu demi satu penaja besar dia ketuk... tapi semua tutup pintu."),
    ("e2_s2_penaja1", "penaja1", 234, 324, "Divisyen lima? Maaf lah bro, memang tak berbaloi."),
    ("e2_s3_penaja2", "penaja2", 336, 435, "Kalau kelab besar, boleh la cerita. Ini risiko tinggi sangat."),
    ("e2_s4_narrator", "narrator", 450, 534, "Semua pintu tertutup. Tinggal harapan kosong je."),
    ("e2_s5_narrator", "narrator", 555, 654, "Sampai la dia singgah kat satu kedai kek kecil ni... Kek Maju."),
    ("e2_s5_kekmaju", "kekmaju", 666, 804, "Akak bukan orang kaya, tapi akak sayang kelab kita ni. Ambik la sikit ni, buat modal dulu."),
    ("e2_s5_pemilik", "pemilik", 816, 906, "Terima kasih banyak, kak. Kami memang takkan lupa jasa akak."),
    ("e2_s6_jurulatih", "jurulatih", 924, 1056, "Kalau macam tu, kita buat perlawanan amal. Biar satu pekan tahu Buluh FC belum mati."),
    ("e2_s6_pemilik", "pemilik", 1068, 1176, "Betul. Ini peluang terakhir kita. Kalau kalah, semua habis."),
    # Episode 3 — mirrors episodes/episode-3/audio-script.json (42s / 1260 frames).
    ("e3_01", "narrator", 0, 78, "Gol! Sekali tendang, Buluh FC dah buka skor."),
    ("e3_s2_narrator", "narrator", 96, 192, "Hulubalang United favourite... tapi Buluh FC main lain macam hari ni."),
    ("e3_s2_rizal", "rizal", 210, 282, "Satu-dua, terus tembus! Kita tak main-main!"),
    ("e3_s2_narrator2", "narrator", 300, 351, "Dua gol. Stadium mula percaya."),
    ("e3_s3_narrator", "narrator", 369, 438, "Gol ketiga. Satu banger dari luar kotak."),
    ("e3_s3_rizal", "rizal", 456, 528, "Bro! Tendangan tu macam rocket!"),
    ("e3_s3_narrator2", "narrator", 546, 624, "Tiga-nol. Hulubalang terpaku."),
    ("e3_s3_kapten", "kapten", 642, 726, "Kita boleh lawan sesiapa. Serius."),
    ("e3_s4_peminat", "peminat", 762, 858, "Lain macam... musim ni Buluh FC memang serius!"),
    ("e3_s4_narrator", "narrator", 876, 954, "Dari kedai kek sampai ke tepi padang. Akak pun percaya."),
    ("e3_s4_peminat2", "peminat", 966, 1011, "Kita tak kalah lagi!"),
    ("e3_s5_kapten", "kapten", 1035, 1146, "Pemanas badan dah habis. Musim baru bermula."),
    # Episode 4 — mirrors episodes/episode-4/audio-script.json (51s / 1530 frames).
    # A deliberate 39-frame (1.3s) silence sits between e4_09 (ends 1335) and e4_10 (starts 1374).
    ("e4_01", "bos", 0, 125, "Kelab Divisyen Empat baru hantar tawaran. Lima puluh ribu untuk Karim."),
    ("e4_02", "coach", 141, 251, "Kau biar betul? Musim baru nak mula, kau nak jual kapten kita?"),
    ("e4_03", "coach", 273, 435, "Karim baru dua puluh lapan. Friendly lepas dia MVP! Semua serangan kita jalan sebab dia kat tengah."),
    ("e4_04", "bos", 456, 535, "Aku tahu, coach. Aku pun tengok game tu."),
    ("e4_05", "bos", 549, 719, "Tapi tengok akaun kelab ni. Lima puluh ribu memang tak banyak, tapi cukup untuk kita bernafas."),
    ("e4_06", "bos", 729, 897, "Lagi satu... gaji Karim paling tinggi dalam skuad. Kalau dia keluar, kos gaji kita terus turun."),
    ("e4_07", "coach", 909, 1038, "Kalau dia keluar, siapa nak kawal padang? Kita nak menang ke nak cukup syarat je?"),
    ("e4_08", "bos", 1062, 1241, "Tak ada guna menang satu game kalau bulan depan kelab ni dah tak mampu bayar gaji budak-budak lain."),
    ("e4_09", "bos", 1251, 1335, "Keputusan aku muktamad. Kita terima tawaran tu."),
    ("e4_10", "karim", 1374, 1433, "Bos... betul ke apa yang aku dengar tadi?"),
    # Episode 5 — mirrors episodes/episode-5/audio-script.json (45.3s / 1359 frames).
    # Frames are derived from the natural 1.0x clips; no fitting/stretching is
    # applied. Azam enters directly on e5_11. e5_06's audio starts
    # at frame 494, a 0.47s J-cut into Act 2's visual cut at frame 508, right as
    # the debt counter lands on RM331,500.
    ("e5_01", "bos", 0, 141, "Karim… jangan salah faham. Aku takkan jual kapten aku."),
    ("e5_02", "karim", 149, 209, "Hutang kita dekat empat ratus ribu, bos."),
    ("e5_03", "karim", 221, 315, "Kalau kelab ni mati, semua habis. Jual aku."),
    ("e5_04", "bos", 323, 348, "Kau pasti, Rim?"),
    ("e5_05", "karim", 356, 417, "Bawa Buluh FC naik Divisyen 1."),
    ("e5_06", "teammate1", 494, 593, "Weh, dengar cerita bos dah sign pemain nombor 7 baru!"),
    ("e5_07", "teammate2", 601, 724, "Fuhh, baru jual Karim lima puluh ribu… confirm striker padu ni!"),
    ("e5_08", "coach", 732, 765, "Siapa kau beli ni, bos?"),
    ("e5_09", "bos", 773, 792, "Tengok sendiri."),
    ("e5_11", "azam", 836, 914, "Assalamualaikum. Saya Azam. Defender baru."),
    ("e5_12", "teammate1", 922, 988, "Kejap… defender pakai nombor tujuh?!"),
    ("e5_13", "azam", 996, 1022, "Baru lawan gerun."),
    ("e5_14", "coach", 1034, 1142, "Bos… kita baru dapat lima puluh ribu. Berapa gaji budak ni?"),
    ("e5_15", "bos", 1154, 1175, "Lima ringgit."),
    ("e5_16", "coach", 1178, 1195, "Lima ribu?!"),
    ("e5_17", "bos", 1198, 1279, "Lima ringgit. Duit Karim semua bayar hutang."),
    # Episode 6 — mirrors episodes/episode-6/audio-script.json
    ("e6_01", "peguam", 12, 150, "Ini peluang terakhir kamu. Jangan sampai stadium ni terlepas."),
    ("e6_02", "bos", 192, 276, "Hutang kita masih tiga ratus dua puluh enam ribu lima ratus ringgit..."),
    ("e6_03", "coach", 290, 380, "Kalau macam tu, kita memang kena naik Divisyen empat."),
    ("e6_04", "coach", 405, 545, "Musim ni ada dua belas pasukan. Semua lawan sekali. Kita ada sebelas perlawanan."),
    ("e6_05", "azam", 560, 635, "Jadi, tak ada ruang untuk main-main?"),
    ("e6_06", "coach", 648, 684, "Memang tak ada."),
    ("e6_07", "bos", 710, 820, "Karim dah pergi. Tapi Buluh FC masih ada."),
    ("e6_08", "narrator", 975, 1150, "Perjalanan Divisyen lima bermula. Tapi lawan pertama mereka bukan calang-calang..."),
    # Episode 7 — mirrors episodes/episode-7/audio-script.json (1257 frames).
    # Natural-speed clips; frames below are re-locked from the measured
    # durations before the composition is built.
    ("e7_01", "coach", 0, 126, "Gerak, gerak! Musim ni kita takde masa nak main-main. Cepat sikit!"),
    ("e7_02", "narrator", 148, 268, "Divisyen lima. Dua belas kelab, satu tempat je naik. Tekanan baru."),
    ("e7_03", "bos", 290, 435, "Perjanjian cakap jelas. Stadium beku sampai musim tamat. Kita takde pilihan."),
    ("e7_04", "rizal", 457, 612, "Weh, dengar tak? Metro Selatan beli striker luar. Siapa nak lawan?"),
    ("e7_05", "azam", 634, 727, "Dengar. Kita lawan diorang kat padang, bukan kat kedai kopi."),
    ("e7_06", "coach", 749, 840, "Latihan ni macam matchday. Satu silap, terus kena marah."),
    ("e7_07", "bos", 862, 1000, "Tiket semua dah jual. Tinggal kau orang kat padang. Buktikan dekat aku."),
    ("e7_08", "narrator", 1022, 1163, "Dua belas kelab, satu impian. Jalan keluar? Cuma satu. Siapa jatuh dulu?"),
    # Episode 8 — first official Division 5 fixture. Frames below are the
    # measured natural-speed slots from episodes/episode-8/audio-script.json
    # (TTS re-locked after generation); the e8_ path never fits or stretches.
    ("e8_01", "narrator", 0, 89, "Wisel pertama... terus terasa beza liga sebenar."),
    ("e8_02", "coach", 100, 202, "Jangan kejar bola semua sekali! Tutup ruang, paksa diorang ke tepi!"),
    ("e8_03", "narrator", 210, 344, "Harimau Lembah tekan tinggi. Buluh FC susah nak keluar dari kawasan sendiri."),
    ("e8_04", "rizal", 355, 444, "Azam! Belakang kau! Jangan bagi dia pusing!"),
    ("e8_05", "azam", 458, 509, "Aku nampak! Kau cover tengah!"),
    ("e8_06", "narrator", 520, 621, "Satu hantaran terlepas. Harimau Lembah curi gol dulu."),
    ("e8_07", "coach", 628, 745, "Tenang! Kita ikut plan. Main bola, jangan panik!"),
    ("e8_08", "azam", 756, 830, "Rizal, overlap! Aku hantar sekarang!"),
    ("e8_09", "narrator", 900, 1029, "Satu gerakan kemas, satu jaringan balas. Debut liga berakhir satu sama."),
    ("e8_10", "rizal", 1041, 1127, "Satu mata dulu. Minggu depan, kita baiki lagi."),
    ("e8_11", "narrator", 1139, 1236, "Musim baru saja bermula. Sepuluh perlawanan lagi menanti."),
    # Episode 9 — Matchday 2 vs Menara Gading FC. Natural-speed clips; the
    # composition timeline is re-locked to measured durations after generation.
    # Casual bahasa padang / bilik persalinan, no literal English calques.
    ("e9_01", "azam", 0, 94, "Rizal, ambil! — Weh, dia potong lagi?!"),
    ("e9_02", "coach", 98, 170, "Jangan hantar tengah! Diorang dah tunggu kat situ!"),
    ("e9_03", "narrator", 174, 300, "Minggu lepas curi satu mata. Hari ni? Semua taktik kita diorang dah hafal."),
    ("e9_04", "gading", 304, 405, "Nombor tujuh? Dari awal game kitorang dah kunci kau lah."),
    ("e9_05", "coach", 409, 511, "Tukar pelan! Jangan main cara lama — diorang dah baca habis!"),
    ("e9_06", "rizal", 515, 632, "Coach, kiri kanan tengah semua dia tutup! Nak pass kat siapa?"),
    ("e9_07", "azam", 636, 717, "Kita lambung jauh je lah Coach! Main pendek memang makan diri!"),
    ("e9_08", "coach", 721, 818, "Jangan gelabah! Kau teragak-agak sesaat je, memang kena ratah!"),
    ("e9_09", "narrator", 822, 937, "Buluh FC dapat sebiji... tapi dua sepakan penjuru, dua gol kita bocor."),
    ("e9_10", "azam", 941, 1034, "Salah aku, Coach. Hantaran aku senang sangat diorang nak agak."),
    ("e9_11", "coach", 1038, 1135, "Minggu depan lawan Padang Lalang. Budak-budak tu jenis hati kering."),
    ("e9_12", "narrator", 1139, 1244, "Taktik dah bocor, moral tengah koyak. Macam mana nak hidup minggu depan?"),
    # Episode 10 — Matchday 3 vs Padang Lalang FC. The `budget` columns are
    # provisional editorial slots only: E10 uses the natural-speed path and the
    # composition re-locks every frame to the measured clip length below.
    ("e10_01", "narrator10", 0, 84, "Baru mula, Padang Lalang dah rempuh. Diorang tak tunggu kita."),
    ("e10_02", "azam", 90, 158, "Weh, laju gila budak ni!"),
    ("e10_03", "padangPlayer", 164, 246, "Kami tak pandai simpan bola lama. Kami kejar sampai dapat."),
    ("e10_04", "narrator10", 252, 344, "Bukan main cantik. Tapi setiap bola, diorang lawan."),
    ("e10_05", "coach", 350, 433, "Jangan ikut rentak diorang! Buka ruang, jangan panik!"),
    ("e10_06", "rizal", 439, 521, "Coach, diorang tekan sampai keeper pun tak sempat tarik nafas!"),
    ("e10_07", "narrator10", 527, 616, "Padang curi gol dulu. Buluh balas, satu sama."),
    ("e10_08", "padangPlayer", 622, 698, "Satu gol tak cukup. Kita jalan lagi!"),
    ("e10_09", "azam", 704, 785, "Aku cover sini! Rizal, gerak!"),
    ("e10_10", "narrator10", 791, 902, "Padang mendahului lagi. Azam tahan serangan, Buluh terus mara."),
    ("e10_11", "coach", 908, 988, "Sekarang! Hantar awal, jangan tunggu!"),
    ("e10_12", "rizal", 994, 1085, "Dapat! Kali ni kita tak bagi bola tu lepas!"),
    ("e10_13", "narrator10", 1091, 1190, "Dua-dua tak mengalah. Wisel tamat — dua sama."),
    ("e10_14", "coach", 1196, 1284, "Diorang bukan lawan biasa. Lepas ni, kita kena bersedia."),

    # Episode 11 — Nombor Tujuh (Bottle Episode: Locker Room)
    # Frames mirror episodes/episode-11/audio-script.json (NOT the old 1410f draft).
    # "aim" is spelled "eym" for the TTS engine only: Malay voices read "aim" as
    # "a-im". Subtitles keep the real word "aim" from audio-script.json.
    ("e11_01", "coach", 0, 50, "Minggu lepas nasib je ke, Azam?"),
    ("e11_02", "azam", 54, 120, "Gaji lima ringgit pun dah cukup, Coach."),
    ("e11_03", "coach", 124, 203, "Sungai Bunyi bukan Padang Lalang. Diorang eym kau."),
    ("e11_04", "azam", 207, 266, "Eym saya? Saya defender je, Coach."),
    ("e11_05", "coach", 270, 325, "Sebab tu diorang target bahagian kanan kita."),
    ("e11_06", "narrator11", 329, 379, "Satu silap, habis semua."),
    ("e11_07", "coach", 394, 436, "Hari ni takde siapa cover kau."),
    ("e11_08", "azam", 441, 501, "Tapi minggu lepas saya block bola tu."),
    ("e11_09", "coach", 505, 581, "Itu sekali. Sungai Bunyi lari sembilan puluh minit."),
    ("e11_10", "narrator11", 585, 636, "Kali ni, takde ruang untuk alasan."),
    ("e11_11", "azam", 640, 689, "Kalau saya gagal?"),
    ("e11_12", "coach", 694, 757, "Kita kalah lagi. Tiga mata lagi hilang."),
    ("e11_13", "coach", 761, 813, "Dan stadium ni makin dekat kena tarik."),
    ("e11_14", "azam", 818, 875, "Bagi saya nombor tujuh tu, Coach."),
    ("e11_15", "azam", 879, 945, "Saya jaga bahagian kanan sampai habis."),
    ("e11_16", "rizal", 950, 1034, "Nombor tujuh memang kau punya. Jangan bocor je."),
    # Episode 12 — extended full match (5 parts, 16-line setup-and-payoff arc).
    # Authentic Padang banter. No "armband" in TTS: "kapten" / "lilitan ni"
    # keep the pronunciation clean. Frame slots are re-locked from measured MP3s.
    ("e12_07", "narrator12", 0, 140, "Empat match lepas, kapten masih kosong. Malam ni lawan Rimba Raya!"),
    ("e12_01", "coach", 150, 250, "Karim dah takde. Siapa berani jadi kapten malam ni?"),
    ("e12_02", "rizal", 260, 390, "Bagi Azam lah, Coach. Match lepas dia paling hidup kat belakang!"),
    ("e12_03", "azam", 400, 520, "Eh, tak payah lah weh. Aku jaga kanan je, bukan jenis bagi arahan."),
    ("e12_04", "coach", 530, 680, "Okay, lilitan ni tinggal sini dulu. Aku tengok siapa paling vokal atas padang!"),
    ("e12_08", "rizal", 740, 820, "Jaga line kita geng. Jangan goyang!"),
    ("e12_09", "narrator12", 850, 980, "Bila tiada ketua bagi arahan... pertahanan mula celaru!"),
    ("e12_05", "azam", 1010, 1100, "Rizal, jaga tengah! Tepi ni aku punya!"),
    ("e12_10", "narrator12", 1130, 1260, "Azam sekat, hantar terus... Rizal selesaikan! Satu-satu!"),
    ("e12_11", "azam", 1580, 1670, "Naik line! Press terus, jangan undur!"),
    ("e12_12", "narrator12", 1970, 2110, "Hantaran rendah Azam, Rizal tak silap! Dua-satu Buluh FC!"),
    ("e12_13", "narrator12", 2300, 2430, "Wisel penuh masa! Buluh FC 2-1 Rimba Raya. Tiga mata masuk kantung!"),
    ("e12_14", "rizal", 2620, 2760, "Kata bukan jenis bagi arahan... satu stadium dengar suara kau tadi weh!"),
    ("e12_06", "azam", 2800, 2900, "Kan aku dah cakap, Coach... kanan ni selamat punya!"),
    ("e12_15", "coach", 2920, 3070, "Lilitan ni aku simpan dulu. Malam ni korang buktikan... ketua sebenar hidup atas padang."),
    ("e12_16", "narrator12", 3120, 3260, "Tiga mata dalam tangan, tapi bil hutang RM326,500 tak pernah tidur."),
]


def load_key():
    for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
        if line.strip().startswith("ILMU_API_KEY="):
            return line.split("=", 1)[1].strip().strip("\"'")
    raise SystemExit("ILMU_API_KEY missing from repo-root .env")


def synthesize(key, text, voice, speed, destination):
    payload = json.dumps(
        {
            "model": "ilmu-tts-v2.1",
            "input": text,
            "voice": voice,
            "language": "ms",
            "speed": speed,
            "response_format": "mp3",
        }
    ).encode("utf-8")
    request = urllib.request.Request(
        API,
        data=payload,
        headers={
            "Authorization": f"Bearer {key}",
            "Content-Type": "application/json",
        },
    )
    with urllib.request.urlopen(request, timeout=180) as response:
        destination.write_bytes(response.read())


def normalize(source, destination, pitch=1.0):
    filt = (
        "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-50dB,"
        "areverse,silenceremove=start_periods=1:start_duration=0.02:start_threshold=-50dB,"
        "areverse"
    )
    if pitch != 1.0:
        rate = int(round(44100 * pitch))
        filt += f",asetrate={rate},aresample=44100,atempo={44100 / rate:.6f}"
    filt += ",loudnorm=I=-14:TP=-3:LRA=11"
    subprocess.run(
        [FFMPEG, "-y", "-loglevel", "error", "-i", str(source), "-af", filt,
         "-ar", "44100", "-b:a", "160k", str(destination)],
        check=True,
    )


def normalize_e8(source, destination, pitch=1.0, tail_pad=0.3):
    """Episode 8/9: leading silence only, NEVER areverse/silenceremove on the
    tail — that trims the final -ng/-h/-k consonant. Append real silence so no
    line ends on a hard sample edge (Episode 9 uses a shorter 120ms pad)."""
    filt = "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB"
    if pitch != 1.0:
        rate = int(round(44100 * pitch))
        filt += f",asetrate={rate},aresample=44100,atempo={44100 / rate:.6f}"
    filt += f",loudnorm=I=-14:TP=-3:LRA=11,apad=pad_dur={tail_pad}"
    subprocess.run(
        [FFMPEG, "-y", "-loglevel", "error", "-i", str(source), "-af", filt,
         "-ar", "44100", "-b:a", "160k", str(destination)],
        check=True,
    )


def trim_leading_padded(path, floor_db=-45, min_seconds=0.1):
    """Episode 8: some API takes open with a tick followed by up to 0.6s of
    silence, so `silenceremove` stops at the tick and leaves the gap. Detect
    it explicitly and trim to the first real speech onset, keeping the tail."""
    result = subprocess.run(
        [FFMPEG, "-hide_banner", "-i", str(path), "-af",
         f"silencedetect=noise={floor_db}dB:d={min_seconds}", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    starts = [float(m.group(1)) for m in re.finditer(r"silence_start: ([\d.]+)", result.stderr)]
    ends = [float(m.group(1)) for m in re.finditer(r"silence_end: ([\d.]+)", result.stderr)]
    if not starts or starts[0] > 0.02 or not ends:
        return
    cut = max(0.0, ends[0] - 0.03)
    if cut < 0.02:
        return
    temp = path.with_suffix(".leadtrim.mp3")
    subprocess.run(
        [FFMPEG, "-y", "-loglevel", "error", "-i", str(path), "-ss", f"{cut:.3f}",
         "-ar", "44100", "-b:a", "160k", str(temp)],
        check=True,
    )
    temp.replace(path)


def strip_leading_silence(path):
    """Trim silence from BOTH ends; the first clip then lands exactly at t=0.0s."""
    temp = path.with_suffix(".leadtrim.mp3")
    subprocess.run(
        [FFMPEG, "-y", "-loglevel", "error", "-i", str(path),
         "-af", "silenceremove=start_periods=1:start_duration=0:start_threshold=-45dB,"
                "areverse,silenceremove=start_periods=1:start_duration=0:start_threshold=-45dB,areverse",
         "-ar", "44100", "-b:a", "160k", str(temp)],
        check=True,
    )
    temp.replace(path)


def duration(path):
    result = subprocess.run(
        [FFMPEG, "-i", str(path), "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    match = re.search(r"Duration: (\d+):(\d+):(\d+\.\d+)", result.stderr)
    if not match:
        return 0.0
    hours, minutes, seconds = match.groups()
    return int(hours) * 3600 + int(minutes) * 60 + float(seconds)


def main():
    key = load_key()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    raw_dir = OUT_DIR / "_raw"
    raw_dir.mkdir(exist_ok=True)

    prefix = sys.argv[1] if len(sys.argv) > 1 else ""
    entries = [row for row in MANIFEST if row[0].startswith(prefix)]
    if not entries:
        raise SystemExit(f"No TTS entries match prefix {prefix!r}")

    print(f"{'file':20} {'budget':>7} {'duration':>9} {'speed':>6}")
    for name, speaker, start, end, text in entries:
        budget = (end - start) / FPS
        raw = raw_dir / f"{name}.mp3"
        final = OUT_DIR / f"{name}.mp3"
        style = VOICE_STYLE.get(speaker, {})
        base_speed = style.get("speed", 1.0)
        pitch = style.get("pitch", 1.0)
        speed = base_speed

        if name.startswith("e5_") or name.startswith("e6_"):
            # Natural-speed path: no budget fitting, no stretching of any kind.
            speed = E5_NATURAL_SPEEDS.get(speaker, 1.0)
            synthesize(key, text, VOICES[speaker], speed, raw)
            normalize(raw, final, pitch)
            strip_leading_silence(final)
            length = duration(final)
            flag = "NATURAL"
            print(f"{name + '.mp3':20} {'n/a':>7} {length:8.2f}s {speed:5.2f}x {flag}")
            continue

        if name.startswith("e7_"):
            # Episode 7 is audio-locked the same way: measure, then place.
            speed = E7_NATURAL_SPEEDS.get(speaker, 1.0)
            synthesize(key, text, VOICES[speaker], speed, raw)
            normalize(raw, final, pitch)
            strip_leading_silence(final)
            length = duration(final)
            flag = "NATURAL"
            print(f"{name + '.mp3':20} {'n/a':>7} {length:8.2f}s {speed:5.2f}x {flag}")
            continue

        if name.startswith(("e8_", "e9_", "e10_", "e11_")):
            # Episodes 8/9/10/11 keep the full spoken tail: leading silence only +
            # a real silence pad. No areverse/silenceremove/-ss pass — those cut
            # the final -ng/-h/-k consonant (the bug that clipped e8_04/05/07).
            speeds = (
                E10_NATURAL_SPEEDS if name.startswith(("e10_", "e11_"))
                else E9_NATURAL_SPEEDS if name.startswith("e9_")
                else E8_NATURAL_SPEEDS
            )
            speed = speeds.get(speaker, 1.0)
            if name.startswith("e11_") and speaker == "narrator11":
                speed = E10_NATURAL_SPEEDS["narrator10"]
            synthesize(key, text, VOICES[speaker], speed, raw)
            # e10_11 ("-gu") and e10_14 ("-a") end on a hard cut. Relax their
            # tail from 120ms to 300ms so the final consonant decays inside a
            # real silence pad instead of the frame boundary.
            # Episode 11 needs enhanced tail padding: "bola tu", "hilang" and
            # "kena tarik" end on a hard sample edge. These specific lines need
            # longer tail to prevent clipping of the final syllable.
            # Also e11_08 ("block bola tu") and e11_13 ("kena tarik") need 0.4s
            # pad to ensure the "u" vowel and final "-k" consonant are heard.
            if name.startswith("e11_"):
                # Check if this is a problematic line (based on TTS clipping)
                problematic_lines = ["e11_08", "e11_13"]  # Lines with clipped endings
                tail_pad = 0.4 if name in problematic_lines else 0.28
            else:
                tail_pad = 0.3 if name.startswith("e8_") or name in ("e10_11", "e10_14") else 0.12
            normalize_e8(raw, final, pitch, tail_pad=tail_pad)
            length = duration(final)
            flag = "NATURAL+PAD"
            print(f"{name + '.mp3':20} {'n/a':>7} {length:8.2f}s {speed:5.2f}x {flag}")
            continue

        if name.startswith("e12_"):
            # Episode 12 extended match: natural-speed with tail padding.
            speeds = E12_NATURAL_SPEEDS
            speed = speeds.get(speaker, 1.0)
            spoken = E12_TTS_TEXT.get(name, text)
            synthesize(key, spoken, VOICES[speaker], speed, raw)
            # Use E12_NATURAL_SPEEDS-style tail padding to preserve final consonants.
            tail_pad = 0.3  # Conservative padding for episode dialogue
            normalize_e8(raw, final, pitch, tail_pad=tail_pad)
            length = duration(final)
            flag = "NATURAL+PAD"
            print(f"{name + '.mp3':20} {'n/a':>7} {length:8.2f}s {speed:5.2f}x {flag}")
            continue

        synthesize(key, text, VOICES[speaker], speed, raw)
        normalize(raw, final, pitch)
        length = duration(final)

        for candidate in (base_speed * 1.05, base_speed * 1.1):
            if length <= budget + 0.15:
                break
            speed = min(candidate, 1.2)
            synthesize(key, text, VOICES[speaker], speed, raw)
            normalize(raw, final, pitch)
            length = duration(final)

        if length > budget + 0.15:
            tempo = min(length / budget, 1.9)
            fitted = raw_dir / f"{name}_fit.mp3"
            subprocess.run(
                [FFMPEG, "-y", "-loglevel", "error", "-i", str(final),
                 "-filter:a", f"atempo={tempo:.4f}", "-ar", "44100", "-b:a", "160k", str(fitted)],
                check=True,
            )
            fitted.replace(final)
            length = duration(final)
            speed = round(speed * tempo, 2)

        if name == "e3_01" or name.startswith("e4_"):
            strip_leading_silence(final)
            length = duration(final)

        flag = "OK" if length <= budget + 0.15 else "OVER"
        print(f"{name + '.mp3':20} {budget:6.2f}s {length:8.2f}s {speed:5.2f}x {flag}")

    for stale in raw_dir.glob("*.mp3"):
        stale.unlink()
    raw_dir.rmdir()


if __name__ == "__main__":
    main()
