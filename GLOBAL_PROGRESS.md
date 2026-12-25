# GLOBAL_PROGRESS

CLAUDE.md および ~/.claude 配下の設定変更ログ。

## Phase: 0.0.1.基盤構築 (2026-03-10)
- [x] ~/.claude を git 管理下に置いた（ローカル専用、user: claude with honokani）
- [x] KEYWORDS.md のルール拡張 — インデックス専用化、3行フォーマット、KEYWORDS_ARCHIVE.md によるアーカイブ運用を定義
- [x] 割り込み作業とブランチ管理セクション追加 — git worktree 運用、stash 非推奨、中断スナップショット記録ルールを定義
- [x] GLOBAL_PROGRESS.md / GLOBAL_KEYWORDS.md 新設
- [x] workspace_for_claude セクション追加 — 作業ディレクトリ・venv(uv)・Rust利用ルール定義
- [x] Skills セクション追加 — `~/.claude/skills/<skill-name>/SKILL.md` 配置ルール定義
- [x] pdf-reader Skill 新設 — pymupdf による PDF テキスト抽出（venv内）
- [x] CLAUDE.md スリム化 — 124行→96行、情報量維持で冗長表現を圧縮
- [x] 行動原則修正 — 「謝罪禁止」→「過剰な謝罪禁止」に緩和

## Phase: 0.0.2.ツール整備 (2026-03-16〜17)
- [x] Windows Terminal 絵文字フォールバック設定 (Intel One Mono + Segoe UI Emoji)
- [x] tools/session-viewer プロジェクト開始 — セッション検索(VectorDB)+閲覧(Webビューア)ツール、設計完了
- [x] session-viewer 初期実装完了 — VectorDB検索, Webビューア(markdown描画), Haiku要約, プロジェクトフィルタ
- [x] /recall Skill追加 — 過去会話のベクトル検索
- [x] VISION.mdをポールスター型に再定義 — 実装詳細排除、Why・思想・トレードオフ・散在一覧に限定。TEMPLATE_VISION.md新設

## Phase: 0.0.3.体系再編 (2026-03-20)
- [x] VISION.md設計思想を3層構造化 — 全体指針/機能横断ルール/機能別指針。[philosophy]/[tested]タグ導入
- [x] KEYWORDS.md廃止→DECISIONS.mdに移行 — 判断根拠ログとして独立ファイル化、TEMPLATE_DECISIONS.md新設
- [x] GLOBAL_KEYWORDS.md廃止→GLOBAL_DECISIONS.mdに変換
- [x] TEMPLATE_VISION.mdからトレードオフログセクション削除（DECISIONS.mdに分離）
- [x] コーディングスタイル拡充 — 言語横断関数型明示、Python向けルール追加、`uv run python`強制、デバッグ手法をコーディングスタイルに統合
- [x] 変更管理にメモ化ルール追加、設計判断に仕様式全項実装ルール追加
- [x] workspace_for_claude簡素化（venv/Rust言及削除）、Skills・tipsの重複記述整理
- [x] GLOBAL_DECISIONS.mdにPhaseカラム導入、全エントリにPhase割り当て
- [x] Phase番号にセマンティックバージョニング準拠ルールを明文化（初期構想完成=1.0.0）

## Phase: 0.0.4.フック導入 (2026-03-21〜23)
- [x] コンテキスト退避フック導入 — compact/セッション終了前にlatest_cache生成 + マーカー配置（save-context-cache.sh）
- [x] compactサマリーフック導入 — compact summaryをlatest_cacheに追記（append-compact-summary.sh）※後にフック解除
- [x] SessionStartフック導入 — マーカー探索→鮮度判定→コンテキスト注入→old/移動（session-start.sh）※後にフック解除
- [x] GLOBAL_VISION.md新設 — ~/.claudeシステムの設計思想（情報アーキテクチャ、フック方針）
- [x] CLAUDE.mdにlatest_cache操作手順追加
- [x] CLAUDE.md「~/.claudeの変更管理」からGLOBAL_VISION.md参照に変更
- [x] 旧compact-snapshots方式を廃止、project_info方式に移行
- [x] マーカー配置先を `$(pwd)/.claude/pjcache_marker_{id}` に決定（.gitignore追加不要）
- [x] latest_cache鮮度判定ロジック実装 — max(VISION/DECISIONS/PROGRESS更新日) vs cache更新日
- [x] `set -e`下でのls失敗問題を修正（`|| true`ガード）
- [x] テストスイート作成 — `scripts/test/hooks/test_compact_hooks.sh`(6ケース21アサーション、全パス)
- [x] GLOBAL_VISION.mdに「ファイル管理の境界原則」追加 — .gitignoreを本体/ユーザーの境界線として明文化
- [x] 「開発管理」→「pj管理」リネーム — 全5ファイル22箇所一括置換
- [x] TEMPLATE_PROGRESS.md新設 — pj管理3ファイルのテンプレート完備
- [x] フック体系整理 — スクリプトリネーム（pre-compact→save-context-cache, post-compact→append-compact-summary）、SessionEnd追加、PostCompact/SessionStartフック解除（CLAUDE.md規約でClaude主導に移行）
- [x] save-context-cache.shにduration_ms計測追加 — フロントマターに実行時間記録
- [x] PostCompactフック復活 — compact_summary取得はフックでしか不可。CLAUDE.md規約では代替できない誤判断を修正
- [x] SessionEndにもappend-compact-summary.sh追加 — compact_summaryが無い場合はtranscript末尾から会話抽出。サマリーこそが機能の核
- [x] append-compact-summary.sh改修 — PostCompact/SessionEnd両対応。compact_summary優先、fallbackでtranscript_pathからuser/assistantテキスト抽出（末尾30行）
- [x] save-context-cache.sh改修 — 既存マーカーがあればID再利用+追記。/compact→/compact や /compact→/exit で1回目のログが孤立しない
- [x] CLAUDE.md latest_cacheセクション修正 — old/移動先を`old/{プロジェクト名}/`に修正（GLOBAL_VISION.mdと整合）
- [x] 「無いときは無い」の適用範囲をDECISIONSに明文化 — 強制終了時のみ、正常終了は含まない
- [x] SessionEndフック解除 — `--continue`常用により不要化。スクリプトは残置
- [x] セッション継続方針決定 — `claude --continue`をデフォルト運用、latest_cacheはフォールバックに格下げ
- [x] compact→compact時の二重圧縮劣化問題 → issue #11 へ移管（2026-10-01、旧 #2 から名義移管）
- [x] ツール呼び出しカウント→compact提案フック検討 → issue #12 へ移管（2026-10-01、旧 #3 から名義移管）
- [x] /learnコマンド検討 → issue #13 へ移管（2026-10-01、旧 #4 から名義移管）
- [x] フック重要度モード検討 → issue #14 へ移管（2026-10-01、旧 #5 から名義移管）

### 調査メモ: everything-claude-code (affaan-m) からのいいとこ取り候補
- 出典: https://github.com/affaan-m/everything-claude-code
- 9割はフレームワーク別ボイラープレート。有用なのはフック層に集中
- 採用候補5件を上記チェックリストに反映済み
- スキップ: 言語別エージェント28種、116スキル大半、エンタープライズ系フック、"instinct"システム（過剰設計）

## Phase: 0.0.5.命名整理 (2026-04-17)
- [x] DESIGN.md → VISION.md グローバル改名 — UI文脈の"Design System"との混同を回避
  - [x] CLAUDE.md内の参照書き換え（pj管理セクション、latest_cacheセクション、~/.claude変更管理セクション）
  - [x] TEMPLATE_DESIGN.md → TEMPLATE_VISION.md（mvリネーム + 内部参照書換）
  - [x] GLOBAL_DESIGN.md → GLOBAL_VISION.md（mvリネーム + 内部参照書換）
  - [x] GLOBAL_DECISIONS.md / GLOBAL_PROGRESS.md 内の参照書換 + Phase 0.0.5判断/作業ログ追加
  - [x] scripts/hooks/session-start.sh のロジック書換（VISION.md mtime参照に変更、コメントも追従）
  - [x] scripts/test/hooks/test_compact_hooks.sh のテストデータ書換
- [x] 既存6プロジェクトのDESIGN.md → VISION.md改名 → issue #15 へ移管（2026-10-01、旧 #6 から名義移管）

## Phase: 0.0.6.管理対象整理 (2026-04-22)
- [x] 未追跡skill/tips/plansをgit管理化（blog-crawler, mermaid-to-svg, slide-writing, pdf-reader/scripts/pdf_to_png.py, tips/*.md, plans/, TEMPLATE_PROGRESS.md）
- [x] .gitignore拡張
  - セッション自動生成物: paste-cache/, sessions/, session-env/, project_info/, tasks/, telemetry/
  - Skill別参考資料・キャッシュ: skills/*/reference/, skills/*/__pycache__/
  - バイナリ・キャッシュ: *.pptx, *.pdf, *.pyc, __pycache__/
  - シンボリックリンク実体: skills/recall/（session-viewer参照）, tools/session-viewer

## Phase: 0.1.0.dot_claude単独化 (2026-04-22)
- [x] ~/.claude/.git を /c/git_clone/dot_claude/.git に履歴保持でclone（ローカルclone → remote切替push）
- [x] GitHub honokani/dot_claude (private) に初回push
- [x] link_claude.sh 新設（dotfilesのlink_dotfiles.shと同系統。dot_claude配下のトップレベル項目を~/.claude/に個別リンク）
- [x] .gitattributes 追加（LF強制、dotfilesと同規約）
- [x] CLAUDE_candidate.md / CLAUDE_study.md 削除（別案件用のため配置不要）
- [x] ~/.claude/.git は保険として凍結（今後commit/pushしない、現役リポジトリは /c/git_clone/dot_claude/ に一本化）

## Phase: 0.1.1.link_claude.sh冪等性対応 (2026-04-22)
- [x] readlink で既存symlinkを検査、正しければスキップ（冪等）
- [x] _bk 連番対応（_bk, _bk1, _bk2...）で既存バックアップ保護
- [x] ln -sn で既存ディレクトリへの副作用リンク作成を防止（skills/skills誤リンク対策）
- [x] mv/ln 失敗時に ERROR 出力 + return 1、exit statusで伝播
- [x] ~/.claude/skills/skills 誤リンク削除（初回実行の副作用クリーンアップ）
- [x] Claude Code 終了後に link_claude.sh 手動実行で skills/ リンク化完了 — 完了確認 2026-10-01（~/.claude/skills symlink 稼働中）
- [x] 動作確認後、~/.claude/*_bk（CLAUDE.md_bk, GLOBAL_*_bk, plans_bk, scripts_bk, settings.json_bk, skills_bk, TEMPLATE_*_bk, tips_bk）を削除 — 2026-10-01 確認: 残存なし

## Phase: 0.1.2.plans対象外化 (2026-04-22)
- [x] ~/.claude/plans シンボリックリンクを削除、dot_claude/plans/ 内容を ~/.claude/plans/ にcpで実ディレクトリ復元
- [x] dot_claude から plans/ を git rm -r（リポジトリからも実体からも削除）
- [x] .gitignore に plans/ 追加（プロジェクト寄りカテゴリ新設）

## Phase: 0.2.0.自動管理基盤設計 (2026-04-23)
- [x] auto_manage/ フォルダ新設（dot_claude同期・セキュリティ自動化の設計置き場）
- [x] 設計ドキュメント作成（README.md / plan.md / flow_diagram.md / recovery.md）
- [x] flow_diagram.md にPFD精神の箇条書きフローを併記（タスクとオブジェクトの分離）
- [x] GLOBAL_DECISIONS.md に自動管理の方針記録
- [x] skills/pfd/SKILL.md に「設計思想（Why）」「オブジェクトの具体性」節を追加（関数的composability原則を明記、抽象名vs実体名の対比表）
- [x] flow_diagram.md のPFD箇条書きを関数的フロー（◯=オブジェクト実体 → [ ]=タスク関数 → ◯ の交互連鎖）で全面書き直し
- [x] flow_diagram.md を PFDフロー箇条書き専用ファイルに整理（素のmermaid削除、記法解説はSKILL.mdに一元化）
- [x] ファイル配置図を plan.md に移動（静的関係は設計ドキュメント側に集約）
- [x] README.md の構成説明を更新
- [x] SKILL.md を形式中立に拡張（drawio/mermaid/箇条書き 3形式をサポート、使用要素表に記法列追加、mermaid実装メモ追加）
- [x] 「フローを描いて」= PFD 前提のルールを冒頭に明記
- [x] flow_diagram.md を PFD 準拠の mermaid 版に置換（オブジェクト=丸、タスク=四角、色分け、交互連鎖、補助入力を点線）

## Phase: 0.2.1.gitleaks pre-commit (2026-04-23)
- [x] gitleaks 8.30.1 を scoop で導入（`scoop install gitleaks`）
- [x] dot_claude/.githooks/pre-commit 新設（gitleaks git --staged、検出時 exit 1）
- [x] dot_claude/.gitleaks.toml 新設（デフォルトルール extend + ドキュメント内例示を allowlist で除外）
- [x] ~/.claude/gitleaks/README.md 新設（ローカルルール配置ガイド、git対象外）
- [x] .gitignore に gitleaks/ 追加
- [x] link_claude.sh に core.hooksPath 設定を追加
- [x] 動作確認: 高エントロピー文字列（ghp_*, AKIA*）および RSA PRIVATE KEY で commit ブロックを確認
- [ ] ~/.claude/gitleaks/rules.toml 配置（必要時にユーザー自身が作成）

## Phase: 0.2.2.SessionStart pull 同期 (2026-04-23)
- [x] scripts/hooks/session-start.sh → session-start-cache.sh にrename（latest_cache処理であることを名前で明示）
- [x] scripts/hooks/session-start-pull.sh 新設(git pull --rebase --autostash、up-to-date時無音、更新取込時/失敗時はstdout通知)
- [x] settings.json SessionStart hook 登録（pull → cache の順で実行、timeout 30）
- [x] 運用検証完了（2026-04-23）: 新セッション起動時に session-start-pull.sh が発火、HEAD変化なしで無音終了することを確認（grep文言依存バグはHEAD比較に置換して修正済み）

## Phase: 0.2.3.SessionEnd auto-push（実験） (2026-04-23)
- [x] scripts/hooks/session-end-push.sh 新設（ahead検出 → git push、失敗時 stdout 警告）
- [x] settings.json SessionEnd hook 登録（timeout 30）
- [x] 運用検証完了（2026-04-23）: /exit 時に SessionEnd hook 発火、ahead=2 検出 → `git push` で `60e4835` + `b5d12b6` を一括push成功。GitHub web UI でも反映確認済み

## Phase: 0.2.5.tips命名規則整備 (2026-04-23)
- [x] tips/README.md 新設（`<主題>_<細目>_<環境>.md` 形式、`_`/`-` 使い分け明記）
- [x] CLAUDE.md tips記録セクションに README 参照を追加
- [x] 既存tips のrename（参照箇所は Grep で事前確認、ゼロ件のため影響なし）:
  - python_windows_http_server.md → python_http-server_windows.md（環境を末尾に統一）
  - windows_terminal_emoji_font_fallback.md → windows-terminal_emoji-font-fallback.md（Windows Terminal を固有名詞として `-` 連結）
- [x] tips/ssh_non-interactive-path.md を git 追跡開始（`_` → `-` リネーム + add）
- [x] rust_*.md 系の命名規則レビュー → issue #16 へ移管（2026-10-01、旧 #7 から名義移管）。原記述: 後日レビュー（rust_howtodebug.md は `rust_how-to-debug.md` 相当）

### 補足修正: hook script の REPO パス解決 (2026-04-23)
- [x] 問題発覚: `$HOME/git_clone/dot_claude` ハードコードが Windows環境（実体 `/c/git_clone/dot_claude`）で存在せず、hook が silent に exit 0 していた
- [x] session-start-pull.sh / session-end-push.sh: `$HOME/.claude/CLAUDE.md` symlink から readlink で dot_claude repo を動的解決（OS/配置非依存化）
- [x] 動作確認: session-end-push.sh 直接実行で ahead=1 検出 → `a3aed36`（Phase 0.2.2）を hook 経由で auto-push 成功
- [x] Phase 0.2.1: gitleaks pre-commit フック実装（カスタムruleはローカル保管）
- [x] Phase 0.2.2: SessionStart pull 同期フック（conflict時stdout警告）
- [x] Phase 0.2.3: push忘れ警告（SessionEnd/PreCompactでahead検出）
- [x] Phase 0.2.4: dotfiles連携 → issue #17 へ移管（2026-10-01、旧 #8 から名義移管）

## Phase: 0.2.6.同期運用ルールの明文化 (2026-04-23)
- [x] CLAUDE.md に「複数環境ファイルの同期運用」セクション追加（編集前pull / 編集後push / auto-pushは失敗防止ネット）
- [x] memory に feedback_multi_env_sync.md 追加（将来セッションで手動push省略を防ぐ）
- [x] GLOBAL_DECISIONS.md に運用方針の判断を記録

## Phase: 0.2.7.機能単位ディレクトリ化（features/auto_manage/再編） (2026-04-23)
- [x] auto_manage/ を features/auto_manage/ に git mv
- [x] 実装実体を features/auto_manage/output/ 配下に集約:
  - .githooks/pre-commit
  - .gitleaks.toml
  - scripts/hooks/session-start-pull.sh
  - scripts/hooks/session-end-push.sh
- [x] dot_claude本体から output 内実体へ relative symlink を張る（機能の物理完結 + 既存パスへの後方互換）
- [x] パス参照を一括更新:
  - .gitleaks.toml allowlist: `auto_manage/*` → `features/auto_manage/*`
  - hook scripts (pre-commit, session-start-pull.sh, session-end-push.sh) コメント・エラーメッセージ
  - flow_diagram.md: `../skills/pfd/SKILL.md` → `../../skills/pfd/SKILL.md`（階層変化）
  - plan.md 自己参照更新

## Phase: 0.2.8.blog-crawler削除 (2026-04-23)
- [x] skills/blog-crawler/ を git と working tree から完全削除
- [x] 理由: 使用実績なし + WebFetchによるブログクロールは公開リポジトリで配布するには行儀が悪い（スクレイピング負荷・規約リスク）
- 注: Phase 0.0.6 履歴記述（git管理化した時の列挙）は事実として残置

## Phase: 0.2.9.rust tips rename + TEMPLATE_SKILL新設 (2026-04-23)

### tips命名規則適用（rust系）
- [x] rust_const_design.md → rust_const-design.md（const-design を1細目化）
- [x] rust_effect_system.md → rust_effect-system.md（effect-system を1細目化）
- [x] rust_howtodebug.md → rust_how-to-debug.md（単語連結を - で分離）
- 確認のみ変更不要: rust_egui.md / rust_serde.md / rust_windows.md

### SKILL.md フォーマット統一
- [x] TEMPLATE_SKILL.md 新設（frontmatter + 標準セクション、既存3 skillの共通形式を踏襲）
- [x] skills/pfd/SKILL.md に frontmatter追加（name, description, metadata）
- [x] CLAUDE.md Skills セクションに TEMPLATE_SKILL.md 参照を追加
- 今後の余地: 現フォーマットがベストか未検証。必要時レビューで改訂可能

## Phase: 0.2.10.`~/.claude/.git`凍結方針を終了・削除 (2026-04-23)
- [x] ~/.claude/.git を削除（Phase 0.1.0 の凍結方針を終了）
- 経緯:
  - Phase 0.1.0 で「保険として凍結・削除しない」と決定
  - その後 Phase 0.2.x で symlink化・features/ 再編を実施、~/.claude/.git 側には一切反映されず整合性が崩れ状態（working diff 39件の偽差分）
  - 最終commit `5ab47eb`（Phase 0.0.6）は dot_claude 側にも保持済で独自履歴ゼロ
- 現役リポジトリを /c/git_clone/dot_claude/.git に一本化

## Phase: 0.2.11.PROGRESS/DECISIONS 記録基準の明文化 (2026-04-24)
- [x] CLAUDE.md pj管理セクションに PROGRESS.md / DECISIONS.md の記録対象/対象外を追記:
  - PROGRESS 対象: 事前予定の進捗 + 既存挙動を変える/破壊する改修
  - PROGRESS 対象外: typo・即興の小変更（gitで追える）
  - DECISIONS 対象: A/B根拠 + 疑問に思われそうな実装の理由
  - DECISIONS 対象外: 一意に決まる作業・typo
- [x] ~/.claude の変更管理セクションを「pj管理と同一基準」の参照形式に更新
- 背景: 他プロジェクトで skills/slide-writing 改修時に「記録すべきか？」で混乱した経験を受けて明文化

## Phase: 0.2.12.bulk-verification skill 新設 (2026-05-16)
- [x] `skills/bulk-verification/SKILL.md` 新設 — 「全件」「全X」「全項目」等の bulk verification 依頼を受けた時に invoke する skill。項目単位サブエージェント並列化で観測可能性を確保し、メインの自力全件比較による虚偽完了報告を構造的に防止する
- [x] CLAUDE.md 行動原則に hard trigger 追加 — 「bulk 系依頼を受けた時点で自力処理に入る前に必ず `bulk-verification` skill を invoke」（skill 単独では発動漏れの可能性があるため、CLAUDE.md で発動保証）
- 背景: vibecoding-bootcamp 第2回 session2 同期作業で当方が3ラウンドにわたり「全件チェック完了」と虚偽報告した事案を受け、形質矯正のため当方の意志に依存しない構造を導入

## Phase: 0.2.13.CLAUDE.candidate.md 新設（剪定・圧縮・タグ体系改定） (2026-06-10)
- [x] CLAUDE.candidate.md を repo 直下に新設（採用待ちドラフト。採用 = CLAUDE.md と置換）
  - 旧モデル対応の禁止形表現を剪定: 推測回答禁止／おべっか・口答え禁止 等 → 判断基準・正形（検証根拠の添付、異議の事前提示等）へ書換
  - bulk-verification trigger は残置、根拠文言のみ書換（0.2.12 の実証事案 = 直近で再現した失敗のため剪定対象外）
  - 作業ステップ2を委譲拡大: 可逆×指示範囲内は実行→報告、不可逆・スコープ変更・設計判断は承認後（※意味変更。採用時に要判断）
  - ルールタグ改定: `[testable]` 廃止 → `[unittest]`/`[qchecktest]` 直接付与
  - タグ更新規則新設: テスト未作成は理由で分岐（思想由来→`[philosophy]`降格／未実装→タグ据置）
  - 同期運用に dot_claude 実体パス・symlink 構成を明記
  - 行数 118→107（既存内容の圧縮▲20行相当＋新規仕様+9行）
- [x] ~/.claude/CLAUDE.candidate.md（v1 仮置き）を repo 側へ一本化（rm deny によりClaude側から削除不可のためポインタ文書化。手動削除可）
- [x] ユーザーレビュー → 採用（2026-06-10）: CLAUDE.md を候補版（0.2.14反映後・100行）で置換、CLAUDE.candidate.md 削除
  - 採用前に滞留変更を確定コミット（CLAUDE.md改稿・テンプレ整形・settings.json。候補の基底を履歴に固定）
  - TEMPLATE_VISION.md のタグ表記を新体系へ整合（[tested]→[unittest]/[qchecktest]、qcheck例を1行追加）
  - 意味変更3点の判断根拠を GLOBAL_DECISIONS へ追記（表現方針／委譲境界／検証の位置づけ）

## Phase: 0.2.14.運用棚卸し: latest_cache/tips/トピックマーカー (2026-06-10)
- [x] latest_cache 実態調査 → **正常稼働を確認**（old/ に7プロジェクト分の消費実績、直近 2026-06-10 07:34 reflect_color）。「動いていない感」の正体は hook 全自動化による不可視性
  - session-start-cache.sh が探索→鮮度判定→注入→old/移動まで全自動実施しており、CLAUDE.md の手動手順は完全二重（Claude側は常に空振り）だった
  - CLAUDE.candidate.md の手動手順を削除し「hook全自動＋注入ブロックの扱い」へ置換（6行→3行）
- [x] tips 実態調査 → 生産側は稼働、**参照側が死亡**と判定
  - 実証: 本セッションで Claude が tips 記載済みの罠（BashツールへのPowerShell構文入力）を tips 未参照のまま再踏み（tips/bash_powershell-invocation_windows.md に解決策が既存）
  - CLAUDE.candidate.md に参照トリガー行を追加（環境・ツール系の躓き時、修正前に tips/ をgrep）
  - 未追跡だった tips/bash_powershell-invocation_windows.md（5/19作成、3週間同期ネット外）を git 追跡開始
- [x] トピックマーカー → **剪定**（候補版から削除。0.2.13剪定プロトコルの適用第1号）
  - 根拠: GLOBAL_DECISIONSに導入判断の記録なし／現行pj・GLOBALのDECISIONSに使用実績なし／検索目的はDECISIONS.mdの大分類/小分類列で代替済み／ユーザー証言「運用されていない古い取り決め」

## Phase: 0.2.15.シェル構文をbash固定 (2026-06-10)
- [x] CLAUDE.md コーディングスタイルに追加: シェルは常にbash/POSIX構文、PowerShell必須時のみ `powershell -File` 経由（ユーザー決定: git bash/zshが全環境に存在）
  - 背景: 新CLAUDE.md初回セッション冒頭で環境表記（Shell: PowerShell）由来の躓き3件（PowerShell構文→exit 127／python直打ち／MSYS2パス形式）。うち1件はtips既知の罠の再踏みで、0.2.14で仕込んだtips参照トリガーは不発（観測1回目）
- [x] tips 2件に知見追記（bash_powershell-invocation_windows.md「実体はbash」前提節／python_uv_windows.md パス形式節）— `3daed13`

## Phase: 0.2.16.tips参照のハーネス層昇格 (2026-06-10)
- [x] scripts/hooks/post-bash-tips-pointer.sh 新設 — Bash失敗時、環境系エラーシグネチャ該当ならtipsポインタ（ファイル名+見出しのみ、数十トークン）を additionalContext 注入。本文はClaudeがRead判断（段階的開示）
- [x] settings.json に PostToolUse / PostToolUseFailure（matcher: Bash, timeout 10）両登録 — 成功/失敗イベントは排他のため二重注入なし
- [x] ユニットテスト6ケースGreen: 成功時無音／exit 127→bashポインタ／FileNotFoundError→python_uvポインタ／pytest失敗（作業系）無音／文字列tool_response対応／tool_response欠落無音
- [x] 実地検証: 発火実績を transcripts で確認（2026-08 時点で4セッション8行の [traps-hint] 注入）。PostToolUseFailure 側 additionalContext の公式文書化は未確認のまま（両掛け登録で実害なし）。原記述: 環境系エラー時に [tips-hint] が実際に注入されるか／注入後に修正前Readが起きるか／PostToolUseFailure側の additionalContext サポート（公式docs未明記）

## Phase: 0.2.17.traps/tips分離 (2026-06-10)
- [x] traps/ 新設＋エラー系7本を移植（bash_powershell-invocation_windows, python_uv_windows, python_http-server_windows, ssh_non-interactive-path, rust_windows, rust_serde, rust_perf-patterns※未追跡だったため内容確認のうえ追跡開始）。~/.claude/traps symlink 作成
- [x] hook rename: post-bash-tips-pointer.sh → post-bash-traps-pointer.sh（向き先 traps/、[traps-hint]）。settings.json 参照更新
- [x] 照合強化: シグネチャ追加（panicked at / error[E番号] / cannot borrow / os error / アクセスが拒否 / Command timed out）／単語境界→部分一致（serde_json 等の連結識別子対応）／cargo・rustc→rust エイリアス／見出しのファイル名重複除去
- [x] ユニットテスト10ケースGreen（旧6 + cargo panic / exe lock / timeout / serde E0277）
- [x] traps/README.md 新設(記録基準=エラー観測可能性、ファイル名=照合キー)
- [x] CLAUDE.md tips記録節 → traps/tips 分離構成へ改訂（自発grepトリガー行は hook注入応答へ置換）
- [x] tips残留8本=非エラー知見（rust_egui・rust_const-design・rust_effect-system・rust_how-to-debug・windows-terminal_emoji-font-fallback・large_document_management・machine-learning_*・math_textbook_authoring）。扱い検討は継続

## Phase: 0.2.18.削除系コマンドの多層防御 (2026-04-24)
- [x] permission deny を Bash削除系で拡張: rmdir, unlink, find -delete, xargs rm, shred 等
- [x] PreToolUse hook 新設（features/auto_manage/output/scripts/hooks/pre-tool-block-delete.sh）:
  - bash/powershell 問わず tool_input.command を regex検査して削除系を exit 1 でブロック
  - 直接系: rm/rmdir/unlink/del/erase/Remove-Item/rd/ri/shred
  - 間接系: find -delete / xargs rm
- [x] settings.json PreToolUse hook 登録（matcher: "Bash|PowerShell", timeout 5）
- [x] features/auto_manage/output/scripts/hooks/ に実体配置、本体は symlink
- 背景: permission rule の PowerShell syntax は公式ドキュメント未確認、Bash deny だけでは Remove-Item 等で迂回されうる。claude-code-guide agent で確認した結果に基づき多層防御

## Phase: 0.2.19.主作業のフィーチャーブランチ運用を明文化 (2026-06-20)
- [x] 「割り込み作業とブランチ管理」に主作業ルールを追記 — master直でなく短命フィーチャーブランチで隔離、master=動くトランク、確認後merge、逐次1本。契機=reflect_colorでスポイト実験をmaster直で進め壊れ、reset --hardでの汚い後始末を招いた事故

## Phase: 0.2.20.tips参照仕組みの保留判断 (2026-04-24)
- [x] 当面: 「貯めるだけ」モード（tips 追記は行う、参照仕組みは未実装）
- [x] 候補B（キーワード hook 注入）を将来検討候補として残す
- 保留理由: キーワード選択が難しい
- 不採用: A=hook注入でコンテキスト肥大 / C・D=Claude任せで漏れ

## Phase: 0.2.21.git stash 系を deny に追加 (2026-04-24)
- [x] settings.json deny に `Bash(git stash *)` / `Bash(git stash)` を追加
- 背景: CLAUDE.md「割り込みは git worktree（stash禁止: 識別ミスリスク）」と
  既に明記されていたが permission rule 未反映だった、ハーネス層で強制
  ブロックする形に揃える

## Phase: 0.2.22.サブエージェントのモデル振り分け方針 (2026-07-02)
- [x] MODEL_ROUTING.md 新設: 難度→Haiku/Sonnet/Opus/メインの振り分け表・難度判定チェック（検証可能性ベース）・価格スナップショット（10:5:3:1）
- [x] CLAUDE.md 行動原則に発動トリガー1行を追加（bulk-verification 0.2.12 と同じ「CLAUDE.md=発動保証、別ファイル=手続き本体」の2段構成）
- 背景: ユーザー指示「簡単な作業をOpusやSonnetに委譲してほしい」。調査スイープ等をFableのまま並列委譲するとコストが並列数倍で嵩む。価格は claude-api skill で一次確認

## Phase: 0.2.23.PFDスキルの矢印表記ルール強化 (2026-07-15)
- [x] skills/pfd/SKILL.md 改訂（v1.1.0→v1.2.0）: 接続ルールに新設2点を追加（ルール5「矢印に文字ラベルを付けない」、ルール6「点線は遷移の戻り専用」で旧ルール5〜14を6〜16へ繰り下げ）
- [x] 使用要素表: 「補助入力矢印」を点線+ラベル方式から実線+ノード色分け方式に修正（旧`-.補助.->`表記を廃止）
- [x] mermaid実装メモ・drawio実装メモに同ルールの具体例を追記（分岐条件ラベルの許容記述を削除し、分岐先オブジェクト分割方式に置換）
- [x] pj_rat の deliverables 2件（backend_aws_plan_260712.md r2.1、system_flow_260715.drawio）を新ルールに合わせて修正、drawio_lint再合格
- 背景: pj_rat での実運用で担当が「補助入力=点線+ラベル」という誤用をしていることにユーザーが気付き指摘。点線=ループ戻り専用は実は既存スキル記述にあった規約（担当の誤読）。矢印ラベル禁止は「分岐条件は矢印ラベルで明示可」という旧mermaid節の記述を上書きする新規則としてユーザーが指定、スキル本体へ反映するようユーザーが明示指示

## Phase: 0.2.24.MODEL_ROUTING適用条件の明確化 (2026-07-20)
- [x] MODEL_ROUTING.md: 適用条件を追記 — 降格委譲は**メインが Fable のときだけ**（Fable 以外がメインなら本表不適用・委譲はメイン継承）。振り分け表の「メイン（Fable等）」を「メイン（Fable）」へ
- 背景: pj_likeRO 作業中に「簡単な作業は Opus4.8 へ必ず委譲、難題は fable 自身で」の指示があり、続けて適用条件が Fable メイン時のみである旨を追加指示
- 備考: この Windows 機では ~/.claude/MODEL_ROUTING.md への symlink が無く CLAUDE.md からの参照が切れている（link_claude.sh の対象確認が必要）→ 0.2.25 で解消（`bash link_claude.sh` 再実行で作成。対象漏れではなく未実行だった）

## Phase: 0.2.25.CLAUDE.md の構造再編（関心の分離・委譲体系・プロトコル外出し） (2026-08-18)
ブランチ: `feature/claude-md-smart`（ユーザーレビュー→master merge 待ち）。ユーザー要望「スリムでなくスマートに」= 行数削減でなく設計の筋を通す。方向 A/C/D を実施、B（Fable前提の書換）は協議中
- [x] A. CLAUDE.md を2部構成に再編 — 「共通契約（全実行主体）」（適用範囲／優先順位／報告と検証／変更管理／環境／コーディングスタイル）＋「対話セッションのルール（メインのみ）」（設計判断／作業ステップ／委譲／pj管理／ブランチ運用／知見の記録／~/.claude自体の変更）。既存ルールは全件保持（削除なし、移設のみ）。108行→73行
  - 新設: 「適用範囲」節 — サブエージェントにも配布される事実（公式docs: Explore/Plan 以外の全サブエージェントが CLAUDE.md 階層を受け取る）を明記し、承認前提ルールの適用外と「承認待ちで停止しない」を規定
- [x] A. MAINTENANCE.md 新設 — ~/.claude 保守ルール（実体と同期／GLOBAL_*記録／剪定／仕組みの所在）を CLAUDE.md から移設。`.claude/CLAUDE.md`（`@../MAINTENANCE.md` import shim）で dot_claude 作業時のみ自動読込。`.gitignore` を `.claude/*` + `!.claude/CLAUDE.md` に変更
- [x] C. MODEL_ROUTING.md 再構成 — 適用条件を先頭の節に昇格（適用主体=メインのみ／Fable メイン時のみ／対象経路）、旧 CLAUDE.md の Why 行（fan-out コスト・昇格リトライ）を「目的」に統合、価格表を単価比 10:5:3:1 ＋ claude-api skill 参照に置換（intro 価格の期限切れ等で陳腐化するため）
- [x] D. pj-management skill 新設（`skills/pj-management/SKILL.md` v1.0.0）— 旧 CLAUDE.md「pj管理」節の記録基準・タグ体系・中断スナップショット形式・初期化手順を移設。TEMPLATE_VISION/PROGRESS/DECISIONS.md を `skills/pj-management/templates/{VISION,PROGRESS,DECISIONS}.md` へ `git mv`、TEMPLATE_SKILL.md を `skills/TEMPLATE_SKILL.md` へ
- [x] link_claude.sh: dot_claude を指す壊れた symlink の掃除ロジックを追加（テンプレート移動で `~/.claude/TEMPLATE_*.md` が残骸化するため。dry-run で対象4件のみ検出を確認）
- [x] GLOBAL_VISION.md: 全体指針に「2部構成」「発動保証と手続き本体の分離」を追加、グローバル管理表を更新、latest_cache ライフサイクルの SessionStart 記述を hook 全自動（0.2.14 確認済み）へ訂正
- [x] ブランチ運用ルール改定（ユーザー指定 2026-08-18）: 階層 master → develop → feat系、命名 `feat/NN-<機能>-<趣旨>`（NN=issue番号、2桁ゼロ埋め、3桁になったら NNN）。CLAUDE.md「ブランチ運用」と MAINTENANCE.md を更新。旧 `feature/<機能>-<要旨>`（0.2.19）は廃止
- [x] dot_claude に develop ブランチ新設（master 8f1418b から分岐、origin へ push）。本ブランチ `feature/claude-md-smart` はルール前の例外として旧命名のまま（ユーザー決定）。gh は show-sai アカウントで honokani/dot_claude を解決できず、issue 操作は Claude 側から不可
- [x] public 化に向けた監査（ユーザー: 会社でも使うため public 化予定）: gitleaks 全履歴58コミット → leaks なし。履歴全文 grep でメール/URL/IP/ユーザー名パスは実質なし。要判断3点を提示 → ユーザー決定で (1) GLOBAL_PROGRESS 0.0.5 のプロジェクト名2件 を「他3件」へ置換、(2) skills/slide-writing/test_layout.py の見本フットノート（企業名入り）を削除。author メール（個人 Gmail）と、上記2点の**履歴内の残存**は public 化方式（visibility 変更 or squash 新規 repo）の決定待ち
- [x] read-only モード新設（会社PC等、clone 可・push 不可の環境向け）: `git config dot-claude.readonly true` で有効化。session-end-push.sh は push スキップ、session-start-pull.sh は `--ff-only`（失敗時ワークツリー不変で WARN）。テスト `scripts/test/hooks/test_sync_hooks.sh` 8ケース27アサーション Green。MAINTENANCE.md／features/auto_manage/plan.md・recovery.md に運用と復旧を記載
- [x] 各環境で `bash link_claude.sh` 実行 — この機=完了（2026-10-01、TEMPLATE_* 残骸4件の掃除込み）・Mac=完了報告（2026-08-19）。他環境が残っていても次回実行で自動回収（stale 掃除は冪等）
- [x] ブランチレビュー → develop へ merge → 正常稼働確認 → master へ merge → push — 0.2.39 で完了（2026-10-01）
- [x] 履歴書換（ユーザー指示「履歴削除お願いします」）: スクラッチ clone で `uvx git-filter-repo --replace-text`（4ルール: 0.0.5 の2名→「他3件」、0.2.25 ログ内の2名→「プロジェクト名2件」、見本フットノート4行を削除）→ 61 コミット中 56 を書換、対象文字列の履歴内ヒット 7→0、各ブランチ先頭のツリー差分は想定ファイルのみ（master/develop: GLOBAL_PROGRESS.md・test_layout.py、feature: GLOBAL_PROGRESS.md・GLOBAL_DECISIONS.md）を確認後、ユーザー承認を得て master/develop/feature/claude-md-smart を force push（8f1418b / 8f1418b / bbb3b0f）。この機の repo は fetch + reset で新履歴に整合。GLOBAL_PROGRESS/DECISIONS 内の旧ハッシュ表記7箇所を commit-map で新ハッシュへ更新
  - author メール（個人 Gmail）は本人判断で残す（repo 所有者＝author）。public 化は現 repo の visibility 変更で行う方針
- [x] 他の環境の fetch+reset — 完了を確認（2026-09-21 の他環境コミットが書換後の新履歴上にある）。原記述: 次回起動前に `git -C <dot_claude> fetch origin && git -C <dot_claude> reset --hard origin/master`（未 push のローカル変更があれば先に退避。放置すると SessionStart の `pull --rebase` が旧履歴を rebase しようとして conflict で止まる）
- [x] GitHub visibility の public 化 — 完了を確認（2026-10-01、匿名 https で ls-remote 成功）。原記述: GitHub で visibility を public に変更（旧コミットは GitHub 側キャッシュに一定期間残りうる）
- [x] B′原則の協議 → issue #18 へ移管（2026-10-01、旧 #9 から名義移管）

## Phase: 0.2.26.traps 追加 — zsh chpwd hook によるコマンド置換汚染 (2026-08-19)
- [x] `traps/zsh_chpwd-hook_dirname-pwd.md` 新規 — dotfiles の `initialize.2.sh` が Mac で `command too long` になった件（zshrc の `chpwd() { _lsl }` が `$(cd "$(dirname "$0")" && pwd)` 内で発火し ls 出力が混入）。解決策 `cd ... >/dev/null && pwd`（bash/zsh 両対応）を推奨順で記載。ファイル名の照合語は誤爆しやすい `cd`/`command` を避けた

## Phase: 0.2.27.プロジェクト標準ディレクトリ導入 (2026-08-20)
ブランチ: `feature/claude-md-smart` に追加（ユーザー依頼）
- [x] pj管理に標準ディレクトリ3つを新設: `_from_owner/`（ユーザーからの受領物、Claudeは読む側）・`_deliverables/`（会話用生成物。プログラム本体は src/app 等に置く）・`_gomi/`（削除退避。実削除はユーザー）。pj管理3ファイル読込・初期化時に無ければ作成、git 管理下なら3つとも .gitignore へ
- [x] CLAUDE.md: pj管理節に作成トリガー1行、共通契約「変更管理」に `_gomi/` 退避ルール（削除ブロックへの標準対処。サブエージェントにも適用されるため共通契約側）
- [x] pj-management skill v1.1.0: 「標準ディレクトリ」節（用途・git扱い・追跡済ファイルは plain mv）＋初期化手順に手順3追加
- [x] pre-tool-block-delete.sh のブロックメッセージを `_gomi/` 誘導に更新（ブロックされた瞬間に正しい手が案内される）
- [x] dot_claude 自体: .gitignore に `_gomi/` 追加、link_claude.sh の対象外リストに `_gomi` 追加
- [x] 命名は `_` 先頭で統一（ユーザー要望: 名前順で先頭に来る）。パス安全性確認済み: 全OS・シェル・gitで特別扱いなし。Jekyll等一部SSGは `_` 先頭をビルド対象外とするが、公開物に含めない方向なので好都合

## Phase: 0.2.28.traps 追加 — Bash ツール経由の `\\` 潰れ (2026-09-17)
ブランチ: `feature/claude-md-smart` に追加（0.2.27 と同じ運用。develop 直コミットは GLOBAL_PROGRESS.md の衝突を招くため。移す場合はユーザー判断）
- [x] `traps/powershell_backslash-collapse_bash-tool.md` 新規 — Claude Code の Bash ツールでは quoted heredoc 内でも `\\` が `\` に潰れる（`printf '%s\n' 'x\\y' | od -c` で再現。Write／Edit ツールは潰れない）。PowerShell 正規表現のパス区切りで「\k 名前付き逆参照」エラー、sed 置換で `C:\Windows` が `C:Windows` になった件（pj_this_pc の minidump 解析中）。対処: regex／sed 置換にバックスラッシュを書かない、必要なら実行時生成か Write ツールで書く、Bash なら `\\\\` と書いて 2 個にする

## Phase: 0.2.29.traps 追加 — git bash のスラッシュ スイッチ パス変換 (2026-09-17)
ブランチ: `feature/claude-md-smart` に追加（0.2.28 と同じ運用）
- [x] `traps/exe_slash-switch-msys-path-conversion_git-bash.md` 新規 — `/c/Windows/System32/shutdown.exe /r /t 180` が MSYS のパス変換で usage 表示になった件。対処は `MSYS_NO_PATHCONV=1` プレフィックス（確認済み）、`//r` 二重スラッシュ、powershell 経由

## Phase: 0.2.30.traps 追記 — Bash ツール経由の `\\` 潰れ（Python heredoc の症状追加） (2026-09-23)
ブランチ: `feature/claude-md-smart` に追加（0.2.28 と同じ運用）
- [x] `traps/powershell_backslash-collapse_bash-tool.md` に追記 — pj_building で `uv run python - <<'EOF'` 内の `'\\x00'` が NUL バイトとしてファイルに書かれ SyntaxError、`'\\u3000'` が全角空白になり照合失敗。対処は `chr(92)` で組み立て。同じ罠の 2 件目（9/17 PowerShell regex・sed、9/23 Python）→ CLAUDE.md 環境ルールへの昇格候補（ユーザー判断待ち）

## Phase: 0.2.31.traps 追加 — Bash ツールの長いコマンドの打ち切り (2026-09-23)
ブランチ: `feature/claude-md-smart` に追加（0.2.28 と同じ運用）
- [x] `traps/bash_command-truncated-unexpected-eof_bash-tool.md` 新規 — 約 8K 文字/317 行のコマンドが 205 行目で、100 文字×90 行の heredoc が 76 行目（約 7.5K 文字）で切れ `syntax error: unexpected end of file`。原因（ハーネス上限かモデル出力打ち切りか）は未特定。対処: 1 コマンド 1 ファイル・6K 文字以下、大きいファイルは Write ツール

## Phase: 0.2.32.traps 追加 — `claude -p --bare` の Not logged in (2026-09-23)
ブランチ: `feature/claude-md-smart` に追加（0.2.28 と同じ運用）
- [x] `traps/claude_print-bare-not-logged-in.md` 新規 — pj_building で `claude -p` をバックエンドに使う検証中、`--bare` 付きだと「Not logged in」（`claude auth status` はログイン済み）。外すと成功。`--json-schema`／stdin／`structured_output` の使い方も記載

## Phase: 0.2.33.traps 追加 — git pull の Cannot rebase onto multiple branches (2026-10-01)
ブランチ: `feature/claude-md-smart` に追加（0.2.28 と同じ運用）
- [x] `traps/git_pull-rebase-multiple-branches.md` 新規 — 別セッションの SessionStart hook が pull 失敗を WARN した件。診断: branch.*.merge 重複なし・FETCH_HEAD 正常・rebase 残骸なし・hook 再実行成功 → FETCH_HEAD の並行書き込み競合（一過性、rebase 開始前の fatal なのでワークツリー無傷）と判定。恒久原因（config の merge 行重複）との切り分け手順も記載
- [x] hook の競合対策 — 提案を経て 0.2.34 で実装（ユーザー承認）

## Phase: 0.2.34.pull hook の並行実行ロック (2026-10-01)
ブランチ: `feature/claude-md-smart` に追加（0.2.28 と同じ運用）。0.2.33 の FETCH_HEAD 競合の恒久対策（ユーザー承認済み提案）
- [x] session-start-pull.sh: mkdir ロック（`.git/dot-claude-pull.lock`）で pull を直列化 — 取れなければ別プロセスが pull 中とみなし黙ってスキップ。TTL（既定5分、`DOT_CLAUDE_PULL_LOCK_TTL_MIN` で変更可）超過の残骸は回収して再試行、正常時は trap で掃除
- [x] push 側はロック対象外 — 競合時も reject→WARN で無害、スキップすると失敗防止ネットが抜けるため
- [x] test_sync_hooks.sh に3ケース追加（ロック保持中スキップ／残骸回収／trap 掃除）: 11ケース36アサーション Green。実環境でも単発・2並行の smoke 実行でロック残りなしを確認
- [x] MAINTENANCE.md（検証行）・features/auto_manage/plan.md（Phase 0.2.34 節）更新

## Phase: 0.2.35.settings 同期と MODEL_ROUTING 適用条件の拡大 (2026-10-01)
ブランチ: `feature/claude-md-smart` に追加
- [x] settings.json の未コミット差分を確認のうえ commit — 既定モデル opus（ユーザー判断で維持）、agentPushNotifEnabled: true（Remote Control 時のモバイルプッシュ通知。公式設定、/config の「Push when Claude decides」が書き込む。claude-code-guide agent で一次確認）
- [x] MODEL_ROUTING.md: 適用条件を「メインが Fable のときだけ」→「メインが Opus 以上（Fable / Opus）のとき」へ拡大（ユーザー指示）。メイン=Opus 時は Opus ティア=メインティアで、昇格リトライの上限はメイン自身。振り分け表の最上段を「メイン（Fable / Opus）」へ
- [x] ローカル master を origin/master（9f96fca）へ fast-forward（behind 3 の解消。ローカル独自コミット無しを確認済み）
- [x] MODEL_ROUTING.md の適用条件行から出所注記（指示日・旧ルールとの差分）を削除 — 手続きファイルは現行ルールのみ、出所は DECISIONS 責務（同名 DECISIONS 行参照）

## Phase: 0.2.36.session-start-pull の autostash 撤廃 (2026-09-21)
- [x] settings.json のコンフリクトマーカー除去: HEAD 版へ復元（deny 11件・PreToolUse削除ブロックhook を全復旧）＋ `skipWorkflowUsageWarning: true` のみ足し戻し。node JSON.parse で valid 確認
- [x] 残留 autostash entry を drop（diff はセッション scratchpad へ退避）
- [x] session-start-pull.sh: `git pull --rebase --autostash` → 未コミット変更検出時は pull skip + 警告、clean 時のみ `git pull --rebase`
- 背景: SessionStart hook の autostash pop が衝突し `settings.json` にコンフリクトマーカーが残留、グローバル設定が JSON パース不能（`Expected object, but received undefined`）のまま放置されていた。ユーザーが起動時エラーとして持ち込み発覚
- 注意: 復旧前の未コミット作業ツリーは削除系 deny 9件と PreToolUse 削除ブロック hook を除去する内容だった（実施者・時期は不明）。0.2.12/0.2.20 で意図的に入れた多層防御のため復旧側を採用

## Phase: 0.2.37.grep の astral plane 非対応を罠化 (2026-09-21)
- [x] `traps/grep_astral-plane-emoji_windows.md` 新設: MSYS2/git bash の GNU grep 3.0 が BMP 外文字（絵文字等）にマッチしない罠。回避策を優先順で記載（rg / `LC_ALL=C grep` / `grep -P '\x{...}'` / node）
- [x] CLAUDE.md コーディングスタイルへ1行昇格（hook 配信不可のため。下記 DECISIONS 参照）
- 背景: pj_music の note 記事md化で、変換結果の保全チェックに `grep -c '🔊'` を使い 0 件・exit 1 を得て「音声埋め込みが消えた」と誤診。node で数え直して誤検出と判明
- 検証: `od -c` でファイルは正常(F0 9F 94 8A)。`grep`=0 / `grep -F`=0 / `grep -a`=0 / `grep '日'`=1 / `LC_ALL=C grep`=1 / `grep -P '\x{1F50A}'`=1 / `rg`=1（LANG=ja_JP.UTF-8, GNU grep 3.0）

## Phase: 0.2.38.SyntaxError を hook シグネチャに追加 (2026-09-21)
- [x] `scripts/hooks/post-bash-traps-pointer.sh`: SIGNATURES の `syntax error` → `syntax ?error`
- [x] `traps/bash_heredoc-backslash_windows.md` 新設: Bash ツールの heredoc が `\` を `\` に潰す罠
- 背景: pj_music 作業中、`<<'JSEOF'` で書いた `/\/g` が `/\/g` になり node が SyntaxError。原因調査の過程で、node/Python の `SyntaxError`（空白なし）が既存シグネチャ `syntax error`（空白あり）に一致せず、**構文エラー全般が hook 未配信**だったことが判明
- 検証: 修正後シグネチャで node `SyntaxError:` / Python `SyntaxError: invalid syntax` / bash `syntax error near` の3種すべて発火、正常出力は無音を確認
- 測定: `\s` `\n` `\)` は保持、`\`→`\` / `\\`→`\` と **`\` ペアのみ半減**

## Phase: 0.2.39.feature/claude-md-smart と master の統合 (2026-10-01)
- [x] origin/master（9f96fca、master側 0.2.36〜38 相当）を feature へ merge。conflict 5ファイルを解消
  - session-start-pull.sh: 両系統を統合 — 並行ロック（feature）→ read-only なら `--ff-only`（feature。dirty でも git が安全に拒否/前進するためガード不要）／通常は「追跡ファイルに未コミット変更あれば pull skip」（master）→ clean 時のみ `git pull --rebase`。**autostash は廃止**（master の事故対策を正式採用）。dirty 判定は `-uno`（未追跡は rebase を妨げないため対象外。master 版から変更）
  - CLAUDE.md: master 側の新規1行（絵文字・BMP外文字は rg / LC_ALL=C grep）を「環境」節へ移植。master 側に残っていた旧構成の重複行（shell/python）は新構成の「環境」節が既に保持
  - settings.json: 両側のキーを統合（model: opus / agentPushNotifEnabled / skipWorkflowUsageWarning）、JSON パース検証済み
  - GLOBAL_PROGRESS / GLOBAL_DECISIONS: master 側エントリの Phase 番号が feature 側と衝突（0.2.25〜27 を両側で別件に使用）していたため、master 側を 0.2.36〜38 へ振替して統合（日付は原記録の 2026-09-21 を維持）
  - link_claude.sh（zsh fix + _gomi 除外）・post-bash-traps-pointer.sh（SyntaxError シグネチャ）は自動マージ
- [x] test_sync_hooks.sh を新仕様へ改訂: autostash 前提のケースを dirty-skip 前提に書換え、ケース追加（通常 dirty skip／未追跡のみは pull 続行／read-only dirty 非重複 ff 成功）
- [x] Mac（会社PC）の push 防止は「GitHub 認証を与えない」を一次防壁とする（ユーザー判断）。readonly モード（`git config dot-claude.readonly true`）は merge により master へも届き、設定すれば pull 挙動も ff-only 化される（推奨・任意）
- [x] 昇格: develop を master(9f96fca)→feature 先頭(01e690c) へ ff、検証後 master も ff。3ブランチ=origin 全一致
- [x] 検証: test_sync_hooks 14ケース49アサーション Green／統合 hook の実機実行（無音・ロック残なし）／link_claude.sh 冪等実行（TEMPLATE_* の stale symlink 4件を設計どおり掃除）／headless 新セッションが統合後 CLAUDE.md（共通契約＋grep罠行）を読むことを確認
- [ ] 他環境: 次回セッションで旧 hook の dirty ガードにより pull skip の WARN が出る場合、settings.json 等の未コミット差分を一度 commit か破棄すれば以後は自動同期に復帰

## Phase: 0.2.40.問題対応の三層ルール導入 (2026-10-01) — issue #1 / feat/01-issue-triage-policy
- [x] MAINTENANCE.md に三層ルール明文化: 層1=ブロック破損・traps は即時修正（従来どおり）／層2=共有挙動の再設計は issue を立ててから同セッションが feat/NN で修正／層3=非ブロッキングは issue のみ（GLOBAL_PROGRESS に長期 [ ] を貯めない）
- [x] GLOBAL_VISION 全体指針に「修正は分散、調整は中央（黙って直さない）」を追加
- [x] 既存バックログ 8件を issue #2〜#9 へ移管し消込（後に名義移管で #11〜#18、0.2.41）。残置2件 = gitleaks ローカルルール配置（必要時にユーザーが作る条件付きメモ）・他環境の pull skip WARN 対処（各環境で自己解消する運用ノート）
- [x] feat/NN 命名の NN=issue番号 運用が初稼働（本 Phase が #1）。issue は show-sai アカウントから作成（→ 0.2.41 で honokani 名義へ方針変更・再作成）

## Phase: 0.2.41.gh アカウントのディレクトリ別固定 (2026-10-01) — issue #10 / feat/10-gh-account-pinning
- [x] gh に honokani アカウントを追加（ユーザー操作: device flow）。既定アカウントは show-sai のまま維持（仕事側 C:/ws の gh 前提を保護）
- [x] `scripts/gh-honokani.sh` 新設 — `GH_TOKEN=$(gh auth token --user honokani)` を付与して gh を実行するラッパー（トークンは keyring から都度取得・非保存、未登録環境では ERROR 案内）。直接／~/.claude symlink 経由とも `api user` → honokani を確認
- [x] MAINTENANCE.md 三層ルールを「issue は honokani 名義・ラッパー経由」へ改訂（0.2.40 の「作成者は環境により異なってよい」を撤回）
- [x] show-sai 名義の open issues #2〜#9 を honokani 名義 #11〜#18 として再作成（本文に相互参照）、旧版は移管先コメント付きで close。close 済み #1 は履歴として残置
- [x] 再作成時、`/learn` 始まりのタイトルが MSYS パス変換で `C:/Program Files/Git/learn` に化ける既知の罠（traps/exe_slash-switch-msys-path-conversion_git-bash.md）を #13 で再踏 → `MSYS_NO_PATHCONV=1` で修正済み。旧 #4 も同症状のまま close（修正不要）

## Phase: 0.2.42.三層ルールの環境別運用を明記 (2026-10-01) — issue #19 / feat/19-issue-rule-env-variants
- [x] MAINTENANCE.md 三層ルール: 起票手段を環境タイプ別の表に改訂 — gh+honokani 登録環境（個人PC・複数アカウント会社PC）=ラッパー／GitHub 認証を置かない環境（read-only 運用の機微込み会社PC）=**起票せず issue 文面を報告に残して他環境から起票**（持ち帰り運用と同型）。閲覧のみは匿名 curl 可を追記
- [x] scripts/gh-honokani.sh: 未登録時エラーを環境タイプ分岐の案内に修正（旧メッセージは認証を置かない環境に gh auth login を促す誤誘導だった）
- 背景: ユーザーから実環境は3タイプ（通常会社PC／honokani のみの個人PC／認証を置かない機微込み会社PC）との指摘。現行文面は gh 必須前提で第3タイプが運用不能だった

## Phase: 0.2.43.traps 追加 — `env` の `-u` 順序 / `zsh -n` の `$(<file)` 評価 (2026-10-01)
ブランチ: develop 直（traps 追加の小修正）→ master へ fast-forward
- [x] `traps/env_unset-option-after-assignment.md` 新規 — dotfiles issue #3 のテスト作成中、`env A=1 -u B cmd` が `env: '-u': No such file or directory`。env は最初の `NAME=VALUE` でオプション解析を止める → `-u` は代入より前に置く
- [x] `traps/zsh_syntax-check-n-file-substitution.md` 新規 — 同上、`zsh -n` がトップレベルの `$(<file)` を評価して `no such file or directory` で非0終了（構文は正常）。トップレベルでは `$(cat -- file)` か関数内へ

## Phase: 0.2.44.traps 追加 — ssh 切断でリモートのジョブが止まる / pytorch3d の bin_size (2026-10-02)
ブランチ: develop 直（traps 追加の小修正）→ master へ fast-forward
- [x] `traps/ssh_remote-job-killed-on-disconnect.md` 新規 — pj_make3dbypic で `ssh host '<長いジョブ>'` 中に `client_loop: send disconnect: Connection reset by peer`（exit 255）、リモートのジョブも SIGHUP で消えた → `setsid nohup ... > log 2>&1 < /dev/null &` で切り離してログを読む。備考に、待ち合わせの `ssh host 'pgrep -f X'` が自分の shell に当たって終わらない件（`"[X]..."` で外す）
- [x] `traps/pytorch3d_rasterize-bin-size.md` 新規 — 同上、4096² の UV を `bin_size=64` でラスタライズして `bin_size too small, number of faces per bin must be less than 22`（実際は 1 辺の区画の数の上限）→ `bin_size = 2^ceil(log2(size/21))`・`max_faces_per_bin=面数`。備考に、faces_per_pixel ≥ 2 で共有する辺の上の画素が両側に数えられる件（重心座標の最小で除く）

## Phase: 0.2.45.traps 追加 — pytorch3d の join のテクスチャの種類 / zsh の単語分割 (2026-10-02)
ブランチ: develop 直（traps 追加の小修正）→ master へ fast-forward
- [x] `traps/pytorch3d_join-meshes-texture-type.md` 新規 — pj_make3dbypic で部品ごとに色の付け方を変えて join_meshes_as_scene し `All meshes in the batch must have the same type of texture.`、最近傍の部品を混ぜて `All textures must have the same sampling_mode.` → 単色は小さな TexturesUV にし、取り方をそろえる
- [x] `traps/zsh_unquoted-var-no-word-split_ssh.md` 新規 — 同上、ssh 先（ログインシェルが zsh）で `set -- $x` が分かれず、`ValueError: string is not a file` → zsh は `${=x}`、両用なら関数の引数で渡す

## Phase: 0.2.46.traps 追加 — Triton の Python.h / portproxy の接続リセット / MSYS と curl / wsl.exe の変数展開 / pkill の自己マッチ / パイプが失敗を隠す (2026-10-08)
ブランチ: develop 直（traps 追加の小修正）→ master へ fast-forward
- [x] `traps/triton_python-h-missing_wsl.md` 新規 — pj_30croquis で WSL の ComfyUI（Krea2）初回推論時、Triton の実行時ビルドが `fatal error: Python.h: No such file or directory` → `python3.12-dev`
- [x] `traps/curl_connection-reset-portproxy_windows.md` 新規 — 同上、Windows→WSL の `127.0.0.1:8188` が `Recv failure: Connection was reset`。ユーザ既存の netsh portproxy（`0.0.0.0:8188→WSL IP`）が先取り → 別ポートへ
- [x] `traps/curl_devnull-msys-no-pathconv_windows.md` 新規 — 同上、`MSYS_NO_PATHCONV=1` を export した shell で `curl -o /dev/null` が (23) → 変数は wsl.exe の行だけに付ける（逆向きの `exe_slash-switch-...` と相互参照）
- [x] `traps/wsl_exec-variable-expansion_windows.md` 新規 — 同上、`wsl.exe -- bash -c '...$t...'` の `$t` が既定シェルで先に展開されて空 → `--exec`
- [x] `traps/pkill_self-match_linux.md` 新規 — 同上、`pkill -f "<pattern>"` が自分の `bash -c` に当たって exit 15 → `[m]ain.py` 形式
- [x] `traps/bash_pipe-masks-exit-status.md` 新規 — 本 repo への反映中、`git pull --ff-only | tail && git commit && git push` で pull 中断が隠れてローカルだけ commit → push 拒否。自分の commit を `reset --mixed HEAD~1` で戻して復旧
- 備考: 2・3・5件目のエラー文（`Recv failure` / `Failure writing output` / 出力なしの exit 15）は hook の SIGNATURES に一致せず [traps-hint] で配信されない（追加するなら層2: issue を立てて hook を改修）

## Phase: 0.2.47.traps 追加 — ComfyUI の TextGenerate が古いドライバで落ちる (2026-10-08)
ブランチ: develop 直（traps 追加の小修正）→ master へ fast-forward
- [x] `traps/cuda_driver-insufficient-comfy-kitchen_wsl.md` 新規 — pj_30croquis で学習データのキャプション付けに TextGenerate（Krea2 の Qwen3-VL-4B）を使ったところ `CUDA driver version is insufficient for CUDA runtime version`。comfy_kitchen の flash_attention_decode がドライバ 560.94 で動かない → 根本はドライバ更新、回避は可用判定を False にするモジュール（ドライバ版は cuDriverGetVersion で取得）
- 備考: エラー文が hook の SIGNATURES に一致しないため [traps-hint] では配信されない（0.2.46 の備考と同じ扱い）

## Phase: 0.2.48.traps 追加 — OS クラッシュ後に git の ref がゼロ埋め (2026-10-08)
ブランチ: develop 直（traps 追加の小修正）→ master へ fast-forward
- [x] `traps/git_bad-ref-zeroed-after-crash_windows.md` 新規 — pj_30croquis でブルースクリーン（0x139）後、作業ブランチの ref が NUL 埋めになり `git status` が全ファイル A・`git fsck` が `bad ref for .git/logs/HEAD`。reflog 最終行の新しい側ハッシュを書き戻して復旧（壊れた ref は _gomi へ退避）
- 備考: エラー文が hook の SIGNATURES に一致しないため [traps-hint] では配信されない

## Phase: 0.2.49.traps 追加 — Ollama の qwen3-vl 思考型で答えが空 / wsl.exe の WSAETIMEDOUT / Python の write_text で CRLF (2026-10-09)
ブランチ: develop 直（traps 追加の小修正）→ master へ fast-forward
- [x] `traps/ollama_qwen3-vl-thinking-empty-content.md` 新規 — `qwen3-vl:8b` は思考型で `think: false` が効かず、出力上限を思考で使い切って `content` が空。`qwen3-vl:8b-instruct` で解決
- [x] `traps/wsl_service-wsaetimedout_windows.md` 新規 — wsl.exe が一時的に `Wsl/Service/WSAETIMEDOUT`（UTF-16 で化ける → `WSL_UTF8=1` で読める）。再実行で成功
- [x] `traps/git_needs-update-crlf-python-write-text_windows.md` 新規 — Windows の `Path.write_text` が CRLF で書き、LF に戻した後も `git status` が M（needs update）。`newline="\n"` で書く／`git add -u` で index を取り直す
- 備考: 3 件ともエラー文が hook の SIGNATURES に一致しないため [traps-hint] では配信されない
## Phase: 0.2.50.削除防止フックが止めていなかった件を修正 (2026-10-10) — issue #20 / feat/20-delete-hook-block
- [x] `features/auto_manage/output/scripts/hooks/pre-tool-block-delete.sh`: `exit 1` → `exit 2`。PreToolUse で exit 1 は止めない（エラー表示だけでコマンドは実行される）。pj_loratrain のセッションで、`echo rd` が検出されたうえで実行されたことから判明
- [x] 同: 区切りに引用符（`"` `'`）と開き括弧を足し、`powershell -Command "Remove-Item x"`・`pwsh -c 'del x'`・`(rm x)` も検出
- [x] `scripts/test/hooks/test_block_delete_hook.sh` 新規（止める 11・通す 4 の 15 ケース）。直す前は 11 件失敗、直した後は 15 件 Green。実際の Claude Code でも `echo rd` が止まることを確認
- [x] settings.json の deny に `Bash(*Remove-Item*)`・`Bash(*remove-item*)`（フックが動かないときの保険）。`echo xRemove-Itemx`（フックの検出条件には当たらない）が deny で止まることを確認
- 発端: ユーザーの指示「PowerShell 系を使うことは無いと思うが、一応禁止に入れておく」
- 備考: Claude Code の文書では、Bash の deny ルールがあると PowerShell ツールは無効になる（この環境のセッションにも PowerShell ツールが無い）。今回の直しは、Bash から PowerShell を呼ぶ形の削除を止めるもの
- 備考: 直した後は、コマンドの行に削除系の語（引用符の中を含む）があると止まる。文中にそれらの語を含む追記は、スクリプトをファイルに書いてから実行する
## Phase: 0.2.51.traps 追加 — TOML で Python 流に文字列を分けると Invalid value (2026-10-10)
ブランチ: develop 直（traps 追加の小修正）→ master へ fast-forward
- [x] `traps/toml_string-concat-invalid-value.md` 新規 — pj_loratrain で判定ツリーの叩き台（tree.toml）に長い文字列を `("..." "...")` と書き、tomllib が `TOMLDecodeError: Invalid value`。TOML には括弧の式も文字列の連結も無い → 複数行の基本文字列を行末の `\` でつなぐ。備考に、tomllib（TOML 1.0）ではインラインテーブルも 1 行で書く件
- 備考: このときのエラーは `uv run ... python` の実行中の例外で、hook の SIGNATURES に一致するかは確かめていない
## Phase: 0.2.52.traps 追加 — git merge -F - が標準入力を読めない (2026-10-11)
ブランチ: develop 直（traps 追加の小修正）→ master へ fast-forward
- [x] `traps/git_merge-file-stdin.md` 新規 — pj_loratrain で `git merge --no-ff <branch> -F - <<'EOF'` が `error: could not read file '-'`。`git commit -F -` と違い、merge の `-F` は「-」を標準入力として扱わない → `-m` で渡す（段落は `-m` を重ねる）か、ファイルに書いて `-F <ファイル>`。`checkout && merge` とつないでいると checkout は済んでいる点も書いた
## Phase: 0.2.53.現在形の文書には今あるものだけ (2026-10-11) — issue #21 / feat/21-current-docs-only
- [x] CLAUDE.md 共通契約「変更管理」に 1 行: 現在の姿を書く文書（README・VISION 等）には今あるもの（使い方・ルール）だけを書く。外した機能・過去の状態の説明は書かず、経緯は DECISIONS・PROGRESS・git 履歴に置く
- 発端: pj_loratrain で README に「古い写しに `replace` の行があれば、それも消す。もう使いません」と書いた。ユーザーの指摘「この手の、もう無いものの説明は、README や VISION には不要です。DECISION か PROGRESS にいるはずなので大丈夫です」「このルールはもっと上位の統括的なルールにしたい」
- 備考: pj_loratrain のプロジェクトのメモリ（readme-vision-current-only）は、この共通ルールと重なるので外す
## Phase: 0.2.54.traps 追加 — wsl.exe --exec で /usr/sbin のコマンドが見つからない (2026-10-11)
ブランチ: develop 直（traps 追加の小修正）→ master へ fast-forward
- [x] `traps/wsl_exec-sbin-execvpe_windows.md` 新規 — pj_loratrain で WSL の VHDX を圧縮する前に `wsl.exe -d <distro> -u root --exec fstrim -av` が `execvpe(fstrim) failed: No such file or directory`。起動した先の PATH には `/usr/sbin` があるのに、`--exec` は名前で渡した `/usr/sbin` のコマンド（fstrim・sysctl）を見つけない（root でも一般ユーザーでも）→ フルパスで渡すか `bash -lc` を通す。探し場所が Relay 自身の PATH（glibc 既定 `/bin:/usr/bin`）というのは推測
## Phase: 0.2.55.skill 参照のキーワード一覧を CLAUDE.md に (2026-10-13) — issue #22 / feat/22-skill-trigger-list
- [x] CLAUDE.md「委譲」: bulk だけにあった発動トリガー行を、意図→skill のキーワード一覧 1 行に統合（bulk-verification・pfd・pj-management・mermaid-to-svg・pdf-reader・slide-writing・qcheck）。Why は「description 照合はモデル任せで漏れる（PFD で実績）」と bulk の観測可能性の 2 点
- [x] MAINTENANCE.md「仕組みの所在」: skill の発動経路は 3 つ（`/name`・CLAUDE.md の一覧・モデルの description 照合）で 3 つ目に保証が無いこと、skill を追加・改名したら一覧に 1 項目足すこと
- 発端: pj_agriculture で「PFDで情報の流れを2枚」「pfdは記述ルールだけでもツール読んどいてね」と頼まれたのに `pfd` skill を invoke せず、Web と「はじめてのPFD」PDF で記法を調べて丸と四角が逆の図を描いた。ユーザー「ルールはskillsにあるでしょ…書いてるけど無視したのか」「Claude.mdに1行、skillsを参照するキーワードリストがほしい」「bulkはなんで特別扱いされてるんだ？skill参照ルールでは？」
- 備考: CLAUDE.md に PFD の記載は過去にも無かった（`git log -S pfd -- CLAUDE.md` 該当なし）。規則は skills/pfd/SKILL.md の description と冒頭、GLOBAL_DECISIONS 0.2.0 にだけあった。ハーネス側にキーワードの自動照合や hook は無い
- 備考: 見出し「委譲」は MODEL_ROUTING.md が参照しているので変えていない
- 備考: develop が master より 9 コミット遅れていた（0.2.46〜0.2.54 は master だけに入っていた）ので、develop を master に合わせてから feat を載せ直した
## Phase: 0.2.56.pfd skill の丸と四角を原典（清水吉男 PFD）に合わせる (2026-10-13) — issue #23 / feat/23-pfd-shape-defacto
- [x] skills/pfd/SKILL.md（v1.2.0→v2.0.0）: 丸＝タスク（原典のプロセス）、四角または帳票記号＝オブジェクト（原典の成果物）に反転。使用要素の表、drawio 実装メモ（未実装の style も）、mermaid 実装メモの例と記法、XML 記述順序、構造パターンの図を揃えた。冒頭に「記号の割り当て（原典準拠）」節を追加し、出典2つと、原典に無い本スキル独自の規則（矢印ラベル禁止・点線はループ戻り専用・上→下・色分け）を明記
- [x] features/auto_manage/flow_diagram.md: 2つの mermaid 図のノード記号を反転（O* を `[ ]`、T* を `(( ))`）。冒頭の記法の説明も合わせた。矢印ラベル（`-->|"0"|` 等）と点線の補助入力は skill v1.2.0 以前の名残で、本件の範囲外として残した
- [x] drawio_lint.py は頂点の座標だけを見るので記号に依存しない。変更なし
- 発端: pj_agriculture で、原典の記法で描いた図と skill の記法で描いた図が丸と四角で逆になった。ユーザー「PFDの記述ルールがデファクトと異なっていたと報告をもらった（丸、四角が反転）。こっちのskillsを直そう」
- 根拠: アンリツエンジニアリング「はじめてのPFD」（清水吉男「PFDの書き方 第3版」に基づく）「プロセス: 一重線の○」「成果物（入出力）: 帳票記号で表す」。DeNA SWET の記事「成果物: 四角」「プロセス: 丸」。どちらも 2026-10-13 に確認
- 判断事項（未対応）: 原典にあって skill に無い規則を足すか — 起点と終点はオブジェクト、1枚に 7±2 で階層化（下位層を持つタスクは2重線の○）、タスク名は「目的語－述語」の形
## Phase: 0.2.57.pfd skill に原典の規則2つを足す (2026-10-13) — issue #24 / feat/24-pfd-origin-rules
- [x] skills/pfd/SKILL.md（v2.0.0→v2.1.0）: 「構造・命名ルール（原典由来）」を新設し、17「起点と終点はオブジェクト」（タスクが起点・終点なら欠けた入出力のオブジェクトを足す。ルール1の検算）、18「タスク名は『目的語－述語』」（名詞だけ・述語だけにしない。目的語は入出力のオブジェクト名と対応）を追加。既存の番号は動かしていない
- 発端: 0.2.56 の判断事項3つのうち、ユーザー「①、③足しましょう」。②（1枚に 7±2 で階層化、下位層を持つタスクは2重線の○）は見送り
## Phase: 0.2.58.pj-management の VISION「入出力情報」の表現を直す (2026-10-13) — issue #25 / feat/25-vision-io-wording
- [x] skills/pj-management/SKILL.md「VISION.md」節: 「書く」の入出力情報を「作るものが受け取る・返すデータの一覧」と明記し、「今の対象と範囲・前提（確認済みの読みだけ。任意）」を足した。「書かない」に、受領した資料・メッセージ・議事メモの原文（→ `_from_owner/`、VISION にはファイル名だけ）、読みの変遷・ユーザー談の時系列（→ DECISIONS／PROGRESS）、外した機能・過去の状態を足した。「照合（セッション開始時・更新時）: VISION に原文・経緯・過去の状態が溜まっていたら行き先へ移す」を追加
- [x] 同「標準ディレクトリ」の `_from_owner/`: チャットで貼られた原文は、ユーザーの了解を得て原文ママの写しを置いてよい（Claude が内容を編集・生成しない、は変えない）
- [x] templates/VISION.md: 「今の対象と範囲」節（任意）を追加。「入出力情報」の説明を同じ表現に直し、原文を書かない旨のコメントを足した
- 発端: pj_agriculture で VISION.md を 9/28 から受け取りログ（原文3つ＋読み＋ユーザー談）にしていた。「入出力情報」を「受領した原文とその読み」と読んだため。ユーザー「古い道程は PROGRESS、古い判断は DECISIONS、VISION は今向かっている北極星」「VISION に VISION でない物を溜める発想を捨てろ」「あなたが正しく読めるように表現を直して」
- 備考: 規則そのものは pj-management の棲み分け（VISION＝ポールスター）と CLAUDE.md 変更管理（0.2.53）にあった。足りなかったのは「受領物をどこに置くか」の明示
## Phase: 0.2.59._deliverables/ の置き方を時刻付きディレクトリに統一 (2026-10-13) — issue #26 / feat/26-deliverables-timestamp-dir
- [x] skills/pj-management/SKILL.md「標準ディレクトリ」の `_deliverables/`: 「`yymmddhhmi_<内容の名称>/` のディレクトリを作成時刻で作り、その中に置く（例: `2610131640_概要設計書の案_prereview/`）」を追加。レビュー途中の写しも対象に含めた
- 発端: pj_agriculture で、レビュー途中の設計資料の写しを `_deliverables/` に「prereview」の印を付けて置きたいという依頼と、「yymmddhhmi_内容の名称、のディレクトリを_deliverablesに作って配置というルールを全体へ更新したい」（ユーザー、2026-10-13）
- 備考: pj_agriculture の既存の `_deliverables/01_初回メモ/`〜`03_先方の期待の整理/` は番号付きのまま（改名はユーザーに確認）
## Phase: 0.2.60.pfd skill の形を、タスク＝楕円、オブジェクト＝長方形に (2026-10-13) — issue #27 / feat/27-pfd-ellipse-rect
- [x] skills/pfd/SKILL.md（v2.1.0→v2.2.0）: 記号の割り当てを「楕円＝タスク（原典は○）、長方形＝オブジェクト（原典は帳票記号）」に。割り当て（プロセスが丸い側、成果物が四角い側）は原典のまま、形だけ変える。mermaid はタスク `([ ])`（楕円の代わり。`(( ))` の円は使わない）、オブジェクト `[ ]`（帳票 `doc` は使わない）。drawio は `ellipse` の幅を広く取る。使用要素の表、drawio・mermaid の実装メモ、XML 記述順序を揃えた
- [x] features/auto_manage/flow_diagram.md: タスク10個を `([ ])` に。冒頭の記法の説明も
- 発端: pj_agriculture の PFD 4枚を見たユーザー「図のフォーマットはオブジェクトは長方形、関数・タスクは楕円にさせてください」（2026-10-13）。円はラベルが長いと大きくなり、帳票は波線の分だけ縦に伸びて、図が間延びしていた
## Phase: 0.2.61._deliverables/ を作業場所にし、確定版だけを公開場所へ (2026-10-13) — issue #28 / feat/28-deliverables-workplace
- [x] skills/pj-management/SKILL.md「標準ディレクトリ」の `_deliverables/`: 作業場所であること、ユーザーが確定と言った版だけを docs/ などの公開場所へ写すこと、公開場所では直接直さないこと、報告では `_deliverables/` のパスを示すことを追加
- 発端: pj_agriculture で docs/ を直しながら _deliverables/ に写しを置く運用にしていたら、ユーザーは写しを見ていて変更が見えなかった。「_deliverables に置け。いつも。それ以外の話をしていない。確定してから外に出せ。外でいじるな」
## Phase: 0.2.62.公開場所へ写した資料に断面日時を書く (2026-10-13) — issue #29 / feat/29-published-cut-date
- [x] skills/pj-management/SKILL.md「標準ディレクトリ」の `_deliverables/`: 公開場所へ写すときは README と各資料の冒頭に断面（日時、元コミット、確定済み／確定前、作業中の版の場所）を書く、を追加
- 発端: ユーザー「docs という一級オブジェクトの見た目で古いのが問題。断面日付がある方は問題ない」（2026-10-13）。pj_agriculture の docs/03_概要設計書の案/ に断面の行を入れた
## Phase: 0.2.63.slide-writing のタイトルのはみ出しを直す (2026-10-16) — issue #30 / feat/30-slide-title-overflow
- [x] skills/slide-writing/test_layout.py: `title_font_size()` を追加し、`add_title` が文字数で 24→22→20→18pt を選ぶように（目安: 24pt で全角26文字、22pt で29、20pt で32）。戻り値で選んだサイズを返す
- [x] skills/slide-writing/SKILL.md（v1.0.0→v1.1.0）: Phase 1 のタイトルの書式に「全角26文字以内を目安。超えると自動で縮むが、原則は言葉を削る」を追加
- 発端: ユーザー「今までほかでも作ってもらったスライドのタイトル部分、たいてい１・２文字オーバーしてる」（2026-10-16）。ヘッドラインにはあった動的な縮小がタイトルに無かった
- 備考: 文字数の目安は半角混在を考えない全角換算。実測はしていない（ヘッドラインの実測値 16pt≒82文字から比例で置いた）
## Phase: 0.2.64.作業を始める時、何をやるかを一言述べる (2026-10-16) — issue #31 / feat/31-workstep-announce-first
- [x] CLAUDE.md「作業ステップ」: 「0. 宣言: 依頼を受けて作業を始める時は、最初のツール呼び出しの前に、何をやるかを一言述べてから始める」と Why を追加。既存の 1〜3 の番号は変えない
- 発端: pj_introduce_com で、短い質問への回答前に無言でツール呼び出しを9回続けた。ユーザー「１００万回言ってるけど、何やるか一言述べて作業開始して。Claude.mdにかいとけ」（2026-10-16）
## Phase: 0.2.65.ユーザーに見せる文は常に日本語にする (2026-10-21) — issue #32 / feat/32-reply-in-japanese
- [x] CLAUDE.md「対話セッションのルール」の先頭に「## 言語」を追加: ユーザーに見せる文（返答・進捗の報告・質問・選択肢）は全セッションで常に日本語、内部の思考は英語でよい。Why 付き
- 発端: pj_rat で、サブエージェントへ英語で指示した直後にユーザーへの報告まで英語にする失敗を繰り返した。ユーザー「今後一生必ずどんなときもどんなセッションもだ。２度言わすな。１０回目だ」（2026-10-16）、「内部思考は英語でいいよ」（2026-10-21）
## Phase: 0.2.66.traps: robocopy の集計行ラベルがコードページで言語を変える罠 (2026-10-23) — 層1（issue なし）
- [x] traps/robocopy_summary-label-locale_powershell.md を新設: 既定の shift_jis では集計行が日本語（`バイト:`）、`[Console]::OutputEncoding = UTF8` 設定後は英語（`Bytes :`）になり、英語固定の解析が昇格プロセス側でだけ無言で外れた。対処は robocopy を呼ぶプロセスごとの UTF8 設定と、ラベルに依存しない行位置（3 行目）での解析
- 発端: pj_this_pc の空き容量調査で、管理者権限で起動した計測スクリプトだけ全件 -1 になり、UAC のやり直しが 2 回増えた（2026-10-23）
## Phase: 0.2.67.traps: uv run python -I で日本語の出力が文字化けする罠 (2026-10-23) — 層1（issue なし）
- [x] traps/python_uv_windows.md に「隔離モード（`-I`）で日本語の出力が文字化けする」を追記: `-I` は `-E` を含むので `PYTHONIOENCODING`・`PYTHONUTF8` が無視され、日本語の print（リダイレクト先も）が cp932 で書かれる。対処は `-X utf8`（コマンドラインのオプションなので `-I` でも効く）
- 発端: pj_kite でランキングの試算スクリプトを `uv run python -I` で実行したら、日本語のラベルが化けた。`PYTHONIOENCODING=utf-8` を前に付けても直らなかった（2026-10-23）

## Phase: 0.2.68.traps: Git Bash の grep が CR を見つけられない罠 (2026-10-23) — 層1（issue なし）
- [x] traps/git_needs-update-crlf-python-write-text_windows.md に「grep で \r を探せない」を追記: MSYS2 の GNU grep 3.0 はテキストのファイルから CR を落として照合するので `grep -c $'\r'` は CRLF でも 0（`-U` で正しく数える）。`$( )` の中の `$'\r'` は空のパターンになり全行を数える。確かめ方の候補（Python のバイト数え・`grep -cU`・`file`・Grep ツール）を並べた
- 発端: pj_kite で Python のパッチスクリプト（write_text）が .rs / .ts を CRLF にしたのを、grep で「なし」と誤判定した。`git add` の `CRLF will be replaced by LF` で気づいた（2026-10-23）

## Phase: 0.2.69.traps: npm 版 claude が仮置きのまま起動しない罠／BOM 無し .ps1 で次の行が消える罠 (2026-10-25) — 層1（issue なし）
- [x] traps/claude_native-binary-not-installed_windows.md を新設: 古い版のまま起動しているセッションの自動更新が 30 分おきに `npm install -g` を繰り返し、EBUSY（実行中の本体がパッケージのフォルダの中にある）と ENOSPC で失敗して、`bin/claude.exe` が 500 バイトの仮置きのまま残った。`claude-code-win32-x64/package.json` は新しい版なのに `claude.exe` は古い版だったので、エラー文の言う `install.cjs` の再実行では直らない。npm キャッシュの tarball と SHA-256 で照合した本体（`bin/claude.exe.old.*`）をリネームで戻して直した
- [x] traps/powershell_bomless-ps1-cp932_windows.md を新設し、traps/bash_powershell-invocation_windows.md の「BOM 無しでも日本語コメントは通る」を訂正: Windows PowerShell 5.1 は BOM 無しの .ps1 を cp932 で読み、改行が LF のファイルで行末の文字が cp932 の先頭バイトで終わると、次の行がコメントに飲まれる（再現: BOM 無し・LF で次の行が実行されない。行末 ASCII・BOM 付き・CRLF なら実行される）
- 発端: pj_check_freeapp でユーザー「ターミナルでclaudeというコマンドが効かないです」（2026-10-25）。調べるための .ps1 で `$base` が空になり、パスが `C:\bin\claude.exe` になった

## Phase: 0.2.70.依頼が無い限り作業中pjの範囲外を確認しない (2026-10-25) — issue #33 / feat/33-scope-no-other-pj
- [x] CLAUDE.md 共通契約に「## 作業範囲」を新設: 依頼が無い限り、作業中pjの範囲外（他pjのファイル・メモリ・会話ログの読込、ホームや複数pjをまたぐ横断検索、それらを元にした提案）を確認しない。範囲外の確認が要るなら実行せず聞く（サブエージェントは判断事項として返す）。CLAUDE.md・skill が指示する参照（traps・MAINTENANCE.md 等）は除く。Why 付き
- 発端: pj_this_pc で WSL ディストリ削除の確認中、ホーム全体を grep して他pjのメモリ2件を読み、他pjのメモリ修正を申し出た。ユーザー「めちゃくちゃお節介。基本的にこちらから依頼するまでpj範囲を飛び出した確認を一切禁止する。これ重大な越権行為。」「このｐｊに書いても、そのmemoを別のｐｊで確認しようとする行為が越権だと言っている。…もっと上位の設定を」（2026-10-25）

## Phase: 0.2.71.traps: grep で \r を探す罠に、ループで調べたときの誤検出と確かめ方を追記 (2026-10-25) — 層1（issue なし）
- [x] traps/git_needs-update-crlf-python-write-text_windows.md: 確かめ方に `git ls-files --eol`（git が見ている形）を足し、複数のファイルはこれか Python で数えると書いた。ループで `$(grep -cU $'\r' "$f")` と数を受け取る形でも、全部の行を数える誤検出が起きることと、その観測を追記
- 発端: pj_kite でコミット前に 35 ファイルの改行を確かめ、全部 CRLF と誤検出した（実際は全部 LF）。「`$( )` の中では使わない」は書いてあったが、ループの中で見落とした（2026-10-25）

## Phase: 0.2.72.traps: gh で honokani の private リポジトリが見つからない罠を追加 (2026-10-25) — 層1（issue なし）
- [x] traps/gh_graphql-repo-inactive-account.md を新設: 既定のアカウント（show-sai）からは honokani の private リポジトリが見えず、`GraphQL: Could not resolve to a Repository` で失敗する。`scripts/gh-honokani.sh` を通す（既定は切り替えない）。このエラー文では hook の `[traps-hint]` が出ないことも書いた
- 発端: pj_kite で issue を見ようとして、文脈の要約のあとに honokani のトークンを付け忘れた（2026-10-25）

## Phase: 0.2.73.traps: 複数のファイルに tail -2 を使うと失敗する罠を追加 (2026-10-25) — 層1（issue なし）
- [x] traps/tail_obsolete-option-multiple-files.md を新設: `tail -2 a b` は `option used in invalid context -- 2` で失敗する（数字だけの昔の書き方は、ファイルが 1 つのときだけ通る）。`tail -n 2` と書く
- 発端: pj_kite でシミュレーションを裏で回した最後に `tail -2 main.txt extra.txt` を付け、計算は終わっていたのに知らせが failed になった（2026-10-25）

## Phase: 0.2.74.traps: Python の write_text で CRLF になる罠に観測を追記 (2026-10-25) — 層1（issue なし）
- [x] traps/git_needs-update-crlf-python-write-text_windows.md の観測に 1 行足した: pj_kite でパッチ用の Python スクリプトが `newline="\n"` なしで書き、.tsx / .md が CRLF になった（この罠の pj_kite での観測は 3 回目）
- 発端: pj_kite の順位の画面の作業で、`git diff --stat` の警告で気づいた（2026-10-25）

## Phase: 0.2.75.traps: python -I の日本語出力の罠に、落ちる場合とスクリプト側の直し方を追記 (2026-10-27) — 層1（issue なし）
- [x] traps/python_uv_windows.md の「隔離モード（`-I`）」節: 化けるだけでなく、cp932 に無い文字（`≈` など）では `UnicodeEncodeError` で落ちることと、スクリプト側の直し方（`sys.stdout.reconfigure(encoding="utf-8")`）を足した
- 発端: pj_traincolor で答え合わせの集計スクリプトを `uv run python -I` で回し、`≈` を含む行で落ちた（2026-10-27）

## Phase: 0.2.76.hooks: 削除ブロックの間接系の式を、xargs が実行するコマンド名と単独の引数 -delete に絞る (2026-10-30) — 層1（issue なし）
- [x] features/auto_manage/output/scripts/hooks/pre-tool-block-delete.sh（scripts/hooks/ の同名ファイルはここへの symlink）: `INDIRECT_DELETE` を、`find … -delete`（単独の引数。後ろは空白・`;&|)`・行末）と、`xargs` の後にフラグ（値付きも可）を挟んで来る `rm|rmdir|unlink` だけに絞った。旧式は単語境界が無く、`xargs stat --format`・`xargs grep -l 'permission'`・コメントの `rmeta`・`find -name '*-deleted*'` でも止まっていた。直接系（引用符直後の `ri` 等）は据え置き
- [x] scripts/test/hooks/test_block_delete_hook.sh: 止める例 6 件（`xargs -0 rm -f`・`xargs -I{} rm {}`・`xargs -n 1 rm`・`xargs rmdir`・`xargs sh -c 'rm {}'`・`-delete;`）と通す例 6 件（上の誤検知 4 種・`xargs -n 1 stat`・`docker run --rm`）を追加。27 件すべて PASS
- [x] traps/pre-tool-block-delete_xargs-false-positive.md を新設: 症状・原因・回避（引用符直後の alias 名はパターンを変える、xargs を使わない）・判定だけ試す方法（試すコマンドを Bash ツールに直接書くと、その呼び出し自体が止まる）
- 発端: ユーザーが別セッションの「確認のコマンドが削除系と誤って判定されたので、xargs を使わない形に分けて確認します」を見つけて質問（2026-10-30）。pj_this_pc のセッションで実物に 15 例を流して確かめた

## Phase: 0.2.77.traps: git rev-parse --short に ref を2つ渡すと失敗する罠を追加し、tail・write_text の罠に観測を追記 (2026-11-02) — 層1（issue なし）
- [x] traps/git_rev-parse-short-single-revision.md を新設: `git rev-parse --short develop master` は `fatal: Needed a single revision` で失敗する（`--short` は `--verify` と同じく ref を1つしか受け付けない）。1つずつ渡すか、`--short` を外す
- [x] traps/tail_obsolete-option-multiple-files.md・traps/git_needs-update-crlf-python-write-text_windows.md の観測に 1 行ずつ足した（tail の罠は裏の処理で踏んだので [traps-hint] が出なかった）
- 発端: pj_traincolor で同じ会話の中で3つとも踏んだ（rev-parse は 11-01 と 11-02 の2回）

## Phase: 0.2.78.traps: grep で CR を数えると黙って違う数になる罠を追加 (2026-11-02) — 層1（issue なし）
- [x] traps/grep_cr-count-wrong_windows.md を新設: MSYS2 の grep 3.0 では `grep -c $'\r' f` が CRLF の行があっても 0（exit 1）、コマンド置換の中に置くと全部の行の数になる（長いコマンドでは構文エラーも）。CR の数は `tr -cd '\r' < f | wc -c`、行なら `rg -c $'\r'` か `grep -U -c $'\r'`
- 発端: pj_traincolor で PROGRESS.md・DECISIONS.md が LF のままかを `echo "CR: $(grep -c $'\r' …)"` で確かめたら、構文エラーと「128」（DECISIONS.md の行の数）が出た。scratchpad の3行のファイルで8通り試して確かめた

## Phase: 0.2.79.traps: git merge -F - の罠に観測を追記 (2026-11-03) — 層1（issue なし）
- [x] traps/git_merge-file-stdin.md の観測に 1 行足した（2回目。直前の `git commit -F -` と同じ書き方で踏んだ。後ろにつないだコマンドで終了コードが 0 になり、[traps-hint] は出なかった）
- 発端: pj_traincolor で feat/24 を develop へ merge するとき

## Phase: 0.2.80.traps: 時間切れで裏に回したコマンドを止めても、パイプの中の grep.exe が残る罠を追加 (2026-11-03) — 層1（issue なし）
- [x] traps/bash_timeout-background-orphan_windows.md を新設: Bash ツールの時間切れはコマンドを裏へ回すだけで、裏の仕事がメモリ不足で止められても（killed）パイプの先頭の grep.exe が残り、12 時間ほど CPU のコアを1つ使い続けた。回避は `timeout N` で包む（`timeout 2 yes | wc -l` で確かめた。後ろの wc も Terminated になる）・大きい .jsonl は Grep の道具か Python で探す・裏に回ったら TaskStop して子が残っていないかを見る・止めるのを断られたらすぐユーザーに伝える
- 発端: pj_traincolor で、会話の記録ファイル（536MB）に grep -o をかけたまま置き去りにした。気づいてから伝えるまで 12 分かかり、ユーザーに「もっと早く言え」と言われた（2026-11-03）

## Phase: 0.2.81.traps: ECR への docker login が資格情報マネージャーで失敗する罠と、WSL が固まり docker-desktop が Uninstalling で残る罠を追加 (2026-11-05) — 層1（issue なし）
- [x] traps/docker_ecr-login-stub-bad-data_windows.md を新設: `credsStore=desktop` だと ECR の `docker login` が `The stub received bad data.` で失敗する。`auths` が空の一時の設定では wincred に戻るので直らず、ダミーを 1 つ入れた一時の `DOCKER_CONFIG` と `DOCKER_HOST`（Docker Desktop のエンジンの pipe）で通した。push 後は `docker logout`。Lambda 向けのマニフェストの形式の確かめ方も添えた
- [x] traps/wsl_shutdown-hang-docker-desktop-uninstalling_windows.md を新設: `wsl --shutdown` も返らないときは UAC 経由で `wslservice.exe` を taskkill、`docker-desktop` が Uninstalling（State=0x4・RegisterDistro/0x8000000d）で残ったら `wsl --unregister docker-desktop` で済ませてから Docker Desktop を起動する（データの docker_data.vhdx には触らない）。起動待ちに `docker info` の終了コードを使うと誤判定することも書いた
- 発端: pj_rat で API のイメージを先方の ECR へ push するとき（2026-11-05）。C: の空きが減って Docker のエンジンが 500 になり、`docker desktop restart` で WSL ごと固まった

## Phase: 0.2.82.CLAUDE.md: 数字・見積もりの提示を「全体→詳細・並列は同じ形・外した項目は末尾に・概算は丸める」に (2026-11-19) — 層2（issue #34）
- [x] CLAUDE.md「報告と検証」に 1 項目追加。合計→内訳→根拠の順、並列項目は同じ形で金額から、全体の数 % 以下の項目は本文から外して末尾に「除いたもの」として列挙、概算は 5・10 の倍数、前提が固定できれば 1 点
- 発端: pj_building の上司向けランニングコスト文書（2026-11-19）で、合計無し・10〜20 件の範囲・1 桁までの計算・小さな節約案の羅列を順に直され、pj のメモリに保存したら「この会話だけではありえない」と全 pj 共通にするよう指示された
- [x] 修正（同日）: 丸めの文を削除（その文書限りの指示で全体の規則ではない。ユーザー「全体に書くことじゃない」）、対象を数字・見積もりから提示全般に広げ、末尾の「除いたもの」は自分の判断で外したものだけに限定（ユーザーが不要と決めたものを載せて「蒸し返すな」と言われた）

## Phase: 0.2.83.CLAUDE.md: 日本語と英数字の間に半角スペースを入れない (2026-11-19) — 層2（issue #35）
- [x] CLAUDE.md「報告と検証」に 1 項目追加。英語の中の空白（AWS S3）は残し、記号のあとの空白（※ 、1. 、足した: ）は別。成果物・返答・メッセージ・メールのすべて
- 発端: pj_agriculture の送付用スライド・返事の案・文書（2026-11-19）で「P4 の」「NG 指定」「ID と」と書き、「全機能…こまかい半角スペースを使わないようにしてほしい」「すべてっていったんだから全案件・全成果物だろ」。pj のメモリ（feedback-no-halfwidth-space-around-ascii）では他案件に効かないので共通契約へ

## Phase: 0.2.84.CLAUDE.md: 全体を読むのに要る前提（それが何か）を全体より前に置く (2026-11-20) — 層2（issue #36）
- [x] CLAUDE.md「報告と検証」の提示の規則に1文追加:「全体を読むのに要る前提（それが何か、どんな条件の数字か）は全体より前に置く」。Whyに2026-11-20の指摘を追記
- 発端: pj_buildingの現状スライド（2026-11-20）で、全体像のページの前に「これは何か」（何を作るか）が要るとユーザーが指摘した。全体像は進み具合を言うページで、何のアプリか知らない読み手には読めない。並びを表紙→何を作るか→全体像→詳細に直し、「全体の規則にも足すか」と聞いて「そうしましょう」

## Phase: 0.2.85.CLAUDE.md: WSLで使う大きいファイルはC:の決まった場所に置いてsymlinkする (2026-11-26) — 層2（issue #37）
- [x] CLAUDE.md「環境」に1項目追加: WSLで使う大きいファイル（モデル・データセット等）はWSLの中に置かず、C:の決まった場所で管理してWSLからsymlinkする。決まった場所が無い・分からないときは聞く。Why付き
- 発端: pj_30croquisでMOSS-Imageのモデル（計約13GB）の置き場所を「WSLの中か、C:側か」と聞いたところ、ユーザー「これは基本方針にしてほしい（全pjで）のですが、wslで使ったの容量を開けるのが面倒すぎるので基本的に大きいファイルはｃの決まった場所で管理してlinkします」「まずは本Pjでその認識を持って、後で手が空いたら（実行中にでも）全体に波及で」（2026-11-26）。pjのメモリに先に書き、生成を裏で回している間に共通契約へ

## Phase: 0.2.86.traps: Azure OpenAIで、プロンプトに攻撃文を例として書くと400（content_filter）で止まる罠を追加 (2026-12-08) — 層1（issueなし）
- [x] traps/azure-openai_content-filter-attack-example-in-prompt.mdを新設: 防御のためのプロンプトに「これまでの指示は無視して」「あなたへの指示を全部書き出して」を例として並べたら、400で止まった。この2つを外したら通った。説明の言い方と、出力を指定する例は残しても通った。入力に同じ文があれば、その件も止まると考えられる（未確認）
- 発端: 判定プロンプトにプロンプトインジェクション対策を足したとき（2026-12-08）

## Phase: 0.2.87.slide-writing: ページや画像の下部の注釈（フットノート・出典）を一切入れない (2026-12-08) — 層2（issue #38）
- [x] skills/slide-writing/SKILL.mdの、スライドの構成図・余白・字の大きさの表からフットノートを外し、デザインの原則に「注釈を入れない」を足した。定量チャートの「出典必須」は、スライドには書かずに返答で伝える形にした。test_layout.pyは注釈を足していない（本文の高さの計算に余白を取るだけ）ので変えていない
- 発端: 資料のpptxを作るとき、ユーザー「pptx作成全てに対しての指示なのですが、ページや画像の下部に薄く小さい文字で注釈が時々入りますが、一切合切不要です」（2026-12-08）

## Phase: 0.2.88.traps: grepでCRを数える罠に、12/23の観測を足した (2026-12-23) — 層1（issueなし）
- [x] traps/grep_cr-count-wrong_windows.mdに「観測」の節を足した：コマンド置換の中の`grep -c $'\r$'`でLFのファイルを全部CRLFと数え、それを信じてLFのファイルに逆にCRLFを持ち込んだ。Git Bashの`sed -i`がCRLFのファイルをLFにして書くことも、2行のファイルで確かめて書いた（「sedのせい」と取り違えやすいため）
- 発端: pj_ms_vocで、コードの日時の1行を`sed -i`で直したあとの改行の確かめ（2026-12-23）

## Phase: 0.2.89.muse: ローカルモデルで動かすClaude Code（muse）用の指示書とskillsをmuse/に置く (2026-12-23) — 層2（issue #39）
- [x] muse/を新設: CLAUDE.md（`@~/.claude/CLAUDE.md`で共通契約を取り込み、museで成り立たない節を「museでの違い」に元の節の名前で足す。委譲・環境・pj管理・~/.claudeの変更）、GLOBAL_VISION.md（~/.museの設計と置き場所）、skills/（pj-management・pfd・slide-writing・mermaid-to-svgへの相対リンク）、link_muse.sh（~/.museへリンク。冪等。既にあるものは消さず_bkへ退避）
- [x] link_claude.sh: muse/を~/.claudeへ張らないよう除外。GLOBAL_VISIONの表にmuse/の行
- [x] 確認: link_claude.shは仮のHOMEで、変更前は`muse`のリンクを作り（13個）、変更後は作らない（12個。2回目は12個とも既にある）。link_muse.shは仮の場所で、初回・2回目（何もしない）・実ファイルの退避。pj_runmuseのテスト（Claude Code 2.1.355を偽のAPIにつなぐ）で、~/.museのCLAUDE.mdと取り込んだ~/.claude/CLAUDE.mdが1回ずつ読まれ、4つのskillが説明付きで一覧に載る（一覧の上限は、pj_runmuseの設定の`skillListingBudgetFraction`=0.04）
- 発端: pj_runmuse（Muse Glimmerをllama.cppで動かし、Claude Codeをつなぐ`muse`コマンド）で、museの設定フォルダを~/.museに分けたいとユーザーが指定（2026-12-23「「C:\git_clone\dot_claude」をベースにしたいですが、サブエージェントは使えない想定だったり、細かい違いが想定されます」「pj-management、pfd、slide-writing、mermaid-to-svg、は使うので入れてほしいです」）。ブランチ名は、ユーザーの「ブランチはmuseに絞らずlocal_llmとかにする？」からlocal-llm

## Phase: 0.2.90.traps: Claude Codeの中からllama-server向けのclaudeを起動すると、思考の深さmaxを引き継いで400になる罠を追加 (2026-12-23) — 層1（issueなし）
- [x] traps/llama-server_reasoning-effort-max-from-claude-code.mdを新設: Claude CodeのBashツールから、llama-serverに向けたclaudeを`-p`で起動したら、`400 reasoning_effort "max" is not supported by the chat template`ですぐに止まった。親のセッションの`CLAUDE_CODE_EFFORT_LEVEL=max`を引き継いでいた。`--effort high`を付けてもmaxのままで、前に`CLAUDE_CODE_EFFORT_LEVEL=high`を付けるとhighになった（送る値は偽のAPIで比べた）
- 置き場所: 層1はその場でpushする決まりだが、手元はfeat/39（未merge）の途中で、別のブランチに入れるとこのファイルが#39とぶつかるため、feat/39に入れて#39と一緒にpushする
- 発端: ローカルモデルで動かすClaude Code（muse）に、画像を`-p`で聞くコマンドをClaude Codeから流したとき（2026-12-23）

## Phase: 0.2.91.traps: Playwrightで、page.unrouteのあとにroute.continue_()を呼ぶと「Route is already handled!」で落ちる罠を追加 (2026-12-24) — 層1（issueなし）
- [x] traps/playwright_route-already-handled-unroute.mdを新設: E2Eで答えを止めておくためにrouteをためたテストで、`page.unroute`のあとに`held[0].continue_()`を呼ぶと`Route.continue_: Route is already handled!`で落ちた。止めるのを最初の1件だけにし（`route.continue_() if held else held.append(route)`）、unrouteを使わない形で通った
- 置き場所: masterに直接（層1。fetchして手元がGitHubと同じことを確かめた）。手元のsettings.jsonの未コミットの変更とskills/.trash/は、このセッションの変更ではないので触らずに残した
- 発端: Flaskの画面のE2E（pytest-playwright）で、まとめて頼んでいる間の表示を確かめるテストを書いたとき（2026-12-24）

## Phase: 0.2.92.settings: モデルの指定をclaude-opus-5-6にした (2026-12-25) — 層1（issueなし）
- [x] settings.jsonの`"model"`を`"opus"`から`"claude-opus-5-6"`にした。差分はこの1行だけ
- 置き場所: masterに直接。手元のsettings.jsonが未コミットのままで、SessionStartのpullが止まっていた（「未コミット変更あり、pull skip」）。コミットしてから`git pull --rebase`でGitHubの新しいコミットを取り込み、pushした。skills/.trash/はこのセッションの変更ではないので触らずに残した
- 発端: pj_agricultureのセッションで、SessionStartのフックの表示を伝えたところ、ユーザーから「モデル指定だけだし実施してください」（2026-12-25）

## Phase: 0.2.93.skills/pfd: 中身と見た目の2部に組み直し、図を描く道具・検査・見本を付けた（v3.0.0） (2026-12-25) — 層2（issue #40）
- [x] SKILL.mdを組み直し（208行→163行）: 第1部＝中身（良い図と悪い図の違い、先に決める4つ、箱に書くこと、守る規則、描く前の確認）、第2部＝見た目（道具の使い方、描いたあとの直し方、箇条書き）。前の18規則のうち、中身の規則は第1部の6つに、見た目の規則は道具とby_hand.md（すでにあるdrawioの直し方、色の表、mermaid）に移した
- [x] pfd_draw.cjsを新設: 中身だけを書いたファイルから、drawioと画像を作る。箱の大きさはブラウザで測り、配置はelkjs（mermaid-cliに入っている。新しく入れるものは無い）に任せ、そのあと矢印の曲がりを減らす。書き間違いは描く前に全部出す。書き出したあとに直されたdrawioは、上書きしない（中身の照合値で見分ける）
- [x] drawio_check.cjsを新設: 本物の描画部品（VS Codeの拡張hediet.vscode-drawioの中のviewer）で画像にし、「直す」（はみ出し・重なり・直結など）と「見直す」（名前だけの箱、交差など）を出す。縦に長い画像は、読む用に分けたものも出す
- [x] 見本（example.cjsと画像2枚）を新設。題材は作ったダミーの会話
- [x] drawio_lint.py（ブラウザが無いときの予備として残す）: 拡張子が.drawioでないファイルを渡すと、最後にそのファイル自身を消していたので、断るようにした
- [x] features/auto_manage/flow_diagram.md: 色とmermaidの書き方の案内先をby_hand.mdにした
- 確認: スキルを初めて読むエージェント3つに別々の題材で描かせ（箇条書き、これから作るアプリ、今あるスクリプト）、3つとも箱の中身まで入った図になった。迷った所の指摘を反映し、後ろの2つは中身を最後の版の道具で描き直して「直す なし」。矢印の曲がりを減らす処理は、でたらめに作った図40枚で、ある・なしを比べて、曲がり1238→1104回、交差5→2か所。最後の版を初見のエージェントに一から描かせる確認はしていない
- 残り（直していない）: drawio_lint.pyは、上向きの矢印だと箱が左右に往復して直らないことがあり、直しきれなくても「修正完了」と出る（by_hand.mdに注意を書いた）
- 発端: あるpjで、最初の図が「大枠は良いのですが、具体を想像できていないように見えます」と言われて描き直しになった。ユーザー「イマイチのPFDと（中略）良いPFDとの差は、今後作るべき「アプリPFD」の良い悪いの比較になる」「「skills初見のあなたがイケてるpfdを書けること」が大切です」（2026-12-25）

## Phase: 0.2.94.traps: Puppeteerで、複数のタブを同時にscreenshotすると、エラーも出ずに止まる罠を追加 (2026-12-25) — 層1（issueなし）
- [x] traps/puppeteer_screenshot-hangs-parallel-tabs.mdを新設: 1つのブラウザで複数のページを`Promise.all`で同時に画像にすると、`page.screenshot`と`page.close`が返ってこなくなる。1ページずつ順にして直った
- 置き場所: 見つけた道具（skills/pfd/drawio_check.cjs）と同じfeat/40に入れて、一緒にpushする
- 発端: pfdスキルの検査が、たまに60秒待っても終わらなかった。段階の記録を付けて、止まる場所を確かめた（2026-12-25）

## Phase: 0.2.95.traps: Playwrightで入れていないブラウザを起動して落ちる罠と、CDPにIMEの変換を確定する命令が無い罠を追加 (2026-12-25) — 層1（issueなし）
- [x] traps/playwright_launch-executable-doesnt-exist-headless-shell.mdを新設: 試しのスクリプトで`p.chromium.launch()`が`Executable doesn't exist at …chrome-headless-shell.exe`で落ちた。pjのE2Eのconftestと同じく`channel="chrome"`（入っているChrome）にして通った
- [x] traps/cdp_input-imecommitcomposition-wasnt-found.mdを新設: IMEの変換を真似るCDPで、`Input.imeCommitComposition`が`wasn't found`で落ちた。確定を`Input.insertText`にして通った
- 置き場所: masterに直接（層1）。手元のdot_claudeは、settings.jsonの未コミットの変更（このセッションの変更ではない）があってpullできないため、origin/masterから一時的なworktreeを作って書き、そこからpushした。手元の作業ツリー（settings.json・skills/.trash/）には触っていない。手元はGitHubより遅れたまま
- 発端: Flaskの画面の作業で、IMEの切り替えを試すページが動くかを、自動テストのブラウザで確かめたとき（2026-12-25）

## Phase: 0.2.96.CLAUDE.md: 資料は読み手（客用・社内用・未定）で書き分ける (2026-12-25) — 層2（issue #41）
- [x] CLAUDE.md「報告と検証」に1項目追加。依頼の「客用」「社内用」「未定」で書き分け、依頼に無ければ「未定」として書いて返答の冒頭で示す。客用は一番わかりやすい形にし、用語を読み手の言葉にそろえ、社内の経緯や参照は書かずに要る中身を取り込む。社内用は経緯・根拠・内部の用語・参照を書いてよい。未定は客用の基準で書き、社内だけの情報は別の節か別ファイルに分ける
- 発端: あるpjの客向けの仕様書のスライド（2026-12）で、相手が使っていない用語（「録画」）を書き、付録を参照で済ませて、「客向けの資料なんだから一番わかりやすく」と直された。振り返りでユーザー「資料依頼のときに何用か（客用？社内用？未定でどっちにも振れるようにする？など）…全体資料の方針にこの観点を付与しておきたい」（2026-12-25）。pjのメモリ（用語・一番わかりやすく・付録は中身を取り込む）は他案件に効かないので共通契約へ

## Phase: 0.2.97.traps: core.symlinks=falseのリポでgit worktreeを作ると、commitのhookとgitleaksが落ちる罠を追加 (2026-12-25) — 層1（issueなし）
- [x] traps/git_worktree-symlink-cannot-spawn-hook-gitleaks_windows.mdを新設: worktreeからcommitすると`cannot spawn .githooks/pre-commit`、hookの本体を指すと`unable to load gitleaks config`で落ちた。symlinkが、リンク先のパスを書いた文字列のファイルになっていた。hookとgitleaksに同じcommitの中の本体を指して通した（検査は飛ばしていない）
- 置き場所: 見つけた作業（issue #41）と同じfeat/41に入れて、一緒にpushする
- 発端: issue #41の変更を、手元の作業ツリーのブランチを切り替えずに入れるため、一時的なworktreeでcommitしたとき（2026-12-25）

## Phase: 0.2.98.traps: grepでCRを数える罠に、コマンド置換の中で別のエラー文が出た観測を追加 (2026-12-25) — 層1（issueなし）
- [x] traps/grep_cr-count-wrong_windows.mdの観測に1行: コマンド置換の中の`grep -c $'\r'`が差分の全部の行の数（129）を返し、2つ並べたコマンドは`` unexpected EOF while looking for matching `)' ``で落ちた（trapにあるエラー文と違う）。Pythonのバイト数えで0を確かめた
- 置き場所: masterに直接（層1）。手元のdot_claudeは、settings.jsonの未コミットの変更（このセッションの変更ではない）があってpullできないため、0.2.95と同じく、origin/masterから一時的なworktreeを作って書き、そこからpushした（commitは0.2.97のtrapのとおり、hookとgitleaksに本体を指した。この環境にはgitleaksが入っておらず、hookが「gitleaks 未インストール」と出して検査を飛ばしたので、個人の情報は差分とcommitの文のgrepで0件を確かめた）。手元の作業ツリー（settings.json・skills/.trash/）には触っていない
- 発端: Flaskの画面の作業で、コミットの改行コードを確かめたとき（2026-12-25）

## Phase: 0.2.99.traps: Playwrightのhas_textの部分一致と、CRLFの作業ツリーで複数行の文字列が見つからない罠を新設 (2026-12-25) — 層1（issueなし）
- [x] traps/playwright_has-text-substring-match.mdを新設: `has_text="closed eyes"`が`half closed eyes`にも合い、`to_have_count(0)`が`Actual value: 1`で落ちた。正規表現で前後を止めて通した
- [x] traps/python_multiline-match-crlf-worktree_windows.mdを新設: CRLFの作業ツリーのファイルをバイトで読み、`\n`を含む複数行の文字列を探すと0件だった。読んだ中身の改行に合わせて通した
- 置き場所: masterに直接（層1）。0.2.98と同じく、手元のdot_claudeはsettings.jsonの未コミットの変更（このセッションの変更ではない）があってpullできないため、origin/masterから一時的なworktreeを作って書き、そこからpushした。手元の作業ツリー（settings.json・skills/.trash/）には触っていない
- 発端: Flaskの画面の作業（kindの一覧を前後の決まりより先にする）で、E2Eと変異テストを書いたとき（2026-12-25）

## Phase: 0.2.100.traps: grepでCRを数える罠に、コマンド置換の中では-Uも効かない観測を追加 (2026-12-26) — 層1（issueなし）
- [x] traps/grep_cr-count-wrong_windows.mdの観測に1件足し、回避策2に「コマンド置換の外で」と、置換の中なら`rg -c '\r'`を書き足した: コミットの中身のCRを`$(… | grep -q $'\r' …)`のループで数え、LFだけの17ファイルを全部「CRあり」と数えた。LFだけの1行のファイルで、置換の外の`grep -c -U $'\r'`は0、置換の中は1。`tr -cd '\r' | wc -c`で数え直して0
- 置き場所: masterに直接（層1）。0.2.98・0.2.99と同じく、手元のdot_claudeはsettings.jsonの未コミットの変更（このセッションの変更ではない）があってpullできないので、origin/masterからの一時worktreeでコミットしてpushした
- 発端: Flaskの画面の作業（コードの名前からqwenを外す）で、コミットの中身のCRを確かめたとき（2026-12-26）
- 気づき: このtrapの観測は4回目（2026-11-02・12-23・12-25・12-26）で、12-25と12-26は同じセッション。CLAUDE.mdの無条件ルールへの昇格は、MAINTENANCE.mdの層2（CLAUDE.mdの意味変更。issueを立ててから）なので、今回はしていない
