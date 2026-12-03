# Act 4 facts - "Why nobody copies it" (all read 2 Dec 2026)

Confidence: **Apple** = confirmed by Apple; **maker** = confirmed by the company itself; **2 sources** = two independent sources; **single** = one source; **uncertain**.

## Sources table

| # | Claim (as used) | Number | Source URL | Read | Confidence | Scene |
|---|---|---|---|---|---|---|
| 1 | Galaxy S26 Ultra runs "Snapdragon 8 Elite Gen 5 processor for Galaxy" | - | https://www.samsung.com/au/smartphones/galaxy-s26-ultra/compare/ | 2 Dec 2026 | maker | S01 |
| 2 | Galaxy S26 Ultra display "up to 120 Hz Adaptive Refresh Rate" | 120 Hz | same Samsung page | 2 Dec 2026 | maker | S01 |
| 3 | "AOSP is led by Google, who maintains and further develops Android"; source open to anyone | - | https://source.android.com/docs/setup/about | 2 Dec 2026 | maker (Google) | S03 |
| 4 | "Google's intent is that device builders port Android to a device"; SoC creators named among AOSP developers; compatibility program for the shared app ecosystem | - | same page | 2 Dec 2026 | maker (Google) | S03, S04 |
| 5 | MediaTek Dimensity 9500 flagship chip (TSMC N3P), in Vivo X300 and Oppo Find X9 | - | https://www.gsmarena.com/mediatek_announces_dimensity_9500_flagship_chipset-news-69618.php ; https://www.androidauthority.com/mediatek-dimensity-9500-launch-3598962/ | 2 Dec 2026 | 2 sources (press) | S03 (name only) |
| 6 | Samsung Exynos 2600, Samsung's 2 nm phone chip, announced Dec 2025 as the first 2 nm smartphone chip; used in some Galaxy S26 markets (which ones: reports differ) | - | https://www.gsmarena.com/samsung_announces_exynos_2600_the_worlds_first_2nm_mobile_chip-news-70790.php ; https://www.androidauthority.com/samsung-exynos-2600-announced-3626595/ | 2 Dec 2026 | 2 sources (press) | S03 (name "Exynos line" only) |
| 7 | Pixel 10 Pro "Powered by the all-new Google Tensor G5 chip" (20 Aug 2025) | - | https://blog.google/products/pixel/google-pixel-10-pro-xl/ | 2 Dec 2026 | maker (Google) | S03, S04 |
| 8 | "iOS 27 is compatible with these devices": 33 entries, iPhone Duo and iPhone 18 Pro Max back to iPhone 11 and "iPhone SE (2nd generation and later)" = 34 models, all Apple A-series chips | "more than 30" | https://www.apple.com/ios/ | 2 Dec 2026 | Apple | S04 |
| 9 | Swift: "a powerful and intuitive programming language for all Apple platforms"; LLVM compiler turns Swift into "optimized machine code" | - | https://developer.apple.com/swift/ | 2 Dec 2026 | Apple | S05 |
| 10 | Metal "gives your app direct access to a device's graphics processing unit (GPU)" | - | https://developer.apple.com/documentation/metal (JSON of the same page) ; https://developer.apple.com/metal/ | 2 Dec 2026 | Apple | S05 |
| 11 | Swift and Metal announced 2 Jun 2014; Metal "maximizes performance on the A7 chip" | 2014 -> "12 years ago" | https://www.apple.com/newsroom/2014/06/02Apple-Releases-iOS-8-SDK-With-Over-4-000-New-APIs/ | 2 Dec 2026 | Apple | S05, S08 |
| 12 | Core ML "optimizes on-device performance by leveraging the CPU, GPU, and Neural Engine" | - | https://developer.apple.com/documentation/coreml | 2 Dec 2026 | Apple | S05 |
| 13 | Core Animation: you configure the animation's "start and end points, and Core Animation does the rest"; "handing over most of the work to dedicated graphics hardware"; "high frame rates and smooth animations without burdening the CPU" | - | https://developer.apple.com/documentation/quartzcore | 2 Dec 2026 | Apple | S06 |
| 14 | Every UIKit view has a Core Animation layer: UIView.layer "The view's Core Animation layer to use for rendering. This property is never nil." | - | https://developer.apple.com/documentation/uikit/uiview/layer | 2 Dec 2026 | Apple | S06 |
| 15 | Render server runs animations outside the app | - | Act 1 (callback only) | - | as Act 1 | S06 |
| 16 | Apple silicon transition will "establish a common architecture across all Apple products"; chips "custom designed for iPhone, iPad"; developers can make iOS and iPadOS apps available on the Mac "without any modifications" (22 Jun 2020) | - | https://www.apple.com/newsroom/2020/06/apple-announces-mac-transition-to-apple-silicon/ | 2 Dec 2026 | Apple | S07 |
| 17 | Apple has designed its own phone chips since the A4 (2010, Act 1) -> 16 years | "over 15 years" | Act 1 facts | - | as Act 1 | S08 |
| 18 | A17 Pro, "the industry's first 3-nanometer chip" (12 Sep 2023) | 3 nm | https://www.apple.com/newsroom/2023/09/apple-unveils-iphone-15-pro-and-iphone-15-pro-max/ | 2 Dec 2026 | Apple | S08 |
| 19 | Apple reportedly booked a large share of TSMC's first 2 nm capacity for the A20 family. DigiTimes (via MacRumors, 28 Aug 2025): "almost half"; Commercial Times (via TrendForce, 28 Oct 2025): "most" | no % voiced | https://www.macrumors.com/2025/08/28/apple-tsmc-2nm-production-iphone-18/ ; https://www.trendforce.com/news/2025/10/28/news-apple-reportedly-takes-most-of-tsmcs-2nm-capacity-for-a20-series-in-foldable-iphone-and-iphone-18 | 2 Dec 2026 | 2 press reports, figures differ -> "reportedly" | S08 |

## Uncertainties and what was left out
- **Patents**: no reliable count of Apple patents in this area found -> left out.
- **"First on 2 nm"**: not claimed. Samsung announced the Exynos 2600 as the first 2 nm smartphone chip (Dec 2025); TSMC 2 nm share for Apple is press-only and the figures differ ("almost half" vs "most") -> voiced only as "reportedly ... a large share", no percentage on screen.
- **Core ML year (2017, WWDC17)**: press sources only (InfoQ, The Next Web); Apple's own page not found -> no year voiced.
- **Galaxy S26 chip by region**: Samsung's AU page lists Snapdragon; reports say some markets get Exynos 2600 -> the script names only the Snapdragon model, which Samsung's own page confirms.
- **Pixel 10 Pro refresh rate**: Google's store page did not load for automated reading -> Pixel used only for "Tensor", not for 120 Hz.
- **"iPhone Duo"** appears in Apple's iOS 27 list; its chip was not checked -> not named; "every one has an Apple chip" holds for all iPhones.
- **SwiftUI**: Apple's SwiftUI overview does not say it draws through Core Animation layers -> the script says "a standard iPhone app" (UIKit, documented) and does not name SwiftUI.
- **Android fairness**: no benchmark, smoothness or "lag" claims anywhere. "Android has to fit many different chips" is the AOSP porting model (#4), not a quality judgement.

## Needs an 'illustration' tag on screen
- S05 code card (generic lines); S06 exploded layer view of an app screen; S07 iPad silhouette (no iPad model); all glass layer stack scenes are a metaphor (suggest one corner tag 'illustration' in S02 and S03).
