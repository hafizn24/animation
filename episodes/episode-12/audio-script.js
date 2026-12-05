// Node.js ESM-compatible export for JSON import
const script = {
  "episode": 12,
  "title": "Siapa Ketua?",
  "status": "in-production",
  "fps": 30,
  "width": 1080,
  "height": 1920,
  "totalDurationSeconds": 25.7,
  "totalFrames": 815,
  "coldOpenFrames": 144,
  "compositionFrames": 959,
  "language": "ms",
  "subtitles": "ms+en",
  "notes": "Episode 12 audio script source of truth - IN PRODUCTION. 7 lines (e12_01..e12_07) generated. Measured durations from TTS generation (2026-12-05). Includes 144-frame cold open prepended in composition. Captaincy discussion theme: vacant armband remains unresolved. Casual Malaysian Malay dialogue verified against LINGUISTIC_AUDIT.md. Zero CTA, ends on hard cut to title card. Matchday 5 of 11 - Harimau Lembah FC opponent.",
  "cast": {
    "narrator": {
      "class": "Narrator",
      "voice": "voice_1",
      "label": "NARRATOR",
      "generatorKey": "narrator12"
    },
    "coach": {
      "class": "SoccerCoachOutfitApp",
      "voice": "voice_2",
      "label": "JURULATIH"
    },
    "azam": {
      "class": "AzamApp",
      "voice": "voice_5",
      "label": "AZAM",
      "number": 7
    },
    "rizal": {
      "class": "SoccerOutfitApp",
      "voice": "voice_3",
      "label": "RIZAL",
      "number": 10
    }
  },
  "beats": {
    "coldHook": 0,
    "firstCut": 45,
    "escalation": 410,
    "midpointDrop": 500,
    "climax": 600,
    "rizalEntry": 410,
    "endCard": 920,
    "end": 959
  },
  "overlays": {
    "hook": {
      "title": "SIAPA KETUA?",
      "fromFrame": 0,
      "toFrame": 45
    }
  },
  "coldOpen": {
    "frames": 144,
    "beats": [
      {
        "id": "recapLastMatch",
        "fromFrame": 0,
        "toFrame": 53,
        "labelMs": "IMBASAN EPISOD LEPAS",
        "labelEn": "LAST MATCH",
        "scoreline": "BULUH FC 2-2 PADANG LALANG FC (MATCHDAY 3)",
        "captionMs": "AZAM #7: DEFENSIVE BLOCK & EQUALISER",
        "captionEn": "AZAM #7: BLOCK & EQUALISER",
        "matchday": 3
      },
      {
        "id": "recapStandings",
        "fromFrame": 54,
        "toFrame": 144,
        "labelMs": "CARTA LIGA DIVISYEN 5",
        "labelEn": "DIVISION 5 STANDINGS",
        "matchday": 5,
        "rows": [
          {"pos": 1, "club": "Sungai Bunyi FC", "p": 4, "w": 3, "d": 1, "l": 0, "gf": 10, "ga": 5, "gd": "+5", "pts": 10, "highlight": true},
          {"pos": 2, "club": "Menara Gading FC", "p": 3, "w": 2, "d": 1, "l": 0, "gf": 6, "ga": 3, "gd": "+3", "pts": 7},
          {"pos": 3, "club": "Buluh FC", "p": 5, "w": 0, "d": 2, "l": 3, "gf": 4, "ga": 5, "gd": "-1", "pts": 2, "highlight": true},
          {"pos": 4, "club": "Padang Lalang FC", "p": 3, "w": 1, "d": 2, "l": 0, "gf": 5, "ga": 4, "gd": "+1", "pts": 5},
          {"pos": 5, "club": "Harimau Lembah FC", "p": 4, "w": 1, "d": 1, "l": 2, "gf": 4, "ga": 5, "gd": "-1", "pts": 4}
        ],
        "promotionLine": "SASARAN: NAIK DIVISYEN 4 / TARGET: PROMOTION",
        "riskLine": "KALAH LAGI = RISIKO STADIUM DITARIK / STADIUM AT RISK"
      }
    ],
    "sfxCues": [
      {"frame": 0, "file": "locker-thud", "volume": 0.8},
      {"frame": 54, "file": "marker-tap", "volume": 0.55},
      {"frame": 144, "file": "whoosh", "volume": 0.85}
    ]
  },
  "audioBeds": {
    "roomTone": {
      "directory": "bgm",
      "file": "locker-room.wav",
      "volume": 0.035
    },
    "tension": {
      "directory": "bgm",
      "file": "tension-pulse.wav",
      "volume": 0.12,
      "enterFrame": 320,
      "swellFrame": 600,
      "exitFrame": 920
    }
  },
  "sfxCues": [
    {"frame": 0, "file": "locker-thud", "volume": 0.9},
    {"frame": 320, "file": "cloth-rustle", "volume": 0.3},
    {"frame": 410, "file": "bench-shift", "volume": 0.5},
    {"frame": 500, "file": "marker-tap", "volume": 0.65},
    {"frame": 500, "file": "cloth-rustle", "volume": 0.35},
    {"frame": 700, "file": "cloth-rustle", "volume": 0.3},
    {"frame": 920, "file": "impact-hit", "volume": 0.8}
  ],
  "lines": [
    {
      "id": "e12_01",
      "speaker": "coach",
      "text": "Siapa nak jadi pemain kapten?",
      "en": "Who wants to be team captain?",
      "fromFrame": 144,
      "toFrame": 196,
      "audioFrames": 51
    },
    {
      "id": "e12_02",
      "speaker": "azam",
      "text": "Defender je saya, Coach. Tak patut saya jadi kapten.",
      "en": "I'm just a defender, Coach. I shouldn't be captain.",
      "fromFrame": 196,
      "toFrame": 295,
      "audioFrames": 99
    },
    {
      "id": "e12_03",
      "speaker": "coach",
      "text": "Leadership bukan bermaksud kau tolak semua. Cuba tengok sisi lain.",
      "en": "Leadership doesn't mean rejecting everything. Look at the other side.",
      "fromFrame": 295,
      "toFrame": 402,
      "audioFrames": 106
    },
    {
      "id": "e12_04",
      "speaker": "rizal",
      "text": "Kepala pasukan parut masa kepala Karim pergi. Kita nak sorang je.",
      "en": "The captaincy is scarred after Karim left. We need someone.",
      "fromFrame": 402,
      "toFrame": 551,
      "audioFrames": 149
    },
    {
      "id": "e12_05",
      "speaker": "coach",
      "text": "Boss tak bagi jawapan sekarang. Lihat di padang. Orang akan tunjuk.",
      "en": "Boss won't answer right now. Let's see on the pitch. People will show.",
      "fromFrame": 551,
      "toFrame": 676,
      "audioFrames": 124
    },
    {
      "id": "e12_06",
      "speaker": "azam",
      "text": "Saja jaga bahagian kanan. Tak perlu arban, saya tunjuk saja.",
      "en": "I'll guard the right flank. No need for the armband, I'll show it.",
      "fromFrame": 676,
      "toFrame": 804,
      "audioFrames": 128
    },
    {
      "id": "e12_07",
      "speaker": "coach",
      "text": "Baiklah. Lihat minggu depan. Harimau Lembah lawan kita.",
      "en": "Okay then. Let's see next week. Harimau Lembah plays us.",
      "fromFrame": 804,
      "toFrame": 920,
      "audioFrames": 116
    }
  ],
  "measuredDurations": {
    "e12_01": 1.68,
    "e12_02": 3.27,
    "e12_03": 3.52,
    "e12_04": 4.96,
    "e12_05": 4.12,
    "e12_06": 4.25,
    "e12_07": 3.86
  },
  "estimatedTotalFrames": {
    "note": "Measured by generate_tts.py on 2026-12-05. Total Duration: 25.7s. Total Frames: 815. Composition Frames: 959 (cold open 144 + episode 815)."
  }
};

// Export as default
export default script;
