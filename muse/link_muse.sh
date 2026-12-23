#!/bin/bash
# dot_claude/muse → ~/.museのシンボリックリンク設置（link_claude.shのmuse版。冪等）
# ~/.museはmuse（pj_runmuse）がClaude Codeに渡す設定フォルダ（CLAUDE_CONFIG_DIR）。
# 会話の記録など、Claude Codeが書くものは~/.museの実ファイルで、ここでは触れない。
# 消さない: 違う先を指すリンクや実ファイルがあれば、_bkを付けて退避してから張る。
# MUSE_HOMEで張る先を変えられる（確認用）

if [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]]; then
    export MSYS="${MSYS:+$MSYS:}winsymlinks:nativestrict"
fi

SRC=$(cd "$(dirname "$0")" >/dev/null && pwd)
DEST="${MUSE_HOME:-$HOME/.muse}"
mkdir -p "$DEST" || exit 1

ret=0
for item in "$SRC"/*; do
    [ -e "$item" ] || continue
    name=$(basename "$item")
    [ "$name" = "link_muse.sh" ] && continue
    target="$DEST/$name"
    if [ -L "$target" ]; then
        current=$(readlink "$target")
        if [ "${current%/}" = "${item%/}" ]; then
            echo "INFO: Already linked: $target -> $item"
            continue
        fi
    fi
    if [ -e "$target" ] || [ -L "$target" ]; then
        bk="${target}_bk"
        i=1
        while [ -e "$bk" ] || [ -L "$bk" ]; do
            bk="${target}_bk${i}"
            i=$((i + 1))
        done
        echo "WARN: $target exists already. backup to $bk"
        if ! mv "$target" "$bk"; then
            echo "ERROR: Failed to backup $target"
            ret=1
            continue
        fi
    fi
    if ln -sn "$item" "$target"; then
        echo "INFO: Created symlink: $target -> $item"
    else
        echo "ERROR: Symlink creation failed for: $target"
        ret=1
    fi
done
exit $ret
