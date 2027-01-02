# Sushi Gang Rollout

**[▶ Play Sushi Gang Rollout in your browser](https://bhaisley.github.io/sushi-gang-rollout/)** · [Printable controls](Sushi%20Gang%20Rollout%20Controls.pdf)

Choose **Race** for solo play or **Split screen** for 2–4 players on the same device. Select the player count and driver cards, then choose **Start race**. Player 1 can hold **W** to go, steer with **A/D** and hold **Space** to fire. On a phone or tablet, turn the screen sideways for more room.

Choose **Fullscreen** at the top right of the title screen, or use the four-corner icon next to Pause during a race. In the pit stop, look beside Volume. **Exit fullscreen** or **Esc** returns to the window. All players share the same screen and keep their race progress. If the browser does not allow fullscreen, you can keep playing in the window.

The browser game needs WebGL 2. You can play without an account or an installation. Settings and trophies stay in this browser on this site. Play online with up to three friends from the published page, or use the Mac launcher for a private two-device PYH room on the same Wi-Fi.

Choose a member of the Sushi Gang, race nine rivals over eight courses, or run four back to back for the **Roll Cup** or the **Dragon Cup**. Every race has ten cars. One to four players share a screen. A private **PYH** room gives two players a screen each. Computer rivals fill the other seats. First across the line wins.

![Maki waves from the No. 01 Salmon GT on the title screen](evidence/maki-title.jpg)

[Mac launcher](#play-on-a-mac) · [Select a driver](#meet-the-ten) · [Controls](#controls) · [Play online](#play-online) · [Play on two devices](#private-two-device-race) · [Graphics](RENDERING.md) · [Test results](PLAYTEST.md)

## Play on a Mac

1. Extract the entire folder. Double-click **Play Sushi Gang Rollout.command**. Leave the Terminal window open during play.
2. If Terminal is already serving the game, open the printed address in Chrome or Safari. Usually it’s [http://127.0.0.1:8766/](http://127.0.0.1:8766/). The launcher picks the next free port when needed.
3. Choose **Race**, then **1**, **2**, **3** or **4**. Select each driver card to change their character, car or paint. The buttons under each card choose a device and change its controls. Choose **Start race**.

**Quick start for Player 1** — Hold **W** to go, steer with **A** and **D**, and hold **Space** to fire. Press **left Shift** to boost. Keep steering help on for the first race.

The launcher needs Node.js 20 or later, and the browser needs WebGL 2. If macOS won’t open the launcher, open Terminal in this folder, run `node server.js` and visit the address it prints. On Windows or Linux use that same command. No package install, internet connection or account is required to play. Press Control-C in the server window to stop it. Keep the same browser and address to reuse your saved settings.

## Try a lap

Pick a course card on the race setup screen and use the arrows beside the tour to scout the track. Choose one to five laps.

| Course | What to expect |
| --- | --- |
| **Counter Escape** | The sushi bar. A vertical loop, a kitchen shortcut with moving plates and a delivery tube you can drive upside down |
| **Neon Night Market** | Wet streets, a choice of rooftops or back alley, and the Noodle Twist, which rolls the whole road over |
| **Big Tuna Harbor** | Wharves, a crane loop, a fish-belt shortcut and a glass tunnel under the sea |
| **Wasabi Peak** | A climb round the mountain, an ice cave, then big jumps down to the hot springs |
| **Sakura Shrine** | A thousand red gates, a bamboo shortcut with swinging bells, two spirals round a pagoda and a giant cherry tree, then jumps over leaping koi |
| **Ramen Canyon** | A wild-west noodle town, a narrow slot canyon, jumps on a noodle-rope bridge, mine-cart hills and a banked bend round the biggest bowl of ramen |
| **Dragon Onsen** | Lantern-lit hot springs, a lava shortcut, a ride through a sleeping dragon and geysers that throw you over a volcano |
| **Moonlight Station** | A space station road through a turning wheel, a twist that runs upside down, then long jumps over moon craters past a mochi-pounding rabbit |

| Neon Night Market | Big Tuna Harbor | Wasabi Peak |
| --- | --- | --- |
| ![Maki drives down a wet street of lantern-lit food stalls](evidence/market.jpg) | ![Maki drives through a glass tunnel past coral on the sea bed](evidence/harbor.jpg) | ![Maki races between cherry trees with snowy mountains behind](evidence/peak.jpg) |

| Sakura Shrine | Ramen Canyon |
| --- | --- |
| ![Cars race under pink cherry trees](evidence/sakura.jpg) | ![Cars race between striped red cliffs](evidence/canyon.jpg) |
| **Dragon Onsen** | **Moonlight Station** |
| ![Cars race towards a sleeping dragon](evidence/onsen.jpg) | ![Cars race over the moon with the Earth ahead](evidence/moon.jpg) |

The **Roll Cup** runs the first four in that order and the **Dragon Cup** the last four. Places score 15, 12, 10, 8, 6, 5, 4, 3, 2 and 1 points, and the highest total takes the cup.

Three moves are worth learning on any course. They need no extra buttons.

- **Drift** — tap the brake while turning at speed, then hold the turn and the gas. The sparks turn blue, then pink. Straighten up to launch. Pink launches harder.
- **Air spin** — press Roll Check while you are off a ramp. Finish the spin before you land for a boost.
- **Rocket start** — press the gas in the last moment before **GO!** Holding it from the beginning gives an ordinary start.

Puddles and ice make the car slide, which also charges a drift faster. Moving belts carry you along with them.

On Counter Escape, hold the gas through the loop. Take the left fork for a risky kitchen shortcut, or the wide dining-room route to avoid the moving plates. In the delivery tube hold left or right to climb the wall, then release steering once upside down. Ceiling boosts are worth the climb. Aim for the bright stripes at the exit. Use the reset button if you get turned around. A fall or a knockout brings the driver’s family running with a potion.

Everyone behind the leader gets a light tail wind that grows with the gap, people and computers alike, so a knockout early on does not decide the race. **Family** is the easier speed class. In **Expert**, opponents draft, take tighter corners and time their attacks. For a challenge turn off steering help. Every human competes independently. On the final approach, the lap counter counts down the last 220 metres. Finish times lock at the line. The clock interpolates each car’s centre crossing within a simulation step. Close finishes show extra digits. If two drivers tie down to the microsecond, they share a place. Both drivers get trophies in a tie for first. If you finish before another player, your view shows live standings while they keep driving. Once all humans have finished, any remaining computer cars are ranked by their distance.

| Counter a Roll Check at the top of the loop | Race along the ceiling of the delivery tube |
| --- | --- |
| ![Nori braces alongside Kani with the restaurant ceiling below them](evidence/loop-counter.jpg) | ![Nori drives through the tube as the restaurant rolls upside down](evidence/ceiling-run.jpg) |

**Finish replay** on the results screen shows the last ten seconds before the winner crossed. Choose any driver’s portrait, pause and scrub the time bar, or cycle playback between full, half and quarter speed. **Line cam** follows the last 1.21 seconds from above at quarter speed and freezes as the winning car crosses. **Results** takes you back to the scores. The replay stays in memory for this race. In PYH each driver can watch independently and the host can still start a rematch.

## Meet the ten

Open **Trophies** on the title screen to see your local winners. Try to win with each of the ten drivers. Each human driver’s best time is saved separately for each combination of course, laps, rival difficulty and steering help.

| Driver | Number | Signature car | Speciality |
| --- | --- | --- | --- |
| Maki | 01 | Salmon GT | Balanced grip and pace |
| Nori | 07 | Seaweed RC | Quick turns |
| Ebi | 22 | Tempura GP | Fast launches |
| Kani | 33 | Claw Crusher | Stronger shoves and impact resistance |
| Wasabi | 46 | Leaf Climber | Faster recovery |
| Same | 88 | Shark Dash | Straight-line speed |
| Tako | 08 | Takoyaki Van | Eight-arm grip through corners |
| Fugu | 29 | Bubble Buggy | Puffs up against shoves and shrugs off hits |
| Tamago | 05 | Omelet Rod | A smooth, fast cruiser |
| Musubi | 62 | Bento Rally | Steady in every corner, quick to recover |

Choosing a driver restores their signature car. Use **Garage** to mix chassis and paints, drag the model to rotate it, or choose **Signature car** to restore the original. Matching paints and chassis are welcome. Drivers keep their own trim, numbers and traits. If two players on the same screen pick the same character they trade places. All ten drivers start every race.

## Controls

[Print the one-page controls card](Sushi%20Gang%20Rollout%20Controls.pdf) for the four keyboard layouts, both controller styles and the five special weapons. It shows the defaults. Your on-screen prompts follow your saved bindings.

| Action | P1 | P2 | P3 | P4 | Xbox / DualSense |
| --- | --- | --- | --- | --- | --- |
| Drive / brake, then reverse | W / S | ↑ / ↓ | I / K | 5 / 2 | RT / LT or R2 / L2 |
| Steer | A / D | ← / → | J / L | 1 / 3 | Left stick |
| Shoot / grab | Space / E | Enter / right Shift | U / O | 4 / 6 | A / X or × / □ |
| Special / swing | Q / F | / and . | Y / H | 7 / 8 | Y / B or △ / ○ |
| Combo / reset | C / R | , and Backspace | M / P | 9 / 0 | LB / RB or L1 / R1 |
| Boost | left Shift | backslash | N | minus | D-pad up |
| Roll Check / brace | G / V | ] and apostrophe | B / semicolon | equals / grave accent | Press left / right stick |

Press **Esc**, the pause icon, or **Menu / Options** on a controller to pause. The pit stop shows the running order and lets you switch controls, change the mix or restart. If your browser asks for a sound gesture, tap the sound button or press a key once, even when using a controller. Use **Settings → Audio** to balance music and effects. Settings also includes graphics quality, reduced motion, the garage and saved controls.

- **Touch** supports simultaneous fingers. In **Touch layout**, tap two controls to exchange them, switch sides or reset just that player. Landscape gives more room.
- **Couch play** works with a standard gamepad. On a fresh title screen, press A or × to use it as Player 1. In menus use the stick or D-pad to move, A or × to choose, and B or ○ to go back. Shoulder buttons step through the buttons. Menu / Options starts a race from setup, pauses, resumes or chooses a rematch. If a controller drops out of a local race, reconnect it or use **Controls** in the pit stop to switch. Release held inputs after a pause, reconnection or focus change.
- **Gamepads** work through the browser’s Gamepad API. Press a button to connect, then select a different pad for each player. Remapping a used input swaps the actions. If two active players use the same key, choose the yellow warning to open Remap. Shared keys are highlighted. A shared keyboard may drop simultaneous key combinations, especially with four players. Mix pads, keys and touch if needed.
- **Shoot** once or hold for unlimited bouncing balls. Three ordinary hits pop a fresh car. Draft behind a rival, then boost to overtake or dodge. A charged boost also breaks sticky rice and an incoming noodle lasso. Check alongside another driver to shove them. A miss costs one fifth of your speed.
- **Brace** when the blue cue points to an attacking car. Two orange arrows show which way the attacker is leaning. A well-timed brace bounces the other driver back. Both moves recharge in two seconds. You can turn a shove into a ceiling run in the tube.
- **Specials** charge when you pop a rival. Press Grab while moving past a gift to bank extra pieces. Combo toggles using all pieces together. Each attack spends the charge. Pop another rival to recharge.
- Sticky Rice slows a target. Soy Splat spins them and briefly covers their view. Noodle Lasso pulls, then Swing throws. Tempura comes back and can strike a second racer. The Mochi Hammer leaves a fresh car on one heart and pops a damaged car.

![Four player views of one race with an attack, a boost and Kani’s rescue](evidence/restaurant-rivals.jpg)

If the browser interrupts graphics, wait for the picture to return. In a local race, release the controls, choose **Resume** and press the gas again. In a PYH race the host resumes once both devices are back. If the browser closes the tab entirely, local races will need to restart.

## Play online

Two to four friends can race from different places, each on their own screen. On the published page choose **Play online → Create a room**, then send the link or the six-character code. Friends open the link, choose **Join the room**, pick a driver and press **Ready**. The host chooses the course or the Roll Cup and starts. Computer rivals fill the free seats.

The host's browser runs the race, so the host should keep the game open and in front. If the host's tab goes to the background, the race pauses for everyone. If the host leaves, the room closes. If a guest drops out, the computer drives until they return. After a refresh, choose **Rejoin room** in the same tab.

**Privacy and limits.** The browsers connect directly to each other, so players in a room can see each other's IP address. A public PeerJS server and Google and PeerJS connection servers introduce them. There are no accounts. Share the code only with people you want to race. Some work, school and mobile networks block direct connections. There is no relay server, so try another network if joining fails.

## Private two-device race

Connect both devices to the same trusted Wi-Fi. On the Mac, open the local game, choose **Two devices · PYH → Host PYH** and leave it open. On the second device, visit the address shown by the host, enter **PYH** and the separate six-digit code, and choose **Join as Player 2**. Choose your driver and controls on each device. Player 2 taps **Ready!**. The host chooses **Set up race → Start race**. Both see a full-screen view of their own car. The host controls race pauses and restarts.

Before a guest joins, the host can choose any driver. The guest sees which driver is taken and can choose any of the other nine. Changing the guest’s choice or controls after tapping Ready lets the host know to wait.

**If a page refreshes**, use **Rejoin PYH** on that same tab. On the Mac, open **Two devices · PYH** first. This uses a pass saved only in the tab. The host can resume the paused race when both devices are back. A dropped connection stops controlling the car after 0.45 seconds and pauses the race after four seconds. An absent host’s room closes after two minutes.

Keep the code private. This uses ordinary HTTP on the local network. Don’t forward a port or expose it to the internet. The host opens a LAN listener only for the room. Use **Leave room** on the host to close it. Guest Wi-Fi isolation or the Mac firewall can prevent joining.

## Publishing the browser game

GitHub Pages serves the root of the `gh-pages` branch. Its contents come from `web/` alone. To publish a tested update from the repository root on `main`, use `git subtree push --prefix=web origin gh-pages`. All assets use relative paths so the game works beneath the project URL.

## Build and test

Run `node test.mjs` in this directory for offline checks. Three.js and its RoundedBoxGeometry helper are bundled with their [MIT license](web/vendor/LICENSE). The courses, character models, vehicle designs, drawings, materials and graphics are original game assets. Twelve original cues for the title, garage, every course, final lap or sprint, and podium were generated locally with ACE Music V1 Flash and YuE 2. [SuperCollider source](audio/rollout.scd) is included for 36 effects, including five different special throws, a returning boomerang and the rescue potion. [A short Python script](audio/moves.py) makes the seven newer effects for drifts, spins, rocket starts and splashes. Web Audio mixes the effects with original engine, tire, motor and pop recordings from Sound.

See [playtest notes](PLAYTEST.md) for scope and limitations, and [graphics](RENDERING.md) for lighting, frame timing, comparisons and quality settings. For a longer comparison of driver traits, routes, controls, weapons and rival classes, run `node sky-test.mjs --trials`.
