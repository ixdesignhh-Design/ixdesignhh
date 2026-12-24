import base64,gzip,io,sys
from PIL import Image
im=Image.open('/home/claude/site/ix-logo.png').convert('RGB').resize((96,96),3);b=io.BytesIO();im.save(b,'JPEG',quality=88)
s=open('/home/claude/fw/ui/index.html').read();d='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
s=s.replace('<link rel="icon" href="@LOGO@">','<link rel="icon" id="ic">').replace('src="@LOGO@"','data-l').replace("<script>\nconst T=","<script>\nconst LOGO='"+d+"';document.querySelectorAll('[data-l]').forEach(i=>i.src=LOGO);document.getElementById('ic').href=LOGO;\nconst T=",1)
open('/home/claude/fw/ui/out.html','w').write(s);z=gzip.compress(s.encode(),9,mtime=0)
open('/home/claude/fw/ix-kamera/ui.h','w').write('// wygenerowane z ui/index.html\n#pragma once\n#include <stdint.h>\nstatic const uint8_t UI[]={'+','.join(map(str,z))+'};\n');print(len(s),len(z))
