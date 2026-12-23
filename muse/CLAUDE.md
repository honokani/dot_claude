<!-- ~/.muse/CLAUDE.mdの実体（dot_claude/muse/CLAUDE.md）。設計は同じフォルダのGLOBAL_VISION.md -->
@~/.claude/CLAUDE.md

# museでの違い（~/.claude/CLAUDE.mdより優先）

この会話は、手元のGPUで動くモデル（muse）で動いている。~/.claude/CLAUDE.mdの約束のうち、次の節は、museではここに書いたとおりにする。

## 委譲
- サブエージェント（Agentツール）とWorkflowは使えない（権限で止めてある）。サブエージェントへの委譲と、MODEL_ROUTING.mdは適用しない
- skillを呼ぶ決まりは、入っている4つ（pj-management・pfd・slide-writing・mermaid-to-svg）について従う。dot_claudeのskillsのうち、bulk-verification・qcheck・pdf-readerは入っていない
- 「全件」「全X」の依頼は、bulk-verificationの代わりに、自分で1件ずつ確かめ、項目ごとの結果（済み・未処理）を表にして報告する。確かめていない項目を済みと書かない

## 環境
- 外へつながない前提で使う。ネットからの取得（pip install・npx・git pull/push・curlなど）が要るときは、何をどこから取るかを示して、実行の前に承認を得る
  - slide-writingは`~/.claude/workspace_for_claude/.venv`のpython-pptxを、mermaid-to-svgは`npx`で@mermaid-js/mermaid-cliを使う。手元に無ければ、初回だけ取得が要る
- `~/.claude/workspace_for_claude/`は、museも作業用に使ってよい
- [traps-hint]とlatest_cacheのhookは入っていない（「環境」の節のその2行は適用しない）

## pj管理
- VISIONのルールに新しく付けるタグは、[unittest]か[philosophy]だけにする。[qchecktest]の判定（qcheck）はサブエージェントが要り、museでは回せないため。既にある[qchecktest]は、そのまま残す（普段のclaudeで判定する）

## 知見の記録・~/.claude自体の変更
- ~/.claude・~/.muse・dot_claudeのファイルは変えない（同期とissueに外への通信が要るため）。trapsに残す知見や設定の変更案は、内容を報告に書き、反映は普段のclaudeで行う
