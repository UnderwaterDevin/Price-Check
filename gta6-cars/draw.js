// Draws a side profile (nose to the left) from a handful of body measurements.
// Columns: length, nose height, cowl x, cowl height, roof front x, roof height, roof rear x,
// rear-glass base x, base height, tail height, front wheel x, rear wheel x, tyre radius, clearance, corner radius, flags
{
const B = {
  sedan:[415,62,122,88,180,127,282,350,94,90,74,336,31,16,16,'4'],
  sedanm:[425,66,136,88,192,124,286,358,95,92,76,344,34,14,14,'4'],
  sedanj:[400,64,120,86,172,126,276,330,92,88,72,326,32,16,14,'4s'],
  sedan90:[435,64,134,86,186,124,286,346,92,88,80,346,29,16,14,'4'],
  sedan80:[450,76,146,90,182,126,296,322,92,88,84,352,28,17,6,'4c'],
  sedan60:[460,78,146,90,186,124,296,330,90,84,84,356,30,16,8,'4cw'],
  sedan50:[460,80,146,96,182,132,290,340,96,90,84,356,31,17,16,'4cw'],
  fins:[490,78,160,90,200,124,300,350,88,104,92,370,31,15,8,'2cw'],
  lead:[460,82,150,96,196,122,280,390,88,66,86,356,29,9,26,'2cw'],
  fast:[425,58,112,84,186,122,264,392,90,84,72,350,34,13,22,'4'],
  coupe80:[375,66,122,84,164,118,236,304,88,84,68,300,28,16,7,'2'],
  coupej:[395,60,126,84,186,117,250,336,92,88,72,318,33,13,16,'2'],
  coupel:[455,68,156,88,204,122,280,356,92,86,84,360,30,15,14,'2'],
  gt:[430,68,146,88,204,121,270,378,92,82,76,348,36,13,24,'2'],
  wedge:[430,52,146,82,196,114,254,350,90,88,82,346,31,13,8,'2s'],
  hatch:[345,64,96,90,146,130,276,330,98,92,62,284,30,16,18,'4'],
  hatch80:[335,58,104,82,146,114,240,318,92,86,60,268,26,14,8,'2'],
  muscle:[440,72,160,88,206,118,268,350,92,86,84,350,32,16,12,'2cw'],
  musclem:[430,76,152,94,204,126,272,352,102,98,78,348,37,14,12,'2'],
  vette2:[395,60,154,84,196,112,228,336,82,70,76,318,32,14,20,'2c'],
  viper:[400,56,168,86,212,111,246,318,92,86,72,328,36,11,18,'2'],
  kam:[390,52,152,84,196,107,234,356,86,80,74,314,32,11,22,'2'],
  p911:[385,60,108,84,166,115,214,350,82,66,70,306,34,13,24,'2'],
  mid:[400,48,96,70,172,104,224,340,86,80,70,322,37,10,16,'2m'],
  exo90:[405,46,100,68,172,100,222,322,84,82,72,326,34,11,8,'2ms'],
  hyper:[405,42,86,66,170,100,216,344,80,82,68,326,38,9,14,'2m'],
  hyperw:[405,44,90,68,170,102,214,346,78,76,68,324,38,9,16,'2mg'],
  roadster:[365,60,142,84,176,112,0,270,88,82,64,300,32,13,14,'2o'],
  roadsterl:[425,64,174,86,212,113,0,320,88,78,76,350,36,12,18,'2o'],
  conv:[390,64,130,86,168,118,0,290,90,86,70,316,30,15,10,'2o'],
  conv60:[415,74,150,88,184,120,0,300,90,84,78,332,31,16,10,'2ocw'],
  convm:[425,74,150,94,192,124,0,310,102,98,78,344,37,14,12,'2o'],
  convl:[480,78,166,92,204,124,0,340,94,90,90,370,33,15,12,'2ocw'],
  p911c:[385,60,112,84,156,113,0,268,86,68,70,306,34,13,24,'2o'],
  wagon:[480,76,150,92,190,126,410,452,94,86,88,366,31,16,8,'4cwp'],
  wagon80:[430,74,136,90,172,126,376,412,92,84,78,334,28,17,6,'4cp'],
  ute:[465,72,152,90,194,120,242,276,92,90,86,362,32,16,10,'2cwb'],
  cuv:[400,76,104,104,164,144,304,376,112,98,72,326,37,24,18,'4'],
  suv:[415,86,112,108,162,154,346,398,114,96,76,338,38,25,14,'4r'],
  suvl:[475,92,120,112,166,160,424,462,116,98,82,386,40,25,12,'4r'],
  suvo:[405,98,122,112,146,164,370,386,114,100,74,322,43,34,7,'4rt'],
  jeep:[355,96,120,108,138,156,322,334,108,96,66,284,44,36,7,'2t'],
  pick:[480,92,120,110,168,154,270,288,108,104,82,384,39,28,12,'4b'],
  pickhd:[505,104,124,120,168,170,280,294,116,112,86,400,46,36,10,'4b'],
  pick70:[465,96,132,108,164,154,222,236,104,102,82,368,39,30,8,'2bcw'],
  pick70s:[415,82,110,98,146,140,202,214,94,92,72,328,34,27,7,'2b'],
  picklow:[455,84,132,96,166,140,224,238,92,90,82,362,33,16,10,'2bcw'],
  pickold:[435,86,140,98,170,142,222,236,92,88,80,344,33,18,20,'2bcw'],
  van:[430,82,54,104,112,164,406,420,100,60,78,334,30,20,14,'v'],
  vanh:[460,82,54,108,122,194,440,450,104,64,80,360,31,20,16,'v'],
  mini:[430,72,74,96,152,142,372,414,102,82,78,350,33,17,20,'4'],
  step:[420,92,34,112,62,190,408,412,100,60,76,320,30,24,8,'vq'],
  rv:[510,72,14,96,34,186,500,504,100,60,92,356,30,20,10,'vq'],
  rod:[345,84,152,94,170,136,224,250,96,72,44,270,34,14,12,'2fc'],
  baja:[340,66,108,90,142,134,196,290,84,62,62,266,40,30,34,'2'],
  buggy:[310,56,104,74,140,120,0,226,76,66,48,244,40,28,18,'2ou'],
  utv:[300,72,84,88,130,150,206,232,96,86,50,246,43,38,8,'2ux'],
  safari:[430,92,156,108,202,138,264,346,112,106,82,346,45,40,12,'2cw'],
  monster:[430,146,122,162,164,202,256,272,160,156,86,346,72,104,10,'2b'],
  heavy:[510,128,92,142,122,194,216,226,138,132,86,410,54,56,8,'2b'],
  swamp:[430,106,90,118,112,162,0,360,118,112,92,340,62,62,8,'2ou'],
};
const N = n => Math.round(n*10)/10;
// closed polygon with rounded corners; each point is [x, height, radius]
function round(ps, y) {
  let d = '';
  ps.forEach((p, i) => {
    const a = ps[(i+ps.length-1)%ps.length], b = ps[(i+1)%ps.length];
    const to = q => { const dx=q[0]-p[0], dy=q[1]-p[1], l=Math.hypot(dx,dy)||1, r=Math.min(p[2]||0, l*.48); return N(p[0]+dx/l*r)+' '+N(y-(p[1]+dy/l*r)); };
    d += (i ? 'L' : 'M') + to(a) + 'Q' + N(p[0]) + ' ' + N(y-p[1]) + ' ' + to(b);
  });
  return d + 'Z';
}
window.drawCar = function (car, paint, label) {
  const [L,no,cx,ch,rf,H,rr,bx,bh,ta,w1,w2,r,gc,k,f] = B[car.b], has = c => f.includes(c), y = 226, open = has('o');
  const x0 = (540-L)/2, bed = has('b'), box = has('v');
  const top = open ? [[cx,ch,k],[bx,bh,k]] : bed ? [[cx,ch,k*.7],[rf,H,k],[rr,H,k*.8],[bx,bh,3]] : [[cx,ch,k*1.4],[rf,H,k*1.8],[rr,H,k*2],[bx,bh,k*1.4]];
  const body = round([[7,gc,8],[0,no*.55,10],[has('q')?2:7,no,k],...top,[L-3,ta,k*.7],[L,ta*.62,8],[L-8,gc,8]], y);
  const belt = Math.min(ch,bh), glassTop = H-6;
  const gx = (h, a, b) => a[0]+(b[0]-a[0])*(h-a[1])/((b[1]-a[1])||1);
  let glass = '', extra = '';
  if (!open) {
    const lo = Math.max(ch,bh)+1, F=[[cx,ch],[rf,H]], R=[[bx,bh],[rr,H]];
    const xl = gx(lo,...F)+9, xr = gx(lo,...R)-9, tl = gx(glassTop,...F)+7, tr = gx(glassTop,...R)-7;
    if (box) {
      const e = Math.min(tl+(has('q')?46:58), L*.4);
      glass = `<path d="${round([[xl,lo,4],[tl,Math.min(glassTop,lo+58),6],[e,Math.min(glassTop,lo+58),4],[e,lo,4]],y)}" fill="#1d2b33"/>`;
      if (car.b==='rv'||/shuttle|spritz/.test(car.id)) for (let i=0,n=4,g=(L-e-46)/n;i<n;i++) glass += `<rect x="${N(e+20+i*g)}" y="${y-lo-46}" width="${N(g-14)}" height="38" rx="5" fill="#1d2b33"/>`;
      extra += `<path d="M${e+8} ${y-H+14}V${y-gc-8}" stroke="#0003" stroke-width="2"/>`;
    } else {
      glass = `<path d="${round([[xl,lo,4],[tl,glassTop,k*.7],[tr,glassTop,k*.9],[xr,lo,4]],y)}" fill="#1d2b33"/>`;
      const mid = has('2') ? (has('m') ? tr-2 : tl+(tr-tl)*.86) : (tl+tr)/2+4;
      const post = x => `<path d="M${N(x)} ${y-lo+1}L${N(x+2)} ${y-H+4}" stroke="${paint}" stroke-width="7"/>`;
      if (!bed || has('4')) glass += post(mid);
      if (car.c==='SUV' && !has('2') || has('p') || car.b==='mini') glass += post(tl+(tr-tl)*.8);
      // light raking across the windscreen
      glass += `<path d="M${N(tl+10)} ${y-glassTop}l14 0L${N(xl+30)} ${y-lo}l-14 0Z" fill="#fff" opacity=".16"/>`;
    }
  } else {
    extra += `<path d="M${cx+4} ${y-ch}L${rf} ${y-H}" stroke="#1d2b33" stroke-width="6" stroke-linecap="round"/>`;
    const seats = [rf+34, ...(L>400&&!has('u') ? [rf+86] : [])].filter(x => x < bx-6);
    glass = seats.map(x => `<rect x="${x}" y="${y-bh-20}" width="17" height="34" rx="7" fill="#3a2a30"/>`).join('');
    if (has('u')) extra += `<path d="M${rf} ${y-H}H${bx-14}L${bx} ${y-bh}M${rf+58} ${y-H}V${y-bh}" fill="none" stroke="#2a2329" stroke-width="7" stroke-linejoin="round"/>`;
  }
  if (has('x')) glass = `<path d="${round([[cx+12,ch+2,3],[rf+4,H-8,4],[rr-4,H-8,4],[bx-6,bh+2,3]],y)}" fill="#fff" opacity=".45"/>`;
  // door shuts
  const d1 = box ? 0 : Math.max(cx+8, w1+r+12), d2 = Math.min(has('4') ? (rf+Math.max(rr,rf+90))/2+6 : rf+(L*.23), w2-r-8), d3 = w2-r-4;
  const shut = x => `<path d="M${N(x)} ${y-belt+3}V${y-gc-9}" stroke="#0004" stroke-width="1.8"/>`;
  if (d1 && !has('u')) extra += shut(d1)+shut(d2)+(has('4') && d3-d2>34 ? shut(d3) : '')+`<rect x="${N(d2-19)}" y="${y-belt+11}" width="12" height="3.4" rx="1.7" fill="#0006"/>`;
  if (bed) extra += `<path d="M${bx+5} ${y-bh+4}V${y-gc-9}" stroke="#0004" stroke-width="1.8"/><path d="M${bx+8} ${y-bh+7}H${L-9}" stroke="#0003" stroke-width="3"/>`;
  if (has('m')) extra += `<path d="${round([[w2-r-34,belt-8,3],[w2-r-2,belt-3,3],[w2-r-6,gc+18,3]],y)}" fill="#0008"/>`;
  if (has('s')) extra += `<path d="M${L-52} ${y-ta-13}H${L+2}l3 -5H${L-48}Z" fill="${paint}" stroke="#0003"/><path d="M${L-26} ${y-ta-12}v14" stroke="#1b1b1f" stroke-width="5"/>`;
  if (has('g')) extra += `<path d="M${L-74} ${y-ta-31}H${L+6}l3 -8H${L-70}Z" fill="#1b1b1f"/><path d="M${L-36} ${y-ta-30}l-8 32" stroke="#1b1b1f" stroke-width="6"/>`;
  if (has('r')) extra += `<path d="M${rf+18} ${y-H-3}H${rr-16}" stroke="#1b1b1f" stroke-width="4" stroke-linecap="round"/>`;
  if (has('t')) extra += `<rect x="${L-1}" y="${y-bh+2}" width="13" height="46" rx="5" fill="#1b1b1f"/>`;
  if (has('p')) extra += `<path d="${round([[w1+r+10,belt-14,3],[L-14,belt-14,3],[L-14,gc+22,3],[w2+r+8,gc+22,3],[w2+r+2,gc+36,8],[w2-r-2,gc+36,8],[w2-r-8,gc+22,3],[w1+r+10,gc+22,3]],y)}" fill="#7a4526" opacity=".8"/>`;
  if (has('f')) extra += `<circle cx="14" cy="${y-no+8}" r="9" fill="#ffe9b0" stroke="#999"/>`;
  const chrome = has('c') ? '#e9e6e2' : '#1b1b1f';
  const bump = `<rect x="-5" y="${N(y-Math.max(gc+16,no*.42))}" width="${has('c')?26:12}" height="8" rx="4" fill="${chrome}"/><rect x="${L-(has('c')?21:7)}" y="${N(y-Math.max(gc+16,ta*.42))}" width="${has('c')?26:12}" height="8" rx="4" fill="${chrome}"/>`;
  const lampH = has('c') ? 13 : 8;
  const lamps = `<path d="M4 ${N(y-no*.86)}h${has('c')?11:27}l-4 ${lampH}h-${has('c')?9:24}Z" fill="#fff3cf"/><path d="M${L-3} ${N(y-ta*.9)}h-15v${lampH+3}h16Z" fill="#c3122d"/>`;
  const wheel = x => {
    const R = r*.66, n = has('c') ? 10 : 5; let sp = '';
    for (let i=0;i<n;i++) { const a = i*2*Math.PI/n-1.57; sp += `M${x} ${y-r}L${N(x+Math.cos(a)*R*.92)} ${N(y-r+Math.sin(a)*R*.92)}`; }
    return `<circle cx="${x}" cy="${y-r}" r="${r}" fill="#17151a"/>${has('w')?`<circle cx="${x}" cy="${y-r}" r="${N(r*.76)}" fill="none" stroke="#efece6" stroke-width="2.4"/>`:''}<circle cx="${x}" cy="${y-r}" r="${N(R)}" fill="${has('c')?'#d9d6d2':'#4a474e'}"/><path d="${sp}" stroke="${has('c')?'#8d8a88':'#c9c6cb'}" stroke-width="${has('c')?2:5}"/><circle cx="${x}" cy="${y-r}" r="${N(r*.16)}" fill="#efece6"/>`;
  };
  const arch = x => `<path d="M${x-r-6} ${y-gc+4}V${y-r}A${r+6} ${r+6} 0 0 1 ${x+r+6} ${y-r}V${y-gc+4}Z" fill="#120f14"/>`;
  // flared fenders, so tyres never stand proud of a low nose
  const flare = has('u')||has('x')||gc>50 ? '' : [w1,w2].map(x => `<path d="M${x-r-13} ${y-gc}V${y-r}A${r+13} ${r+11} 0 0 1 ${x+r+13} ${y-r}V${y-gc}Z" fill="${paint}"/>`).join('');
  const id = 'c'+(window.drawCar.n = (window.drawCar.n||0)+1);
  return `<svg viewBox="0 42 540 194" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}><ellipse cx="270" cy="228" rx="${L/2+12}" ry="6" fill="#000" opacity=".28"/><g transform="translate(${x0} 0)"><clipPath id="${id}"><path d="${body}"/></clipPath>${has('u')?extra:''}${open?glass:''}${flare}<path d="${body}" fill="${paint}"/><g clip-path="url(#${id})"><rect x="-5" y="${N(y-belt*.56)}" width="${L+10}" height="200" fill="#000" opacity=".2"/><rect x="-5" y="${N(y-belt+6)}" width="${L+10}" height="4" fill="#fff" opacity=".38"/><path d="M${rf-20} ${y-H+2.5}H${rr+20}" stroke="#fff" stroke-width="4" opacity=".4"/>${lamps}</g>${arch(w1)}${arch(w2)}${open?'':glass}${has('u')?'':extra}${bump}${wheel(w1)}${wheel(w2)}</g></svg>`;
};
window.drawCar.shapes = Object.keys(B);
}
