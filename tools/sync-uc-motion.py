"""Refresh only the shared inline renderer in the two UC players. Pass --check to verify."""
from pathlib import Path
from sys import argv

root = Path(__file__).resolve().parent.parent
source = (root / 'tools/uc-motion.js').read_bytes().strip()
start = '/* BEGIN UC-MOTION · generated from tools/uc-motion.js */'.encode()
end = b'/* END UC-MOTION */'
if not source or b'</script' in source.lower() or end in source:
    raise ValueError('Invalid inline script')

def destinations():
    for name, project, block, folder in (
        ('index.html', 'uc-anim', 'block', 'view-dist'),
        ('ucplay.js', 'func-graph', 'block-data', 'view-dist-data')
    ):
        yield root / project / 'src' / block / name
        for compat in (root, root/'web', root/'block/src'/block, root.parent/'web', root.parent/folder):
            f = compat/name
            if f.exists() and (compat.is_relative_to(root) or start in f.read_bytes()):
                yield f

changes = {}
for file in destinations():
    body = file.read_bytes()
    if body.count(start) != 1 or body.count(end) != 1 or body.index(start) >= body.index(end):
        raise ValueError(f'Check renderer markers in {file}')
    prefix, body_old = body.split(start)
    suffix = body_old.split(end)[1]
    nl = b'\r\n' if b'\r\n' in body_old else b'\n'
    fresh = nl.join(source.splitlines())
    new = prefix + start + nl + fresh + nl + end + suffix
    if body != new:
        changes[file] = new
if '--check' in argv and changes:
    raise SystemExit('Outdated UC players: ' + ', '.join(map(str,changes)))
for file, data in changes.items():
    file.write_bytes(data)
print(f'UC renderer updated in {len(changes)} files')
