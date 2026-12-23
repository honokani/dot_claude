# llama-server：Claude Codeの中からclaudeを起動すると、思考の深さmaxを引き継いで400になる

## 症状
- Claude Codeのセッション（Bashツールなど）から、llama-serverに向けたclaude（`ANTHROPIC_BASE_URL`をllama-serverにした`claude -p`）を起動すると、生成の前にすぐ止まる
  - `API Error: 400 reasoning_effort "max" is not supported by the chat template, supported levels: low, medium, high, xhigh`
- 親から引き継いだ`CLAUDE`で始まる変数を外して流すと通る

## 原因
- 親のClaude Codeのセッションには`CLAUDE_CODE_EFFORT_LEVEL=max`と`CLAUDE_EFFORT=max`が入っていて、子のプロセスはこれを引き継ぐ（そのセッションの思考の深さはmaxだった）
- 子のclaudeは`CLAUDE_CODE_EFFORT_LEVEL`を読み、思考の深さmaxを送る（リクエストの`output_config.effort`）
- llama-serverは、モデルのチャットテンプレートが受け付けない深さを400で断る（Muse Glimmer 1.5で受け付けるのは、low・medium・high・xhigh）
- 偽のAPIで、送られた値を比べた（Claude Code 2.1.357）
  - `CLAUDE_CODE_EFFORT_LEVEL=max`なら、`--effort high`を付けてもmax（環境変数のほうが勝つ）
  - `CLAUDE_EFFORT=max`だけならhigh（送る値に関係しない）
  - 環境変数が無ければ、`--effort low`でlow（`--effort`自体は効く）

## 解決
- コマンドの前に`CLAUDE_CODE_EFFORT_LEVEL=high`を付ける（`CLAUDE_CODE_EFFORT_LEVEL=high claude -p ...`）。偽のAPIにhighが届いた。highなら本物のllama-serverで通る
- `--effort high`では直らない

## 注意
- 終了コードで気づけないことがある。`claude -p ... | jq ...`のように後ろへつなぐと、パイプ全体は成功で終わり、答えの代わりにこのエラー文が出る
- 普通の端末から流すときは、この変数が無ければ起きない。付けておけば、どこから流しても同じになる
