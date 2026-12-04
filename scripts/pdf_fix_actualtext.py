#!/usr/bin/env python3
"""Chrome tags RTL lines with /ReversedChars and stores multi-letter Arabic clusters (ligatures such as lam+alef, beh+reh)
as /ActualText in logical order. MuPDF and poppler extractors reverse the whole line, which also reverses the letters inside
those clusters (لا becomes ال, بر becomes رب). Writing each cluster reversed makes those extractors return the logical text.
Only /ActualText strings that are 2+ Arabic-block characters are touched; visuals are not changed. Usage: in.pdf out.pdf"""
import sys,re,pymupdf
def ok(u): return 0x600<=u<=0x6FF or 0x750<=u<=0x77F or 0x8A0<=u<=0x8FF or 0xFB50<=u<=0xFDFF or 0xFE70<=u<=0xFEFF
def rep(m):
    h=m.group(1)
    if not h.upper().startswith('FEFF') or len(h)<12 or (len(h)-4)%4: return m.group(0)
    units=[h[i:i+4] for i in range(4,len(h),4)]
    if not all(ok(int(u,16)) for u in units): return m.group(0)
    return '/ActualText <FEFF%s>'%''.join(reversed(units))
def main(inp,outp):
    doc=pymupdf.open(inp);n=0
    for page in doc:
        for x in page.get_contents():
            cs=doc.xref_stream(x).decode('latin1')
            if '/ActualText' not in cs: continue
            new=re.sub(r'/ActualText\s*<([0-9A-Fa-f]+)>',rep,cs)
            if new!=cs: doc.update_stream(x,new.encode('latin1')); n+=1
    doc.save(outp,garbage=0,deflate=True)
    return n
if __name__=='__main__': print(main(sys.argv[1],sys.argv[2]))
