import sys,zipfile,re,html
x=zipfile.ZipFile(sys.argv[1]).read("word/document.xml").decode("utf8","ignore")
paras=re.findall(r"<w:p\b.*?</w:p>",x,re.S)
out=[]
for p in paras:
    t="".join(re.findall(r"<w:t\b[^>]*>(.*?)</w:t>",p,re.S))
    t=html.unescape(t).strip()
    if t: out.append(t)
sys.stdout.write("\n".join(out))
