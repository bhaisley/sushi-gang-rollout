// Original vector pickup chips. The same outlines appear in the help screen
// and the game HUD even on devices without a matching emoji font.
import {special} from './sim.js'
const rice='<path fill="#fffdf3" d="M7 27Q4 23 10 14L17 5Q21 0 26 5L34 18Q40 29 30 32L13 33Z"/><path fill="#203446" d="M15 22Q20 20 27 22L28 33H15Z"/><path stroke="#d7b991" d="M12 16l2 1m4-6v2m5 4h2m3-6 1 1"/>'
const soy='<path fill="#40304d" d="M8 32Q4 30 7 24L16 10 15 5 24 4 25 10 34 25Q36 33 30 33Z"/><path fill="#fa5144" d="M13 6Q13 1 23 2L28 3 29 7 9 10Z"/><path fill="#ffca37" d="M9 22 30 19 34 26 6 29Z"/><path stroke="#fff8df" d="m18 13-3 4"/>'
const noodle='<path fill="none" stroke-width="7" d="M34 33Q17 35 25 16Q31 4 17 5C-4 7 5 30 23 23C39 17 34 5 21 8"/><path fill="none" stroke="#ffd055" stroke-width="4" d="M34 33Q17 35 25 16Q31 4 17 5C-4 7 5 30 23 23C39 17 34 5 21 8"/><path fill="#ff7658" d="M19 20 27 19 28 26 20 28Z"/>'
const shrimp='<path fill="#ff5749" d="M4 10 14 14 12 24 4 29 6 20 2 18 7 16ZM27 11 37 8 34 16 38 20 33 21 34 28 26 25Z"/><path fill="#ffbc30" d="M7 25Q10 9 15 10Q19 2 24 8Q31 8 31 16Q36 22 31 26L24 24 20 19 17 23 14 25Z"/><path stroke="#fff3b3" d="M13 18l2-2m3-5h3m5 2 1 2"/>'
const hammer='<path fill="#ffbf45" d="M6 31 19 11 25 16 12 35Q7 38 6 31Z"/><path fill="#ff7198" d="M13 3 36 17 30 28 7 14Z"/><path stroke="#fff9e4" stroke-width="3.1" d="M16 8 11 15M30 16 25 23"/><path d="m6 5 1 2m-4 5h1m25-8-1 2" fill="none"/>'
export const chips=[rice,soy,noodle,shrimp,hammer].map((svg,j)=>'<svg class="itemIcon" role="img" aria-label="'+special[j]+'" stroke="#151429" stroke-width="2.45" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 40 38">'+svg+'</svg>')
export const explanations=['Slow a rival with sticky rice. Boost to break free.','Spin your rival and splash their windshield.','Swing a caught rival off the track. Boost to slip the loop.','Send a boomerang past the pack. It can hit again coming back.','Leave a fresh car on one heart or pop any damaged car.']
