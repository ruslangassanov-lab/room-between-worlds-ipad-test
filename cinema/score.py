"""Original, sample-free film score for The Ninth. Python 3 + NumPy.

Run python3 cinema/score.py [output-directory] from any working directory.
The two stereo 48 kHz PCM cues include effects, room returns and fades.
"""
from pathlib import Path
import math
import sys
import wave

import numpy as np

SR = 48000
TAU = math.tau
TABLE = 4096
DEFAULT = Path.home() / "work" / "quay-qa" / "film"


def hz(key):
    return 440 * 2 ** ((key - 69) / 12)


def seconds(duration):
    return np.arange(round(duration * SR)) / SR


def ease(x):
    x = np.clip(x, 0, 1)
    return x*x*(3 - 2*x)


def env(t, rise, fall):
    return ease(t/rise) * ease((t[-1]-t)/fall)


def sine(freq, t):
    return np.sin(TAU*freq*t)


def noise(rng, n, low, high, slope=2):
    """Spectral noise, unity RMS. The two skirts also damp resonant tails."""
    size = 1 << (n - 1).bit_length()
    f = np.fft.rfftfreq(size, 1/SR)
    mag = (1 + (f/high)**(2*slope))**-.5
    mag *= (1 + (low / (1 + f))**(2*slope))**-.5
    z = np.fft.rfft(rng.standard_normal(size))
    y = np.fft.irfft(z*mag)[:n]
    return y / max(1e-10, y.std())


def spectrum(kind, frequency, rng):
    """A pair of soft and bright wavetables. Harmonics stay below 16 kHz."""
    k = np.arange(1, min(100, int(16000/frequency)) + 1)
    f = k * frequency
    def peak(center, width):
        return np.exp(-.5*((f-center)/width)**2)

    if kind == "bow":
        a = (1.1 + .6*peak(470, 160) + 2.2*peak(2600, 690)) / k**1.19
        a *= rng.uniform(.73, 1.14, len(k))
        phase = rng.uniform(-1.5, 1.5, len(k))
    elif kind == "horn":
        a = (.53 + 1.21*peak(520, 335) + .62*peak(1130, 392)) / k**.87
        a *= 1/(1+(f/2440)**3)
        phase = .21*k + .56*np.sin(.9*k)
    else:
        # Rounded "ah" with three formants. Give every singer a different tract.
        shift = rng.uniform(.9, 1.11)
        a = (.57 + 3.9*peak(745*shift, 117) + 3.4*peak(1160*shift, 143)
             + 2.6*peak(2720*shift, 202)) / k**1.45
        phase = .09*k - .41*np.sin(k)
    a = a * np.exp(1j*phase) / np.linalg.norm(a)
    shade = .24 + .76/np.sqrt(1+(f/(480 if kind == "horn" else 980))**3)
    def table(weights):
        spec = np.zeros(TABLE//2+1, dtype=complex)
        spec[k] = weights * (-1j * TABLE / math.sqrt(2))
        return np.fft.irfft(spec)
    return table(a*shade), table(a*(1-shade))


class Cue:
    def __init__(self, length, seed):
        self.rng = np.random.default_rng(seed)
        self.dry = np.zeros((length*SR, 2))
        self.send = np.zeros_like(self.dry)

    def put(self, at, x, gain, pan=0, wet=.35):
        start = round(at * SR)
        stop = min(start + len(x), len(self.dry))
        if start >= stop:
            return
        x = x[:stop-start]*gain
        p = np.clip(pan[:len(x)] if np.ndim(pan) else pan, -.98, .98)
        for channel, scale in enumerate((np.sqrt(1-p), np.sqrt(1+p))):
            y = x * scale
            self.dry[start:stop,channel] += y
            self.send[start:stop,channel] += wet*y

    def section(self, at, length, kind, pitches, gain, rise, pan=0, swell=.28):
        """One desk per pitch. Each player owns pitch drift, vibrato and bowing."""
        count = {"bow": 5, "horn": 3, "choir": 5}[kind]
        spread = {"bow": 8, "horn": 5, "choir": 12}[kind]
        rand = self.rng.uniform
        for key in pitches:
            base = hz(key)
            for i in range(count):
                t = seconds(length*rand(.982, 1.035))
                a = rise*rand(.87, 1.15)
                attack = ease(t/a)
                release = ease((t[-1]-t)/min(length*.38, .31))
                dyn = (1-swell+swell*ease(t/length)) * (.96+.04*sine(rand(1.4,2.1),t))
                vib = rand(2,7) if kind == "horn" else rand(8,21)
                cents = (rand(-spread, spread) + rand(2,6)*sine(rand(.57,1.37),t)
                         + vib*sine(rand(4.5,6.1),t)*ease(t/.23)
                         - rand(11,39)*np.exp(-3.7*t/a))
                # Integrated phase avoids discontinuities during bends and vibrato.
                pos = np.cumsum(2**(cents/1200)) * (base*TABLE/SR) + rand(0,TABLE)
                lo = pos.astype(np.int32)
                frac = pos-lo
                lo &= TABLE-1
                hi = (lo+1) & (TABLE-1)
                soft, bright = spectrum(kind,base,self.rng)
                y = soft[lo]*(1-frac) + soft[hi]*frac
                edge = bright[lo]*(1-frac) + bright[hi]*frac
                y += edge * dyn * attack * (.72 if kind != "choir" else .45)
                y *= dyn * attack * release
                self.put(at+rand(.001, .026), y, gain/math.sqrt(count),
                         pan+(i/(count-1)-.5)*.51+rand(-.09,.09),
                         .62 if kind == "choir" else .39)
            if kind == "bow":
                self.wind(at, length, gain*.042, 840, 4350, rise, pan)

    def wind(self, at, length, gain, low, high, rise, pan=0, travel=0):
        t = seconds(length)
        x = noise(self.rng,len(t),low,high)
        x *= env(t,rise,max(.014,length-rise))
        self.put(at,x,gain,pan+travel*(t/length-.5) if travel else pan,.23)

    def hit(self, at, length, key, gain, kind, pan=0):
        """Bell modes and membrane resonances are intentionally inharmonic."""
        modes = {
            "chime": [(.5,.31,.36),(1,.81,.35),(1.004,.26,.23),(1.19,.25,.19),
                      (1.51,.19,.26),(2.01,.31,.17),(2.73,.14,.12),(4.1,.07,.07)],
            "glass": [(1,.94,.24),(1.002,.21,.23),(2.01,.21,.14),(5.4,.11,.08)],
            "drum": [(1,.88,.25),(1.5,.57,.17),(1.98,.33,.13),(2.45,.17,.1),(3,.08,.08)],
            "rail": [(1,.78,.13),(1.73,.69,.15),(2.7,.28,.091),(4.29,.17,.08),(7.13,.14,.063)],
        }[kind]
        t = seconds(length)
        x = np.zeros_like(t)
        for mul, level, ring in modes:
            if hz(key)*mul < 18000:
                p = t + (.019 if kind == "drum" else .0002)*(1-np.exp(-43*t))
                x += sine(hz(key)*mul,p) * level * np.exp(-t/(length*ring))
        rise = .008 if kind in ("drum","chime") else .0012
        x *= env(t,rise,length*.22)
        self.put(at,x,gain,pan,.59 if kind in ("glass","chime") else .29)
        if kind in ("drum","rail"):
            self.wind(at, min(length*.6,.103), gain*.27, 170,
                      1450 if kind == "drum" else 5100,.0013,pan)

    def boom(self, at, key, level):
        self.hit(at, 1.49,key,level,"drum")
        self.wind(at,.56,.29*level,49,203,.017)
        self.wind(at,.68,.054*level,1600,9700,.012,.31)
        self.wind(at,.84,.042*level,3200,8100,.013,-.32)

    def arc(self, at, step, notes, level):
        for j,key in enumerate(notes):
            self.hit(at+step*j,1.48,key,level*(1-.39*j/len(notes)),"glass",
                     -.58+1.16*j/len(notes))

    def whistle(self, at, duration):
        t = seconds(duration)
        bend = (1-.081*np.exp(-14*t) + .0036*sine(5.1,t)
                - .081*ease((t-duration*.48)/(.47*duration)))
        for key,level,pan in [(69,.085,-.16),(74,.114,.09),(78,.057,.25)]:
            p = TAU*hz(key)*np.cumsum(bend)/SR
            y = np.sin(p)+.21*np.sin(2.006*p)+.067*np.sin(3*p)
            y *= env(t,.145,.55)*(.92+.08*sine(3.2,t))
            self.put(at,y,level,pan-.28*t/duration,.61)
        self.wind(at,duration,.033,890,3530,.18)

    def orchestra(self, at, length, bass, chord, strength=1):
        self.section(at,length,"bow",[bass,bass+12],.069*strength,.114,-.13)
        self.section(at,length,"bow",chord,.052*strength,.179,.31)
        self.section(at,length,"choir",chord,.057*strength,.26,-.21)
        self.section(at,length,"horn",[bass+12,chord[0]],.056*strength,.115,.15)

    def lead(self, line):
        # The D–A–B call from the bedroom music box, now in octaves.
        for at, length, key in line:
            self.section(at,length,"horn",[key-12],.118,min(length*.24,.106),-.11,-.08)
            self.section(at,length,"bow",[key],.074,min(length*.21,.119),-.41,-.09)

    def master(self, path, tail):
        # Shared stereo concert hall: early side-wall reflections, then a
        # decorrelated low-mid tail and a shorter return above 2 kHz.
        x = self.dry
        t = seconds(2.91)
        size = 1 << (len(x)+len(t)-1).bit_length()
        for c in range(2):
            ir = (noise(self.rng,len(t),125,2410)*np.exp(-t*2.88)
                  + .51*noise(self.rng,len(t),530,7400)*np.exp(-t*5.7))
            ir *= ease((t-.027)/.068)
            ir *= .76 / np.linalg.norm(ir)
            for delay,level in ((.026,.31),(.039,-.24),(.054,.18),(.083,.136)):
                ir[round(SR*(delay+c*.003))] += level
            send = .67*self.send[:,c] + .33*self.send[:,1-c]
            x[:,c] += np.fft.irfft(np.fft.rfft(send,size)*np.fft.rfft(ir,size),size)[:len(x)]
        # Slow stereo gain reduction; retain the attacks and the quiet opening.
        full = seconds(len(x)/SR)
        rms = np.sqrt(np.mean(x.reshape(-1,480,2)**2,axis=(1,2)))
        win = np.hanning(35)
        loud = np.convolve(rms,win/win.sum(),mode="same")
        compression = (1+(loud/.18)**3)**(-.145)
        x *= np.interp(full,np.arange(len(rms))*.01+.005,compression)[:,None]
        x = np.tanh(x*1.14)
        x *= env(full,.015,tail)[:,None]
        x *= 10**(-2.2/20) / np.max(np.abs(x))
        # TPDF dither before the sole conversion to integer PCM.
        pcm = np.rint(x*32767 + self.rng.random(x.shape) - self.rng.random(x.shape))
        pcm[0] = pcm[-1] = 0
        assert np.isfinite(pcm).all() and np.abs(pcm).max() < 32767
        with wave.open(str(path),"wb") as w:
            w.setparams((2,2,SR,len(x),"NONE","not compressed"))
            w.writeframes(pcm.astype("<i2").tobytes())


def clock():
    c = Cue(8, 2359)
    # A distant B minor, with the escapement on opposite sides of the listener.
    c.wind(0,3.54,.021,92,453,2.37,-.31)
    c.wind(0,3.1,.012,1160,3380,1.94,.39)
    c.section(0,3.18,"bow",[35,42,50],.066,2.02,-.04,.8)
    c.section(.28,2.85,"choir",[62,66],.048,1.26,.2,.79)
    for i in range(5):
        side = 1 if i%2 else -1
        at = .14+i*.5
        c.hit(at,.166,68+side*3,.11+.018*i,"rail",side*.55)
        c.hit(at+.03,.099,82,.046,"rail",side*.52)
    c.arc(.34,.58,[74,81,83],.078)
    c.wind(1.63,1.21,.062,310,1390,.91,-.1,1.16)
    # Ratchet closes on frame 2.6; faster teeth roll across the brass axle.
    c.boom(2.6,35,.328)
    c.hit(2.6,.64,48,.409,"rail",-.19)
    c.hit(2.674,.41,60,.225,"rail",.29)
    c.section(2.6,1.6,"horn",[43,50,59],.075,.18,.1)
    c.section(2.61,1.62,"bow",[62,66,71],.056,.29,-.37)
    for j in range(19):
        at = 2.78+.153*j-.0022*j*j
        c.hit(at,.147,58+3*(j%3),.085 if j%4 else .18,"rail",.71-j*.076)
    c.section(3.81,1.64,"bow",[45,52,59,64,67],.075,.77,.32,.6)
    c.section(3.87,1.55,"horn",[45,52,61],.07,.75,-.34,.73)
    c.section(4.02,1.39,"choir",[64,69,76],.064,.69,.04,.64)
    for j,key in enumerate([45,52,57,61,64,69,73,76]):
        c.hit(4.03+j*.16,.493,key,.115,"glass",-.46+j*.14)
    c.wind(4.12,1.36,.087,227,2837,1.14,0,-1.34)
    c.wind(4.40,1.19,.039,2110,9750,.94,-.02,1.01)
    # The dial opens on D major. Bell, choir and horns land together.
    c.hit(5.4,3.45,62,.339,"chime")
    c.hit(5.412,3.1,74,.108,"chime",-.33)
    c.boom(5.4,38,.397)
    c.orchestra(5.4,2.42,38,[57,62,66],1.33)
    c.lead([(5.40,.74,74),(6.046,.39,81),(6.37,.64,83),(6.939,.43,81)])
    c.arc(6.32,.128,[66,69,74,78,81,86,90],.112)
    c.wind(6.52,.99,.094,344,4480,.815,.18,1.22)
    c.boom(7.35,38,.41)
    c.hit(7.35,1.38,86,.19,"chime",.15)
    c.wind(7.35,.61,.073,1839,9890,.028,-.05,-1.31)
    c.arc(7.35,.051,[74,81,86,90,93],.139)
    return c


def crossing():
    c = Cue(10,9)
    c.section(0,2.48,"bow",[35,42,50],.065,.6,-.22,.58)
    c.section(.62,1.81,"horn",[45,52,57,61],.057,.86,.27,.68)
    c.wind(0,2.61,.062,54,170,1.76)
    # Two axles, passing with a small pitch drop. Sparks panned away from camera.
    for j in range(6):
        at = .04+.425*j-.007*j*j
        p = -.61+.23*j
        c.hit(at,.27,44-j,.226,"rail",p)
        c.hit(at+.117,.24,47-j,.171,"rail",p+.14)
        c.hit(at,.43,35,.163,"drum")
        c.wind(at+.04,.358,.048,298,1800,.049,p)
    for at in (.247,1.067,1.893):
        c.wind(at,.49,.032,2400,11000,.041,-.38,-1.04)
        for _ in range(15):
            c.wind(at+c.rng.uniform(0,.29),.032,.053,3900,11300,.0015,c.rng.uniform(-.86,.42))
    c.wind(1.41,1.23,.093,342,2740,.94,.01,1.85)
    # The viaduct. Two broad bars in 6/8 before the camera reaches the cab.
    c.boom(2.40,38,.425)
    c.orchestra(2.40,2.24,38,[57,62,66],1.17)
    c.orchestra(4.50,1.21,43,[55,59,62],1.08)
    c.orchestra(5.55,1.16,45,[57,61,64],1.15)
    c.lead([(2.40,.779,74),(3.10,.425,81),(3.45,.735,83),(4.15,.42,81),
            (4.50,.77,79),(5.20,.438,74),(5.55,.717,76),(6.20,.453,73)])
    for i,key in enumerate([38,45,50,38,45,50,43,50,55,45,52,57]):
        at = 2.40+.35*i
        c.section(at,.371,"bow",[key,key+12],.073,.053,.18,-.34)
        if i%3==0:
            c.hit(at,.795,key,.226,"drum",-.15)
        c.hit(at+.132,.223,51,.051,"rail",.37)
    c.wind(2.40,4.4,.034,470,2350,1.75,-.14,-1.28)
    c.wind(5.62,1.2,.09,351,3582,.94,.05,1.67)
    # Close to the headlight: a half beat of breath, then a split thunderclap.
    c.hit(6.60,.91,38,.313,"drum")
    c.hit(6.60,.462,49,.199,"rail",-.41)
    c.wind(6.61,2.91,.083,277,979,.87,.19,-1.38)
    c.wind(6.61,1.17,.055,1128,5275,.68,-.08,1.35)
    c.section(6.61,.853,"choir",[59,64,69],.048,.33,-.19)
    for at,pan in [(7.40,.13),(7.434,-.53),(7.512,.66)]:
        c.wind(at,.215,.119,184,5400,.002,pan)
        c.wind(at,.491,.127,90,380,.012,pan)
    c.boom(7.40,38,.52)
    c.wind(7.42,1.81,.099,39,131,.117,-.22)
    c.whistle(7.57,1.98)
    c.orchestra(7.48,2.39,38,[57,62,66],1.23)
    c.section(7.59,2.06,"bow",[74,81],.064,.36,-.28)
    c.arc(7.84,.177,[62,69,74,78,81,86,90],.129)
    c.wind(8.13,1.8,.044,514,3455,.32,-.09,1.45)
    return c


if __name__ == "__main__":
    folder = Path(sys.argv[1]) if len(sys.argv)>1 else DEFAULT
    folder.mkdir(parents=True,exist_ok=True)
    for build, tail in ((clock,.44), (crossing,.71)):
        output = folder / (build.__name__+".wav")
        build().master(output,tail)
        with wave.open(str(output),"rb") as wav:
            samples = np.frombuffer(wav.readframes(wav.getnframes()),dtype="<i2")
            peak = 20*math.log10(np.max(np.abs(samples))/32768)
            print(output, wav.getnframes(), "frames", wav.getnchannels(), "ch",
                  wav.getframerate(), "Hz", round(peak,2), "dBFS", flush=True)
