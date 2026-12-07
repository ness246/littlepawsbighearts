"""Film için ses kanalı: sitedeki ninni melodisi + sahne efektleri (pop, geçiş, zil, başarı).
Tamamen kodla üretilir (telifsiz).

Kullanım: python3 tools/film_audio.py cues.json cikti.wav
cues.json: {"duration": 25, "cues": [{"t": 1.2, "s": "pop"}, ...]}
"""
import json
import sys
import wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)


def env(n, attack, release):
    e = np.ones(n)
    a = max(1, int(attack * SR))
    e[:a] = np.linspace(0, 1, a)
    e *= np.exp(-np.linspace(0, release, n))
    return e


def tri(freq, n):
    t = np.arange(n) / SR
    if np.ndim(freq):
        ph = np.cumsum(freq) / SR
    else:
        ph = freq * t
    return 2 * np.abs(2 * (ph % 1) - 1) - 1


def sine(freq, n):
    if np.ndim(freq):
        return np.sin(2 * np.pi * np.cumsum(freq) / SR)
    return np.sin(2 * np.pi * freq * np.arange(n) / SR)


def add(buf, t, sig, vol):
    i = int(t * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * vol


def midi(n):
    return 440 * 2 ** ((n - 69) / 12)


# Sitedeki melodi (nota, uzunluk sekizlik cinsinden)
MELODY = [(67, 1), (69, 1), (72, 2), (69, 1), (67, 1), (64, 2), (67, 1), (64, 1), (62, 1), (64, 1), (67, 4),
          (69, 1), (72, 1), (74, 2), (72, 1), (69, 1), (67, 2), (64, 1), (62, 1), (60, 1), (62, 1), (60, 4)]
BASS = [48, 43, 45, 43]
SPB = 60 / 96  # saniye / vuruş


def music(dur):
    buf = np.zeros(int(dur * SR) + SR)
    t, beat, i = 0.15, 0, 0
    while t < dur:
        note, ln = MELODY[i % len(MELODY)]
        d = ln * SPB * 0.5
        n = int(d * 0.95 * SR)
        add(buf, t, tri(midi(note), n) * env(n, 0.012, 3.5), 0.16)
        add(buf, t, sine(midi(note + 12), n) * env(n, 0.01, 6), 0.03)
        if beat % 4 == 0:
            nb = int(SPB * 1.8 * SR)
            add(buf, t, sine(midi(BASS[(beat // 4) % len(BASS)]), nb) * env(nb, 0.02, 3), 0.2)
        beat += ln
        t += d
        i += 1
    return buf


def sfx(kind):
    if kind == "pop":
        n = int(0.14 * SR)
        f = np.linspace(520, 980, n)
        return sine(f, n) * env(n, 0.004, 9), 0.32
    if kind == "whoosh":
        n = int(0.4 * SR)
        x = rng.standard_normal(n)
        k = np.linspace(40, 6, n).astype(int)  # kayan alçak geçiren süzgeç
        c = np.cumsum(np.insert(x, 0, 0))
        y = np.array([(c[i + 1] - c[max(0, i + 1 - k[i])]) / k[i] for i in range(n)])
        e = np.sin(np.linspace(0, np.pi, n)) ** 2
        return y * e, 0.22
    if kind == "chime":
        n = int(0.5 * SR)
        s = sine(1318.5, n) * env(n, 0.003, 7)
        s2 = np.zeros(n)
        k = int(0.08 * SR)
        s2[k:] = sine(1568, n - k) * env(n - k, 0.003, 7)
        return s + s2, 0.13
    if kind == "success":
        n = int(1.0 * SR)
        out = np.zeros(n)
        for j, f in enumerate([523.25, 659.25, 783.99, 1046.5]):
            k = int(j * 0.09 * SR)
            m = int(0.35 * SR)
            out[k:k + m] += tri(f, m) * env(m, 0.005, 5)
        return out, 0.22
    return None, 0


def main():
    cfg = json.load(open(sys.argv[1]))
    dur = cfg["duration"]
    buf = music(dur)
    for c in cfg["cues"]:
        sig, vol = sfx(c["s"])
        if sig is not None:
            add(buf, c["t"], sig, vol)
    buf = buf[: int(dur * SR)]
    # giriş/çıkış yumuşatma
    fi, fo = int(0.4 * SR), int(1.6 * SR)
    buf[:fi] *= np.linspace(0, 1, fi)
    buf[-fo:] *= np.linspace(1, 0, fo)
    buf = buf / max(1e-6, np.abs(buf).max()) * 0.85
    pcm = (np.stack([buf, buf], axis=1) * 32767).astype(np.int16)
    with wave.open(sys.argv[2], "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


if __name__ == "__main__":
    main()
