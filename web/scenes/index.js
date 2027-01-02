// One art module per course. Every module exports the same small contract,
// documented in kit.js. Courses without their own art fall back to the counter.
import * as counter from './counter.js'
import * as market from './market.js'
import * as harbor from './harbor.js'
import * as peak from './peak.js'
import * as canyon from './canyon.js'
const scenes={counter,market,harbor,peak,canyon}
export const sceneFor=id=>scenes[id]||counter
