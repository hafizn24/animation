// Node.js ESM export — generated from audio-script.json (source of truth). Do not edit by hand.
const script = {
  "episode": 12,
  "title": "Siapa Ketua?",
  "status": "locked",
  "fps": 30,
  "width": 1080,
  "height": 1920,
  "totalDurationSeconds": 37.67,
  "totalFrames": 1130,
  "coldOpenFrames": 0,
  "compositionFrames": 1130,
  "language": "ms",
  "subtitles": "ms+en",
  "notes": "Episode 12 v3 — 6-line setup-and-payoff arc in authentic Padang banter. Locked to real TTS durations measured 2026-12-06: e12_01 3.01s, e12_02 4.13s, e12_03 3.94s, e12_04 4.69s, e12_05 2.85s, e12_06 3.08s. Single continuous timeline: 0-75 recap HUD (UNCHANGED), Act 1 locker room 75-611, smash cut 611-619, Act 2 floodlit right flank 619-990 (Shot A threat, Shot B vocal command, Shot C interception + outlet pass, Shot D breather + Coach nod), end card 990-1130 (UNCHANGED). No 'armband' in Malay TTS — 'kapten' / 'lilitan ni'. Every clip gets >=10 frames (333ms) of post-speech playback padding on top of the generator's 0.30s synthesis tail. Divisyen 5, Matchday 5 of 11 vs Rimba Raya FC; next MD6 Bintang Timur FC. Captaincy stays vacant; zero CTAs.",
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
    "rizalEntry": 183,
    "azamRefusal": 324,
    "coachLower": 460,
    "smashCut": 611,
    "pitch": 619,
    "threat": 619,
    "command": 664,
    "tackle": 760,
    "outlet": 774,
    "outletEnd": 844,
    "breather": 851,
    "coachNod": 954,
    "endCard": 990,
    "audioFadeStart": 1100,
    "end": 1130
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
      "swellFrame": 460,
      "exitFrame": 611
    },
    "stadium": {
      "directory": "bgm",
      "file": "match.wav",
      "volume": 0.16,
      "enterFrame": 619,
      "exitFrame": 990
    }
  },
  "sfxCues": [
    {
      "frame": 611,
      "file": "whistle",
      "volume": 0.9
    },
    {
      "frame": 611,
      "file": "whoosh",
      "volume": 0.85
    },
    {
      "frame": 619,
      "file": "footsteps",
      "volume": 0.55
    },
    {
      "frame": 640,
      "file": "footsteps",
      "volume": 0.5
    },
    {
      "frame": 690,
      "file": "footsteps",
      "volume": 0.55
    },
    {
      "frame": 760,
      "file": "slide",
      "volume": 0.7
    },
    {
      "frame": 760,
      "file": "block",
      "volume": 0.9
    },
    {
      "frame": 774,
      "file": "kick",
      "volume": 0.85
    },
    {
      "frame": 800,
      "file": "footsteps",
      "volume": 0.45
    },
    {
      "frame": 954,
      "file": "impact-hit",
      "volume": 0.5
    }
  ],
  "lines": [
    {
      "id": "e12_01",
      "speaker": "coach",
      "text": "Karim dah takde. Siapa berani jadi kapten malam ni?",
      "en": "Karim's gone. Who's stepping up as captain tonight?",
      "fromFrame": 75,
      "toFrame": 176,
      "audioFrames": 91
    },
    {
      "id": "e12_02",
      "speaker": "rizal",
      "text": "Bagi Azam lah, Coach. Match lepas dia paling hidup kat belakang!",
      "en": "Give it to Azam, Coach. He kept our backline alive last match!",
      "fromFrame": 183,
      "toFrame": 317,
      "audioFrames": 124
    },
    {
      "id": "e12_03",
      "speaker": "azam",
      "text": "Eh, tak payah lah weh. Aku jaga kanan je, bukan jenis bagi arahan.",
      "en": "Nah, forget it man. I just guard the right, I'm not the type to bark orders.",
      "fromFrame": 324,
      "toFrame": 453,
      "audioFrames": 119
    },
    {
      "id": "e12_04",
      "speaker": "coach",
      "text": "Okay, lilitan ni tinggal sini dulu. Aku tengok siapa paling vokal atas padang!",
      "en": "Fine, this band stays here for now. Let's see who's loudest on the pitch!",
      "fromFrame": 460,
      "toFrame": 611,
      "audioFrames": 141
    },
    {
      "id": "e12_05",
      "speaker": "azam",
      "text": "Rizal, jaga tengah! Tepi ni aku punya!",
      "en": "Rizal, cover the middle! The wing is mine!",
      "fromFrame": 664,
      "toFrame": 760,
      "audioFrames": 86
    },
    {
      "id": "e12_06",
      "speaker": "azam",
      "text": "Kan aku dah cakap, Coach... kanan ni selamat punya!",
      "ttsText": "Kan aku dah cakap, Coach. Kanan ni selamat punya!",
      "en": "Told you, Coach... this right flank is safe!",
      "fromFrame": 851,
      "toFrame": 954,
      "audioFrames": 93
    }
  ],
  "measuredDurations": {
    "e12_01": 3.01,
    "e12_02": 4.13,
    "e12_03": 3.94,
    "e12_04": 4.69,
    "e12_05": 2.85,
    "e12_06": 3.08
  },
  "playback": {
    "tailBufferFrames": 10,
    "tailBufferNote": "333ms post-speech playback padding on every Sequence, on top of the generator's 0.30s synthesis tail (fixes the clipped consonant at 00:05)",
    "endFadeFrames": 30,
    "endFadeNote": "1.0s audio fade from frame 1100 to 1130"
  }
};

export default script;
