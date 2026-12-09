import sys, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
F='/tmp/fonts/'
CZ = TTFont(F+'fontsource-cinzel-5.3.1/package/files/cinzel-latin-800-normal.woff')
CZB = TTFont(F+'fontsource-cinzel-5.3.1/package/files/cinzel-latin-900-normal.woff')
PB = TTFont(F+'pretendard-1.3.9/package/dist/public/static/Pretendard-Bold.otf')
PM = TTFont(F+'pretendard-1.3.9/package/dist/public/static/Pretendard-Medium.otf')
def r(v): return f"{v:.2f}".rstrip('0').rstrip('.')
def _run(font,s,size,tr,pen_fn):
    gs=font.getGlyphSet(); cm=font.getBestCmap(); sc=size/font['head'].unitsPerEm; cx=0
    for i,c in enumerate(s):
        n=cm[ord(c)]; pen_fn(gs,n,sc,cx); cx+=gs[n].width*sc+(tr*size if i<len(s)-1 else 0)
    return cx
def tpath(font,s,x,bl,size,tr=0.0):
    gs=font.getGlyphSet(); pen=SVGPathPen(gs,ntos=r)
    w=_run(font,s,size,tr,lambda g,n,sc,cx: g[n].draw(TransformPen(pen,(sc,0,0,-sc,x+cx,bl))))
    return pen.getCommands(), w
def bounds(font,s,size,tr=0.0):
    gs=font.getGlyphSet(); bp=BoundsPen(gs)
    _run(font,s,size,tr,lambda g,n,sc,cx: g[n].draw(TransformPen(bp,(sc,0,0,sc,cx,0))))
    return bp.bounds
def adv(font,s,size,tr=0.0): return tpath(font,s,0,0,size,tr)[1]
def capsize(font,h):
    b=bounds(font,'H',100); return h*100/(b[3]-b[1])

PAL = {
 'light': dict(E='#E46C14',B='#1F3375',C='#60257B',word='#0B1225',bridge='#8A95A5',bridge2='#5B6677',kr='#0B1225',sub='#475467',div='#CBD5E1'),
 'dark':  dict(E='#FF8A3D',B='#7F9BFF',C='#C08CFF',word='#FFFFFF',bridge='#C9D1DC',bridge2='#E5E9EF',kr='#FFFFFF',sub='#AAB4C3',div='#334155'),
 'mono-navy': dict(E='#0B1225',B='#0B1225',C='#0B1225',word='#0B1225',bridge='#0B1225',bridge2='#0B1225',kr='#0B1225',sub='#0B1225',div='#0B1225'),
 'mono-white': dict(E='#FFFFFF',B='#FFFFFF',C='#FFFFFF',word='#FFFFFF',bridge='#FFFFFF',bridge2='#FFFFFF',kr='#FFFFFF',sub='#FFFFFF',div='#FFFFFF'),
 'mono-black': dict(E='#000000',B='#000000',C='#000000',word='#000000',bridge='#000000',bridge2='#000000',kr='#000000',sub='#000000',div='#000000'),
 'gold': dict(E='#D4AF37',B='#D4AF37',C='#D4AF37',word='#FFFFFF',bridge='#D4AF37',bridge2='#D4AF37',kr='#FFFFFF',sub='#AAB4C3',div='#334155'),
}

def bridge(P,W,top=0.0,detail=True):
    """detailed suspension bridge spanning width W; returns (els, deck_bottom_y)"""
    e=[]; b=P['bridge']; b2=P['bridge2']
    tH=30.0 if detail else 30; deckY=top+tH-5.0; deckH=2.6
    tx=[W*0.24,W*0.76]; leg=1.5; tw=5.2  # tower width
    cab=top+2.2; sagY=deckY-3.0
    # cables
    mid=W/2; ctrl=2*sagY-cab
    e.append(f'<path fill="none" stroke="{b}" stroke-width="1.25" stroke-linecap="round" d="'
             f'M{r(tx[0])} {r(cab)}Q{r(mid)} {r(ctrl)} {r(tx[1])} {r(cab)}'
             f'M{r(tx[0])} {r(cab)}Q{r(tx[0]*0.5)} {r(deckY-7)} {r(1)} {r(deckY-0.6)}'
             f'M{r(tx[1])} {r(cab)}Q{r(W-(W-tx[1])*0.5)} {r(deckY-7)} {r(W-1)} {r(deckY-0.6)}"/>')
    # hangers
    hs=[]; N=10 if detail else 7
    for i in range(1,N):
        t=i/N; hx=tx[0]+(tx[1]-tx[0])*t
        if abs(hx-tx[0])<tw or abs(hx-tx[1])<tw: continue
        yc=(1-t)**2*cab+2*(1-t)*t*ctrl+t*t*cab; hs.append(f'M{r(hx)} {r(yc)}V{r(deckY)}')
    for side in (0,1):
        n=3 if detail else 2
        for i in range(1,n+1):
            t=i/(n+1)
            if side==0: x0,x1,c=tx[0],1,tx[0]*0.5
            else: x0,x1,c=tx[1],W-1,W-(W-tx[1])*0.5
            # quad from (x0,cab) ctrl (c,deckY-7) to (x1,deckY-0.6)
            x=(1-t)**2*x0+2*(1-t)*t*c+t*t*x1; y=(1-t)**2*cab+2*(1-t)*t*(deckY-7)+t*t*(deckY-0.6)
            if deckY-y>1: hs.append(f'M{r(x)} {r(y)}V{r(deckY)}')
    e.append(f'<path fill="none" stroke="{b}" stroke-width="0.6" d="{"".join(hs)}"/>')
    # towers: two legs + crossbars + cap
    for x in tx:
        l=x-tw/2; rr=x+tw/2-leg; base=deckY+deckH+4.0
        d=f'M{r(l)} {r(top)}h{r(leg)}V{r(base)}h{r(-leg)}Z M{r(rr)} {r(top)}h{r(leg)}V{r(base)}h{r(-leg)}Z'
        bars=[top+0.0, top+11.0] if detail else [top]
        for y in bars: d+=f'M{r(l)} {r(y)}h{r(tw)}v1.5h{r(-tw)}Z'
        e.append(f'<path fill="{b2}" d="{d}"/>')
    # deck: solid band + thin rule
    e.append(f'<path fill="{b2}" d="M0 {r(deckY)}H{r(W)}v{r(deckH)}H0Z"/>')
    e.append(f'<path fill="{b}" d="M0 {r(deckY+deckH+1.4)}H{r(W)}v0.9H0Z"/>')
    return e, deckY+deckH+2.3

def symbol(P):
    """bridge + 3 lines centered + double rule. Returns els, W, H"""
    ich=20.5; rch=13.6; si=capsize(CZB,ich); sr=capsize(CZ,rch); trk=0.035; gap=0.6
    words=[('E','XECUTIVE','E'),('B','USINESS','B'),('C','ONSULTING','C')]
    lw=[adv(CZB,a,si)+gap+adv(CZ,b,sr,trk) for a,b,_ in words]
    W=max(lw)
    e,deck=bridge(P,W)
    base0=deck+3.2+ich; pitch=ich+3.6
    for k,(a,b,ck) in enumerate(words):
        x=(W-lw[k])/2; bl=base0+k*pitch
        d,w=tpath(CZB,a,x,bl,si); e.append(f'<path fill="{P[ck]}" d="{d}"/>')
        d,_=tpath(CZ,b,x+w+gap,bl,sr,trk); e.append(f'<path fill="{P["word"]}" d="{d}"/>')
    yb=base0+2*pitch+4.0
    e.append(f'<path fill="{P["bridge2"]}" d="M0 {r(yb)}H{r(W)}v1.6H0Z"/>')
    e.append(f'<path fill="{P["bridge"]}" d="M0 {r(yb+3.0)}H{r(W)}v0.8H0Z"/>')
    return e,W,yb+3.8

def g(els,dx,dy): return [f'<g transform="translate({r(dx)} {r(dy)})">']+els+['</g>']
def svg(els,w,h,title,pad=2,extra=''):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{r(-pad)} {r(-pad)} {r(w+2*pad)} {r(h+2*pad)}" '
            f'width="{r((w+2*pad)*2)}" height="{r((h+2*pad)*2)}" role="img" aria-label="{title}">\n<title>{title}</title>\n{extra}'+'\n'.join(els)+'\n</svg>\n')

KR='이비씨에듀'; KTR=-0.015
def horizontal(P,slogan=False):
    se,W,H=symbol(P)
    size=100*W*1.1/adv(PB,KR,100,KTR); bx=bounds(PB,KR,size,KTR)
    gx=W*0.15; kx=W+gx-bx[0]; kh=bx[3]-bx[1]
    out=list(se)
    out.append(f'<path fill="{P["div"]}" d="M{r(W+gx/2-0.4)} {r(H*0.1)}h0.8V{r(H*0.9)}h-0.8Z"/>')
    if not slogan:
        bl=H/2+(bx[3]+bx[1])/2
        d,_=tpath(PB,KR,kx,bl,size,KTR); out.append(f'<path fill="{P["kr"]}" d="{d}"/>'); TW=kx+bx[2]
    else:
        s1='기업교육컨설팅 · 강사파견 · AX · 출판 · AI 솔루션'
        ss=100*(bx[2]-bx[0])/adv(PM,s1,100,-0.01)
        sb=bounds(PM,s1,ss,-0.01); sh=sb[3]-sb[1]; gapy=kh*0.32
        tot=kh+gapy+sh; top=(H-tot)/2
        d,_=tpath(PB,KR,kx,top+bx[3],size,KTR); out.append(f'<path fill="{P["kr"]}" d="{d}"/>')
        d,_=tpath(PM,s1,kx+bx[0]-sb[0],top+kh+gapy+sb[3],ss,-0.01); out.append(f'<path fill="{P["sub"]}" d="{d}"/>')
        TW=kx+max(bx[2],bx[0]-sb[0]+sb[2])
    return out,TW,H

def vertical(P):
    se,W,H=symbol(P)
    size=100*W/adv(PB,KR,100,KTR); bx=bounds(PB,KR,size,KTR)
    gy=H*0.14; bl=H+gy+bx[3]
    d,_=tpath(PB,KR,(W-(bx[2]-bx[0]))/2-bx[0],bl,size,KTR)
    return se+[f'<path fill="{P["kr"]}" d="{d}"/>'],W,bl-bx[1]

def icon(tile=False):
    e=[]; S=100
    # simplified bridge
    deck=46; tx=[29,71]; tw=9; leg=3.2; top=7; cab=10
    e.append('<path class="bc" fill="none" stroke-width="3.6" stroke-linecap="round" d="'
             f'M{tx[0]} {cab}Q50 {2*(deck-6)-cab} {tx[1]} {cab}M{tx[0]} {cab}Q15 {deck-12} 5 {deck-2}M{tx[1]} {cab}Q85 {deck-12} 95 {deck-2}"/>')
    e.append('<path class="bc" fill="none" stroke-width="1.6" d="'+''.join(f'M{x} {y}V{deck}' for x,y in [(39,24.6),(50,28),(61,24.6)])+'"/>')
    for x in tx:
        l=x-tw/2; d=f'M{r(l)} {top}h{leg}V{deck+7}h{-leg}Z M{r(x+tw/2-leg)} {top}h{leg}V{deck+7}h{-leg}Z M{r(l)} {top}h{tw}v3h{-tw}Z M{r(l)} {top+15}h{tw}v2.6h{-tw}Z'
        e.append(f'<path class="bf" d="{d}"/>')
    e.append(f'<path class="bf" d="M3 {deck}H97v5H3Z"/>')
    capH=35; s=capsize(CZB,capH); L=[('E','e'),('B','b'),('C','c')]
    bs=[bounds(CZB,c,s) for c,_ in L]; gap=2.5; tot=sum(b[2]-b[0] for b in bs)+2*gap
    if tot>94: k=94/tot; s*=k; bs=[bounds(CZB,c,s) for c,_ in L]; tot=sum(b[2]-b[0] for b in bs)+2*gap
    x=50-tot/2
    for (c,cl),b in zip(L,bs):
        d,_=tpath(CZB,c,x-b[0],96,s); e.append(f'<path class="{cl}" d="{d}"/>'); x+=b[2]-b[0]+gap
    st=('<style>.bc{stroke:#8A95A5}.bf{fill:#5B6677}.e{fill:#E46C14}.b{fill:#1F3375}.c{fill:#60257B}'
        +('' if tile else '@media (prefers-color-scheme:dark){.bc{stroke:#C9D1DC}.bf{fill:#E5E9EF}.e{fill:#FF8A3D}.b{fill:#7F9BFF}.c{fill:#C08CFF}}')+'</style>\n')
    if tile:
        e=['<rect x="-14" y="-14" width="128" height="128" rx="28" fill="#FFFFFF"/>']+g(e,0,4)
        return svg(e,100,100,'이비씨에듀 EBC',pad=14,extra=st)
    return svg(e,100,100,'이비씨에듀 EBC',pad=0,extra=st)

out=sys.argv[1]; os.makedirs(out,exist_ok=True)
T='이비씨에듀 EBC Edu'
def w(name,s_): open(f'{out}/{name}.svg','w').write(s_)
for k in ['light','dark','mono-black','mono-white','mono-navy','gold']:
    e,W,H=horizontal(PAL[k]); w(f'01-primary-horizontal_{k}',svg(e,W,H,T))
    e,W,H=vertical(PAL[k]); w(f'02-stacked_{k}',svg(e,W,H,T))
    e,W,H=symbol(PAL[k]); w(f'03-symbol_{k}',svg(e,W,H,'EBC Executive Business Consulting'))
for k in ['light','dark']:
    e,W,H=horizontal(PAL[k],slogan=True); w(f'01-primary-horizontal-slogan_{k}',svg(e,W,H,T))
w('03-monogram_adaptive',icon()); w('07-app-icon_tile',icon(tile=True))
