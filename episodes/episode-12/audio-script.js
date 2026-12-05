// Node.js ESM-compatible export for JSON import
const script = {
  "episode": 12,
  "title": "Siapa Ketua?",
  "status": "draft",
  "fps": 30,
  "width": 1080,
  "height": 1920,
  "totalDurationSeconds": 42,
  "totalFrames": 1260,
  "coldOpenFrames": 144,
  "compositionFrames": 1404,
  "language": "ms",
  "subtitles": "ms+en",
  "notes": "Episode 12 audio script source of truth - DRAFT. 7 lines (e12_01..e12_07) to be generated. Exact measured durations will replace estimated values after TTS generation. Includes 144-frame cold open prepended in composition. Captaincy discussion theme: vacant armband remains unresolved. Casual Malaysian Malay dialogue verified against LINGUISTIC_AUDIT.md. Zero CTA, ends on hard cut to title card. Matchday 5 of 11 - Harimau Lembah FC opponent.",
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
    "endCard": 780,
    "end": 1260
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
      "exitFrame": 780
    }
  },
  "sfxCues": [
    {"frame": 0, "file": "locker-thud", "volume": 0.9},
    {"frame": 320, "file": "cloth-rustle", "volume": 0.3},
    {"frame": 410, "file": "bench-shift", "volume": 0.5},
    {"frame": 500, "file": "marker-tap", "volume": 0.65},
    {"frame": 500, "file": "cloth-rustle", "volume": 0.35},
    {"frame": 700, "file": "cloth-rustle", "volume": 0.3},
    {"frame": 780, "file": "impact-hit", "volume": 0.8}
  ],
  "lines": [
    {
      "id": "e12_01",
      "speaker": "coach",
      "text": "Siapa nak jadi pemain kapten?",
      "en": "Who wants to be team captain?",
      "fromFrame": 144,
      "toFrame": 238,
      "audioFrames": 94
    },
    {
      "id": "e12_02",
      "speaker": "azam",
      "text": "Defender je saya, Coach. Tak patut saya jadi kapten.",
      "en": "I'm just a defender, Coach. I shouldn't be captain.",
      "fromFrame": 238,
      "toFrame": 320,
      "audioFrames": 82
    },
    {
      "id": "e12_03",
      "speaker": "coach",
      "text": "Leadership bukan bermaksud kau tolak semua. Cuba tengok sisi lain.",
      "en": "Leadership doesn't mean rejecting everything. Look at the other side.",
      "fromFrame": 320,
      "toFrame": 410,
      "audioFrames": 90
    },
    {
      "id": "e12_04",
      "speaker": "rizal",
      "text": "Kepala pasukan parut masa kepala Karim pergi. Kita nak sorang je.",
      "en": "The captaincy is scarred after Karim left. We need someone.",
      "fromFrame": 410,
      "toFrame": 500,
      "audioFrames": 90
    },
    {
      "id": "e12_05",
      "speaker": "coach",
      "text": "Boss tak bagi jawapan sekarang. Lihat di padang. Orang akan tunjuk.",
      "en": "Boss won't answer right now. Let's see on the pitch. People will show.",
      "fromFrame": 500,
      "toFrame": 600,
      "audioFrames": 100
    },
    {
      "id": "e12_06",
      "speaker": "azam",
      "text": "Saja jaga bahagian kanan. Tak perlu arban, saya tunjuk saja.",
      "en": "I'll guard the right flank. No need for the armband, I'll show it.",
      "fromFrame": 600,
      "toFrame": 700,
      "audioFrames": 100
    },
    {
      "id": "e12_07",
      "speaker": "coach",
      "text": "Baiklah. Lihat minggu depan. Harimau Lembah lawan kita.",
      "en": "Okay then. Let's see next week. Harimau Lembah plays us.",
      "fromFrame": 700,
      "toFrame": 780,
      "audioFrames": 80
    }
  ],
  "measuredDurations": {
    "e12_01": 1.6,
    "e12_02": 1.8,
    "e12_03": 2,
    "e12_04": 1.9,
    "e12_05": 2.2,
    "e12_06": 1.9,
    "e12_07": 1.6
  },
  "estimatedTotalFrames": {
    "note": "Estimated until measuredDurations are filled after TTS generation. Use actual durations for final frame counts."
  }
};

// Export as default
export default script;
