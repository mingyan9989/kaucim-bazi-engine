# Third-party notices

The code of this package is MIT licensed (see `LICENSE`). It includes or depends on the following.

| Work | How it is used | Licence | Copyright | Full text |
|---|---|---|---|---|
| mingyu (Brhiza/mingyu, mingyu-core 0.2.1) | The 神煞 rule tables and logic in `dist/lib/ziwei/bazi-shensha.js` are adapted from it | MIT | Copyright (c) 2025 mingyu | `licenses/bazi-shensha.LICENSE-mingyu.txt` |
| lunar-typescript 1.8.6 | Dependency: calendar conversion, solar terms, stems and branches, hidden stems, Na Yin, palaces and luck pillars | MIT | Copyright (c) 2020 6tail | `licenses/lunar-typescript.LICENSE.txt` |
| zod 4.6.6 | Dependency: input validation | MIT | Copyright (c) 2025 Colin McDonnell | `licenses/zod.LICENSE.txt` |

Neither dependency has runtime dependencies of its own. The dependencies are installed by npm and their code is not copied into `dist/`. Time-zone data comes from the Node runtime.

## The bone-weight numbers

The 稱骨 weights are a traditional table that many sites print. The numbers here were copied from [chenggusuanming.zhunsuan.org](https://chenggusuanming.zhunsuan.org/calculation.html) and compared, last on 23 December 2026, with [astrologybazi.com](https://astrologybazi.com/chenggu). The two differ in two of their 114 entries:

| Entry | This package | astrologybazi.com |
|---|---|---|
| Year 癸亥 | 7 qian, or 6 with `guiHai = 6` | 6 qian |
| Lunar day 20 | 15 qian | 10 qian |

Two more tables that print lunar day 20, on openfate.ai and thientue.vn, also give 15. Only the numbers are used here. No wording from any of these sites is included.
