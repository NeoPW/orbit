#!/bin/sh
# Prints the sync address and device token stored by the installed Orbit app on this computer (Linux), to enter
# them on another device under Settings → Sync. Reads only. Whoever has the token can read and change your data:
# keep the output private.
exec python3 - <<'PY'
import os, sqlite3, sys
base = os.environ.get('XDG_DATA_HOME') or os.path.expanduser('~/.local/share')
path = os.path.join(base, 'dev.neopw.orbit', 'orbit.db')
if not os.path.exists(path):
    sys.exit('Orbit is not installed here, or was never started: ' + path)
db = sqlite3.connect('file:' + path + '?mode=ro', uri=True)
rows = dict(db.execute("select key, value from settings where key in ('sync_url', 'sync_token')"))
if 'sync_token' not in rows:
    sys.exit('Sync is not connected on this computer.')
print('Server address:', rows.get('sync_url'))
print('Device token:  ', rows['sync_token'])
PY
