# Sushi Gang Rollout · Playtest notes

## Local build

- One through four humans in six-driver races, a separate full-screen camera per device in a two-device PYH room, five weapon specials, moving pickups, recovery, the kitchen shortcut, the vertical loop and a steerable delivery tube are implemented.
- A keyboard race in Chrome with assistance, shooting, boosts, a kitchen cut, a rescue and a ceiling run finished in 38.35 s with four lead changes. In that run the final road-normal Y components sampled in the loop and the tube both reached below −0.999. Replay returned to a six-car grid. A second launch through the Mac launcher finished in 36.50 s with six lead changes. It verified that the win and personal best survived a page reload.
- In a real two-browser session the host was Nori on keyboard and the guest was Same with flipped and swapped touch controls. Both saw the same six drivers, moved, fired and restarted. Sampled clocks differed by one simulation tick. The local network uses the host’s 60 Hz simulation.
- The four-view Chrome test at 1440 × 900 on an Apple M5 Max reached 60 Hz with High settings at launch and through the first loop. Lower-power devices may benefit from Auto, Balanced or Fast.
- Audio from the browser’s mix bus was recorded during the race. It included engine shifts, music, bounces, a counter, hits, jumps and a potion rescue. All five music cues were checked. In a separate coast and brake comparison starting at the same speed (18.13), the brake layer was silent on coast, rose to a gain near 0.5 with the brake applied, and fell back to zero in reverse. Independent volume and mute tests measured silence on each muted bus and a live signal on the other.

## What to verify on your hardware

Touch here was exercised through browser touch events. Individual iPad models, physical gamepads, keyboard rollover, speakers and the Wi-Fi link in your room need testing on those devices. Tab backgrounding and in-browser power saving can affect frame rate. LAN play supports one racer per device and exactly two devices.

This game focuses on one course. The earlier game and its builder, saved tracks and free-roam modes remain separate.

