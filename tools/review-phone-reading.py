#!/usr/bin/env python3
"""Render the report at narrow widths, closed and fully open, and record reading geometry."""
import argparse
import json
from pathlib import Path

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('base', help='URL of a running OTP origin')
parser.add_argument('--chrome', default='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
parser.add_argument('--captures', type=Path)
parser.add_argument('--falsify', action='store_true', help='Confirm that restoring the old report grid causes spill')
args = parser.parse_args()
if args.captures:
    args.captures.mkdir(parents=True, exist_ok=True)

measure = """() => {
  const top = (selector) => document.querySelector(selector).getBoundingClientRect().top;
  const height = (selector) => Math.round(document.querySelector(selector).getBoundingClientRect().height);
  const root = document.documentElement;
  return {
    overflow: root.scrollWidth - root.clientWidth,
    height: root.scrollHeight,
    masthead: height('.masthead'),
    actionTop: Math.round(top('#print')),
    readingSpan: Math.round(top('#cost-src') - top('#f1')),
    tracks: getComputedStyle(document.querySelector('.rs')).gridTemplateColumns,
    codes: document.querySelectorAll('table.codes tbody tr').length,
    questions: document.querySelectorAll('#questions tbody tr').length,
    sources: document.querySelectorAll('#sources li').length,
  };
}"""

failures = []
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=args.chrome)
    print(json.dumps({'chromium': browser.version}))
    for route in ('report',):
        for width, height in ((195, 844), (320, 568), (390, 844), (768, 1024), (1024, 768), (1440, 900)):
            page = browser.new_page(viewport={'width': width, 'height': height})
            page.goto(f'{args.base.rstrip("/")}/{route}.html', wait_until='load')
            page.wait_for_selector('#chart .rc-group')
            page.wait_for_selector('#sources li', state='attached')
            page.evaluate('document.fonts.ready')
            for state in ('default', 'expanded'):
                if state == 'expanded':
                    page.evaluate("document.querySelectorAll('main details').forEach(d => d.open = true)")
                result = page.evaluate(measure)
                name = f'{route}-{width}-{state}'
                print(json.dumps({'case': name, **result}), flush=True)
                if result['overflow'] > 0:
                    failures.append(name)
                if (result['questions'], result['sources'], result['codes']) != (9, 9, 15):
                    failures.append(name + '-references')
                if width == 390 and state == 'default' and result['height'] > height * 13:
                    failures.append(name + '-height')
                if args.captures and width != 195:
                    if state == 'expanded':
                        page.locator('#s8').scroll_into_view_if_needed()
                    page.screenshot(path=args.captures / f'{name}.png')
            if width == 390:
                page.reload()
                page.wait_for_selector('#chart .rc-group')
                page.evaluate('document.fonts.ready')
                page.evaluate('''() => {
                  const sizes = Array.from(document.body.querySelectorAll('*'),
                    (el) => [el, parseFloat(getComputedStyle(el).fontSize)]);
                  for (const [el, size] of sizes) el.style.fontSize = size * 2 + 'px';
                }''')
                enlarged = page.evaluate(measure)
                print(json.dumps({'case': route + '-390-text-200', **enlarged}), flush=True)
                if enlarged['overflow']:
                    failures.append(route + '-390-text-200')
                if args.captures:
                    page.screenshot(path=args.captures / f'{route}-390-text-200.png')
            if args.falsify and width == 195:
                page.add_style_tag(content='.masthead .grid, .rs { grid-template-columns: repeat(12, minmax(0, 1fr)); }')
                overflow = page.evaluate(measure)['overflow']
                print(json.dumps({'case': 'old-grid-restored', 'overflow': overflow}), flush=True)
                if not overflow:
                    failures.append('old-grid-restored-did-not-fail')
            page.close()
    browser.close()

if failures:
    raise SystemExit('Reading geometry failed: ' + ', '.join(failures))
