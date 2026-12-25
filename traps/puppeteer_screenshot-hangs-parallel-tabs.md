# Puppeteer：1つのブラウザで複数のタブを同時にscreenshotすると、エラーも出ずに止まる

## 症状
- `Promise.all`で複数のページを同時に開き、それぞれで`page.screenshot`→`page.close`とすると、返ってこなくなることがある。エラーは出ず、待ち続ける
- ブラウザを外から止めると、`Protocol error (Page.captureScreenshot): Target closed`が出る
- 毎回は起きない。8ページを同時に画像にするものを3本並べて動かすと、6回のうち3回止まった（puppeteer 25.19.0、Windows、2026-12-25）

## 原因
- 段階ごとに記録すると、止まった3回とも、何枚かのタブが`page.close`、残りのタブが`page.screenshot`で待っていた。タブどうしの待ち合い
- 推測: 画像にできるのは前面のタブだけなので、前面の取り合いと`close`が待ち合う

## 解決
- 1ページずつ順に、開く→画像にする→閉じる。同じ8ページ×3本でも、画像の所では止まらず、1枚2〜3秒ずつ進んだ。3ページ×3本では、11回くり返して0回
  - `await xs.reduce(async (done, x) => [...await done, await shoot(x)], Promise.resolve([]))`
- 念のため、全体に時間の上限を付ける（`setTimeout`で`process.exit(1)`）
