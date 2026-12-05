// Node.js ESM export — generated from audio-script.json (source of truth). Do not edit by hand.
const script = {
  "episode": 12,
  "title": "Siapa Ketua?",
  "status": "locked",
  "fps": 30,
  "width": 1080,
  "height": 1920,
  "totalDurationSeconds": 40.5,
  "totalFrames": 1215,
  "coldOpenFrames": 0,
  "compositionFrames": 1215,
  "language": "ms",
  "subtitles": "ms+en",
  "notes": "Episode 12 two-act source of truth, LOCKED to real TTS durations measured 2026-12-05 by scripts/generate_tts.py (e12_01 3.49s, e12_02 4.79s, e12_03 3.70s, e12_04 3.50s, e12_05 4.58s). Single continuous timeline: 0-75 full-screen standings/scoreline hook; Act 1 locker room 75-472; Act 2 floodlit right-flank pitch 480-1045; end card 1075-1215 with a 1.0s audio fade. Divisyen 5, Matchday 5 of 11 vs Rimba Raya FC; next Matchday 6 vs Bintang Timur FC. Last RECORDED result = Matchday 3, Buluh FC 2-2 Padang Lalang FC (Matchday 4 has no result in the ledger). Casual Malaysian Malay, 3 named voices, no CTA. Each line gets the generator's 0.30s synthesis tail plus 7 frames (233ms) playback padding; every SFX/bed name exists in public/audio.",
  "cast": {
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
    "firstCut": 75,
    "lockerRoom": 75,
    "rizalEntry": 195,
    "smashCut": 472,
    "pitch": 480,
    "tackle": 682,
    "hero": 870,
    "heroHold": 1015,
    "coachGlance": 1045,
    "endCard": 1075,
    "audioFadeStart": 1185,
    "end": 1215
  },
  "overlays": {
    "hook": {
      "title": "SIAPA KETUA?",
      "fromFrame": 0,
      "toFrame": 75
    }
  },
  "coldOpen": {
    "frames": 75,
    "beats": [
      {
        "id": "recapScoreline",
        "fromFrame": 0,
        "toFrame": 75,
        "labelMs": "IMBASAN · MATCHDAY 3",
        "labelEn": "LAST RECORDED RESULT",
        "scoreline": "BULUH FC 2–2 PADANG LALANG FC",
        "captionMs": "AZAM #7: SEKATAN & HANTARAN",
        "captionEn": "AZAM #7: BLOCK & OUTLET PASS",
        "matchday": 3
      },
      {
        "id": "recapStandings",
        "fromFrame": 0,
        "toFrame": 75,
        "labelMs": "CARTA LIGA DIVISYEN 5",
        "labelEn": "DIVISION 5 STANDINGS",
        "matchday": 5,
        "rows": [
          {
            "pos": 1,
            "club": "Menara Gading FC",
            "p": 1,
            "w": 1,
            "d": 0,
            "l": 0,
            "gf": 2,
            "ga": 1,
            "gd": "+1",
            "pts": 3
          },
          {
            "pos": 2,
            "club": "Buluh FC",
            "p": 3,
            "w": 0,
            "d": 2,
            "l": 1,
            "gf": 4,
            "ga": 5,
            "gd": "−1",
            "pts": 2,
            "highlight": true
          },
          {
            "pos": 3,
            "club": "Padang Lalang FC",
            "p": 1,
            "w": 0,
            "d": 1,
            "l": 0,
            "gf": 2,
            "ga": 2,
            "gd": "0",
            "pts": 1
          },
          {
            "pos": 4,
            "club": "Harimau Lembah FC",
            "p": 1,
            "w": 0,
            "d": 1,
            "l": 0,
            "gf": 1,
            "ga": 1,
            "gd": "0",
            "pts": 1
          }
        ],
        "promotionLine": "SASARAN: NAIK DIVISYEN 4 / TARGET: PROMOTION",
        "riskLine": "KAPTENSI TERBUKA · STADIUM AT RISK",
        "nextFixture": "MATCHDAY 5: BULUH FC vs RIMBA RAYA FC · NEXT MD6: BINTANG TIMUR FC"
      }
    ],
    "sfxCues": [
      {
        "frame": 0,
        "file": "locker-thud",
        "volume": 0.8
      },
      {
        "frame": 24,
        "file": "marker-tap",
        "volume": 0.55
      },
      {
        "frame": 48,
        "file": "marker-tap",
        "volume": 0.55
      },
      {
        "frame": 72,
        "file": "whoosh",
        "volume": 0.85
      }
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
      "volume": 0.11,
      "enterFrame": 75,
      "swellFrame": 354,
      "exitFrame": 472
    },
    "stadium": {
      "directory": "bgm",
      "file": "match.wav",
      "volume": 0.16,
      "enterFrame": 480,
      "exitFrame": 1075
    }
  },
  "sfxCues": [
    {
      "frame": 472,
      "file": "whistle",
      "volume": 0.9
    },
    {
      "frame": 472,
      "file": "whoosh",
      "volume": 0.85
    },
    {
      "frame": 592,
      "file": "footsteps",
      "volume": 0.55
    },
    {
      "frame": 652,
      "file": "footsteps",
      "volume": 0.55
    },
    {
      "frame": 682,
      "file": "slide",
      "volume": 0.7
    },
    {
      "frame": 682,
      "file": "block",
      "volume": 0.9
    },
    {
      "frame": 772,
      "file": "kick",
      "volume": 0.8
    },
    {
      "frame": 1045,
      "file": "impact-hit",
      "volume": 0.7
    }
  ],
  "lines": [
    {
      "id": "e12_01",
      "speaker": "coach",
      "text": "Lepas Karim blah, armband ni kosong. Siapa berani pegang?",
      "en": "Since Karim left, this armband is vacant. Who dares to take it?",
      "fromFrame": 75,
      "toFrame": 187,
      "audioFrames": 105
    },
    {
      "id": "e12_02",
      "speaker": "rizal",
      "text": "Team kita goyang lepas Karim takde, Coach. Kita kena ada ketua sekarang!",
      "en": "Our team's been shaky since Karim left, Coach. We need a leader now!",
      "fromFrame": 195,
      "toFrame": 346,
      "audioFrames": 144
    },
    {
      "id": "e12_03",
      "speaker": "coach",
      "text": "Aku tak pilih kat bilik persalinan. Tunjuk kat aku atas padang!",
      "en": "I'm not choosing in the locker room. Show me on the pitch!",
      "fromFrame": 354,
      "toFrame": 472,
      "audioFrames": 111
    },
    {
      "id": "e12_04",
      "speaker": "azam",
      "text": "Rizal, tutup ruang tengah! Kanan biar aku kunci!",
      "en": "Rizal, close down the middle! Leave the right flank to me!",
      "fromFrame": 480,
      "toFrame": 592,
      "audioFrames": 105
    },
    {
      "id": "e12_05",
      "speaker": "azam",
      "text": "Kanan kawasan aku, Coach. Tak payah armband pun—aku buktikan atas padang!",
      "ttsText": "Kanan kawasan aku, Coach. Tak payah armband pun. Aku buktikan atas padang!",
      "en": "The right flank is mine, Coach. I don't even need the armband—I'll prove it on the pitch!",
      "fromFrame": 870,
      "toFrame": 1015,
      "audioFrames": 138
    }
  ],
  "measuredDurations": {
    "e12_01": 3.49,
    "e12_02": 4.79,
    "e12_03": 3.7,
    "e12_04": 3.5,
    "e12_05": 4.58
  },
  "playback": {
    "tailBufferFrames": 7,
    "tailBufferNote": "233ms playback padding inside the 150-250ms budget, on top of the generator's 0.30s synthesis tail",
    "endFadeFrames": 30,
    "endFadeNote": "1.0s audio fade from frame 1185 to 1215"
  }
};

export default script;
