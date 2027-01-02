// Race order of the cup, and the order of the cards on the setup screen.
import counter from './counter.js'
import market from './market.js'
import harbor from './harbor.js'
import peak from './peak.js'
import moon from './moon.js'
import sakura from './sakura.js'
export const courses=[counter,market,harbor,peak,sakura,moon]
export const courseById=id=>courses.find(c=>c.id===id)||courses[0]
