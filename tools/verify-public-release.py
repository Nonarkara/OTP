#!/usr/bin/env python3
"""Compare published route bytes to the manifest of a prepared OTP release."""

import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from hashlib import sha256
import json
from pathlib import Path
import subprocess
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('release', type=Path)
    parser.add_argument('base')
    parser.add_argument('routes', nargs='+')
    args = parser.parse_args()
    release = args.release
    base = args.base.rstrip('/')
    manifest = {}
    for line in (release / 'SHA256SUMS').read_text().splitlines():
        digest, path = line.split(maxsplit=1)
        manifest[path] = digest

    def verify(route):
        path = urlsplit(route).path
        if not route.startswith('/') or route.startswith('//'):
            raise ValueError(f'Expected a route starting with a single /: {route}')
        if path == '/':
            relative = 'app/public/index.html'
        elif path in ('/report.pdf', '/otp-dg-deck.pdf'):
            relative = path[1:]
        else:
            relative = 'app/public' + path
        url = base + route
        expected = manifest[relative]
        response = subprocess.run(
            ['curl', '-sS', '--max-time', '20', '-H', 'Cache-Control: no-cache',
             '-w', '\n%{http_code}', '--', url], capture_output=True, check=False)
        data, _, status = response.stdout.rpartition(b'\n')
        actual = sha256(data).hexdigest() if response.returncode == 0 else None
        return {
            'url': url,
            'status': int(status) if status.isdigit() else None,
            'expected': expected,
            'actual': actual,
            'matches': status == b'200' and actual == expected,
            'error': response.stderr.decode(errors='replace').strip() or None,
        }

    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(verify, args.routes))
    print(json.dumps({
        'release': (release / 'REVISION').read_text().strip(),
        'verifiedAt': datetime.now(ZoneInfo("Asia/Bangkok")).isoformat(timespec='seconds'),
        'results': results,
    }, indent=2))
    return 0 if all(result['matches'] for result in results) else 1


if __name__ == '__main__':
    raise SystemExit(main())
