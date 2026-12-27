"""Read the public NYSE advances and declines in the McClellan workbook."""
import datetime
import io
import json
import urllib.request
import xlrd

url = 'https://www.mcoscillator.com/data/osc_data/OSC-DATA.xls'
req = urllib.request.Request(url, headers={'User-Agent':'ACFC-Market-Watch/1.0'})
with urllib.request.urlopen(req,timeout=25) as response:
    data = response.read(25000000)
book = xlrd.open_workbook(file_contents=data,on_demand=True)
sheet = book.sheet_by_index(0)
out = {}
for i in range(sheet.nrows):
    date,up,down = sheet.row_values(i,0,3)
    if not all(isinstance(n,(float,int)) for n in (up,down)):
        continue
    if not (up>=0 and down>=0 and 500<up+down<10000 and up==int(up) and down==int(down)):
        continue
    try:
        if isinstance(date,(int,float)):
            dt=xlrd.xldate_as_datetime(date,book.datemode)
        else:
            dt=datetime.datetime.strptime(str(date).strip(),'%m/%d/%Y')
    except (ValueError,TypeError,OverflowError):
        continue
    if 1940<=dt.year<=datetime.date.today().year and dt.weekday()<5:
        out[dt.date().isoformat()]=[int(up),int(down)]
if not out:
    raise ValueError(f'No NYSE records in {sheet.nrows} rows')
print(json.dumps(out))
