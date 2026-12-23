# ~/.muse — GLOBAL_VISION.md

## Why
手元のGPUで動くモデル（muse。pj_runmuseのllama-server）で動かすClaude Codeを、普段のclaude（~/.claude）と同じ約束で使えるようにする。外へつながず、手元だけで完結させる。

## 設計思想
- [philosophy] 共通の約束は写さずに元を使う。CLAUDE.mdは`@~/.claude/CLAUDE.md`で取り込み、skillsはdot_claude/skills/へのリンクにする — 写すと、元を直したときにずれていく
- [philosophy] museで成り立たない約束は、CLAUDE.mdの「museでの違い」に、元の節の名前を付けて集める — 何が違うかを1か所で読めるようにする
- [philosophy] サブエージェントとWorkflowは使わない（権限で止める） — 同じGPUと文脈の窓を分け合い、順番待ちで遅くなる
- [philosophy] 外へつながない。外へつながるhook（dot_claudeのpull/push）は入れない。初回に取得が要るskill（slide-writing・mermaid-to-svg）は、そのことをCLAUDE.mdに書く
- [philosophy] museは自分の設定（~/.muse・~/.claude・dot_claude）を変えない。変更は普段のclaudeが、MAINTENANCE.mdに従って行う — 同期（pull/push）とissueに外への通信が要るため

## 置き場所
| 置くもの | 場所 | 管理 |
|---|---|---|
| museが動くための設定（接続先・外へつながない設定・返事の上限・権限） | pj_runmuse/config/claude-settings.json（museが`--settings`で渡す） | pj_runmuse（テストで守る） |
| 指示書・設計・使うskillの選択 | dot_claude/muse/（このファイルの場所） | dot_claude（MAINTENANCE.md） |
| Claude Codeが書くもの（設定の状態・会話の記録・メモリ） | ~/.museの実ファイル | gitに入れない |

## ~/.museの中身
| ~/.muse | 実体 | 役割 |
|---|---|---|
| CLAUDE.md | dot_claude/muse/CLAUDE.mdへのリンク | museへの指示書（共通の約束の取り込み＋museでの違い） |
| GLOBAL_VISION.md | dot_claude/muse/GLOBAL_VISION.mdへのリンク | ~/.museの設計思想（このファイル） |
| skills/ | dot_claude/muse/skills/へのリンク（中の各skillは、dot_claude/skills/へのリンク） | museで使うskill |
| .claude.json・settings.json・projects/・history.jsonlなど | 実ファイル | Claude Codeが書く |

リンクはdot_claude/muse/link_muse.shが張る（冪等。既にあるものは消さず、_bkを付けて退避する）。変更の記録は、dot_claudeのGLOBAL_PROGRESS.md・GLOBAL_DECISIONS.mdに書く。
