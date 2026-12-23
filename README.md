# Fighturion

Turn-based strategy game for the browser, phone first. The year is AD 270, the Roman Empire has split into three, and you play Aurelian, who has five years to put it back together.

An original game: its own map, rules, art and text.

Play: https://cichockimc.github.io/fighturion/

## Working on it

Needs Node 22.

```sh
npm ci
npm run dev      # local server
npm run check    # types, unit tests, build
npm run e2e      # phone-sized browser tests against the built site
```

`npx playwright install chromium` once before the first `npm run e2e`.

## How changes ship

1. An issue with acceptance criteria.
2. A failing test, then the code, then the refactor.
3. A pull request. `main` accepts it only when the `test` check is green.
4. Every merge to `main` deploys to GitHub Pages, then the same browser tests run against the live site.

Rollback is a revert of the merge commit.

## Stages

| Stage | Contents |
| --- | --- |
| 0 | Skeleton, CI, deployment |
| 1 | Map of six regions, moving a legion, end of turn |
| 2 | Taxes, treasury, coin debasement, recruitment, saved game, offline play |
| 3 | Automatic battles, conquest, winning and losing |
| 4 | Computer opponents |
| 5 | Tactical battles |
| 6 | Unrest, loyalty of the army, diplomacy |
| 7 | Full map, balance, sound, tutorial |
