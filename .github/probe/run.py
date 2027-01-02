import json, os, re, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__))
pre = open(here + '/pre.js').read()
parts = re.split(r'^//# (.*)\n', open(here + '/cases.js').read(), flags=re.M)[1:]
names = [a for a in sys.argv[1:]]
bins = dict(a.split('=', 1) for a in names)
def run(cmd):
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=60, env=dict(os.environ, NO_COLOR='1', RUST_BACKTRACE='0'))
        out = r.stdout.strip().split('\n') if r.stdout.strip() else []
        err = [l for l in r.stderr.strip().split('\n') if l.strip()][:2]
        t = ' / '.join(out[:25]) + (' / ...' if len(out) > 25 else '')
        return t + (' !! ' + ' '.join(err)[:160] if err else '') + (f' (exit {r.returncode})' if r.returncode else '')
    except subprocess.TimeoutExpired:
        return 'TIMEOUT'
os.makedirs('w', exist_ok=True)
res = []
for name, body in zip(parts[::2], parts[1::2]):
    f = 'w/' + name.split()[0] + '.js'
    open(f, 'w').write(pre + '\n(() => {\n' + body + '\n})();\n')
    want = run(['node', f]); got = {k: run([b, f]) for k, b in bins.items()}
    res.append((name, want, got))
    print('\n[%s]\n  node  %s' % (name, want))
    for k, g in got.items(): print('  %-5s %s' % (k, 'ok' if g == want else 'WRONG ' + g))
print('\n%-58s' % 'case', *bins)
for n, w, g in res: print('%-58s' % n[:58], *['ok'.ljust(len(k)) if g[k] == w else 'BAD'.ljust(len(k)) for k in bins])
print('wrong:', {k: sum(g[k] != w for _, w, g in res) for k in bins}, 'of', len(res))
