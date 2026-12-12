#!/usr/bin/env python3
"""Capture the payment lesson states with Python Playwright and installed Chrome."""

import argparse
import json
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright


def read_layout(page):
    return page.evaluate("""() => {
      const boxes = {};
      for (const selector of ['#tap-title', '#tap-action', '#tap-transfer-zero', '#tap-total']) {
        const node = document.querySelector(selector);
        const box = node.getBoundingClientRect();
        boxes[selector] = { top: Math.round(box.top), bottom: Math.round(box.bottom),
          width: Math.round(box.width), font: getComputedStyle(node).fontSize };
      }
      return { width: innerWidth, height: innerHeight,
        overflow: document.documentElement.scrollWidth - innerWidth, boxes };
    }""")


def above_fold(layout, selector):
    box = layout['boxes'][selector]
    return box['width'] > 0 and 0 <= box['top'] <= box['bottom'] <= layout['height']


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('base')
    parser.add_argument('out', type=Path)
    parser.add_argument('--chrome', default=None)
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    base = args.base.rstrip('/')
    measurements = {}
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=args.chrome)
        for width, height in [(320, 568), (390, 844), (768, 1024), (1024, 768), (1440, 900)]:
            page = browser.new_page(viewport={'width': width, 'height': height}, reduced_motion='reduce')
            assert page.goto(base + '/tap.html').ok
            page.evaluate('document.fonts.ready')
            page.locator('input[value=bank]').check()
            action = page.locator('#tap-action')
            entry = read_layout(page)
            assert above_fold(entry, '#tap-action')

            action.press('Space')
            assert page.locator('#tap-transfer-zero').inner_text() == 'ค่าแรกเข้าเพิ่ม 0 บาท'
            assert page.locator('.tap-interchange').evaluate(
                'node => getComputedStyle(node, "::before").animationName') == 'none'
            transfer = read_layout(page)
            assert above_fold(transfer, '#tap-transfer-zero') and above_fold(transfer, '#tap-action'), transfer
            page.screenshot(path=args.out / f'transfer-{width}.png')
            if width == 390:
                page.locator('#tap-transfer-zero').evaluate('node => { node.hidden = true }')
                assert not above_fold(read_layout(page), '#tap-transfer-zero')
                page.locator('#tap-transfer-zero').evaluate('node => { node.hidden = false }')

            action.press('Space')
            action.press('Space')
            assert page.locator('#tap-total').inner_text() == '30 บาท'
            assert 'รอเรียกเก็บ' in page.get_by_role('status').inner_text()
            pending = read_layout(page)
            assert above_fold(pending, '#tap-total') and above_fold(pending, '#tap-action'), pending
            assert not any(state['overflow'] for state in (entry, transfer, pending))
            page.screenshot(path=args.out / f'pending-{width}.png')
            action.press('Space')
            assert 'ชำระแล้ว' in page.get_by_role('status').inner_text()
            page.locator('#tap-money').press('Enter')
            assert page.locator('#fare-flow').get_attribute('data-flow') == 'operators'
            measurements[width] = {'entry': entry, 'transfer': transfer, 'pending': pending}

            if width == 390:
                page.goto(base + '/tap.html')
                page.locator('summary').press('Enter')
                page.locator('#try-unsupported').press('Enter')
                assert page.locator('#tap-opening').get_attribute('data-scene') == 'help'
                assert page.locator('#tap-receipt').is_hidden()
                page.screenshot(path=args.out / 'refused-390.png')
                action.press('Space')
                assert page.locator('input[value=stored]').is_checked()

                # Browser-applied text-only stress. Keep CSS viewport width while
                # doubling computed type sizes, including CSS pixel-based sizes.
                action.press('Space')
                before = read_layout(page)
                page.evaluate("""() => {
                  const nodes = [...document.querySelectorAll('header *, main *')];
                  const sizes = nodes.map(node => parseFloat(getComputedStyle(node).fontSize));
                  nodes.forEach((node, index) => { node.style.fontSize = sizes[index] * 2 + 'px'; });
                }""")
                after = read_layout(page)
                assert after['overflow'] == 0, after
                for key in ('#tap-title', '#tap-action', '#tap-transfer-zero'):
                    assert float(after['boxes'][key]['font'][:-2]) == 2 * float(before['boxes'][key]['font'][:-2])
                page.screenshot(path=args.out / 'transfer-390-double-text.png', full_page=True)
                action.press('Space')
                action.press('Space')
                assert page.locator('#tap-total').inner_text() == '30 บาท'
                assert read_layout(page)['overflow'] == 0
                measurements['doubleText'] = {'before': before, 'after': after}
            page.close()

        fallback = browser.new_page(java_script_enabled=False, viewport={'width': 390, 'height': 844})
        assert fallback.goto(base + '/tap.html').ok
        fallback.get_by_role('link', name='อ่านตัวอย่างเที่ยวเดียวกันทั้งสามบัตร').click()
        assert fallback.locator('#sample-fare').is_visible()
        assert fallback.locator('#tap-controls').is_hidden()
        assert '30 บาท' in fallback.locator('#sample-fare').inner_text()
        browser.close()

    print(json.dumps(measurements, ensure_ascii=False, indent=2), file=sys.stdout)


if __name__ == '__main__':
    main()
