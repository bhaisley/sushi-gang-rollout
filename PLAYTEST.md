# Sushi Gang Rollout · Playtest notes

## Ten racers, eight courses and two cups

- Balance was tuned by simulation. In 256 one-lap races per speed class with shuffled grids, 32 on each course, the ten drivers' average places ran from about 4.5 to 6.4. Before tuning, one driver averaged above 7.
- A scripted player that steers well and uses every move finished first or second on average in Family and fourth to sixth in Expert, over 12 races on each of the courses tried.
- Drawing calls for ten cars stay near those for six before, because only the nearest cars cast detailed shadows. The newest courses draw up to about 1.2 million triangles in the busiest views.
- Each of the four newest courses loads its own song in the browser with the intended loop points. An audio model listened to the takes and the loop seams. Nobody has checked the mix against engine sounds by ear.
- The older notes further down were measured with six racers and are kept for comparison.

## Courses, cups and online play

These checks ran in headless Chromium on Linux with software rendering, so they say nothing about frame rate on real graphics hardware.

- `node course-test.mjs` drives ten cars to the finish on all eight courses and checks the road surface for gaps, the drift, air spin and rocket start rules, and the cup arithmetic.
- A script checked every triangle of scenery on the courses after Counter Escape against the road and the chase camera's path. None was in the way.
- A full Roll Cup was played in the browser with each car moved close to the line, through all four results tables and the final standings.
- Online rooms ran with two, three and four separate browsers over WebRTC and a local connection server: joining by link and code, readiness, driving, pausing, reloading and rejoining, a guest dropping out, the computer taking over, the host leaving, graphics loss and a cup.
- With three guests on a simulated connection with delay and loss, the host sent about 610 kbit/s and each guest about 50 kbit/s.
- `node online-test.mjs` repeats the room rules without a browser, including oversized, malformed and hostile messages.

Not tested: online play on phones, in Safari or in Firefox, and a physical controller in the online menus. There is no relay server, so some pairs of networks cannot connect.

## Local build

- One through four humans in six-driver races, a separate full-screen camera per device in a two-device PYH room, five weapon specials, moving pickups, recovery, the kitchen shortcut, the vertical loop and a steerable delivery tube are implemented.
- A keyboard race in Chrome with assistance, shooting, boosts, a kitchen cut, a rescue and a ceiling run finished in 38.35 s with four lead changes. In that run the final road-normal Y components sampled in the loop and the tube both reached below −0.999. Replay returned to a six-car grid. A second launch through the Mac launcher finished in 36.50 s with six lead changes. It verified that the win and personal best survived a page reload.
- In a real two-browser session the host was Nori on keyboard and the guest was Same with flipped and swapped touch controls. Both saw the same six drivers, moved, fired and restarted. A full race on the local network interface had a largest observed clock difference of two ticks across 940 checks. The two clients took different branches and reached identical standings. Nori won in 47.94 seconds. A second run after the reconnect changes also peaked at two ticks apart in 930 checks. Both clients recorded Nori at 46.90 seconds and Same at 58.20 seconds. Both sessions ran on the same Mac. The local network uses the host’s 60 Hz simulation.
- Two four-view races in headless Chrome on an Apple M5 Max averaged 60 animation callbacks per second across 6,059 active frames. See [graphics](RENDERING.md) for the renderer measurements and features. A native macOS WebKit view also rendered the title, four views and loop without reported script or WebGL errors.
- Audio from the browser’s mix bus was recorded during the race. It included engine shifts, music, bounces, a counter, hits, jumps and a potion rescue. All five music cues were checked. In a separate coast and brake comparison starting at the same speed (18.13), the brake layer was silent on coast, rose to a gain near 0.5 with the brake applied, and fell back to zero in reverse. Independent volume and mute tests measured silence on each muted bus and a live signal on the other.

## Competition checks

- The five special weapons, both directions of the Tempura return, damage-dependent Hammer, timed pickups, Roll Check, counter, misses, wall bounces, open-edge launch, full tube steering, keyboard controls and family rescues are covered by input tests or offline regressions.
- Same climbed from sixth at 1,671 m. A hit popped the leader at 2,253 m, Same passed into first at 2,256 m, and won in 48.438 s. This 60 Hz input sequence is in the offline tests.
- In a split-screen keyboard duel, a correctly timed brace reversed a shove. Follow-up tests covered all 30 ordered pairs of different drivers on the front row. With the check starting at 0.85 s, bracing 0.30 s later worked in every pairing. Bracing 0.40 s before or 0.40 s after the check failed. These are particular starts. Turning or dodging can avoid contact.
- A controller was disconnected during remapping, reconnected and rebound. Mid-race both players then switched to a shared keyboard. The overlap warning identified a duplicated Enter key. After remapping, each player fired separately.
- A host selected each of the six characters before a guest joined. Two page refreshes during a local network race, guest then host, returned both clients to identical paused positions and scores with their paint choices, swapped touch buttons and the same six drivers. Both resumed, returned to the lobby and started another race.
- A simulated Xbox-style controller drove Same through the menus and garage, raced the loop and ceiling, paused, disconnected, reconnected, finished first in 35.92 s and started a rematch. Held gas and fire were blocked across focus loss and pause until released. Another run mixed two simulated pads, a keyboard and touch. Four simulated pads also accelerated and fired independently.
- Six simultaneous browser touches exercised four separate touch layouts with two shooters. Per-player swaps, side changes, reload and reset were checked in tablet emulation.
- In a separate accelerated check of loop boundaries, all five music sources played across their joins with a live signal. After the short cue change fades only one theme source was left playing.
- In an Expert race with steering help off, a simulated controller drove Nori from last to first. The race had ten lead changes. Nori passed into first 42 m from the line and finished in 41.84 s.
- Four scripted controllers using the Gamepad API took alternating routes in a two-lap Expert race with steering help off. The simulation and browser produced the same finish order, shot counts, hits, pops and crossing times to a millisecond. Wasabi won after 36 lead changes. Same beat Nori to second by just 13 milliseconds. The audio log included all five special throws, returning Tempura, potion pours and the final-lap signal.

## Controller-only path

A fresh browser with a simulated Xbox-style pad used A to enter Race, chose Same and Shark Dash in the garage, then started with Menu. The race paused and resumed, then handled a focus change, disconnection and reconnection. Held gas and shooting stayed blocked until released. Same crossed both the loop and tube upside down, took first in 35.72 s with 153 shots, 11 hits and five pops, then opened Finish replay. The pad paused, switched to a rival, selected Line cam and returned to the score table. The scores and saved trophies matched the pre-replay values. The next press of A started a rematch. Gas accelerated the car and the pause menu led back to the title. All selections and driving used Gamepad API inputs. The browser harness generated the focus and disconnection events. A browser may require a click or keypress for the first audio gesture.

A second full run on the release candidate showed 35.71 s on the podium with the same shots, hits and pops. The rematch started with zero shots, zero pops and an empty replay. Same reached 15.57 m/s after 0.55 s.

A separate offscreen macOS WebKit test drove four keyboard seats through a race, results, replay, Line cam, return to the podium and rematch. Its ten snapshots showed zero reported WebGL errors and no script errors. It used an accelerated test clock. This was a compatibility check on the Mac.

## Finish checks

- Two drivers crossed within the same 60 Hz tick with the slot order reversed in a second test. Earlier crossings won in both orders, including a gap of about 17 microseconds. Equal crossings by cars at different speeds returned places 1, 1 and 3 and credited both winners. A controlled browser finish alternated both models on the shared podium.
- A normal unassisted Expert race produced a ten-second replay of Nori’s winning move. All six cameras, speed controls, rewind, the overhead finish camera and repeated viewing left the race state and trophies unchanged. The rematch began with an empty replay.
- A further two-client PYH race produced identical final standings, a largest observed difference of two ticks across 977 checks and independent replay cameras. A rematch started while the guest was still watching. Both players drove, paused and resumed. A replay uses each client’s received frames. The network game decides the results on the host.
- A replay reconstructs motion from a short, bounded buffer of recent race states. Rendering, particle animation and sound can vary slightly. A late rejoin may have a shorter replay or none.

## Rescue framing

In a four-controller Expert recording, Ebi’s tray initially intersected the edge of the counter. A second recording used the same inputs with the new camera path. The [three helpers and bottle](evidence/counter-edge-after.jpg) stayed visible in the lower-left view while Nori drove across the ceiling. A frame sampled 1.39 seconds after each of 51 human crash-outs showed the crews clear of the furniture. All six finishing times, shot counts, hits, pops and the 36 lead changes matched exactly between the two recordings.

## Longer sessions and graphics recovery

- After a complete four-player race, ten visits to Finish replay left the full race state and the trophy store unchanged. The renderer reported 38 textures on every return to the podium and 64 on the starting grid after each of five restarts. These counts measure the number of textures. Their memory footprint varies with resolution.
- Chrome’s WebGL test extension simulated graphics interruptions on the title, in the garage, during the course tour, at a two-player start, on a shared podium, in Line cam and in a rematch. Graphics returned in all seven cases with no reported WebGL errors. The two players still had one trophy each. A separate live four-player race held at 1.267 s until Resume.
- Interrupting the PYH guest and then the host stopped both racers. On restoration the clients agreed on all six positions. Both resumed, accepted new controls and started another race. This tests recovery when the browser restores WebGL in the same tab. It cannot preserve a local race if the operating system closes the tab.

## Driving differences

Run `node sky-test.mjs --trials` to repeat the driving drills. Each row uses the driver's own car. Launch measures time to 30 m/s. Turn measures the angle from a 0.3-second manual turn at 42 m/s. Impact is the speed retained after striking a plate at 45 m/s. The final column shows speed after 1.37 seconds of acceleration from 54 m/s.

| Driver | Launch (s) | Turn (°) | Impact (m/s) | Revive (s) | Straight (m/s) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Nori | 1.13 | 35.9 | 22.10 | 2.83 | 53.04 |
| Ebi | 1.00 | 30.2 | 21.61 | 2.75 | 53.34 |
| Kani | 1.17 | 29.0 | 28.35 | 2.87 | 53.49 |
| Wasabi | 1.12 | 31.6 | 23.69 | 2.28 | 52.97 |
| Maki | 1.12 | 32.0 | 24.52 | 2.73 | 53.88 |
| Same | 1.17 | 29.0 | 23.05 | 2.95 | 55.51 |

In a set of scripted one-lap races, each of six drivers started in three different rows for each strategy. In Family, holding gas alone won 0 of 18. Taking the Kitchen cut with boosts and no attacks won 10 of 18. Adding weapons and checks won 17 of 18. On Expert, that strategy won 5 of 18 and saw 12 lead changes per race on average. Eight of those races had a lead change inside the final 150 m. These win rates describe the scripted inputs used in this test.

## What to verify on your hardware

Touch here was exercised through browser touch events. Individual iPad models, physical gamepads, keyboard rollover, speakers and the Wi-Fi link in your room need testing on those devices. Tab backgrounding and in-browser power saving can affect frame rate. LAN play supports one racer per device and exactly two devices.

The earlier game and its builder, saved tracks and free-roam modes remain separate.
