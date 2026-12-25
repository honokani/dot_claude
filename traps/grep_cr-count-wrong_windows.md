# grep で CR（\r）を数えると黙って違う数になる（0件、またはコマンド置換の中で全部の行）— MSYS2/git bash

## 症状

CRLF の確かめに `grep -c $'\r'` を使うと、エラー無しで違う数が出る。

- そのまま打つと、CRLF の行があっても **0**（exit 1）。「LF のまま」と誤って判定する
- `"$(grep -c $'\r' f)"`・`x=$(grep -c $'\r' f)` のようにコマンド置換の中に置くと、**全部の行の数**が出る（パターンが空になったのと同じ）。「全部 CRLF」と誤って判定する
- 長いコマンドの中では、`command substitution: line 5: syntax error near unexpected token ')'` になったこともある（同じコマンドの2つ目の置換は全部の行の数 128 を返した。2026-11-02 pj_traincolor）

## 検証（再現実績: 2026-11-02, GNU grep 3.0, GNU bash 4.4.23(1)-release (x86_64-pc-msys), igncr off）

3行のうち1行だけ CRLF のファイル（`printf 'a\r\nb\nc\n' > f`）で:

| コマンド | 結果 |
|---|---|
| `grep -c $'\r' f` | **0**（exit 1）← 失敗 |
| `LC_ALL=C grep -c $'\r' f` | **0**（exit 1）← 失敗 |
| `grep -c "$(printf '\r')" f` | **0** ← 失敗 |
| `echo "$(grep -c $'\r' f)"`・`x=$(grep -c $'\r' f)`・引用符なしの `$(…)` | **3**（全部の行）← 失敗 |
| `grep -c -U $'\r' f` | 1 ← 回避策 |
| `rg -c $'\r' f` | 1 ← 回避策 |
| `tr -cd '\r' < f \| wc -c` | 1 ← 回避策（CR のバイト数） |
| `printf '%s' $'\r' \| od -An -c` | `\r`（bash の `$'\r'` そのものは CR になる） |

## 原因

2つが別々に起きる。

1. grep 側: テキストと判断したファイルの CR を外してから比べる（推測。GNU grep の説明書の `-U, --binary` にある MS-DOS・MS-Windows 向けの振る舞いと合い、`-U` を付けると正しく数える）。そのため CR のパターンはどの行にも合わない
2. bash 側: コマンド置換の中の `$'\r'` が、置換の中身を読み直すときに CR を落とし、空のパターンになる（推測。そのまま打つと 0、置換の中では全部の行になる違いから）

## 回避策

1. **CR の数は `tr -cd '\r' < f | wc -c`**（CR のバイト数。CRLF の行の数と同じ）。コマンド置換の中に置いても正しい
2. 行を数えるなら、コマンド置換の外で `rg -c $'\r' f` か `grep -U -c $'\r' f`（置換の中では `-U` を付けても全部の行に合う。置換の中なら `rg -c '\r' f` と、`\r` を rg の正規表現で書く）
3. コマンド置換の中に `$'\r'` を書かない

```bash
# NG（そのままなら 0、置換の中なら全部の行）
echo "CR: $(grep -c $'\r' a.md)"

# OK
for f in a.md b.md; do printf '%s CR=%s\n' "$f" "$(tr -cd '\r' < "$f" | wc -c)"; done
```

## 注意

`grep -c` の 0 件は exit 1 になるため、`&&` の後ろが走らない。逆にコマンド置換の中では exit 0 で全部の行の数が出るので、失敗に気づきにくい。同じ MSYS2 の grep の黙った 0 件は `grep_astral-plane-emoji_windows.md` にもある。

## 観測

- 2026-12-23 pj_ms_voc：`printf "%s: CRLF=%s\n" "$f" "$(grep -c $'\r$' "$f")"` のループで、LF のファイルを全部「全部の行が CRLF」と数えた。`sed -i` で1行を直したファイルだけを置換の外で数えると 0 だったので、「sed で LF になった」と思い込み、Python で「CRLF に戻して」逆に CRLF を持ち込んだ。差分を作るときに Python のバイト数え（`read_bytes().count(b"\r\n")`）で気づいて戻した。書き換える前の確かめも、回避策1かバイト数えで行う
  - Git Bash の `sed -i` が CRLF のファイルを LF にして書くのは本当（`printf 'a\r\nb\r\n'` に `sed -i 's/a/x/'` で `x\nb\n`。2026-12-23 に確認）。そのため「sed のせい」と取り違えやすい
- 2026-12-25 pj_enhance_pictag：コミットの確かめで `echo "CR: $(git show HEAD --format= -- . | grep -c $'\r')"` が 129（差分の全部の行の数。`wc -l` で同じ）を返した。続けて `for` の中に `echo "…$(git cat-file -p HEAD:$f | grep -c $'\r')…"` を2つ並べたコマンドは、`` unexpected EOF while looking for matching `)' `` で何も走らなかった。Python で blob を `count(b'\r')` して 0 を確かめた（`ls-files --eol` も i/lf）
- 2026-12-26 pj_enhance_pictag：コミットの中身を `echo "CRのあるファイル: $(for f in …; do git cat-file -p HEAD:$f | grep -q $'\r' && echo $f; done | wc -l)"` で数え、LFだけの17ファイルを全部「CRあり」と数えた（`grep -q` が先に抜けるので `fatal: unable to stream <blob> to stdout` も出た）。前日の観測と同じ形（置換の中の `$'\r'`）なのに、ループの中の `grep -q` なら違うと思い込んだ。`tr -cd '\r' | wc -c` で数え直して0。LFだけの1行のファイルで、置換の外の `grep -c -U $'\r' f` は 0、`"$(grep -c -U $'\r' f)"` は 1（置換の中では `-U` も効かない）。同じ置換の中で `rg -c '\r' f` は正しく当たらなかった
