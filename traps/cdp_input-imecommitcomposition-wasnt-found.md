# CDP：Input.imeCommitCompositionは無い（「'Input.imeCommitComposition' wasn't found」で落ちる）

## 症状
- Playwrightで、IMEの変換を真似るためにCDPを送ると、確定のところで落ちる
  - `cdp.send('Input.imeSetComposition', {'text': 'あ', 'selectionStart': 1, 'selectionEnd': 1})`は通り、欄に`compositionstart`も出る
  - `cdp.send('Input.imeCommitComposition', {'text': 'あ'})`で、`Protocol error (Input.imeCommitComposition): 'Input.imeCommitComposition' wasn't found`
- Chrome（`channel="chrome"`）、Python版のPlaywright、Windows、2026-12-25

## 原因
- CDPのInputに、`imeCommitComposition`という命令が無い（無い命令を思い込みで書いた）。変換を始める・変えるのは`Input.imeSetComposition`

## 解決
- 確定は`Input.insertText`で送る: `cdp.send('Input.insertText', {'text': 'あ'})`。変換中の字が確定して欄に入る（欄の値が「あ」になるのを確かめた）
