// Sushi Gang Rollout • original non-realtime SuperCollider effects.
// Each event occupies a 1.25 second slot, first strike at 0.1 s.
// Run with sclang -D audio/rollout.scd from the package root.
(
var file = thisProcess.nowExecutingPath.dirname;
var opts = ServerOptions.new.numOutputBusChannels_(2).numInputBusChannels_(0);
var synth = SynthDef(\strike, { |start=300, end=100, dur=0.2, noise=0, grain=0,
    grit=0.1, pitch=1, pan=0, amp=0.25, atk=0.002, fall=(-5), seed=5|
    var tone, air, sig, mod, freq, env, transient, grainEnv;
    RandSeed.ir(1,seed);
    freq = XLine.ar(start, end, dur);
    env = EnvGen.ar(Env.perc(atk, dur, 1,fall),doneAction:2);
    transient = EnvGen.ar(Env.perc(0.001, dur * 0.23, 1,-6));
    mod = SinOsc.ar(freq * 1.42,0,0.8 * transient) + (LFNoise2.ar(129) * 1.5 * grain);
    tone = SinOsc.ar(freq * pitch,mod) + (SinOsc.ar(freq*2.17,mod) * grit);
    air = BPF.ar(WhiteNoise.ar, (freq * 2.41).clip(76,13000),0.72) * 2.76;
    grainEnv = LFPulse.ar(31,0,0.52).range(1 - grain,1);
    sig = ((tone * (1-noise)) + (air * noise)) * grainEnv;
    sig = ((sig * env + (transient * HPF.ar(WhiteNoise.ar,1600) * grit)) * 1.35).tanh;
    OffsetOut.ar(0,Pan2.ar(LeakDC.ar(sig),pan,amp));
});
var events = [[0, [\d_recv, synth.asBytes]]];
var node=1000;
var put = { |slot,offset,start,end,dur,amp,noise=0,grit=0.1,pan=0,grain=0,atk=0.002,fall=(-5)|
    node=node+1;
    events = events.add([slot*1.25+offset+0.1,[\s_new,\strike,node,0,1,
        \start,start,\end,end,\dur,dur,\amp,amp,\noise,noise,\grit,grit,
        \pan,pan,\grain,grain,\atk,atk,\fall,fall,\seed,node]]);
};
var crack = { |n,level=1,shift=1|
    put.(n,0,440*shift,74,0.123,0.47*level,0.34,0.82);
    put.(n,0.014,131*shift,43,0.34,0.52*level,0.05,0.27);
    put.(n,0.022,2460*shift,110,0.212,0.34*level,0.93,0.33,-0.19,0.47);
    put.(n,0.04,857*shift,34,0.255,0.31*level,0.93,0.52,0.29,0.4);
};
var glint = { |slot,offset,pitch=1100,level=1,pan=0|
    put.(slot,offset,pitch,pitch*0.986,0.321,0.195*level,0.06,0.47,pan);
    put.(slot,offset+0.006,pitch*1.46,pitch*1.483,0.44,0.095*level,0.05,0.2,pan.neg);
};
var sweep = { |n,level=1|
    put.(n,0,230,3800,0.56,0.41*level,0.9,0.1,-0.18,0,0.111,-3);
    put.(n,0.085,2650,100,0.62,0.45*level,0.95,0.09,0.26,0,0.07,-2);
    put.(n,0.056,105,874,0.49,0.11*level,0.19,0.16,0,0,0.046,-3);
};
// 0 glancing touch, 1 ball impact, 2 Roll Check, 3 counter, 4 pop
put.(0,0,430,230,0.112,0.32,0.54,0.66);
put.(0,0.021,725,1640,0.194,0.26,0.88,0.19,0.22,0.3);
crack.(1,0.56,1.65); put.(1,0.014,784,330,0.165,0.24,0.1,0.14);
crack.(2);
put.(2,0.063,875,55,0.384,0.29,0.7,0.31,0.33,0.27);
put.(2,0.09,145,45,0.29,0.36,0.07,0.19,-0.13);
crack.(3,0.74,1.4);glint.(3,0.022,1580,1.26);
put.(3,0.045,340,1880,0.36,0.23,0.13,0.19,0,0,0.009,-3);
crack.(4,0.95,0.77);
put.(4,0.051,132,39,0.57,0.52,0.08,0.26);
put.(4,0.039,1350,153,0.61,0.35,0.97,0.1,0,0.42);
9.do{|i|put.(4,0.09+(i*0.038),1520-(i*137),193+(i*52),0.135,0.22,0.28,0.16,(-0.63)+(i*0.157))};
// 5 glassy shield, 6 dash, 7 rice ball, 8 rebound, 9 landing
glint.(5,0,843,1.4);put.(5,0.018,110,540,0.262,0.24,0.23);
sweep.(6);put.(6,0,158,48,0.407,0.43,0.08,0.11);
put.(7,0,487,81,0.115,0.46,0.04,0.13);put.(7,0.023,840,184,0.096,0.22,0.45,0.13);
put.(8,0,465,1170,0.104,0.28,0.07,0.09);
crack.(9,0.61,0.63);put.(9,0.071,370,52,0.135,0.26,0.48,0.33);
// 10 potion, 11 moving grab, 12 special ready, 13 swing, 14 missed check
8.do{|i|put.(10,i*0.052,230+(i*31),760+(i*86),0.148,0.21,0.01,0.06,(i.even).if(-0.24,0.24))};
glint.(10,0.4,1453);glint.(10,0.493,1873,0.72);
glint.(11,0,788,1.15);put.(11,0.008,333,1166,0.16,0.29,0.05);
glint.(12,0,1164);glint.(12,0.072,1745);put.(12,0.018,482,731,0.238,0.24,0.06);
sweep.(13,0.69);put.(13,0.12,291,1598,0.316,0.21,0.12);
put.(14,0,519,122,0.26,0.235,0.59,0.09,0,0.6,0.025,-3);
// 15 tick, 16 go, 17 finish gong, 18 boost wind, 19 gear shift
put.(15,0,878,857,0.162,0.33,0.05,0.21);put.(15,0,412,322,0.088,0.18,0.35,0.32);
glint.(16,0,1654,1.25);put.(16,0,1180,1250,0.381,0.33,0.07,0.22);
crack.(17,0.55,1.43);
[317,480,749,1013,1631,2248].do{|f,i|put.(17,0.012+(i*0.003),f*1.09,f,1.14,0.205-(i*0.019),0.17,0.061,0,0,0.018,-4)};
put.(18,0,135,2400,0.362,0.32,0.9,0.1,0,0,0.03,-3);
put.(19,0,275,69,0.079,0.32,0.5,0.4);put.(19,0.036,148,38,0.093,0.245,0.12,0.19);
// 20 rising jump, 21 angular scrape, 22 lasso snap, 23 cone
put.(20,0,277,1090,0.39,0.21,0.245,0.16);sweep.(20,0.49);
put.(21,0,967,827,0.273,0.24,0.72,0.32,0,0.29,0.011,-3);
put.(22,0,720,128,0.089,0.34,0.79,0.59);put.(22,0.038,150,890,0.236,0.29,0.21,0.25);
crack.(23,0.39,1.86);put.(23,0.061,729,240,0.22,0.21,0.27,0.22);put.(23,0.132,616,450,0.166,0.13,0.22);
// Five simultaneous attack layers. Fast decays leave space for the engine.
// 24. A handful of lacquered grains flies off a stretched rice packet.
put.(24,0,435,81,0.161,0.54,0.14,0.41,0,0.1);
put.(24,0.036,114,662,0.315,0.246,0.23,0.14,0,0.06,0.013,-4);
[808,1152,548,1488,587,874,437].do{|f,i|
    put.(24,0.06+(i*0.021),f,f*1.7,0.084,0.154,0.13,0.11,(i.even).if(0.42,-0.38),0.18)
};
// 25. A soy cruet uncorks. Pitch rises in the bubbles and drops in the pour.
put.(25,0,282,892,0.104,0.45,0.06,0.18);
put.(25,0.024,2400,493,0.44,0.37,0.98,0.05,0,0.34,0.032,-3);
put.(25,0.041,890,88,0.39,0.38,0.88,0.11,0.2,0.54,0.064,-3);
[163,352,274,434,288,800,355].do{|f,i|
    put.(25,0.079+(i*0.047),f,f*2.7,0.11,0.236-(0.011*i),0.09,0.072,(i.even).if(-0.23,0.24),0,0.009,-2)
};
// 26. A stretched noodle snaps tight. Three inharmonic coils flex and settle.
put.(26,0,1130,119,0.105,0.35,0.45,0.2);
put.(26,0.008,519,118,0.124,0.422,0.06,0.26);
3.do{|i|
    var f = 1183-(i*262);
    put.(26,0.044+(i*0.088),170+(i*93),f,0.106,0.26-(0.047*i),0.02,0.25,-0.25,0.24,0.004,-1);
    put.(26,0.143+(i*0.088),f,189+(i*73),0.096,0.24-(0.041*i),0.09,0.24,0.29,0,0.007,-1)
};
// 27. Spinning tempura. Short opposing passes separate as it flies away.
put.(27,0,176,63,0.226,0.33,0.08,0.21);
6.do{|i|
    var pos = (i*0.049)+(i*i*0.008);
    put.(27,pos,2118-(i*173),151+(i*11),0.181,0.46-(i*0.046),0.83,0.114,(i.even).if(-0.57,0.57),0,0.018,-3);
    put.(27,pos+0.012,835-(i*62),226,0.142,0.186-(i*0.021),0.12,0.11,0,0,0.019,-2)
};
// 28. A wooden mochi mallet. Heavy, short block with a lower second bounce.
put.(28,0,316,1253,0.138,0.282,0.95,0.15,-0.31,0,0.029,-2);
put.(28,0.062,401,46,0.374,0.62,0.035,0.17);
put.(28,0.061,173,31,0.411,0.51,0.065,0.15);
[490,785,1012,1974].do{|f,i|
    put.(28,0.062+(i*0.002),f*1.46,f,0.142-(i*0.018),0.28-(i*0.035),0.43,0.35,0.13)
};
put.(28,0.233,188,56,0.178,0.29,0.14,0.32,0.21);
// 29. Catch the returning boomerang with a soft snap.
put.(29,0,127,1680,0.174,0.37,0.92,0.1,0.38,0.412,0.048,-1);
put.(29,0.108,1062,218,0.134,0.42,0.29,0.21,-0.16);
put.(29,0.127,443,159,0.141,0.33,0.12,0.58);
glint.(29,0.135,1812,0.62);
// 30. Soy across glass.
put.(30,0,1245,101,0.415,0.61,0.93,0.46,0,0.41);
put.(30,0.007,158,67,0.223,0.36,0.18,0.32);
put.(30,0.017,4194,620,0.452,0.38,0.98,0.09,-0.24,0.16,0.014,-2);
[380,760,818,1552,302,892,1280,612,425,830,160].do{|f,i|
    put.(30,0.04+(i*0.015)+(i*i*0.0038),f,f*1.842,0.093,0.14,0.18,0.1,(i.even).if(-0.57,0.58),0,0.008,-2)
};
// 31. Sticky tires. Compressed, squealing and rapidly damping.
put.(31,0,521,67,0.255,0.53,0.24,0.33);
put.(31,0,941,201,0.333,0.33,0.73,0.25,0.28,0.8);
4.do{|i|
    put.(31,0.052+(i*0.059),173+(i*52),820-(i*83),0.098,0.213,0.17,0.11,(i.even).if(-0.3,0.31),0.41)
};
// 32. Potion poured from the bottle as the pit crew leans in.
put.(32,0,1506,387,0.473,0.202,0.99,0.043,0,0.56,0.094,-2);
[311,437,161,315,722,542,415,339,974,682].do{|f,i|
    put.(32,0.03+(i*0.051),f,f*1.92,0.132,0.244,0.056,0.052,(i.even).if(-0.19,0.15),0.13,0.014,-3)
};
glint.(32,0.47,1812,0.53);
// 33. Dry wooden menu click. 34. Porcelain tap when picking a driver.
put.(33,0,671,490,0.072,0.264,0.26,0.22);
put.(33,0.004,1543,1413,0.052,0.144,0.35,0.17,-0.04);
put.(34,0,841,482,0.114,0.265,0.12,0.23);
put.(34,0.022,1011,939,0.111,0.172,0.15,0.32,0.13);
glint.(34,0.016,2091,0.432);
// 35. Counter bell and paired wooden clappers marking the last order.
put.(35,0,372,216,0.156,0.423,0.26,0.52);
put.(35,0.092,532,302,0.141,0.365,0.21,0.41);
[1196,1821,2916,4215].do{|f,i|
    put.(35,0.108+(i*0.004),f*1.027,f,0.997-(i*0.17),0.246-(i*0.046),0.04,0.174)
};
Score.program = (Platform.resourceDir +/+ "scsynth").quote;
Score(events).recordNRT(file +/+ "events.osc",file +/+ "events.wav",nil,48000,"WAV","float",opts,
    duration:45.19, action:{ |code| "Rendered effects".postln;code.exit });
)

