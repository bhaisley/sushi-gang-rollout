// Drawn in windscreen space. The narrow opening above the droplets lets the
// driver see the next turn and keeps the penalty short enough for close races.
const blot=`M288 115
 C290 75 317 72 320 105 Q330 174 365 173
 C414 170 444 193 459 228 Q471 255 494 250
 C514 245 512 217 537 222 C564 227 540 259 558 276
 Q588 306 649 271 C674 257 697 215 720 232
 C756 259 678 275 690 307 Q699 337 774 316
 C835 297 835 357 793 365 Q737 375 783 399
 C819 416 797 452 765 437 Q702 407 676 426
 C643 453 599 447 588 414 Q569 357 534 380
 C513 395 510 437 480 428 C449 417 499 367 453 375
 C410 382 369 431 336 411 C316 399 344 371 304 375
 Q275 376 241 407 C197 447 170 410 205 384
 Q253 354 208 348 C159 340 147 303 182 284
 Q240 257 180 231 L116 208 C67 191 93 152 127 166
 C194 194 241 213 239 180 C237 153 197 135 216 113
 C239 87 259 163 282 154 Q292 150 288 115 Z
 M350 323 C353 298 381 295 390 309 C407 335 349 351 350 323 Z
 M600 349 C602 336 626 329 638 343 C651 361 593 375 600 349 Z
 M229 297 C244 291 249 311 236 316 C219 322 216 302 229 297 Z`
const lip=`M128 186 Q223 229 259 220 Q229 243 128 186 Z
 M203 329 Q255 348 281 331 C279 350 245 358 203 329 Z
 M335 378 Q375 394 427 355 C400 392 349 415 335 378 Z
 M546 336 C569 316 615 326 632 311 Q616 324 591 333 Q574 343 546 336 Z
 M615 395 C666 433 667 370 736 407 Q689 398 668 416 Q637 440 615 395 Z
 M727 351 C748 346 778 349 802 329 Q804 352 727 351 Z`
const shine=`M266 210 Q297 171 364 190 Q334 194 308 210 Q284 219 266 210 Z
 M382 194 Q419 198 437 238 Q419 219 393 215 Q374 213 382 194 Z
 M196 287 Q212 275 222 279 Q197 294 187 312 Q181 299 196 287 Z
 M645 288 Q681 283 701 251 Q694 280 645 300 Z
 M576 299 Q611 304 635 294 Q615 311 595 312 Q575 312 576 299 Z
 M523 237 q13 -16 12 5 l-10 10 Z
 M332 325 Q333 288 371 288 Q341 296 332 325 Z`
const drops=[[142,302,28,-73],[131,365,12,-112],[69,150,19,-65],[206,80,22,-32],
 [353,81,10,13],[411,136,14,44],[487,180,11,-11],[581,224,19,26],[666,192,11,42],
 [761,205,28,51],[857,288,15,66],[842,379,12,84],[850,474,31,120],
 [705,488,15,141],[534,451,10,164],[301,460,20,194],[169,459,14,224]]
const run=(x,y,w,h,d)=>`<g class="soyRun" style="transform-origin:${x}px ${y}px;--delay:${d}ms">
 <g transform="translate(${x} ${y}) scale(${w} ${h})">
  <path fill="#54202a" d="M-21 0 C-4 1 -6 37 -10 77 C-17 114 14 111 10 81 Q3 8 21 0Z" stroke="#271124" stroke-width="3"/>
  <path fill="#a54821" d="M-8 83 Q-2 105 8 86 Q8 103 0 101 Q-9 99 -8 83"/>
  <path fill="#ffdeb1" d="M-5 53 Q0 51 -4 82 Q-9 95 -5 53"/>
 </g></g>`
// One reference per view avoids cross-camera SVG id collisions on split screens.
export function windshield(i){
 const paint='tare'+i
 return `<svg viewBox="0 0 960 560" aria-hidden="true" preserveAspectRatio="none">
  <defs><linearGradient id="${paint}" x1="25%" x2="50%" y1="0" y2="100%">
    <stop stop-color="#89301b"/><stop offset=".33" stop-color="#471323"/>
    <stop offset=".69" stop-color="#341126"/><stop offset="1" stop-color="#622028"/>
  </linearGradient></defs>
  <g fill="url(#${paint})" stroke-linejoin="round">
   ${run(218,381,.84,1,12)+run(318,362,1.37,1.65,48)+run(460,366,.63,.82,85)+run(649,411,1.13,1.17,35)+run(777,420,.62,.94,83)}
   <path d="${blot}" fill-rule="evenodd" stroke="#231124" stroke-width="6"/>
   <path d="${lip}" fill="#a84524"/><path fill="#ffdda7" d="${shine}"/>
   <ellipse cx="329" cy="222" rx="9" ry="4" fill="#ffc57c" transform="rotate(-18 329 222)"/>
   <path d="M432 267q12 -8 16 1q-6 19 -16 -1M659 319q6 -4 14 3q-5 10 -14 -3M393 255q6 -10 12 -3q3 12 -12 3" fill="#ad5332"/>
   ${drops.map(([x,y,r,a])=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${r/24})">
    <path d="M-16 1 C-13 -35 15 -34 15 -9 Q16 11 0 31 Q-20 11 -16 1Z" stroke="#241221" stroke-width="4"/>
    <path d="M-10 -7 Q-6 -24 5 -18 Q7 -14 -6 -5Z" fill="#ffe2a7"/>
    </g>`).join('')}
  </g></svg>`
}
