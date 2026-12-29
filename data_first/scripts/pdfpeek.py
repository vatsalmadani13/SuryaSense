import sys,pymupdf
for f in sys.argv[1:]:
    try:
        d=pymupdf.open(f); t=' '.join(d[0].get_text().split()); print(f,'| pages',len(d),'| text pages',sum(len(p.get_text())>80 for p in d),'|',t[:250])
    except Exception as e: print(f,'BAD',e)
