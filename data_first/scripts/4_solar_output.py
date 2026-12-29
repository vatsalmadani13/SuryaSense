"""PVDAQ (US DOE open data): real rooftop output, all years, from hot places. One merged file per system."""
import gzip, re, sys, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from common import ROOT
B = "https://oedi-data-lake.s3.amazonaws.com/"; O = ROOT/"06_solar_output"
def fetch(u):
    for i in range(4):
        try: return urllib.request.urlopen(u, timeout=40).read()
        except Exception as e: err = e
    print("FAILED", u, err); return b""
def keys(prefix):
    out, tok = [], ""
    while True:
        x = fetch(B+"?list-type=2&prefix="+urllib.parse.quote(prefix)+(("&continuation-token="+urllib.parse.quote(tok, safe="")) if tok else "")).decode()
        out += re.findall(r"<Key>([^<]+\.csv)</Key>", x); m = re.search(r"<NextContinuationToken>([^<]+)", x)
        if not m: return out
        tok = m[1]
for s in sys.argv[1:]:
    ks = [k for y in range(2012, 2026) for k in keys(f"pvdaq/csv/pvdata/system_id={s}/year={y}/")]
    if not ks: print(s, "no files"); continue
    with ThreadPoolExecutor(12) as ex: parts = list(ex.map(lambda k: fetch(B+urllib.parse.quote(k)), ks))
    heads = {p.split(b"\n", 1)[0].strip() for p in parts if p}; n = 0
    with gzip.open(O/f"pvdaq_system_{s}_daily.csv.gz", "wb") as f:
        f.write(sorted(heads)[0]+b"\n")
        for p in parts:
            if p and p.split(b"\n", 1)[0].strip() == sorted(heads)[0]:
                b = p.split(b"\n", 1)[1].strip(); n += b.count(b"\n")+1; f.write(b+b"\n")
    print(s, len(ks), "files", n, "rows", len(heads), "header types", sorted(heads)[0][:250], flush=True)
