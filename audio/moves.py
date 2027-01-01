# Synthesizes web/moves.mp3: seven cues, one every 1.1 s, for the newer moves.
import numpy as np,pathlib,subprocess
R=44100;S=1.1;rng=np.random.default_rng(7)
n=int(R*S);t=np.arange(n)/R;out=np.zeros(n*7)
def noise(lo,hi):
    f=np.fft.rfft(rng.standard_normal(n));q=np.fft.rfftfreq(n,1/R);f*=np.exp(-np.maximum(0,np.log(np.maximum(q,1)/hi))**2*6-np.maximum(0,np.log(lo/np.maximum(q,1)))**2*6)
    x=np.fft.irfft(f,n);return x/np.abs(x).max()
def sweep(a,b,d,curve=1):
    u=np.clip(t/d,0,1)**curve;return np.sin(2*np.pi*np.cumsum(a*(b/a)**u)/R)
env=lambda a,d:np.minimum(t/a,1)*np.exp(-np.maximum(t-a,0)/d)
def bell(f,at,d=.28,b=.5):
    u=np.maximum(t-at,0);return (t>=at)*(np.sin(2*np.pi*f*u)+b*np.sin(2*np.pi*f*2.76*u)*np.exp(-u*9)+.3*np.sin(2*np.pi*f*2*u))*np.exp(-u/d)*np.minimum(u/.003,1)
def moving(a,b,d,w=.7):  # crossfaded noise bands rising or falling
    u=np.clip(t/d,0,1);r=0
    for k in range(7):
        c=a*(b/a)**(k/6);r=r+noise(c*w,c/w)*np.exp(-((u-k/6)*6.5)**2/1.4)
    return r
def put(k,x,g=.8):
    x=np.tanh(x*1.5/np.abs(x).max());x[-int(.06*R):]*=np.linspace(1,0,int(.06*R));out[k*n:(k+1)*n]=x/np.abs(x).max()*g
# rocket start: ignition thump, roar that opens up, whistle on top
put(0,1.2*sweep(150,42,.25)*env(.004,.16)+.9*moving(180,3400,.55)*env(.03,.36)+.28*sweep(420,1900,.5,.6)*env(.05,.22)+.5*noise(60,300)*env(.02,.4),.92)
# first and second drift charge: turbo whoosh with one, then three, bright notes
put(1,.7*moving(500,5200,.3)*env(.01,.15)+.55*bell(880,.0,.2)+.35*bell(1318,.06,.22)+.6*sweep(190,70,.16)*env(.003,.09),.8)
put(2,.8*moving(400,6500,.38)*env(.01,.2)+.5*bell(988,0,.2)+.5*bell(1318,.07,.22)+.55*bell(1976,.14,.34)+.8*sweep(210,60,.2)*env(.003,.13),.9)
# tail breaks loose: short rubber chirp
chirp=np.sin(2*np.pi*np.cumsum(960-260*np.clip(t/.2,0,1)+46*np.sin(2*np.pi*37*t))/R)
put(3,(.6*np.sign(chirp)*.3+.5*chirp+.9*noise(900,2600))*env(.012,.085),.6)
# spin through the air: two passing blades
w=np.exp(-((t-.1)/.055)**2)+.9*np.exp(-((t-.3)/.06)**2);put(4,(noise(500,1900)+.5*noise(1800,5200))*w+.25*sweep(330,880,.42)*w,.7)
# spin landed: wooden clap and a little fanfare
put(5,.9*noise(700,2400)*env(.001,.02)+.9*sweep(170,64,.12)*env(.002,.1)+sum(.5*bell(f,a,.3,.25) for f,a in [(784,.02),(988,.1),(1175,.18),(1568,.27)]),.9)
# splash through a puddle
drops=sum(sweep(700+400*rng.random(),1500+900*rng.random(),.06)*0+np.where(t>a,np.sin(2*np.pi*(900+1400*rng.random())*(t-a)*(1+3*(t-a)))*np.exp(-np.maximum(t-a,0)/.018),0)*.22 for a in rng.random(9)*.3+.05)
put(6,noise(500,6500)*env(.012,.11)+.5*noise(200,900)*env(.01,.08)+drops,.72)
x=np.concatenate([np.zeros(int(.05*R)),out,np.zeros(4000)]);x=(x*32000).astype('<i2')
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(R),'-ac','1','-i','-','-codec:a','libmp3lame','-b:a','96k',str(pathlib.Path(__file__).resolve().parent.parent/'web/moves.mp3')],input=x.tobytes(),check=True)
