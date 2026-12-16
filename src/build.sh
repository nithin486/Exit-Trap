python3 - <<'PY'
s=open('shell.html').read().replace('/*ENGINE*/',open('engine.js').read()).replace('/*LEVELS*/',open('levels.js').read())
open('index.html','w').write(s)
PY
python3 -c "
h=open('index.html').read();import re
for i,b in enumerate(re.findall(r'<script>(.*?)</script>',h,re.S)):open(f'/tmp/sf{i}.js','w').write(b)" && for f in /tmp/sf0.js /tmp/sf1.js; do node --check $f || exit 1; done && echo built
