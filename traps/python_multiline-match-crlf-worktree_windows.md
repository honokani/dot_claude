# Python：作業ツリーがCRLFのファイルをバイトで読むと、\nを含む複数行の文字列が見つからない（0件）

## 症状
- Windowsで、`read_bytes().decode("utf-8")`で読んだ中身から、`"\n"`を含む複数行の文字列を`count`・`replace`で探すと0件になる（1行だけの文字列なら見つかる）
  - 変異テストのスクリプトで、置き換える所が1つかを`assert text.count(old) == 1`で確かめていて、`置き換える所が1つでない（0）`で止まった（書き換える前なので、ファイルは変わっていない）

## 原因
- core.autocrlfで、作業ツリーのファイルはCRLF（gitの中はLF）。`git ls-files --eol`で`i/lf w/crlf`と出る
- バイトのまま読むと行末は`\r\n`のままなので、`\n`で書いた文字列とは合わない

## 解決
- 読んだ中身の改行に、探す文字列を合わせる: `eol = "\r\n" if "\r\n" in text else "\n"`、`old.replace("\n", eol)`
- 元に戻すときは、`read_bytes()`で取っておいた値をそのまま`write_bytes()`し、同じバイト列かを確かめる（改行も元のまま）
- `read_text()`は改行を`\n`にそろえて読むので、探す文字列は合う。ただし`write_text()`で書き戻すと、Windowsでは`\r\n`で書く（LFのファイルはCRLFになる。→ `git_needs-update-crlf-python-write-text_windows.md`）

## 観測
- 2026-12-25 pj_enhance_pictag（Flaskの画面の変異テスト。.pyと.jsの複数行を置き換えた）
