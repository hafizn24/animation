"""Generate lightweight procedural SFX and BGM beds for the Buluh FC episodes.

Pure standard library (wave/math/random) so no extra dependencies are needed.
Every bed is deterministic and short enough to loop inside a Remotion <Audio>.

Usage: python scripts/generate_audio_beds.py
"""

import math
import random
import struct
import wave
from pathlib import Path

PROJECT = Path(__file__).resolve().parents[1]
SFX_DIR = PROJECT / "public" / "audio" / "sfx"
BGM_DIR = PROJECT / "public" / "audio" / "bgm"
SR = 22050
TAU = math.pi * 2


def write_wav(path, samples):
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(SR)
        frames = bytearray()
        for value in samples:
            clipped = max(-1.0, min(1.0, value))
            frames.extend(struct.pack("<h", int(clipped * 32767)))
        wav.writeframes(frames)


def stamp(seconds=0.7):
    rnd = random.Random(11)
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        env = math.exp(-t * 11)
        noise = rnd.uniform(-1, 1) * math.exp(-t * 34)
        thud = math.sin(TAU * 74 * t) * 0.85 + math.sin(TAU * 48 * t) * 0.35
        out.append((thud + noise * 0.55) * env * 0.85)
    return out


def paper(seconds=0.7):
    rnd = random.Random(23)
    prev = 0.0
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        attack = min(1.0, t / 0.05)
        release = max(0.0, 1.0 - (t - 0.42) / 0.28)
        env = attack * release
        noise = rnd.uniform(-1, 1)
        high = noise - prev * 0.82
        prev = noise
        out.append(high * env * 0.25)
    return out


def door(seconds=1.1):
    rnd = random.Random(37)
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        thud = math.sin(TAU * 58 * t) * math.exp(-t * 9) * 0.9
        sweep = 420 - 240 * min(1.0, t / 0.7)
        creak = math.sin(TAU * sweep * t + math.sin(t * 30) * 0.6)
        creak *= math.exp(-t * 4.5) * 0.12
        grit = rnd.uniform(-1, 1) * math.exp(-t * 22) * 0.18
        out.append((thud + creak + grit) * 0.85)
    return out


def bell(seconds=1.4):
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        attack = min(1.0, t / 0.006)
        partials = (
            math.sin(TAU * 1046.5 * t) * 0.5
            + math.sin(TAU * 1568 * t) * 0.3
            + math.sin(TAU * 2093 * t) * 0.16
            + math.sin(TAU * 3136 * t) * 0.07
        )
        out.append(partials * attack * math.exp(-t * 3.2) * 0.5)
    return out


def tense_bed(seconds=14.0):
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        pulse = 0.55 + 0.45 * math.sin(TAU * 0.22 * t) ** 2
        low = math.sin(TAU * 55 * t) * 0.5 + math.sin(TAU * 82.4 * t) * 0.32
        shimmer = math.sin(TAU * 164.8 * t) * 0.08 * (0.5 + 0.5 * math.sin(TAU * 0.11 * t))
        out.append((low + shimmer) * pulse * 0.16)
    return out


def warm_bed(seconds=14.0):
    notes = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63]
    step = 0.7
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        idx = int(t / step) % len(notes)
        local = t - int(t / step) * step
        freq = notes[idx]
        pluck = math.sin(TAU * freq * local) * math.exp(-local * 6.5) * 0.55
        pluck += math.sin(TAU * freq * 2 * local) * math.exp(-local * 11) * 0.14
        pad = (
            math.sin(TAU * 130.8 * t) * 0.12
            + math.sin(TAU * 196.0 * t) * 0.09
            + math.sin(TAU * 261.6 * t) * 0.07
        )
        out.append((pluck + pad) * 0.16)
    return out


def kick(seconds=0.7):
    """Episode 3 frame-0 leather strike + bass transient."""
    rnd = random.Random(101)
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        crack = rnd.uniform(-1, 1) * math.exp(-t * 55) * 0.45
        body = math.sin(TAU * 96 * t - t * 40) * math.exp(-t * 17) * 0.75
        bass = math.sin(TAU * 44 * t) * math.exp(-t * 9) * 0.55
        out.append((crack + body + bass) * 0.95)
    return out


def whoosh(seconds=0.8):
    """Episode 3 ball flight whoosh."""
    rnd = random.Random(137)
    prev = 0.0
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        env = math.sin(math.pi * min(1.0, t / seconds)) ** 1.4
        noise = rnd.uniform(-1, 1)
        cutoff = 0.16 + 0.62 * min(1.0, t / seconds)
        prev += cutoff * (noise - prev)
        out.append((noise - prev) * env * 0.6 + math.sin(TAU * 320 * t) * env * 0.06)
    return out


def net(seconds=0.9):
    """Episode 3 net ripple — snapping cords then a shimmering release."""
    rnd = random.Random(149)
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        snap = rnd.uniform(-1, 1) * math.exp(-t * 24) * 0.5
        shimmer = (
            math.sin(TAU * 2100 * t) * 0.22
            + math.sin(TAU * 3150 * t) * 0.14
            + math.sin(TAU * 525 * t) * 0.18
        )
        wobble = 0.6 + 0.4 * math.sin(TAU * 17 * t)
        out.append((snap + shimmer * wobble) * math.exp(-t * 5.2) * 0.85)
    return out


def crowd(seconds=3.0, intensity=0.5, seed=211):
    """Warm, low-passed stadium roar — no harsh white-noise static.

    Two one-pole low-pass stages roll off above ~2.7 kHz and ~1.0 kHz, a chest
    band at ~350 Hz keeps the mid-range warmth, and the raw noise is discarded.
    """
    rnd = random.Random(seed)
    out = []
    a_hi = 1.0 - math.exp(-TAU * 2700.0 / SR)
    a_warm = 1.0 - math.exp(-TAU * 1000.0 / SR)
    a_chest = 1.0 - math.exp(-TAU * 350.0 / SR)
    lp = 0.0
    warm = 0.0
    chest = 0.0
    for i in range(int(SR * seconds)):
        t = i / SR
        attack = min(1.0, t / 0.22)
        release = min(1.0, max(0.0, (seconds - t) / 0.65))
        swell = 0.55 + 0.45 * math.sin(TAU * 1.7 * t) ** 2
        noise = rnd.uniform(-1, 1)
        lp += a_hi * (noise - lp)
        warm += a_warm * (lp - warm)
        chest += a_chest * (lp - chest)
        body = warm * 0.9 + chest * 0.5 + lp * 0.18
        voices = (
            math.sin(TAU * 196 * t + math.sin(t * 7) * 0.7) * 0.1
            + math.sin(TAU * 293.7 * t + math.sin(t * 5) * 0.5) * 0.07
        )
        out.append((body * 0.62 + voices) * attack * release * swell * intensity)
    return out


def whistle(seconds=1.1):
    """Episode 3 referee final whistle."""
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        attack = min(1.0, t / 0.02)
        release = min(1.0, max(0.0, (seconds - t) / 0.2))
        trill = 1.0 + 0.18 * math.sin(TAU * 14 * t)
        tone = (
            math.sin(TAU * 2480 * t) * 0.5
            + math.sin(TAU * 3120 * t) * 0.32
            + math.sin(TAU * 2480 * 2 * t) * 0.12
        )
        out.append(tone * trill * attack * release * 0.75)
    return out


def office_bed(seconds=51.0):
    """Episode 4 low-tension indoor office drone / ambience (51s, ducked under voice)."""
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        pulse = 0.72 + 0.28 * math.sin(TAU * 0.17 * t) ** 2
        low = math.sin(TAU * 48.0 * t) * 0.5 + math.sin(TAU * 73.4 * t) * 0.3
        hum = math.sin(TAU * 100.0 * t) * 0.06
        air = math.sin(TAU * 196.0 * t) * 0.03 * (0.5 + 0.5 * math.sin(TAU * 0.08 * t))
        out.append((low + hum + air) * pulse * 0.12)
    return out


def bass_hit(seconds=1.6):
    """Episode 4 muted dramatic low bass hit on Karim's doorway line (e4_10)."""
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        env = math.exp(-t * 3.4)
        sub = math.sin(TAU * 41.2 * t - t * 6) * 0.9
        body = math.sin(TAU * 61.7 * t) * 0.5
        thud = math.sin(TAU * 92.0 * t) * math.exp(-t * 14) * 0.35
        out.append((sub + body + thud) * env * 0.7)
    return out


def pen_tap(seconds=0.35):
    """Episode 4 near-silent pen tap inside the deliberate dead-silence beat."""
    rnd = random.Random(307)
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        click = rnd.uniform(-1, 1) * math.exp(-t * 90) * 0.35
        body = math.sin(TAU * 820 * t) * math.exp(-t * 55) * 0.4
        out.append((click + body) * 0.5)
    return out


def match_bed(seconds=42.0):
    """Episode 3 low-energy match underscore (42s, ducked under voice)."""
    notes = [110.0, 130.81, 146.83, 130.81, 98.0, 110.0, 164.81, 146.83]
    step = 1.75
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        idx = int(t / step) % len(notes)
        local = t - int(t / step) * step
        pulse = 0.6 + 0.4 * math.sin(TAU * 1.05 * t) ** 2
        bass = math.sin(TAU * notes[idx] * t) * 0.34
        pad = math.sin(TAU * notes[idx] * 1.5 * local) * math.exp(-local * 0.9) * 0.16
        high = math.sin(TAU * notes[idx] * 4 * t) * 0.035 * pulse
        out.append((bass * pulse + pad + high) * 0.13)
    return out


def triumph_bed(seconds=4.0):
    """Episode 3 triumphant BGM swell into the cliffhanger cut."""
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        rise = min(1.0, t / 1.4) ** 1.6
        release = min(1.0, max(0.0, (seconds - t) / 0.7))
        chord = (
            math.sin(TAU * 261.63 * t) * 0.36
            + math.sin(TAU * 329.63 * t) * 0.3
            + math.sin(TAU * 392.0 * t) * 0.26
            + math.sin(TAU * 523.25 * t) * 0.2
        )
        low = math.sin(TAU * 65.41 * t) * 0.4
        shimmer = math.sin(TAU * 1046.5 * t) * 0.08 * rise
        out.append((chord + low + shimmer) * rise * release * 0.4)
    return out


def slide_tackle(seconds=0.85):
    """Episode 10 frame-0 transient: boot scrapes grass, then a solid thud."""
    rnd = random.Random(503)
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        scuff = rnd.uniform(-1, 1) * math.exp(-t * 9) * (0.25 + 0.75 * min(1.0, t / 0.06))
        scuff *= max(0.0, 1.0 - (t - 0.45) / 0.4)
        thud = math.sin(TAU * 82 * t - t * 26) * math.exp(-t * 16) * 0.8
        dirt = rnd.uniform(-1, 1) * math.exp(-t * 26) * 0.32
        out.append((thud + dirt + scuff * 0.5) * 0.9)
    return out


def footsteps(seconds=6.0, seed=509):
    """Episode 10 looping grass-footfall bed for Padang's relentless press.

    Irregular pairs (never a rigid march) so the loop feels like several
    players chasing loose balls rather than one metronome.
    """
    rnd = random.Random(seed)
    out = [0.0] * int(SR * seconds)
    at = 0.06
    side = 0
    while at < seconds - 0.16:
        start = int(at * SR)
        weight = 0.55 + 0.45 * rnd.random()
        for i in range(min(int(0.16 * SR), len(out) - start)):
            t = i / SR
            dirt = rnd.uniform(-1, 1) * math.exp(-t * 48) * 0.22
            body = math.sin(TAU * (96 + side * 14) * t) * math.exp(-t * 24) * 0.5
            out[start + i] += (body + dirt) * weight * (1 if side == 0 else -1) * 0.55
        side = 1 - side
        at += 0.27 + 0.13 * rnd.random()
    return out


def block(seconds=0.75):
    """Episode 10 grounded body/ball block — a dull thump, not a hero hit."""
    rnd = random.Random(521)
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        thump = math.sin(TAU * 68 * t - t * 12) * math.exp(-t * 19) * 0.72
        leather = math.sin(TAU * 168 * t) * math.exp(-t * 30) * 0.2
        grit = rnd.uniform(-1, 1) * math.exp(-t * 40) * 0.18
        out.append((thump + leather + grit) * 0.85)
    return out


def locker_tone(seconds=14.0):
    """Episode 10 post-match dressing-room room tone: low hum + distant chatter.

    Deliberately quiet and unmusical; the composition ducks it under e10_14
    and fades it out into the silent black end card.
    """
    rnd = random.Random(541)
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        hum = math.sin(TAU * 52 * t) * 0.16 + math.sin(TAU * 104 * t) * 0.04
        air = math.sin(TAU * 196 * t) * 0.02 * (0.5 + 0.5 * math.sin(TAU * 0.07 * t))
        murmur = rnd.uniform(-1, 1) * 0.012 * (0.6 + 0.4 * math.sin(TAU * 0.23 * t) ** 2)
        out.append((hum + air + murmur) * 0.34)
    return out


def locker_thud(seconds=0.9):
    """Episode 11 frame-0 transient: locker door slams, latch rattles."""
    rnd = random.Random(601)
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        body = math.sin(TAU * 64 * t - t * 18) * math.exp(-t * 15) * 0.85
        metal = rnd.uniform(-1, 1) * math.exp(-t * 55) * 0.28
        ring = math.sin(TAU * 430 * t) * math.exp(-t * 26) * 0.12
        out.append((body + metal + ring) * 0.9)
    return out


def marker_tap(seconds=0.5):
    """Episode 11 whiteboard marker taps twice on the right-flank diagram."""
    rnd = random.Random(613)
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        sample = 0.0
        for at in (0.0, 0.17):
            local = t - at
            if local < 0:
                continue
            click = rnd.uniform(-1, 1) * math.exp(-local * 130) * 0.3
            tick = math.sin(TAU * 1150 * local) * math.exp(-local * 90) * 0.45
            sample += click + tick
        out.append(sample * 0.8)
    return out


def cloth_rustle(seconds=0.55):
    """Episode 11 arm-gesture foley: high-passed cloth movement."""
    rnd = random.Random(617)
    prev = 0.0
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        env = math.sin(math.pi * min(1.0, t / seconds)) ** 1.2
        noise = rnd.uniform(-1, 1)
        high = noise - prev * 0.86
        prev = noise
        out.append(high * env * 0.35)
    return out


def bench_shift(seconds=0.8):
    """Episode 11: Rizal steps in and a teammate shifts on the bench."""
    rnd = random.Random(631)
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        scrape = rnd.uniform(-1, 1) * math.exp(-t * 9) * 0.22
        wood = math.sin(TAU * 118 * t) * math.exp(-t * 19) * 0.4
        step = math.sin(TAU * 88 * max(0.0, t - 0.24)) * math.exp(-max(0.0, t - 0.24) * 28) * 0.32
        out.append((wood + scrape + step) * 0.8)
    return out


def impact_hit(seconds=1.5):
    """Episode 11: sharp percussive hit resolving the tension into the title card."""
    rnd = random.Random(647)
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        crack = rnd.uniform(-1, 1) * math.exp(-t * 42) * 0.4
        sub = math.sin(TAU * 46 * t - t * 10) * math.exp(-t * 5) * 0.8
        body = math.sin(TAU * 92 * t) * math.exp(-t * 12) * 0.35
        out.append((sub + body + crack) * 0.85)
    return out


def tension_pulse(seconds=14.0):
    """Episode 11 minimalist low synth pulse + heartbeat under the confrontation."""
    out = []
    for i in range(int(SR * seconds)):
        t = i / SR
        phase = (t % 1.2) / 1.2
        beat = math.exp(-phase * 16) + 0.55 * math.exp(-((phase - 0.28) % 1) * 16)
        bass = math.sin(TAU * 55 * t) * 0.5 + math.sin(TAU * 82.4 * t) * 0.3
        air = math.sin(TAU * 164.8 * t) * 0.06 * (0.5 + 0.5 * math.sin(TAU * 0.11 * t))
        out.append((bass * 0.5 + air + beat * 0.22) * 0.42)
    return out


def main():
    write_wav(SFX_DIR / "stamp.wav", stamp())
    write_wav(SFX_DIR / "paper.wav", paper())
    write_wav(SFX_DIR / "door.wav", door())
    write_wav(SFX_DIR / "bell.wav", bell())
    write_wav(BGM_DIR / "tense.wav", tense_bed())
    write_wav(BGM_DIR / "warm.wav", warm_bed())

    # Episode 3 — goal impacts, crowd escalations, referee whistle and beds.
    write_wav(SFX_DIR / "kick.wav", kick())
    write_wav(SFX_DIR / "whoosh.wav", whoosh())
    write_wav(SFX_DIR / "net.wav", net())
    write_wav(SFX_DIR / "crowd-small.wav", crowd(2.2, 0.42, 211))
    write_wav(SFX_DIR / "crowd-medium.wav", crowd(2.8, 0.62, 223))
    write_wav(SFX_DIR / "crowd-big.wav", crowd(3.6, 0.9, 239))
    write_wav(SFX_DIR / "whistle.wav", whistle())
    write_wav(BGM_DIR / "match.wav", match_bed())
    write_wav(BGM_DIR / "triumph.wav", triumph_bed())

    # Episode 4 — office drone/ambience, paper slide (reused), pen tap and the
    # muted low bass hit on e4_10. Room tone dips to zero across the 1.3s pause
    # via <Audio volume> automation in Episode4Composition.jsx.
    write_wav(BGM_DIR / "office.wav", office_bed())
    write_wav(SFX_DIR / "bass-hit.wav", bass_hit())
    write_wav(SFX_DIR / "pen-tap.wav", pen_tap())

    # Episode 10 — frame-0 slide tackle, looping press footfalls, the grounded
    # Azam interception block and a ducked post-match dressing-room room tone.
    # Additive: none of the Episode 1-9 beds above are modified.
    write_wav(SFX_DIR / "slide.wav", slide_tackle())
    write_wav(SFX_DIR / "footsteps.wav", footsteps())
    write_wav(SFX_DIR / "block.wav", block())
    write_wav(BGM_DIR / "locker-room.wav", locker_tone())

    # Episode 11 — bottle-episode foley, frame-0 transient, tension underscore
    # and the percussive resolution into the black title card. Additive: the
    # Episode 1-10 beds above keep their deterministic content.
    write_wav(SFX_DIR / "locker-thud.wav", locker_thud())
    write_wav(SFX_DIR / "marker-tap.wav", marker_tap())
    write_wav(SFX_DIR / "cloth-rustle.wav", cloth_rustle())
    write_wav(SFX_DIR / "bench-shift.wav", bench_shift())
    write_wav(SFX_DIR / "impact-hit.wav", impact_hit())
    write_wav(BGM_DIR / "tension-pulse.wav", tension_pulse())
    print("Wrote SFX and BGM beds to public/audio/sfx and public/audio/bgm")


if __name__ == "__main__":
    main()
