# Playwright：locatorのhas_textに文字列を渡すと部分一致で、"closed eyes"が"half closed eyes"にも合う

## 症状
- `kinds.locator(".kind-member", has_text="closed eyes")`の`to_have_count(0)`が、`Locator expected to have count '0'`・`Actual value: 1`で落ちる
  - `closed eyes`は無いが、`half closed eyes`がある。E2Eのデータに`half closed eyes`を足したら、前から通っていた確かめの行が落ちた

## 原因
- `has_text`に文字列を渡すと、要素の文字の中に含まれていれば合う（部分一致）
- 大文字と小文字を区別しないことも、Playwrightの説明にあったはず（推測。このときは確かめていない）

## 解決
- 語句と同じかを見るときは、正規表現で前後を止める: `locator.filter(has_text=re.compile(r"^closed eyes$"))`（これで通った）
- `page.get_by_text("closed eyes", exact=True)`もある（このときは試していない）

## 観測
- 2026-12-25 pj_enhance_pictag（Python版のPlaywright、pytest-playwright）
