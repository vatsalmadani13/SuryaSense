"""Prices read from public pages on 27 Dec 2026. Edit the lists to update, then run again."""
import csv, statistics as st
from common import ROOT
O = ROOT/"09_prices"; D = "2026-12-27"
IISE="https://indianinstituteofsolarenergy.com/solar-energy/rooftop-solar-system-cost-in-india-2026-state-wise-prices/"
ASV="https://asvenergysolutions.com/solar-panel-price-gujarat/"; KUP="https://kondaas.com/3kw-solar-system-cost-up-delhi/"
PRI="https://prioritysolarsolutions.com/3kw-solar-system-price"; PY="https://pyheavyee.com/blog/solar-plant-cost-rajasthan"
SQ="https://www.solarsquare.in/blog/solar-panel-price-uttar-pradesh/"; VER="https://www.verdesolaire.com/pricing/delhi/3-kw"
DSP="https://dsppowerinfra.com/solar-price-pune"; HUM="https://hariturjamission.com/cost/3kw-solar-system-price-delhi/"
SPK="https://solaspark.com/blog/3kw-solar-system-price-rajasthan"
# state, kW, low, high, seller type, note, link : full system before subsidy
S=[("Gujarat",1,55000,62000,"installer","",ASV),("Gujarat",2,104000,116000,"installer","",ASV),("Gujarat",3,150000,171000,"installer","",ASV),("Gujarat",5,240000,275000,"installer","",ASV),("Gujarat",10,460000,530000,"installer","",ASV),
("Gujarat",3,160000,190000,"guide","",IISE),("Maharashtra",3,170000,205000,"guide","",IISE),("Rajasthan",3,158000,188000,"guide","",IISE),("Uttar Pradesh",3,165000,195000,"guide","",IISE),("Delhi",3,170000,205000,"guide","",IISE),
("Maharashtra",1,70000,70000,"installer","Pune",DSP),("Maharashtra",2,140000,140000,"installer","Pune",DSP),("Maharashtra",3,210000,210000,"installer","Pune",DSP),("Maharashtra",5,350000,350000,"installer","Pune",DSP),("Maharashtra",3,215000,233000,"installer","GST included",PRI),
("Rajasthan",1,80000,80000,"installer","GST included",PY),("Rajasthan",2,120000,140000,"installer","GST included",PY),("Rajasthan",3,175000,185000,"installer","GST included",PY),("Rajasthan",5,260000,285000,"installer","low is single phase, high is three phase",PY),("Rajasthan",3,155000,205000,"guide","",SPK),
("Uttar Pradesh",3,180000,215000,"installer","page also shows a wider 1.5-2.2 lakh range",KUP),("Uttar Pradesh",2,175000,180000,"installer","Lucknow to Varanasi, starting price; page may date from 2025",SQ),("Uttar Pradesh",3,217000,227000,"installer","Lucknow to Varanasi, starting price; page may date from 2025",SQ),("Uttar Pradesh",5,333000,343000,"installer","Lucknow to Varanasi, starting price; page may date from 2025",SQ),
("Delhi",3,180000,230000,"installer","page also shows a wider 1.5-2.2 lakh range",KUP),("Delhi",2,135000,150000,"installer","",VER),("Delhi",3,199000,210000,"installer","",VER),("Delhi",5,325000,350000,"installer","",VER),("Delhi",3,165000,225000,"guide","",HUM)]
KI="https://kondaas.com/on-grid-solar-inverter-price-list/"; TR="https://www.tristarenergy.in/blog/solar-panel-price-india-2026"; IM="https://dir.indiamart.com/impcat/rayzon-solar-panel.html"
VA="https://vasistron.com/blog/solar-structure-cost-per-kw-india"; SE="https://solarems.net/blog/solar-panel-price-list-india/"
# part, brand, item, unit, low, high, GST, note, link
P=[("panel","Adani","DCR TOPCon 610-640 W","per watt",24.10,25.30,"excluded","maker's own site","https://www.adanisolar.com/product-topcon-shine-series"),
("panel","Waaree","DCR TOPCon 585 W","per watt",29.06,29.06,"included","maker's own shop, Rs 16,999 per panel","https://shop.waaree.com/waaree-585wp-144cells-24-volts-n-type-framed-dual-glass-bifacial-dcr-solar-module-vz55/"),
("panel","Waaree","DCR TOPCon","per watt",23.50,23.50,"not stated","one Surat dealer listing","https://www.indiamart.com/proddetail/waaree-dcr-topcon-modules-2855383062033.html"),
("panel","Rayzon","DCR TOPCon 610 W","per watt",25,25,"not stated","one dealer listing",IM),("panel","Rayzon","DCR mono PERC 540-555 W","per watt",22.99,23.30,"not stated","dealer listings",IM),
("panel","Goldi","DCR TOPCon 590 W","per watt",26.50,26.50,"not stated","one Maharashtra dealer listing","https://www.indiamart.com/proddetail/goldi-solar-panel-dcr-2854915404773.html"),
("panel","Tata Power","DCR TOPCon 540-590 W","per watt",30,36,"excluded","private guide, not Tata's site","https://solarbasti.in/tata-solar-panel-price-list-2026-rates-subsidy/"),
("panel","Any","DCR TOPCon","per watt",26,34,"included","retail range",SE),("panel","Any","DCR TOPCon","per watt",25,32,"included","retail range, Gujarat",ASV),("panel","Any","DCR mono PERC","per watt",25,31,"included","retail range",SE),
("inverter","Waaree","3 kW single phase","each",20999,20999,"included","maker's own shop","https://shop.waaree.com/waaree-3kw-single-phase-solar-on-grid-inverter/"),
("inverter","Growatt","3 kW single phase","each",18939,18939,"included","",KI),("inverter","Sungrow","3 kW single phase","each",41999,41999,"not stated","",KI),
("inverter","Any","3 kW single phase","each",19000,42000,"mixed","",KI),("inverter","Any","5 kW single phase","each",28000,50000,"mixed","",KI),("inverter","Any","8-10 kW three phase","each",60000,115000,"mixed","",KI),
("structure","Any","concrete roof, low","per kW",2500,4000,"not stated","anchors extra",VA),("structure","Any","concrete roof, raised 2-3 m","per kW",4500,7000,"not stated","",VA),("structure","Any","metal sheet roof","per kW",900,3000,"not stated","",VA),("structure","Any","raised, galvanised","per kW",8000,8000,"not stated","Gujarat installer",ASV),
("wiring_safety","Any","cables, ACDB/DCDB, earthing, lightning arrester","per 3 kW system",11000,18000,"not stated","sum of three lines; Tamil Nadu seller",TR),("wiring_safety","Any","cables, ACDB/DCDB, earthing, lightning arrester","per 3 kW system",17000,17000,"not stated","Gujarat installer",ASV),
("labour","Any","installation labour","per 3 kW system",8000,12000,"not stated","Tamil Nadu seller",TR),("labour","Any","transport, labour, commissioning","per 3 kW system",7500,7500,"not stated","Gujarat installer",ASV),
("meter_fees","Any","power company and net meter","per system",3000,3000,"not stated","Gujarat installer; approximate",ASV),
("gst","Any","panels and complete solar system goods","percent",5,5,"-","private tax guide","https://www.heavengreenenergy.com/blog/gst-on-solar"),("gst","Any","full installed system, blended","percent",8.9,8.9,"-","70% at 5% and 30% at 18%; private tax guide","https://www.heavengreenenergy.com/blog/gst-on-solar"),
("benchmark","Government","first 2 kW","per kW",50000,50000,"-","../07_tariffs_subsidy/gujarat_extra_subsidy_order_2026-10-22.pdf","official order"),("benchmark","Government","kW after the first 2","per kW",45000,45000,"-","../07_tariffs_subsidy/gujarat_extra_subsidy_order_2026-10-22.pdf","official order")]
def save(n,h,r):
    with open(O/n,"w",newline="",encoding="utf-8-sig") as f: w=csv.writer(f); w.writerow(h); w.writerows(r)
save("system_prices.csv","state kw low_rs high_rs source_type note source_link checked_on".split(),[(*r,D) for r in S])
save("part_prices.csv","part brand item unit low high gst note source_link checked_on".split(),[(*r,D) for r in P])
out=[]
for s in ["Gujarat","Maharashtra","Rajasthan","Uttar Pradesh","Delhi"]:
    q=[r for r in S if r[0]==s and r[1]==3]; out.append((s,3,min(r[2] for r in q),round(st.median((r[2]+r[3])/2 for r in q),-3),max(r[3] for r in q),len(q)))
save("summary_3kw_by_state.csv","state kw low_rs typical_rs high_rs sources".split(),out)
for r in out: print(r)
assert all(r[2]<=r[3] for r in S) and all(r[4]<=r[5] for r in P) and all(35000<=r[2]/r[1]<=95000 and r[3]/r[1]<=95000 for r in S)
lo=3000*25+19000+3*2500+11000+7500+3000; hi=3000*34+42000+3*8000+18000+12000+3000
print("parts total 3 kW:",lo,"to",hi)
