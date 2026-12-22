"""Wstawia nowy model Robota X na stronę:  python3 tools/robot-model.py NOWY_MODEL.html
Model zostaje bez zmian poza trzema rzeczami: biblioteka 3D jest brana ze strony (apps/robot-x/lib),
znikają czcionki z serwera Google, a ekran „Robot X na żywo” dostaje dostęp do ruchów (window.ROBOX)."""
import re,sys,pathlib
s=open(sys.argv[1],encoding='utf-8').read()
def r(a,b):
    global s
    if s.count(a)!=1:sys.exit('Ten model ma inną budowę, brakuje: '+a[:60])
    s=s.replace(a,b)
r('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js','./lib/three.module.min.js')
r('"three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"','"three/addons/controls/OrbitControls.js":"./lib/OrbitControls.js"')
s=re.sub(r'<link[^>]*https://fonts\.[^>]*>','',s)
r("// --- wczytanie siatek ---","window.ROBOX={THREE,S,setS,update,cam,ctl,eyes,shell:shellMeshes};\n// --- wczytanie siatek ---")
pathlib.Path(__file__).resolve().parent.parent.joinpath('apps/robot-x/index.html').write_text(s,encoding='utf-8')
print('Gotowe: apps/robot-x/index.html')
