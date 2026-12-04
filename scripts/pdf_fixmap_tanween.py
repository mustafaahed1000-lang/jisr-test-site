#!/usr/bin/env python3
"""Generic: add ToUnicode entries for glyph codes that appear inside /ActualText spans
but have no (or only a conflicting/ nonmatching) mapping. Only single-byte-code simple fonts.
Safe rules: only map when the span has exactly one unmapped code and the ActualText has exactly
one codepoint more than the mapped codes' decode (mark-only gap); skip on conflict."""
import sys,re,pypdf
from pypdf.generic import NameObject,DecodedStreamObject
src,dst=sys.argv[1:3]
r=pypdf.PdfReader(src); w=pypdf.PdfWriter(clone_from=r)
def parse(d):
    m={}
    for a,b in re.findall(r'<([0-9A-Fa-f]{2})>\s*<([0-9A-Fa-f]+)>',d):
        if a.upper()=="00" and b.upper()=="FF": continue
        m[a.upper()]=bytes.fromhex(b).decode("utf-16-be")
    return m
rep=[]
for pi,pg in enumerate(w.pages):
    c=pg.get_contents().get_data()
    fonts=pg["/Resources"]["/Font"]
    cmaps={}
    for n,f in fonts.items():
        f=f.get_object()
        if "/ToUnicode" in f: cmaps[n]=(f,parse(f["/ToUnicode"].get_object().get_data().decode("latin1")))
    add={}
    for m in re.finditer(rb'/ActualText<([0-9A-Fa-f]+)>>>\s*BDC(.*?)EMC',c,re.S):
        at=bytes.fromhex(m.group(1).decode()).decode("utf-16-be").lstrip("\ufeff")
        body=m.group(2); fn=None; seq=[]
        for t in re.finditer(rb'/(F\d+) [\d.]+ Tf|<([0-9A-Fa-f]{2})>\s*Tj',body):
            if t.group(1): fn="/"+t.group(1).decode()
            else: seq.append((fn,t.group(2).decode().upper()))
        un=[(f,k) for f,k in seq if f in cmaps and k not in cmaps[f][1]]
        known="".join(cmaps[f][1].get(k,"") for f,k in seq if f in cmaps)
        marks=[ch for ch in at if 0x64B<=ord(ch)<=0x65F]
        if len(un)==1 and len(marks)==1 and at.replace(marks[0],"")==known:
            f,k=un[0]; key=(f,k)
            if key in add and add[key]!=marks[0]: add[key]=None; rep.append(f"p{pi} CONFLICT {key}")
            else: add.setdefault(key,marks[0])
    for (f,k),ch in add.items():
        if ch is None: continue
        fo,cm=cmaps[f]
        if k in cm: continue
        d=fo["/ToUnicode"].get_object().get_data().decode("latin1")
        d=re.sub(r'(\d+) beginbfchar',lambda mm:f"{int(mm.group(1))+1} beginbfchar\n<{k}> <{ord(ch):04X}>",d,count=1)
        ns=DecodedStreamObject(); ns.set_data(d.encode("latin1")); fo[NameObject("/ToUnicode")]=w._add_object(ns)
        rep.append(f"p{pi} {f} code {k} -> U+{ord(ch):04X}")
w.write(dst); print("\n".join(rep) or "no change")
