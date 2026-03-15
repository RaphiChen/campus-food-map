export type IntroGlyphSet = {
  viewBox: [number, number, number, number];
  ziPaths: string[];
  zhiPaths: string[];
};

export const normalizeGlyphPath = (path: string): string => {
  return path.replace(/\s+/g, " ").trim();
};

export const introGlyphs: IntroGlyphSet = {
  viewBox: [0, 0, 1000, 700],
  // TODO: Replace placeholder outlines with the final "织" and "ZHI" glyph paths from provided reference assets.
  // Edit this single file only when swapping production glyph paths.
  ziPaths: [
    normalizeGlyphPath(
      "M186 220 C 212 137, 270 109, 346 128 C 382 138, 402 164, 406 197 C 410 232, 388 260, 348 282 C 320 296, 306 320, 268 338 C 230 356, 192 356, 165 337 C 146 323, 144 285, 152 257 C 158 242, 169 230, 186 220 Z"
    ),
    normalizeGlyphPath(
      "M454 204 C 468 141, 524 110, 594 121 C 661 132, 700 170, 710 232 C 720 302, 692 350, 620 374 C 564 392, 508 390, 473 370 C 447 355, 442 312, 444 272 C 446 246, 449 226, 454 204 Z"
    ),
    normalizeGlyphPath(
      "M257 380 C 307 367, 359 370, 391 390 C 410 402, 414 430, 404 456 C 392 486, 356 502, 304 504 C 256 505, 226 494, 214 473 C 198 444, 208 407, 233 390 C 240 385, 248 382, 257 380 Z"
    ),
    normalizeGlyphPath(
      "M486 388 C 506 380, 531 382, 545 394 C 560 406, 561 430, 549 446 C 536 465, 506 472, 483 462 C 461 452, 454 427, 466 407 C 471 399, 478 392, 486 388 Z"
    ),
    normalizeGlyphPath(
      "M669 381 C 702 376, 731 387, 744 414 C 758 443, 756 476, 739 499 C 719 525, 674 532, 645 514 C 619 499, 609 468, 616 437 C 623 406, 640 386, 669 381 Z"
    )
  ],
  zhiPaths: [
    normalizeGlyphPath(
      "M165 184 L 431 184 L 431 229 L 250 471 L 431 471 L 431 520 L 165 520 L 165 474 L 346 232 L 165 232 Z"
    ),
    normalizeGlyphPath(
      "M465 184 L 524 184 L 524 319 L 667 319 L 667 184 L 726 184 L 726 520 L 667 520 L 667 367 L 524 367 L 524 520 L 465 520 Z"
    ),
    normalizeGlyphPath(
      "M762 184 L 969 184 L 969 231 L 896 231 L 896 473 L 969 473 L 969 520 L 762 520 L 762 473 L 835 473 L 835 231 L 762 231 Z"
    )
  ]
};
