[![make.fun · news-image-20261206](https://make.fun/badge/news-image-20261206.svg)](https://make.fun/bounty/news-image-20261206?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)
[![rank](https://make.fun/badge/news-image-20261206/oy-builds/news-image-20261206/rank.svg)](https://make.fun/bounty/news-image-20261206)
[![reward](https://make.fun/badge/news-image-20261206/oy-builds/news-image-20261206/reward.svg)](https://make.fun/bounty/news-image-20261206)

# The World Today — Sunday 6 December 2026

A TypeScript program (Node.js only, no dependencies) that draws a one-page
newspaper front page summing up the world news of Sunday 6 December 2026 and
writes it to `/output/entry.png`. It uses only the Node standard library: a
hand-drawn 5x7 pixel font, a small vector canvas, and a from-scratch PNG
encoder (zlib deflate + CRC32). The output is deterministic — two runs write
byte-identical files. Run it with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

The front page ("THE WORLD TODAY", dated Sunday, 6 December 2026) covers:

1. **Militants storm gold mine in Pakistan** — separatist gunmen attacked
   Barrick Mining's Reko Diq copper-gold project in Balochistan, killing
   eight people including one Australian and two South Africans; troops
   killed all seven attackers and freed the hostages. (AP, Reuters)
2. **Tunnel fire kills 26 in China** — a truck caught fire in the Jikeng
   tunnel on the Shenyang-Haikou expressway in Fujian late on Friday,
   trapping vehicles. (Xinhua / Chinese state media)
3. **Fort Hood shooter executed** — former Army Major Nidal Hasan, convicted
   of killing 13 people in the 2009 Fort Hood shooting, was executed by
   firing squad on Saturday. (AP, BBC)
4. **F-16 down near Hormuz** — a U.S. Air Force F-16 went down near the
   Strait of Hormuz on Friday; the pilot was rescued by an unmanned boat.
   (U.S. Central Command)
5. **Waltz to be press secretary** — President Trump named U.N. Ambassador
   Mike Waltz as White House press secretary from 1 January 2027. (AP)
6. **China tests space missile shield** — Reuters reported China tested a
   satellite-based missile interception. (Reuters)
7. **Also today** — UK spy chief: more than 600,000 Russian troops killed in
   Ukraine; Saudi-led coalition strikes Houthis as they threaten Riyadh;
   Gukesh draws game 8 with Sindarov at the World Chess Championship.

Sources: AP, Reuters, Xinhua, AFP, BBC — all stories first reported on
5–6 December 2026.
