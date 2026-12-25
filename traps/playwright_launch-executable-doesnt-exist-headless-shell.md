# Playwright：launch()が「Executable doesn't exist」（chrome-headless-shellが無い）で落ちる

## 症状
- 試しのスクリプトで`p.chromium.launch()`を呼ぶと落ちる
  - `playwright._impl._errors.Error: BrowserType.launch: Executable doesn't exist at …\ms-playwright\chromium_headless_shell-1248\chrome-headless-shell-win64\chrome-headless-shell.exe`
  - 続けて「Looks like Playwright was just installed or updated. Please run the following command to download new browsers: playwright install」と出る
- 同じpjのE2E（pytest-playwright）は動いている（Python版のPlaywright、Windows、2026-12-25）

## 原因
- Playwrightが自分用に持つブラウザ（headlessの既定はchrome-headless-shell）を、`playwright install`で入れていない
- E2Eのconftestは、入っているChrome・Edgeを`channel`で選んで起動していたので、落ちなかった

## 解決
- 入っているChromeを使う: `p.chromium.launch(channel="chrome")`（無ければ`channel="msedge"`）。`playwright install`は要らない
- 試しのスクリプトを書く前に、pjのconftestがどう起動しているかを見る（`grep -rn channel tests/`）
