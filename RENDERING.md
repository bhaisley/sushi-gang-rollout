# Sushi Gang Rollout · Graphics

Start with **Settings → Graphics → Auto**. Try **Balanced** or **Fast** on a slower device. **Reduced motion** turns off velocity blur and softens camera movement. Choices stay in this browser.

Compare plain Three.js with High in matched [solo](evidence/ABsolo-comparison.jpg) and [four-player](evidence/ABfour-comparison.jpg) development frames. The [lantern study](evidence/lanterns-study.jpg) shows a later lighting pass.

## Quality levels

| Setting | Race / portrait scale | Key shadow map | Image effects |
| --- | --- | --- | --- |
| High | 1.18× / 1.36× | 4096² racing, 2048² portraits, every frame | 10-sample contact shading, reflection rays, bloom, 7-tap blur, portrait focus |
| Balanced | 0.89× / 1.00× | 2048² every second frame | 6-sample contact shading, bloom, 5-tap blur, portrait focus |
| Fast | 0.72× / 0.86× | 1024² every third frame | Temporal smoothing, ink, contact pads and probe reflections |

**Auto** starts at High on desktop and caps at Balanced for touch-first devices. Each frame over 24 ms counts as a miss. Auto steps down after 34 misses in 120 frames, or earlier if 80% miss over at least 30 frames. Four consecutive 120-frame windows with fewer than three misses each allow a step up. Immediate relapses double the wait, up to 32 windows. Fixed levels disable switching.

Scales apply to output density, up to 2× desktop or 1.5× touch on High and 1× otherwise. All views share a shading budget. High allows 3.69 megapixels on desktop, 3.05 in desktop Auto and 2.16 on touch. Balanced allows 1.60 and Fast 0.72. Device limits and budgets can reduce the listed scales.

## Under the hood

- **HDR lighting and PBR.** A generated linear HDR panorama and static room captures feed GGX-prefiltered probes. Vehicles, characters and scenery use separate normal and roughness maps. Individual parts vary roughness and metalness per vertex. Signs and effects use unlit or custom materials.
- **Shadows and atmosphere.** A shared PCF shadow map includes simplified off-camera car silhouettes. Soft contact marks and screen-space occlusion ground wheels and props. A 3D grid selects nearby lanterns with softened inverse-square falloff. Individual lanterns have no shadow maps. Exponential fog softens distant scenery.
- **Reflections.** Box-projected probes, Fresnel response and varnish highlights supply gloss. High adds short screen-space rays on nearby smooth surfaces. Misses retain the probe, so reflections can omit moving objects. The tunnel uses a transparent shaded shell.
- **Ink and color.** Diffuse shading bands, hatching and depth contours shape silhouettes. Bright pixels feed quarter-resolution bloom. ACES filmic tone mapping precedes sRGB output. The browser overlays the HUD last.
- **Temporal anti-aliasing.** Each camera keeps an eight-step jitter sequence, prior camera and object transforms, and two color/depth histories. Reprojection checks predicted depth and clips history to local colors. Cuts, recovery, layout changes and long gaps reset history.
- **Motion blur.** Rigid parts write velocity alongside color. Other surfaces use camera motion from depth. Blur follows these vectors and rejects samples across depth edges. Pooled opaque debris rejects stale history. Transparent effects and deformation lack individual vectors.

WebGL 2 is required. Without floating-point color attachments, direct rendering keeps filmic tone mapping, surface maps and cast shadows while skipping HDR probes and screen-space effects.

In a four-view Chrome check at 1193 × 739, each camera used 704 × 436 shading pixels on High, 531 × 329 on Balanced and 429 × 266 on Fast. Each retained its own temporal sequence. The four cameras reused one set of temporary buffers. With the two floating-point color buffer extensions disabled for testing, the same game drove four cars through the loop using the direct path with shadows and no reported WebGL errors.

After a driver flies over an open edge, the impact stays at the crash point. The [rescue tray and its camera](evidence/counter-edge-after.jpg) then shift sideways over the conveyor to keep the helpers clear of furniture. The car keeps its original checkpoint. The delivery tube uses the local wall or ceiling orientation throughout the rescue.

When the browser loses its graphics context, the game drops the old 3D resources and requests a pause. On restoration it rebuilds meshes, maps and reflection probes from the current game state and starts fresh camera histories. See [recovery tests](PLAYTEST.md#longer-sessions-and-graphics-recovery).

Japanese action bursts use [hand-drawn kana](web/lettering.js). The [restaurant print sheet](web/shop-print.png) carries 27 finished labels for the menu boards, drinks, tickets, lucky cat and tea urn. Both ship with the game.

Explore the [frame pipeline](web/pipeline.js), [materials](web/render-materials.js), [local lights](web/render-accents.js) and [post-processing](web/render-post.js).

## Playtest measurements

Hardware-accelerated headless Chrome 159 on an Apple M5 Max ran two real-time six-driver races. Four keyboard seats shared a 1512 × 982 viewport at 2× density. Auto held High at 1084 × 704 shading pixels per camera.

| Active driving | Frames | Animation callbacks | Renderer entry interval, p95 / p99 / worst |
| --- | ---: | ---: | ---: |
| Race | 3,147 | 60.00 per second | 17.4 / 17.6 / 19.7 ms |
| Rematch | 2,912 | 60.00 per second | 17.5 / 17.7 / 17.8 ms |

Both runs reached the podium without browser or WebGL errors.

A follow-up on the same machine used simulated gamepads, Expert rivals, steering help off and live sound. These times measure successive animation callbacks during driving, including captures for inspection.

| Race | Active frames | High resolution per camera | Average rate | p95 / p99 / worst | Frames over 24 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Solo, 1 lap | 2,508 | 2167 × 1407 | 59.96 | 18.3 / 18.8 / 33.4 ms | 2 |
| Four views, 2 laps | 6,047 | 1084 × 704 | 59.99 | 17.8 / 18.6 / 32.6 ms | 1 |
| Four views, 2 laps, second run | 6,048 | 1084 × 704 | 60.00 | 17.8 / 18.5 / 21.0 ms | 0 |
| Solo with finish replay recording | 2,510 | 2167 × 1407 | 60.01 | 18.3 / 19.0 / 20.4 ms | 0 |
| Four views, 2 laps with replay recording | 6,046 | 1084 × 704 | 59.98 | 18.5 / 19.6 / 34.9 ms | 2 |

All three four-view runs stayed on High for the full 100.8 seconds. Post-processing targets used an estimated 73.5 MiB across the four views and 154.1 MiB for solo, excluding shadows, geometry and other textures. These figures measure frame submission on this Mac. Physical display latency and iPad performance remain unmeasured.

## GPU measurements

For a separate pair of full races, Chrome’s `EXT_disjoint_timer_query_webgl2` timer wrapped each active WebGL frame. The same M5 Max used High, six racers, simulated gamepads, Expert opponents, steering help off, live sound and replay recording. Four-view times include all four cameras together. Every query completed, and the browser reported no disjoint intervals.

| Race | Timed frames | Mean GPU time | Median | p95 | p99 | Peak | Above 16.67 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Solo, 2167 × 1407 | 2,510 | 6.62 ms | 6.34 ms | 11.25 ms | 12.82 ms | 16.48 ms | 0 |
| Four views, 1084 × 704 each | 6,048 | 8.68 ms | 8.44 ms | 12.80 ms | 14.99 ms | 24.70 ms | 20 |

The four-view race ran 100.8 seconds with 36 lead changes. These timers cover WebGL work. Browser compositing, display latency and controller latency fall outside the measurement.

In touch emulation at 1024 × 768 and 2× density, Auto stayed on Balanced with four 456 × 342 views. Over 3,328 active frames, the browser averaged 59.88 callbacks per second with a 95th percentile of 17.7 ms. This test used the Mac GPU. It checks the tablet layout and quality selection.
