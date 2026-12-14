#!/usr/bin/env python3
"""Check rendered ride outcomes and reading geometry with Playwright."""
import argparse
import json
from pathlib import Path

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('base', help='URL of a running OTP origin')
parser.add_argument('--engine', choices=('chromium', 'webkit', 'firefox'), default='chromium')
parser.add_argument('--chrome', default='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
parser.add_argument('--captures', type=Path)
parser.add_argument('--restore-old-copy', action='store_true')
args = parser.parse_args()
base = args.base.rstrip('/')
if args.captures:
    args.captures.mkdir(parents=True, exist_ok=True)


def receipt(page, paid, back, net):
    assert [int(page.locator(f'#{key}').text_content()) for key in ('paid', 'back', 'net')] == [paid, back, net]


def press(page, count=1):
    for _ in range(count):
        page.locator('#go').press('Enter')


def explanation(page, paid, refund, net):
    text = page.locator('#passenger-money').inner_text()
    for phrase in (f'จ่าย {paid} บาท', f'ได้คืน {refund} บาท', f'จ่ายจริง {net} บาท'):
        assert phrase in text, (phrase, text)
    assert f'ยอดเงินคืนในตัวอย่างนี้คือ {refund} บาท' in page.locator('#funding-money').inner_text()
    assert f'ค่าโดยสารเต็ม {paid} บาท' in page.locator('#operator-money').inner_text()


with sync_playwright() as playwright:
    engine = getattr(playwright, args.engine)
    options = {'executable_path': args.chrome} if args.engine == 'chromium' else {}
    browser = engine.launch(**options)
    print(json.dumps({'engine': args.engine, 'version': browser.version, 'base': base}))
    page = browser.new_page(viewport={'width': 390, 'height': 844})
    for persona, refund in [('student', 10), ('senior', 15), ('veteran', 15)]:
        for case in ('pass', 'review', 'fail', 'unsupported'):
            page.goto(f'{base}/ride.html?p={persona}')
            page.locator('select[name="status"]').select_option(case)
            receipt(page, 0, 0, 0)
            assert f'ถ้าตรวจผ่านจะได้คืน {refund} บาท' in page.locator('#passenger-money').inner_text()
            press(page, 2)
            if case == 'unsupported':
                receipt(page, 0, 0, 0)
                assert 'จ่าย 0 บาท' in page.locator('#passenger-money').inner_text()
                assert 'เที่ยวนี้ไม่มีเงินคืน' == page.locator('#funding-money').inner_text()
            else:
                receipt(page, 0, 0, 0)
                assert 'ค่าแรกเข้าเพิ่ม 0 บาท' in page.locator('#now').inner_text()
                press(page)
                receipt(page, 30, 0, 30)
                assert 'รอผลตรวจสิทธิ์ก่อนคืนเงิน' in page.locator('#passenger-money').inner_text()
                press(page)
                if case == 'review':
                    receipt(page, 30, 0, 30)
                    assert f'พักเงินคืน {refund} บาท' in page.locator('#passenger-money').inner_text()
                    assert 'เจ้าหน้าที่ สนข.' in page.locator('#why').inner_text()
                    press(page)
                if case == 'fail':
                    receipt(page, 30, 0, 30)
                    assert 'จ่ายจริง 30 บาท' in page.locator('#passenger-money').inner_text()
                    assert 'กรณีนี้ไม่มีเงินคืน' == page.locator('#funding-money').inner_text()
                else:
                    receipt(page, 30, refund, 30 - refund)
                    if args.restore_old_copy and persona == 'student':
                        page.locator('#passenger-money').evaluate(
                            "(el) => el.textContent = 'จ่าย 30 บาทตอนแตะออก แล้วได้คืน 15 บาทเมื่อตรวจสิทธิ์ผ่าน'")
                    explanation(page, 30, refund, 30 - refund)
            press(page)
            receipt(page, 0, 0, 0)
            print(json.dumps({'persona': persona, 'outcome': case, 'restart': 'passed'}))
    page.close()

    for width, height in [(320, 568), (390, 844), (768, 1024), (1024, 768), (1440, 900)]:
        page = browser.new_page(viewport={'width': width, 'height': height})
        for persona in ('student', 'senior', 'veteran'):
            page.goto(f'{base}/ride.html?p={persona}')
            page.evaluate('document.fonts.ready')
            action = page.locator('#go').bounding_box()
            bottom = round(action['y'] + action['height'], 1)
            assert bottom <= height and action['height'] >= 44, (width, persona, action)
            assert page.evaluate('document.documentElement.scrollWidth === innerWidth'), (width, persona)
            print(json.dumps({'width': width, 'height': height, 'persona': persona, 'buttonBottom': bottom}))
        if args.captures:
            page.screenshot(path=args.captures / f'ride-{width}.png')
        if width in (320, 390):
            page.evaluate("""() => {
                const sizes = Array.from(document.body.querySelectorAll('*'),
                  el => [el, parseFloat(getComputedStyle(el).fontSize)]);
                for (const [el, size] of sizes) el.style.fontSize = size * 2 + 'px';
            }""")
            assert page.evaluate('document.documentElement.scrollWidth === innerWidth'), (width, '200% text')
            prev = page.locator('#now').inner_text()
            press(page)
            assert page.locator('#now').inner_text() != prev
            assert page.locator('#go').evaluate('el => document.activeElement === el')
            print(json.dumps({'width': width, 'textSize': '200%', 'overflow': 0, 'keyboard': 'passed'}))
        page.close()

    page = browser.new_page(viewport={'width': 195, 'height': 844})
    for address, landing in [
        ('/report.html', '/report.html'),
        ('/eligibility.html#eligibility-mcp-title', '/report.html#eligibility-mcp-title'),
        ('/report.html#verification-flow', '/report.html#verification-flow'),
    ]:
        page.goto(base + address, wait_until='commit')
        page.wait_for_url(base + landing, wait_until='domcontentloaded')
        page.evaluate('document.fonts.ready')
        assert page.evaluate('document.documentElement.scrollWidth === innerWidth'), address
    flow = page.locator('#verification-flow')
    assert flow.get_attribute('open') is not None
    snapshot = flow.aria_snapshot()
    assert snapshot.index('ยื่นหลักฐาน') < snapshot.index('ตรวจและตัดสิน') < snapshot.index('ใช้ผลกับบัตร')
    print(json.dumps({'report195': 'passed', 'accessibilityTreeOrder': 'passed'}))
    page.close()

    page = browser.new_page(java_script_enabled=False)
    page.goto(base + '/ride.html')
    assert 'ตรวจผ่าน จ่าย 30 บาท ได้คืน 15 บาท จ่ายจริง 15 บาท' in page.locator('noscript').inner_text()
    assert page.locator('#go').is_disabled()
    browser.close()
