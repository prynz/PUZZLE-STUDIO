#!/usr/bin/env python3
"""Renders the app's short, soft UI sounds (dev tool, not shipped).

All sounds are synthesised here – no samples, no licences, no network. They are
deliberately quiet (peak about -12 dBFS), start with a soft attack (no clicks) and use
a warm marimba-like tone: a sine plus a faint, fast-decaying 4th partial.

Usage: python3 scripts/sounds/make-sounds.py   (needs numpy)
Writes apps/mobile/assets/sounds/<name>.wav (mono, 44.1 kHz, 16 bit).
"""

from pathlib import Path
import wave

import numpy as np

RATE = 44100
PEAK = 0.25  # about -12 dBFS: gentle next to the system volume
OUT = Path(__file__).resolve().parents[2] / "apps" / "mobile" / "assets" / "sounds"

# pentatonic-friendly pitches (Hz)
C5, E5, G5, A5, C6, E6, G6 = 523.25, 659.25, 783.99, 880.0, 1046.5, 1318.5, 1568.0
E4, G4 = 329.63, 392.0


def t(seconds: float) -> np.ndarray:
    return np.arange(int(RATE * seconds)) / RATE


def envelope(n: int, attack: float, decay: float) -> np.ndarray:
    x = np.arange(n) / RATE
    a = np.clip(x / attack, 0, 1)
    a = 0.5 - 0.5 * np.cos(np.pi * a)  # raised-cosine attack, no click
    return a * np.exp(-x / decay)


def mallet(freq: float, length: float, decay: float) -> np.ndarray:
    """Warm marimba-like note."""
    x = t(length)
    body = np.sin(2 * np.pi * freq * x) * envelope(len(x), 0.006, decay)
    shine = 0.25 * np.sin(2 * np.pi * freq * 4 * x) * envelope(len(x), 0.003, decay / 6)
    return body + shine


def glide(f0: float, f1: float, length: float, decay: float) -> np.ndarray:
    """Soft sine whose pitch slides from f0 to f1."""
    x = t(length)
    freq = f0 * (f1 / f0) ** (x / length)
    phase = 2 * np.pi * np.cumsum(freq) / RATE
    return np.sin(phase) * envelope(len(x), 0.008, decay)


def place(total: float, notes: list[tuple[float, np.ndarray]]) -> np.ndarray:
    out = np.zeros(int(RATE * total))
    for start, sig in notes:
        i = int(RATE * start)
        j = min(len(out), i + len(sig))
        out[i:j] += sig[: j - i]
    return out


def finish(sig: np.ndarray) -> np.ndarray:
    fade = min(len(sig), int(RATE * 0.03))
    sig = sig.copy()
    sig[-fade:] *= np.linspace(1, 0, fade)  # always end in silence
    return sig / np.max(np.abs(sig)) * PEAK


SOUNDS = {
    # sticker lifted from the tray: tiny rising "plip"
    "lift": glide(G5, C6, 0.12, 0.05),
    # sticker falls back to the tray: the same, falling
    "back": glide(C6, G5, 0.14, 0.06),
    # sticker sticks in its silhouette: soft two-note chime
    "stick": place(0.6, [(0.0, mallet(C6, 0.5, 0.16)), (0.07, mallet(E6, 0.5, 0.18))]),
    # wrong silhouette: calm, friendly low "boo-boop" – no buzzer
    "wrong": place(0.42, [(0.0, mallet(G4, 0.3, 0.09)), (0.13, mallet(E4, 0.3, 0.1))]),
    # page is full and comes alive: gentle rising arpeggio with a little sparkle
    "full": place(
        1.6,
        [
            (0.00, mallet(C5, 0.8, 0.25)),
            (0.12, mallet(E5, 0.8, 0.25)),
            (0.24, mallet(G5, 0.8, 0.25)),
            (0.36, mallet(C6, 1.0, 0.35)),
            (0.50, 0.5 * mallet(E6, 0.8, 0.2)),
            (0.58, 0.4 * mallet(G6, 0.8, 0.2)),
            (0.66, 0.3 * mallet(C6 * 2, 0.8, 0.18)),
        ],
    ),
    # puzzle piece clicks into place: short wooden "tock" with a tiny bright ring
    "snap": place(0.32, [(0.0, mallet(G5, 0.25, 0.045)), (0.035, 0.45 * mallet(G6, 0.28, 0.07))]),
    # sticker stamped on the free page: soft "pop"
    "pop": glide(A5, E5, 0.1, 0.035),
}


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, sig in SOUNDS.items():
        pcm = (finish(sig) * 32767).astype("<i2")
        with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(RATE)
            w.writeframes(pcm.tobytes())
        print(f"{name}.wav  {len(pcm) / RATE:.2f}s")


if __name__ == "__main__":
    main()
