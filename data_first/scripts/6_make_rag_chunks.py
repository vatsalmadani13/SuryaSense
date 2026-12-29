"""Makes the search data for the RAG chat bot.

Run from data_first:  python scripts/6_make_rag_chunks.py
It needs `node` (to read the website's notes) and `pdftotext` (to read the PDFs).
Output: 11_rag/chunks.jsonl with one small piece of text on each line, and its source.
"""
import csv, json, re, subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
OUT = HERE / "11_rag"
SITE = HERE.parent / "frontend" / "src" / "data"
WORDS, OVERLAP = 180, 30  # words in one chunk, and words repeated in the next one

# 1. Read the website's notes and company facts
code = """
const k = await import(process.argv[1] + '/knowledge.js');
const c = await import(process.argv[1] + '/companies.js');
console.log(JSON.stringify({ notes: k.KNOWLEDGE, companies: c.COMPANIES }));
"""
result = subprocess.run(["node", "--input-type=module", "-e", code, SITE.as_uri()],
                        capture_output=True, encoding="utf8", check=True)
site = json.loads(result.stdout)
chunks = [dict(topic="note", title=n["title"], text=n["text"], source=n.get("source", ""), url=n.get("url", ""), page=None)
          for n in site["notes"]]

# 2. Save the company facts as a table too
fields = ["name", "kind", "sales", "profit", "salesNote", "badges", "price", "warranty",
          "complaints", "complaintsNote", "salesUrl", "complaintsUrl"]
with open(HERE / "10_companies" / "companies.csv", "w", newline="", encoding="utf-8-sig") as f:
    table = csv.DictWriter(f, fields, extrasaction="ignore")
    table.writeheader()
    table.writerows(site["companies"])

# 3. Cut each PDF into pieces, page by page
skipped = []
pdfs = [("scheme", "08_chatbot_documents"), ("datasheet", "05_datasheets"),
        ("rules", "07_tariffs_subsidy"), ("complaints", "10_companies/reports")]
for topic, folder in pdfs:
    for pdf in sorted((HERE / folder).rglob("*.pdf")):
        if "old_rules" in pdf.parts:
            continue  # these rules were cancelled, so the bot must not use them
        text = subprocess.run(["pdftotext", "-layout", str(pdf), "-"], capture_output=True).stdout.decode("utf8", "ignore")
        if len(re.findall(r"[A-Za-z]{3,}", text)) < 40:
            skipped.append(pdf.name)  # a scanned PDF: it needs OCR
            continue
        for number, page in enumerate(text.split("\f"), 1):
            # The yearly reports are long. Keep only the pages about customers.
            if topic == "complaints" and "brsr" in pdf.name and "consumer complaints" not in page.lower():
                continue
            words = page.split()
            for start in range(0, len(words), WORDS - OVERLAP):
                piece = words[start:start + WORDS]
                if len(piece) >= 25:
                    name = pdf.stem.replace("_", " ").replace("-", " ")
                    if topic == "datasheet":
                        name = f"{pdf.parent.name} {name}"
                    chunks.append(dict(topic=topic, title=name, text=" ".join(piece),
                                       source=pdf.relative_to(HERE).as_posix(), url="", page=number))

OUT.mkdir(exist_ok=True)
with open(OUT / "chunks.jsonl", "w", encoding="utf8", newline="\n") as f:
    for i, chunk in enumerate(chunks):
        f.write(json.dumps(dict(id=i, **chunk), ensure_ascii=False) + "\n")

count = {}
for chunk in chunks:
    count[chunk["topic"]] = count.get(chunk["topic"], 0) + 1
print(len(chunks), "chunks", count)
print("Skipped, needs OCR:", ", ".join(skipped) or "none")
