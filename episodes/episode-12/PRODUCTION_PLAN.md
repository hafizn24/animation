# Episode 12 — *Siapa Ketua?* — Production Plan

> **Status:** Phase 2 — Pre-Production Blueprint
> **Target Resolution:** 1080×1920 (9:16 vertical)
> **Target FPS:** 30fps
> **Estimated Runtime:** 40–45 seconds

---

## 1. Episode Metadata

| Field | Value |
|-------|-------|
| **Composition ID** | Episode12 / ep12 |
| **Official Title** | Siapa Ketua? |
| **Working Title** | Episode 12 — Captaincy Discussed |
| **Matchday** | 5 of 11 |
| **Opponent** | Harimau Lembah FC (from roadmap) |
| **Resolution** | 1080 × 1920 |
| **FPS** | 30 |
| **Target Total Frames** | ~1,350 frames (45 seconds) |
| **Estimated Total Duration** | 42–44 seconds |

---

## 2. Continuity & Character Lock

### Active Characters in Episode 12

| Character | Role | Jersey # | Voice | Present | Notes |
|-----------|------|----------|-------|---------|-------|
| **JURULATIH** | Coach (Robim) | N/A | voice_2 | ✅ | Authority figure; must not appoint captain casually |
| **AZAM (#7)** | Defender | #7 | voice_5 | ✅ | Under pressure from Ep 11's trust test; will defend position |
| **RIZAL (#10)** | Striker | #10 | voice_3 | ✅ | Joined at 00:31.7 in Ep 11; may voice opinion on captaincy |
| **NARRATOR** | Voiceover | N/A | voice_1 | ✅ | Internal pressure, continuity narration |

### Canon Carryover from Episode 11:
- **Matchday 4 result:** Not yet recorded (interesting choice for Ep 12 to be Matchday 5)
- **Captaincy status:** Vacant; no Buluh player wears an armband on screen
- **Debt:** RM326,500 (unchanged)
- **Wage costs:** Reduced by 35%
- **Karim:** Departed; armband left on Boss's desk
- **Azam's defensive contribution:** Grounded block + outlet pass in Ep 10—this is the trust foundation

### Dialogue Tone Consistency:
- **Casual Malaysian Malay** (Bahasa Melayu santai) per PRODUCTION_RULES.md
- Zero Indonesian phrasing
- Short, punchy sentence structure (6–12 words per breath)
- Character voices match established Ep 1–11 patterns

---

## 3. Scene-by-Scene Breakdown Table

### Scene 1 — Cold Open Recap (Global frames 0–144)
**Narrative Beat:** Fast visual-only bilingual recap of Ep 11 → Division 5 standings → stadium-at-risk stamp, driven by percussive hits. At global frame 144, the locker room opens mid-confrontation.

**Visual Staging & Environment:** Broadcast HUD cards, never slow exposition. Hook title pops inside SafeArea.

**Presets & Camera Action:**
- `ColdOpenRecap.jsx` from Episode 11
- HookTitle spring-pop for first 1.5s
- Sharp SFX transients at frame 0, frame 54, frame 144

**Dialogue / Subtitles:** Bilingual labels—IMBASAN EPISOD LEPAS / LAST MATCH; CARTA LIGA DIVISYEN 5 / DIVISION 5 STANDINGS; SASARAN: NAIK DIVISYEN 4; RISIKO STADIUM

**Audio Cues:**
- VO: None (visual only cold open)
- SFX: locker-thud, marker-tap, whoosh
- BGM: Room tone (locker-room.wav) at 0.035; tension bed enters at frame 329

**Frame Budget:** 144 frames (4.8s)

---

### Scene 2 — Establishing Locker Room (Frames 144–238)
**Narrative Beat:** The vacant captaincy is at the center. Coach opens with a direct question about leadership. This is the thematic confrontation.

**Visual Staging & Environment:** Buluh FC Locker Room (`LockerRoomApp`), single-location bottle episode.

**Presets & Camera Action:**
- Camera: Slow dolly-in from `z:5.3` to `z:5.05`
- Shot type: Establishing two-shot (Coach + Azam)
- Animation presets: `athleticIdle`, `talkingUrgent`, `leanIn`

**Dialogue / Subtitles:**
- Line e12_01 (Coach): "Siapa nak jadi pemain kapten?"
- Subtitle: `JURULATIH: SIAPA NAK JADI PEMAIN KAPTEN?`
- English: "Who wants to be team captain?"

**Audio Cues:**
- VO: e12_01 (TTS clip)
- SFX: Frame-0 locker thud
- BGM: Room tone, tension kicks in at this beat

**Frame Budget:** 94 frames (3.13s)

---

### Scene 3 — Azam's Defense (Frames 238–320)
**Narrative Beat:** Azam responds to the captaincy question—he's the one who earned trust through defensive blocks, but he's not the only option.

**Visual Staging & Environment:** Locker room, clean single on Azam.

**Presets & Camera Action:**
- Camera: Clean single, shoulders relaxed, RM5 salary joke reference
- Animation presets: `athleticIdle`, `shoulderShrug`, `talkingUrgent`

**Dialogue / Subtitles:**
- Line e12_02 (Azam): "Saya defender je, Coach. Tak patut saya jadi kapten," or "Defender je saya."
- Subtitle: `AZAM: DEFENDER JE SAYA, COACH`
- English: "I'm just a defender, Coach. I shouldn't be captain"

**Audio Cues:**
- VO: e12_02 (TTS clip)
- SFX: Cloth rustle

**Frame Budget:** 82 frames (2.73s)

---

### Scene 4 — Coach's Challenge (Frames 320–410)
**Narrative Beat:** Coach pushes back—not rejecting Azam, but questioning whether leadership requires something more. Sets up the disagreement.

**Visual Staging & Environment:** Locker room, Stern Coach single.

**Presets & Camera Action:**
- Camera: Camera past Azam's sight line
- Animation presets: `athleticIdle`, `headShake`, `handGesture`

**Dialogue / Subtitles:**
- Line e12_03 (Coach): "Leadership bukan bermaksud kau tolak semua. Cuba tengok sisi lain."
- Subtitle: `JURULATIH: LEADERSHIP BUKAN BERMAKNA KAU TOLAK SEMUA`
- English: "Leadership doesn't mean rejecting everything. Look at the other side."

**Audio Cues:**
- VO: e12_03 (TTS clip)
- SFX: Tension enters (cloth-rustle)

**Frame Budget:** 90 frames (3.0s)

---

### Scene 5 — Rizal Enters (Frames 410–500)
**Narrative Beat:** Rizal joins the discussion, bringing his perspective. This creates the *disagreement* about what leadership means.

**Visual Staging & Environment:** Locker room, dedicated Rizal shot entering from open floor space.

**Presets & Camera Action:**
- Camera: Rizal turns toward Azam with supportive gesture
- His character appears at this beat
- Animation presets: `athleticIdle`, `talkingUrgent`, `handGesture`

**Dialogue / Subtitles:**
- Line e12_04 (Rizal): "Kepala pasukan parut masa kepala Karim pergi. Kita perlukan seseorang."
- Subtitle: `RIZAL: KEPALA PASUKAN TINGAL TUA, TAPI KITA PERLU SORANG`
- English: "The captaincy is scarred after Karim left. We need someone."

**Audio Cues:**
- VO: e12_04 (TTS clip)
- SFX: Bench shift

**Frame Budget:** 90 frames (3.0s)

---

### Scene 6 — Coach Weighs Options (Frames 500–600)
**Narrative Beat:** Coach acknowledges the situation but doesn't make an immediate appointment. Keeps the captaincy unresolved.

**Visual Staging & Environment:** Locker room, Coach with tactical board reference.

**Presets & Camera Action:**
- Camera: Tactical board insert
- Animation presets: `athleticIdle`, `microGlance`

**Dialogue / Subtitles:**
- Line e12_05 (Coach): "Boss tak bagi jawapan sekarang. Lihat di padang. Orang akan tunjuk."
- Subtitle: `JURULATIH: BOSS TAK BAGI JAWAPAN SEKARANG. LELAH DI PADANG. ORANG AKAN TUNJUK.`
- English: "Boss won't answer right now. Let's see on the pitch. People will show."

**Audio Cues:**
- VO: e12_05 (TTS clip)
- SFX: Marker taps ×2
- BGM: Tension swell

**Frame Budget:** 100 frames (3.33s)

---

### Scene 7 — Azam's Vow (Frames 600–700)
**Narrative Beat:** Azam accepts the challenge, not as captain, but as someone who will prove himself. The stewardship moment.

**Visual Staging & Environment:** Locker room, dramatic Azam three-quarter.

**Presets & Camera Action:**
- Camera: Determined head nod, back #7 plaque visible
- Animation presets: `athleticIdle`, `leanIn`, `headNod`, `handGesture`

**Dialogue / Subtitles:**
- Line e12_06 (Azam): "Saya jaga bahagian kanan. Tak perlu arban, saya tunjukkan."
- Subtitle: `AZAM: SAKA BAHAGIAN KANAN. TAK PERLU ARBAN, SAYA TUNJUKKAN.`
- English: "I'll guard the right flank. No need for the armband, I'll show it."

**Audio Cues:**
- VO: e12_06 (TTS clip)
- SFX: Cloth rustle

**Frame Budget:** 100 frames (3.33s)

---

### Scene 8 — Coach Affirms (Frames 700–780)
**Narrative Beat:** Coach affirms Azam's commitment, signaling that trust is the real leadership metric.

**Visual Staging & Environment:** Locker room, Coach push-in.

**Presets & Camera Action:**
- Camera: Cubic-ease Coach push-in
- Animation presets: `athleticIdle`, `talkingUrgent`, `headNod`

**Dialogue / Subtitles:**
- Line e12_07 (Coach): "Baiklah. Lihat minggu depan. Harimau Lembah lawan kita."
- Subtitle: `JURULATIH: BAIKLAH. LIHAT MINGGU DEPAN. HARIMAU LEBAH LAWAN KITA.`
- English: "Okay then. Let's see next week. Harimau Lembah plays us."

**Audio Cues:**
- VO: e12_07 (TTS clip)
- BGM: Tension cut at this beat (preparation for match)

**Frame Budget:** 80 frames (2.67s)

---

### Scene 9 — End Card (Frames 780–1269)
**Narrative Beat:** Dramatic final line, hard cut to the black `Buluh FC / EPISOD 12` title card.

**Visual Staging & Environment:** Black screen, title card.

**Presets & Camera Action:**
- Standard end card from Ep 8–11
- No additional camera movement

**Dialogue / Subtitles:**
- Fade to black; no final VO
- Title card displays: Buluh FC / EPISOD 12

**Audio Cues:**
- SFX: Impact hit at frame 780
- Audio fade out

**Frame Budget:** 489 frames (16.3s) — extended hold for title card

---

## 4. Audio Workflow Summary

### Scene Audio Manifest Structure (mirrors Episode 11):
1. **Prepare `audio-script.json`** with all lines, durations, SFX, beds
2. **Generate TTS clips** using `generate_tts.py`
3. **Measure durations** with `check_episode12.py`
4. **Update `timings.js`** importing from `audio-script.json`
5. **Build Remotion composition** in `remotion/src/Episode12/`

### Audio Files to Generate:
- TTS clips: `e12_01.mp3` through `e12_07.mp3` (7 clips)
- SFX: `locker-thud.wav`, `cloth-rustle.wav`, `bench-shift.wav`, `marker-tap.wav`, `impact-hit.wav`
- Beds: `locker-room.wav`, `tension-pulse.wav`

### Frame Timing Model:
- Every dialogue sequence = `ceil(durationInSeconds * 30) + 6 frames` (0.2s tail)
- Cold open: 144 frames
- End card: 489 frames
- Total episode frames: ~1,269 (42.3s) + cold open

---

## 5. Proposed Dialogue Script (Casual Malaysian Malay)

| ID | Speaker | Malay (Casual) | English (translation) |
|----|---------|----------------|----------------------|
| e12_01 | COACH | "Siapa nak jadi pemain kapten?" | "Who wants to be team captain?" |
| e12_02 | AZAM | "Defender je saya, Coach. Tak patut saya jadi kapten." | "I'm just a defender, Coach. I shouldn't be captain." |
| e12_03 | COACH | "Leadership bukan bermaksud kau tolak semua. Cuba tengok sisi lain." | "Leadership doesn't mean rejecting everything. Look at the other side." |
| e12_04 | RIZAL | "Kepala pasukan parut masa kepala Karim pergi. Kita perlukan seseorang." | "The captaincy is scarred after Karim left. We need someone." |
| e12_05 | COACH | "Boss tak bagi jawapan sekarang. Lihat di padang. Orang akan tunjuk." | "Boss won't answer right now. Let's see on the pitch. People will show." |
| e12_06 | AZAM | "Saya jaga bahagian kanan. Tak perlu arban, saya tunjukkan." | "I'll guard the right flank. No need for the armband, I'll show it." |
| e12_07 | COACH | "Baiklah. Lihat minggu depan. Harimau Lembah lawan kita." | "Okay then. Let's see next week. Harimau Lembah plays us." |

---

## 6. Next Steps

1. ✅ **Phase 1 Complete** — Source-of-truth ingestion
2. ⏳ **Phase 2 Complete** — Production Plan created
3. ⏸️ **Phase 3** — Scene Audio Workflow Execution
   - Create `audio-script.json`
   - Generate TTS clips
   - Measure durations
4. ⏸️ **Phase 4** — Remotion + React + TypeScript Implementation
   - Create Episode12 folder structure
   - Build scenes
   - Register composition in Root.jsx
5. ⏸️ **Phase 5** — Quality Assurance, Typecheck & Build Verification
   - Run `tsc --noEmit`
   - Run `npm run build`
   - Render smoke test

---

## 7. Known Decision Points

### Missing Canon Data:
- **Matchday 4 vs Sungai Bunyi result:** Not recorded yet. Ep 12 is Matchday 5, so we should acknowledge this gap or assume no result was decisive enough to affect table.
- **Harimau Lembah FC status:** Need to confirm their current league position for standings HUD.

### Design Choices:
- **No ending armband assignment:** Consistent with roadmap: "the armband remains unresolved unless the story earns a decision"
- **Single-location bottle episode:** Mirrors Ep 11; fits the confined captaincy discussion theme
- **Rizal's entry:** Adds the third voice needed for disagreement

---

*Production Plan Created: 2026-12-05*
*Status: Ready for Phase 3 Audio Workflow*
