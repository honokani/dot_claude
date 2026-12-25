# core.symlinks=falseのリポでgit worktreeを作ると、symlinkが文字列のファイルになり、commitのhookとgitleaksが落ちる

## 症状

dot_claude（`core.hooksPath=.githooks`、`core.symlinks=false`）で`git worktree add`した作業ツリーからcommitすると、止まる:

```
error: cannot spawn .githooks/pre-commit: No such file or directory
```

hookの本体を直接指して通すと、次はgitleaksが設定を読めずに止まる。hookは「機微情報を検出しました」と出すが、検出ではない:

```
FTL unable to load gitleaks config, err: While parsing config: toml: expected character =
```

## 原因

- `.githooks/pre-commit`と`.gitleaks.toml`はsymlinkとしてcommitされている（`git ls-files -s`でmode `120000`）。手元の作業ツリーには本物のsymlinkがあるが、`core.symlinks=false`なので、新しくcheckoutしたworktreeでは、リンク先のパスを1行書いた普通のファイルになる（例: `.gitleaks.toml`の中身が`features/auto_manage/output/.gitleaks.toml`）
- gitはその文字列のファイルをhookとして起動できない。gitleaksはリポ直下の`.gitleaks.toml`を自動で読み、TOMLとして読めずに落ちる
- `ls -la .githooks | head -3`だと出力が切れて、ファイルが無いように見える。`git ls-files -s`と`cat`で確かめる

## 解決

hookとgitleaksに、同じcommitの中の本体を直接指す。検査は飛ばさない（`--no-verify`は使わない）:

```bash
WT=<worktreeの絶対パス>
GITLEAKS_CONFIG="$WT/features/auto_manage/output/.gitleaks.toml" \
  git -C "$WT" -c core.hooksPath="$WT/features/auto_manage/output/.githooks" commit -m "..."
```

- 確認: 出力に`no leaks found`が出て、commitができる
- symlinkの一覧: `git ls-files -s | awk '$1==120000 {print $4}'`。dot_claudeでは`.githooks/pre-commit`・`.gitleaks.toml`・`scripts/hooks/*.sh`の3つ・`muse/skills/*`の4つ。worktreeでこれらを使う作業（hookの試験など）は、手元の作業ツリーでするか、同じように本体を指す
