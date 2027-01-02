// One art module per course. Every module exports the same small contract,
// documented in kit.js. Courses without their own art fall back to the counter.
import * as counter from './counter.js'
import * as market from './market.js'
import * as harbor from './harbor.js'
import * as peak from './peak.js'
import * as moon from './moon.js'
import * as sakura from './sakura.js'
import * as canyon from './canyon.js'
import * as onsen from './onsen.js'
const scenes={counter,market,harbor,peak,sakura,canyon,onsen,moon}
export const sceneFor=id=>scenes[id]||counter
