import csv, sys
from pathlib import Path

def stamp(t):
    return f"{t//360000}:{t//6000%60:02}:{t//100%60:02}.{t%100:02}"

header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Main,Segoe UI Black,88,&H00FFFFFF,&H00FFFFFF,&H0008070B,&H70000000,0,0,0,0,100,100,0,0,1,8,5,5,75,75,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
src,dst=sys.argv[1:]
events=[]
prev=0
with open(src,encoding="utf-8-sig",newline="") as stream:
    for n,row in enumerate(csv.DictReader(stream),2):
        a,b=[round(float(row[key])*100) for key in ("start","end")]
        words=" ".join(row["text"].split())
        if not prev<=a<b or not words or any(c in words for c in "{}\\"):
            raise ValueError(f"Periksa waktu atau teks baris {n}")
        prev=b
        tag=r"{\pos(540,1410)\fscx94\fscy94\t(0,75,\fscx100\fscy100)}"
        events.append(f"Dialogue: 0,{stamp(a)},{stamp(b)},Main,,0,0,0,,{tag}{words}")
if not events:
    raise ValueError("CSV kosong")
with Path(dst).open("x",encoding="utf-8-sig") as out:
    out.write(header+"\n".join(events)+"\n")
