# Playwright：page.unrouteのあとにroute.continue_()を呼ぶと「Route is already handled!」で落ちる

## 症状
- E2Eで答えを止めておくために、`page.route`の処理でrouteをリストにためておき、`page.unroute`のあとに`held[0].continue_()`を呼ぶと、例外で落ちる
  - `playwright._impl._errors.Error: Route.continue_: Route is already handled!`
- 先に`held[0].continue_()`を呼び、あとで`page.unroute`する順なら落ちない

## 原因
- `page.unroute`が、止めていた（まだ処理していない）routeを処理済みにしている。そのため、あとからの`continue_()`は2回目の処理になる
- 処理済みにしたあと、そのリクエストを通したのか止めたのかは確かめていない（推測: 通している。Python版のPlaywright、pytest-playwrightで観測。2026-12-24）

## 解決
- 止めるのを最初の1件だけにし、`unroute`を使わない。2件目からはそのまま通す
  - `page.route("**/api", lambda route: route.continue_() if held else held.append(route))` → 確かめたいことを確かめてから`held[0].continue_()`
- `unroute`を使うなら、先に`held[0].continue_()`を呼んでから`unroute`する。ただし、続くリクエストが`unroute`より先に来ると、それも止まる。1件だけ止める形のほうが確か
