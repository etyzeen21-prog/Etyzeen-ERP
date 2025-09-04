import Head from 'next/head'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import styled from 'styled-components'

const Page = styled.div`
  min-height:100vh;
  display:flex;
  align-items:center;
  justify-content:center;
  background: radial-gradient(1200px 600px at 10% 10%, rgba(0,191,255,0.03), transparent),
              linear-gradient(180deg,#040406,#0b0b0b 60%);
  color:#fff;
  font-family: 'Poppins', Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
`;

const Container = styled.div`
  width:100%;max-width:1100px;padding:48px;display:flex;gap:40px;align-items:center;position:relative;overflow:hidden;
`;

const Left = styled.div`
  flex:1;min-width:320px;display:flex;flex-direction:column;gap:18px;z-index:3;
`;

const Right = styled.div`
  flex:1;min-width:320px;display:flex;align-items:center;justify-content:center;position:relative;z-index:2;
`;

const Title = styled.h1`
  font-size:42px;margin:0 0 6px 0;letter-spacing:-0.02em;line-height:1.05;
`;
const Subtitle = styled.p`
  margin:0;color:rgba(255,255,255,0.75);max-width:540px`
;

const CTA = styled.div`margin-top:18px;display:flex;gap:12px;align-items:center;`;

const Button = styled.a`
  display:inline-flex;align-items:center;gap:10px;padding:10px 14px;border-radius:12px;background:linear-gradient(90deg,#00bfff,#66e6ff);color:#061018;font-weight:800;text-decoration:none;cursor:pointer;box-shadow:0 12px 40px rgba(0,191,255,0.12);transition:transform .12s,box-shadow .12s;
  &:hover{transform:translateY(-4px);box-shadow:0 26px 80px rgba(0,191,255,0.16)}
`;

const RobotWrap = styled.div`
  width:420px;height:420px;display:flex;align-items:center;justify-content:center;position:relative;
`;

const Canvas = styled.canvas`
  position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:1;
`;

export default function NotFound(){
  const wrapRef = useRef(null)
  const robotRef = useRef(null)
  const canvasRef = useRef(null)
  const btnRef = useRef(null)
  const [glitch, setGlitch] = useState(false)
  const [wave, setWave] = useState(false)
  const jumpRef = useRef({active:false})
  const chaseRef = useRef(false)
  const gsapRef = useRef(null)
  const tlRef = useRef(null)

  useEffect(()=>{
    const wrap = wrapRef.current
    const robot = robotRef.current
    if(!wrap || !robot) return

  let mouse = {x:wrap.clientWidth/2, y:wrap.clientHeight/2}
  let pos = {x:wrap.clientWidth/2, y:wrap.clientHeight/2}
    let raf = null

    function onMove(e){
      const rect = wrap.getBoundingClientRect()
      const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left
      const y = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top
      mouse = {x, y}
    }

    function animate(){
      // distance and chase logic
      const centerX = wrap.clientWidth/2
      const centerY = wrap.clientHeight/2
      const dxm = mouse.x - centerX
      const dym = mouse.y - centerY
      const dist = Math.sqrt(dxm*dxm + dym*dym)
      const chase = dist > 80
      chaseRef.current = chase
      const lerp = chase ? 0.22 : 0.12

      pos.x += (mouse.x - pos.x) * lerp
      pos.y += (mouse.y - pos.y) * lerp

      // ground baseline: robot runs along X axis, keep Y near baseline
      const baselineOffset = 28
      const posYTarget = centerY + baselineOffset
      // small hop if pointer is above head briefly
      const aboveHead = mouse.y < centerY - wrap.clientHeight*0.15
      if(aboveHead && !jumpRef.current.active){
        jumpRef.current.active = true
        setTimeout(()=>{ jumpRef.current.active = false }, 300)
      }
      const jumpOffset = jumpRef.current.active ? -10 : 0

      // keep Y on baseline, move X towards pointer
      pos.x += (mouse.x - pos.x) * lerp
      pos.y += (posYTarget - pos.y) * 0.18

      const dx = pos.x - centerX
      const dy = pos.y - centerY
      const rot = Math.atan2(dy, dx) * 6
      robot.style.transform = `translate(${pos.x - centerX}px, ${pos.y - centerY + jumpOffset}px) rotate(${rot}deg)`

      // legs running when chasing horizontally
      try{
        const legs = wrap.querySelector('#legs')
        const running = chase && Math.abs(mouse.x - centerX) > 40
        if(legs){
          if(running) legs.classList.add('running')
          else legs.classList.remove('running')
        }
      } catch(e){}

      // pupil follow (more expressive)
      try{
        const lp = wrap.querySelector('#pupilL')
        const rp = wrap.querySelector('#pupilR')
        if(lp && rp){
          const nx = (mouse.x - centerX)/ (centerX)
          const ny = (mouse.y - centerY)/ (centerY)
          lp.setAttribute('cx', 90 + nx*6)
          lp.setAttribute('cy', 98 + ny*6)
          rp.setAttribute('cx', 130 + nx*6)
          rp.setAttribute('cy', 98 + ny*6)
        }
      } catch(e){}

  raf = requestAnimationFrame(animate)
    }

    wrap.addEventListener('mousemove', onMove)
    wrap.addEventListener('touchmove', onMove, {passive:true})
    raf = requestAnimationFrame(animate)

    return ()=>{
      wrap.removeEventListener('mousemove', onMove)
      wrap.removeEventListener('touchmove', onMove)
      cancelAnimationFrame(raf)
    }
  },[])

  // detect proximity to CTA button and trigger wave
  useEffect(()=>{
    const wrap = wrapRef.current
    const btn = btnRef.current
    if(!wrap || !btn) return
    function onMove(e){
      const rect = wrap.getBoundingClientRect()
      const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left
      const y = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top
      const brect = btn.getBoundingClientRect()
      const bx = brect.left + brect.width/2 - rect.left
      const by = brect.top + brect.height/2 - rect.top
      const dx = x - bx
      const dy = y - by
      const dist = Math.sqrt(dx*dx + dy*dy)
      if(dist < 160){
        setWave(true)
      } else {
        setWave(false)
      }
    }
    wrap.addEventListener('mousemove', onMove)
    wrap.addEventListener('touchmove', onMove, {passive:true})
    return ()=>{
      wrap.removeEventListener('mousemove', onMove)
      wrap.removeEventListener('touchmove', onMove)
    }
  },[])

  // toggle waving class on both arms when wave state changes
  useEffect(()=>{
    const wrap = wrapRef.current
    if(!wrap) return
    const left = wrap.querySelector('#leftArm')
    const right = wrap.querySelector('#rightArm')
    if(!left || !right) return
    if(wave){ left.classList.add('waving'); right.classList.add('waving') }
    else { left.classList.remove('waving'); right.classList.remove('waving') }

    // try to use GSAP for smoother waving animation if available (dynamic import)
    async function startGsap(){
      try{
        if(!wave){
          // if turning off, kill timeline
          if(tlRef.current){ tlRef.current.kill(); tlRef.current = null }
          return
        }
        if(tlRef.current) return
        const mod = await import('gsap')
        const gsap = mod.gsap || mod.default || mod
        gsapRef.current = gsap
        const leftPath = left.querySelector('path')
        const rightPath = right.querySelector('path')
        if(!leftPath || !rightPath) return
        const tl = gsap.timeline({repeat:-1, yoyo:true})
        // animate both arms with a slight offset for natural feel
        tl.to([leftPath, rightPath], {rotation:-28, transformOrigin:'0px 0px', duration:0.36, ease:'power1.inOut', stagger:0.06})
        tl.to([leftPath, rightPath], {rotation:10, duration:0.44, ease:'power1.inOut', stagger:0.06})
        // subtle hand/palm animations for pleading effect
        const leftPalm = left.querySelector('.palm') || left.querySelector('circle')
        const rightPalm = right.querySelector('.palm') || right.querySelector('circle')
        if(leftPalm && rightPalm){
          tl.to([leftPalm, rightPalm], {scaleX:1.18, rotation:-6, transformOrigin:'center', duration:0.28, ease:'power1.inOut', stagger:0.06}, 0)
          tl.to([leftPalm, rightPalm], {scaleX:1.02, rotation:6, duration:0.32, ease:'power1.inOut', stagger:0.06})
        }
        tlRef.current = tl
      } catch(err){
        // GSAP not available — fall back to CSS animation already present
      }
    }
    startGsap()

    return ()=>{
      if(tlRef.current){ tlRef.current.kill(); tlRef.current = null }
    }
  },[wave])

  // toggle dramatic face when waving
  useEffect(()=>{
    const wrap = wrapRef.current
    if(!wrap) return
    const robot = robotRef.current
    if(!robot) return
    if(wave) robot.classList.add('dramatic')
    else robot.classList.remove('dramatic')
  },[wave])

  // particles canvas
  useEffect(()=>{
    const canvas = canvasRef.current
    if(!canvas) return
    const ctx = canvas.getContext('2d')
    let w = canvas.width = canvas.offsetWidth
    let h = canvas.height = canvas.offsetHeight
    const particles = []
    let mouse = {x:w/2,y:h/2}

    function resize(){ w = canvas.width = canvas.offsetWidth; h = canvas.height = canvas.offsetHeight }
    window.addEventListener('resize', resize)

    function onMove(e){
      const rect = canvas.getBoundingClientRect()
      mouse.x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left
      mouse.y = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top
      for(let i=0;i<3;i++) particles.push({x:mouse.x,y:mouse.y,life:60, vx:(Math.random()-0.5)*1.2, vy:(Math.random()-0.5)*1.2, r: Math.random()*2+0.6})
    }

    function loop(){
      ctx.clearRect(0,0,w,h)
      for(let i=particles.length-1;i>=0;i--){
        const p = particles[i]
        p.x += p.vx; p.y += p.vy; p.life--;
        ctx.beginPath(); ctx.fillStyle = `rgba(102,230,255,${p.life/60})`; ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
        if(p.life<=0) particles.splice(i,1)
      }
      requestAnimationFrame(loop)
    }

    canvas.addEventListener('mousemove', onMove)
    canvas.addEventListener('touchmove', onMove, {passive:true})
    loop()

    return ()=>{
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('mousemove', onMove)
      canvas.removeEventListener('touchmove', onMove)
    }
  },[])

  function handleGlitch(){
    setGlitch(true)
    setTimeout(()=>setGlitch(false),600)
  }

  return (
    <Page>
      <Head>
        <title>404 — Halaman Tidak Ditemukan</title>
      </Head>
      <Container ref={wrapRef}>
        <Canvas ref={canvasRef} />
        <Left>
          <div>
            <Title className={glitch? 'glitch':''} onClick={handleGlitch}>Oops! Halaman Tidak Ditemukan (404)</Title>
            <Subtitle>Maaf, halaman yang Anda cari tidak tersedia. Mungkin alamatnya salah atau sedang dipindahkan ke portal lain.</Subtitle>
          </div>

          <CTA>
            <Link href="/" legacyBehavior>
              <Button ref={btnRef} onMouseEnter={()=>{ /* could trigger robot wave via state */ }}>Kembali ke Beranda</Button>
            </Link>
            <Link href="/" legacyBehavior>
              <a style={{color:'rgba(255,255,255,0.8)',textDecoration:'underline'}}>Cari halaman lain</a>
            </Link>
          </CTA>
        </Left>

        <Right>
          <RobotWrap>
            <div ref={robotRef} style={{transition:'transform 0.08s linear', willChange:'transform', display:'flex',alignItems:'center',justifyContent:'center'}}>
              {/* simple robot SVG with waving arm */}
              <svg width="220" height="220" viewBox="0 0 220 220" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="g1" x1="0" x2="1">
                    <stop offset="0" stopColor="#66e6ff" />
                    <stop offset="1" stopColor="#00bfff" />
                  </linearGradient>
                </defs>
                {/* round body */}
                <circle cx="110" cy="110" r="60" fill="#0b1320" stroke="#10202b" strokeWidth="2" />
                <circle cx="110" cy="80" r="46" fill="#102432" stroke="#1b3142" strokeWidth="2" />
                {/* cheeks / glow */}
                <circle cx="82" cy="96" r="8" fill="rgba(102,230,255,0.06)" />
                <circle cx="138" cy="96" r="8" fill="rgba(102,230,255,0.06)" />
                {/* eyes */}
                <rect x="80" y="70" width="60" height="36" rx="10" fill="#07111a" />
                <g opacity="0.95">
                  <circle id="pupilL" cx="94" cy="88" r="6" fill="#9fdcff" />
                  <circle id="pupilR" cx="126" cy="88" r="6" fill="#9fdcff" />
                </g>
                {/* eyebrows */}
                <g id="eyebrows" transform="translate(0,-8)">
                  <path id="browL" d="M82 66 q10 -8 24 -4" stroke="#0b1720" strokeWidth="4" strokeLinecap="round" fill="none" />
                  <path id="browR" d="M138 66 q-10 -8 -24 -4" stroke="#0b1720" strokeWidth="4" strokeLinecap="round" fill="none" />
                </g>
                {/* mouth (dramatic) */}
                <g id="mouthGroup">
                  <rect id="mouthDefault" x="96" y="102" width="28" height="10" rx="5" fill="#0b1720" />
                  <path id="mouthDramatic" d="M98 104 q14 18 24 0" fill="none" stroke="#9fdcff" strokeWidth="3" strokeLinecap="round" opacity="0" />
                </g>
                {/* teardrop */}
                <g id="tearGroup" opacity="0">
                  <path id="tear" d="M126 96 q2 6 -4 12 q-6 6 -10 2 q-2 -2 0 -8 q2 -6 6 -8 z" fill="#66e6ff" />
                </g>
                {/* left arm - pleading (palms-up) */}
                <g id="leftArm" className="pleading" transform="translate(56,110) rotate(-8)">
                  <path d="M0 12 q32 -44 72 -12" stroke="#66e6ff" strokeWidth="6" strokeLinecap="round" fill="none" />
                  <ellipse id="leftPalm" className="palm" cx="72" cy="-12" rx="12" ry="8" fill="#66e6ff" />
                </g>
                {/* right arm - pleading (palms-up) */}
                <g id="rightArm" className="pleading" transform="translate(164,110) rotate(8)">
                  <path d="M0 12 q-32 -44 -72 -12" stroke="#66e6ff" strokeWidth="6" strokeLinecap="round" fill="none" />
                  <ellipse id="rightPalm" className="palm" cx="-72" cy="-12" rx="12" ry="8" fill="#66e6ff" />
                </g>
                {/* legs */}
                <g id="legs" transform="translate(110,154)">
                  <rect x="-36" y="0" width="20" height="30" rx="6" fill="#0b1720" />
                  <rect x="16" y="0" width="20" height="30" rx="6" fill="#0b1720" />
                </g>
              </svg>
            </div>
          </RobotWrap>
        </Right>

        <style jsx>{`
          .glitch{position:relative}
          .glitch::after,.glitch::before{content:'Oops! Halaman Tidak Ditemukan (404)';position:absolute;left:0;top:0;width:100%;overflow:hidden}
          .glitch::before{color:rgba(0,191,255,0.12);clip-path:polygon(0 0,100% 0,100% 40%,0 40%);transform:translate(2px, -2px)}
          .glitch::after{color:rgba(102,230,255,0.08);clip-path:polygon(0 60%,100% 60%,100% 100%,0 100%);transform:translate(-2px,2px)}
          @keyframes wave { 0% { transform: rotate(0deg);} 20% { transform: rotate(-24deg);} 40% { transform: rotate(6deg);} 60% { transform: rotate(-18deg);} 100% { transform: rotate(0deg);} }
          #leftArm.waving path { transform-origin: 0px 0px; animation: wave 900ms ease-in-out infinite; }
          /* pleading / palms-up animation */
          @keyframes plead { 0% { transform: translateY(0) rotate(0deg);} 50% { transform: translateY(-3px) rotate(2deg);} 100% { transform: translateY(0) rotate(0deg);} }
          @keyframes pleadHand { 0% { transform: translateY(0) scale(1);} 50% { transform: translateY(-4px) scale(1.03);} 100% { transform: translateY(0) scale(1);} }
          #leftArm.pleading path, #rightArm.pleading path { transform-origin: 0px 0px; animation: plead 900ms ease-in-out infinite; }
          #leftArm.pleading circle, #rightArm.pleading circle { transform-origin: center; animation: pleadHand 700ms ease-in-out infinite; }
          /* palms spread + pleading wave */
          .palm { transform-origin: center; transition: transform 160ms ease-in-out; }
          #leftArm.waving .palm, #rightArm.waving .palm { animation: palmSpread 700ms ease-in-out infinite; }
          @keyframes palmSpread { 0% { transform: scaleX(1) rotate(0deg);} 40% { transform: scaleX(1.18) rotate(-6deg);} 60% { transform: scaleX(1.12) rotate(6deg);} 100% { transform: scaleX(1) rotate(0deg);} }
          /* dramatic facial changes when robot has .dramatic */
          .dramatic #browL, .dramatic #browR { transform-origin: center; transition: transform 240ms ease-in-out; }
          .dramatic #browL { transform: translateY(-4px) rotate(-10deg); }
          .dramatic #browR { transform: translateY(-4px) rotate(10deg); }
          .dramatic #mouthDefault { opacity: 0; transition: opacity 160ms ease-in-out; }
          .dramatic #mouthDramatic { opacity: 1; transition: opacity 200ms ease-in-out; transform-origin:center; }
          .dramatic #tearGroup { opacity: 1; animation: tearFloat 1200ms linear infinite; }
          @keyframes tearFloat { 0% { transform: translateY(0) scale(1); opacity:1 } 50% { transform: translateY(-8px) scale(0.98); opacity:0.9 } 100% { transform: translateY(0) scale(1); opacity:1 } }
          @keyframes runLegs { 0% { transform: translateY(0)} 50% { transform: translateY(6px)} 100% { transform: translateY(0)} }
          #legs.running rect { animation: runLegs 220ms linear infinite; }
        `}</style>
      </Container>
    </Page>
  )
}
