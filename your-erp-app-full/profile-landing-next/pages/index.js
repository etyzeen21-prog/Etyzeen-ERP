import Head from 'next/head'
import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'
import { signIn, signOut, useSession } from 'next-auth/react'
import styled, { createGlobalStyle } from 'styled-components'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'

/* Global styles tuned for the "Elegan & Efisien" palette */
const Global = createGlobalStyle`
  :root{--bg:#0A0A0A;--fg:#FFFFFF;--accent:#00BFFF;--muted:rgba(255,255,255,0.6)}
  *{box-sizing:border-box}
  html,body,#__next{height:100%}
  body{margin:0;background:var(--bg);color:var(--fg);font-family:Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial}
  a{color:inherit;text-decoration:none}
  button{font-family:inherit}
  .blur-backdrop{backdrop-filter: blur(6px);-webkit-backdrop-filter: blur(6px)}
  /* styled scrollbar helper used on the features strip */
  .feature-scroll{scrollbar-color: rgba(0,191,255,0.18) transparent;}
  .feature-scroll::-webkit-scrollbar{height:12px}
  .feature-scroll::-webkit-scrollbar-track{background:transparent}
  .feature-scroll::-webkit-scrollbar-thumb{background:linear-gradient(90deg,var(--accent),#66e6ff);border-radius:999px;border:2px solid rgba(10,10,10,0.36)}
  /* spacing for the horizontal feature strip; desktop pulls it closer, mobile separates it from mockup */
  .feature-scroll{margin-top:-18px}
  .mobile-hamburger{display:none}
  @media(max-width:900px){ .feature-scroll{margin-top:8px;padding:10px} }
  @media(max-width:520px){ .feature-scroll{margin-top:6px;padding:8px;gap:8px} }
  @media(max-width:768px){ .mobile-hamburger{display:block} }
`

const Page = styled.div`min-height:100%;display:flex;flex-direction:column`;
const Header = styled.header`position:sticky;top:0;display:flex;align-items:center;justify-content:space-between;padding:18px 40px;position:relative;z-index:60;border-bottom:2px solid rgba(255,255,255,0.06);backdrop-filter: blur(6px);background:linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01));`;
const Brand = styled.div`display:flex;align-items:center;gap:14px`;
const Logo = styled.div`width:48px;height:48px;border-radius:10px;background:linear-gradient(135deg,var(--fg),#cde);color:var(--bg);display:flex;align-items:center;justify-content:center;font-weight:700`;
const LogoImg = styled(motion.div)`width:52px;height:52px;border-radius:10px;overflow:hidden;display:block;flex-shrink:0;box-shadow:0 8px 24px rgba(0,0,0,0.6);border:1px solid rgba(255,255,255,0.03);`;
const BrandName = styled(motion.div)`font-family: 'Poppins', Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial; font-weight:800; font-size:26px; line-height:1; font-style:oblique; letter-spacing:-0.02em; text-shadow:0 1px 0 rgba(0,0,0,0.6); display:inline-flex; align-items:center; span{font-size:12px;font-weight:700;opacity:0.95;margin-left:8px;font-style:oblique;} @media(max-width:768px){font-size:18px; span{font-size:10px;}}`;
const BrandTagline = styled(motion.div)`font-size:13px;color:var(--muted);margin-top:6px;font-style:oblique;opacity:0.95`;
const Nav = styled.nav`
  display:flex;align-items:center;gap:14px;margin-left:auto;z-index:45;padding:6px 8px;border-radius:12px;
  a{transition:all .16s ease;color:var(--muted);padding:8px 12px;border-radius:10px;font-weight:700;display:inline-flex;align-items:center;gap:8px}
  a:hover{color:var(--fg);background:rgba(255,255,255,0.02);transform:translateY(-2px)}
  @media(max-width:768px){position:static;padding:0;margin-left:8px;gap:10px;flex-wrap:wrap}
`;
// Buttons built on top of motion.button so framer-motion props are handled natively
const MGhostBtn = styled(motion.button)`color:var(--fg);background:transparent;border:0;padding:8px 12px;border-radius:8px;cursor:pointer;transition:all .28s cubic-bezier(.25,1,.5,1);&:hover{transform:translateY(-2px);box-shadow:0 6px 18px rgba(0,255,255,0.06);}`;
const MAccentBtn = styled(motion.button)`background:linear-gradient(90deg,var(--accent),#66e6ff);color:var(--bg);border-radius:12px;padding:10px 18px;border:0;cursor:pointer;font-weight:700;letter-spacing:0.02em;box-shadow:0 8px 28px rgba(0,0,0,0.6),0 0 36px rgba(0,191,255,0.04);transition:transform .22s cubic-bezier(.25,1,.5,1),box-shadow .22s,filter .18s;outline:none; &:hover{transform:translateY(-3px) scale(1.02);box-shadow:0 30px 100px rgba(0,191,255,0.16),0 0 90px rgba(0,191,255,0.08);filter:brightness(1.03)} &:focus{box-shadow:0 0 0 5px rgba(0,191,255,0.09);} `;

// Backwards-compatible styled-only variants (if needed elsewhere)
const GhostBtn = styled.button`${MGhostBtn.componentStyle ? '' : ''}`;
const AccentBtn = styled.button`${MAccentBtn.componentStyle ? '' : ''}`;

/* Hero */
const Hero = styled.section`display:grid;grid-template-columns:1fr 640px;gap:36px;padding:64px 40px;align-items:center;position:relative;overflow:visible;@media(max-width:900px){grid-template-columns:1fr;gap:18px;padding:28px 20px}`;
const HeroLeft = styled.div``;
const Tagline = styled(motion.h1)`font-family: 'Poppins', Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial; font-size:44px;margin:0 0 18px;line-height:1.02;font-weight:900;letter-spacing:-0.02em;max-width:720px`;
const Subtag = styled(motion.p)`margin:0;color:var(--muted);font-weight:400;font-size:16px;max-width:640px;margin-bottom:6px`;
const CTAwrap = styled.div`display:flex;gap:12px;margin-top:18px;align-items:center`;

const HeroCard = styled(motion.div)`background:linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0.01));border-radius:14px;padding:20px;box-shadow:0 10px 30px rgba(0,0,0,0.6);position:relative;`;

/* Features grid */
const Section = styled.section`padding:36px 40px`;

const FeatureContainer = styled.div`display:flex;gap:12px;overflow-x:auto;padding:12px 0;margin-top:14px;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch;scrollbar-color: rgba(0,191,255,0.18) transparent; &::-webkit-scrollbar{height:10px} &::-webkit-scrollbar-track{background:transparent} &::-webkit-scrollbar-thumb{background:linear-gradient(90deg,var(--accent),#66e6ff);border-radius:999px;border:2px solid rgba(10,10,10,0.35)}`;
const Grid = styled.div`
  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:20px;
  margin-top:18px;
  @media(max-width:900px){ grid-template-columns:repeat(2,1fr); }
  @media(max-width:520px){ grid-template-columns:1fr; }
`;

const FeatureCard = styled(motion.div)`
  background:linear-gradient(180deg,rgba(255,255,255,0.01),transparent);
  border-radius:12px;
  padding:20px;
  border:1px solid rgba(255,255,255,0.04);
  display:flex;flex-direction:column;gap:10px;
  min-height:160px;
  box-shadow:0 6px 20px rgba(0,0,0,0.6);
  transition:transform .22s,box-shadow .22s,border-color .18s;
  &:hover{transform:translateY(-6px);box-shadow:0 30px 120px rgba(0,191,255,0.22),0 8px 40px rgba(0,0,0,0.7);border-color:rgba(0,191,255,0.08)}
  &:focus{outline: none; box-shadow:0 0 0 4px rgba(0,191,255,0.06)}
  &.highlight{ background: linear-gradient(90deg, rgba(0,191,255,0.04), rgba(102,230,255,0.02)); border:1px solid rgba(0,191,255,0.12); box-shadow:0 18px 50px rgba(0,191,255,0.06); }
  &.active-card{ background:linear-gradient(180deg, rgba(0,191,255,0.03), rgba(102,230,255,0.01)); border:1px solid rgba(0,191,255,0.16); box-shadow:0 30px 120px rgba(0,191,255,0.14); transform:translateY(-8px) scale(1.01); }
`;

const IconWrap = styled(motion.div)`
  width:56px;height:56px;border-radius:12px;
  background:linear-gradient(180deg,rgba(0,191,255,0.06),rgba(255,255,255,0.01));
  display:flex;align-items:center;justify-content:center;color:var(--accent);
  box-shadow:0 10px 34px rgba(0,191,255,0.03);flex-shrink:0;transition:box-shadow .18s,transform .18s;
  ${FeatureCard}:hover &{transform:translateY(-6px);box-shadow:0 36px 120px rgba(0,191,255,0.16)}
  svg{width:28px;height:28px}
`;
const FeatureChip = styled(motion.button)`
  flex:0 0 auto;display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:999px;
  background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.03);cursor:pointer;min-width:160px;color:var(--fg);transition:all .18s;
  &:hover{transform:translateY(-4px)}
  &:focus{outline:2px solid rgba(0,191,255,0.12);outline-offset:3px}
  &.active{background:linear-gradient(90deg, rgba(0,191,255,0.04), rgba(102,230,255,0.02));border-color:rgba(0,191,255,0.14);box-shadow:0 20px 60px rgba(0,191,255,0.10);transform:translateY(-6px) scale(1.02);}
  @media(max-width:520px){min-width:120px;padding:10px 12px;gap:8px}
`;

const FeatureTitle = styled.div`font-family: 'Poppins', Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial; font-weight:800;font-size:16px;color:var(--fg);letter-spacing:-0.01em`;
const FeatureDesc = styled.div`color:#cccccc;font-size:14px;line-height:1.45;max-width:560px`;
const FeaturesWrap = styled.div`position:relative;padding:18px 0 28px;margin-top:8px;overflow:visible; &:before{content:"";position:absolute;right:-6%;top:-40px;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle at 30% 30%, rgba(0,191,255,0.08), transparent 30%), radial-gradient(circle at 70% 70%, rgba(0,191,255,0.04), transparent 20%);filter:blur(40px);pointer-events:none;opacity:0.9}`;
const DeviceFrame = styled(motion.div)`width:100%;height:260px;border-radius:12px;padding:10px;background:linear-gradient(180deg,#060606,#0a0a0a);box-shadow:0 14px 40px rgba(0,0,0,0.6);border:1px solid rgba(255,255,255,0.02);overflow:hidden;display:flex;align-items:center;justify-content:center;justify-self:center;transform:translateX(0);@media(max-width:900px){height:220px} @media(max-width:520px){height:180px;padding:6px}`;

// Loading overlay converted to a motion-aware styled component so we can animate mount/unmount
const LoadingOverlay = styled(motion.div)`
  position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;
  & .progress{position:absolute;left:12px;right:12px;top:12px;height:4px;border-radius:999px;background:linear-gradient(90deg,var(--accent),#66e6ff);transform-origin:left;opacity:0.95;animation:progress 0.9s linear infinite}
  & .spinner{width:38px;height:38px;border-radius:50%;border:4px solid rgba(255,255,255,0.06);border-top-color:var(--accent);animation:spin 1s linear infinite}
  & .bars{display:flex;gap:8px;margin-top:12px}
  & .bar{width:28px;height:6px;border-radius:6px;background:linear-gradient(90deg,var(--accent),#66e6ff);opacity:0.9;animation:bar 1s ease-in-out infinite}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes bar{0%{transform:translateY(0);opacity:0.6}50%{transform:translateY(-6px);opacity:1}100%{transform:translateY(0);opacity:0.6}}
  @keyframes progress{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}
`;

// Rotating outline SVG and small spark elements for electric/glow effect
const OutlineSVG = styled.svg`
  position:absolute;left:0;top:0;right:0;bottom:0;width:100%;height:100%;pointer-events:none;overflow:visible;transform-origin:center;z-index:18;
  animation: rotateOutline 6s linear infinite;
  & circle{stroke:var(--accent);stroke-width:2.6;fill:none;opacity:0.95;stroke-linecap:round;stroke-dasharray:6 10;filter:drop-shadow(0 10px 30px rgba(0,191,255,0.06));animation:dashOutline 1.6s linear infinite}
  @keyframes rotateOutline{to{transform:rotate(360deg)}}
  @keyframes dashOutline{to{stroke-dashoffset:-120}}
`;

const Spark = styled.div`
  position:absolute;width:8px;height:8px;border-radius:50%;background:radial-gradient(circle,#ffffff,#66e6ff 40%, rgba(0,191,255,0.05));filter:drop-shadow(0 8px 24px rgba(0,191,255,0.12));pointer-events:none;z-index:20;opacity:0.9;transform-origin:center;animation: sparkMove 1s ease-in-out infinite;
  @keyframes sparkMove{0%{transform:translateY(0) scale(0.6);opacity:1}50%{transform:translateY(-12px) scale(1.1);opacity:0.95}100%{transform:translateY(0) scale(0.6);opacity:0.6}}
`;

// burst bolt that appears around the container outline (randomized on feature change)
const BurstBolt = styled.div`
  position:absolute;width:10px;height:10px;border-radius:999px;background:radial-gradient(circle,#ffffff,#66e6ff 40%);box-shadow:0 12px 30px rgba(0,191,255,0.16);pointer-events:none;z-index:26;opacity:0;transform:translate(-50%,-50%) scale(0.2);
  animation: boltBurst 700ms cubic-bezier(.2,.9,.2,1) forwards;
  @keyframes boltBurst{0%{opacity:0;transform:translate(-50%,-50%) scale(0.2)}20%{opacity:1;transform:translate(-50%,-50%) scale(1.05)}70%{opacity:0.9;transform:translate(calc(-50% + var(--dx,0px)), calc(-50% + var(--dy,0px))) scale(0.95)}100%{opacity:0;transform:translate(calc(-50% + var(--dx,0px)), calc(-50% + var(--dy,0px))) scale(0.6)}}
`;

/* Pricing */
const Prices = styled.div`display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:18px`;
const PriceCard = styled(motion.div)`background:linear-gradient(180deg,rgba(255,255,255,0.02),transparent);border-radius:12px;padding:22px;border:1px solid rgba(255,255,255,0.04);min-height:220px;display:flex;flex-direction:column;gap:12px`;

/* Testimonials carousel (simple) */
const Carousel = styled.div`display:flex;overflow-x:auto;gap:14px;padding:12px 0;scroll-snap-type:x mandatory`;
const TestiCard = styled.div`min-width:260px;background:rgba(255,255,255,0.02);padding:16px;border-radius:12px;border:1px solid rgba(255,255,255,0.03);scroll-snap-align:center`;

/* Modal */
const ModalBackdrop = styled(motion.div)`position:fixed;inset:0;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;z-index:60`;
const ModalBox = styled(motion.div)`width:420px;background:var(--bg);border-radius:12px;padding:20px;border:1px solid rgba(255,255,255,0.03);`;

/* small utilities */
const Row = styled.div`display:flex;gap:12px`;

/* Footer */
const FooterWrap = styled.footer`background:linear-gradient(180deg,rgba(255,255,255,0.01),transparent);padding:48px 40px;color:var(--muted);margin-top:36px;border-top:1px solid rgba(255,255,255,0.03)`;
const FooterGrid = styled.div`display:grid;grid-template-columns:repeat(4,1fr);gap:24px;max-width:1100px;margin:0 auto`;
const FooterCol = styled.div`display:flex;flex-direction:column;gap:8px`;
const FooterTitle = styled.h4`margin:0 0 6px 0;color:var(--fg);font-size:14px`;
const FooterLink = styled.a`color:var(--muted);font-size:13px;text-decoration:none;transition:color .16s ease; &:hover{color:var(--accent);text-decoration:underline}`;
const FooterNote = styled.p`font-size:13px;color:var(--muted);margin-top:18px;max-width:900px`;

/* motion variants */
const stagger = {hidden:{opacity:0,y:14},show:i=>({opacity:1,y:0,transition:{delay:i*0.08,duration:0.5,ease:[0.25,1,0.5,1]}})}


function Icon({name, className}){
  const common = {width:28,height:28,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round'}
  // icons use currentColor so accent color flows from parent
  if(name==='stock') return (
    <svg {...common} className={className}><path d="M3 7h18"/><path d="M5 7v10"/><path d="M19 7v10"/><path d="M9 7v10"/></svg>
  )
  if(name==='finance') return (
    <svg {...common} className={className}><path d="M12 1v22"/><path d="M5 6h14"/><path d="M5 12h14"/></svg>
  )
  if(name==='ecom') return (
    <svg {...common} className={className}><path d="M6 6h15l-1.5 9h-13z"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>
  )
  if(name==='crm') return (
    <svg {...common} className={className}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
  )
  if(name==='purchase') return (
    <svg {...common} className={className}><path d="M3 6h18"/><path d="M5 6v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6"/><path d="M8 10h8"/></svg>
  )
  if(name==='manufacturing') return (
    <svg {...common} className={className}><path d="M3 12h18"/><path d="M7 6v12"/><path d="M17 6v12"/></svg>
  )
  if(name==='hr') return (
    <svg {...common} className={className}><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4z"/><path d="M6 20v-1a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v1"/></svg>
  )
  if(name==='reports') return (
    <svg {...common} className={className}><path d="M3 3h18v18H3z"/><path d="M7 12h10"/><path d="M7 8h4"/></svg>
  )
  if(name==='pos') return (
    <svg {...common} className={className}><path d="M3 7h18v10H3z"/><path d="M7 11h10"/><path d="M9 14v2"/></svg>
  )
  if(name==='integration') return (
    <svg {...common} className={className}><path d="M12 2v6"/><path d="M12 16v6"/><path d="M4.5 7.5l3 3"/><path d="M16.5 13.5l3 3"/></svg>
  )
  if(name==='analytics') return (
    <svg {...common} className={className}><path d="M3 3h18v18H3z"/><path d="M7 14h2v4H7z"/><path d="M11 10h2v8h-2z"/><path d="M15 6h2v12h-2z"/></svg>
  )
  if(name==='support') return (
    <svg {...common} className={className}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z"/></svg>
  )
  return null
}

export default function Home(){
  const { data: session } = useSession()
  const [showTrial, setShowTrial] = useState(false)
  const [trialMsg, setTrialMsg] = useState('')
  const [contactMsg, setContactMsg] = useState('')
  const [demoOpen, setDemoOpen] = useState(false)
  const [authView, setAuthView] = useState('login')
  const [demoScroll, setDemoScroll] = useState(0)
  const [selectedFeature, setSelectedFeature] = useState('dashboard')
    const [isLoading, setIsLoading] = useState(false)
    const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const canvasRef = useRef(null)
    // ordered feature keys used for keyboard navigation
    const featuresOrder = ['inventory','purchases','manufacturing','finance','sales','crm','pos','hr','reports','analytics','integration','support']
  // Feature container drag/scroll refs & state
  const featureRef = useRef(null)
  const isDownRef = useRef(false)
  const startXRef = useRef(0)
  const scrollLeftRef = useRef(0)
  const lastScrollLeftRef = useRef(0)
  const lastDirectionRef = useRef('left') // 'left' or 'right' - tracks last user-directed motion
  const [isDragging, setIsDragging] = useState(false)

  const onFeaturePointerDown = (e) => {
    const el = featureRef.current
    if(!el) return
    isDownRef.current = true
    setIsDragging(true)
  startXRef.current = (typeof e.clientX !== 'undefined') ? e.clientX : ((e.touches && e.touches[0] && e.touches[0].clientX) ? e.touches[0].clientX : 0)
    scrollLeftRef.current = el.scrollLeft
  lastScrollLeftRef.current = el.scrollLeft
    try{ if(e.pointerId) el.setPointerCapture(e.pointerId) }catch(_){}
  }
  const onFeaturePointerMove = (e) => {
    if(!isDownRef.current) return
    const el = featureRef.current
    if(!el) return
  const x = (typeof e.clientX !== 'undefined') ? e.clientX : ((e.touches && e.touches[0] && e.touches[0].clientX) ? e.touches[0].clientX : 0)
    const walk = (x - startXRef.current) * 1.2
  const newScrollLeft = scrollLeftRef.current - walk
  el.scrollLeft = newScrollLeft
  // infer direction based on change in scrollLeft (content movement)
  // if newScrollLeft is greater than previous, content moved to the right
  lastDirectionRef.current = (newScrollLeft > (lastScrollLeftRef.current || scrollLeftRef.current)) ? 'right' : 'left'
  lastScrollLeftRef.current = newScrollLeft
  }
  const onFeaturePointerUp = (e) => {
    isDownRef.current = false
    setIsDragging(false)
    try{ if(e.pointerId) e.target.releasePointerCapture(e.pointerId) }catch(_){}
  }

  // metadata for mockup modal per feature
  const featureMeta = {
    inventory:{title:'Manajemen Stok & Produksi', desc:'Tampilan mockup alur stok, penerimaan, dan BOM.', src:'/screenshots/inventory-mock.png'},
    purchases:{title:'Pembelian & Supplier', desc:'Mockup proses permintaan pembelian dan penerimaan.', src:'/screenshots/purchases-mock.png'},
    manufacturing:{title:'Manufaktur & Work Orders', desc:'Mockup scheduling work order dan WIP.', src:'/screenshots/manufacturing-mock.png'},
    finance:{title:'Keuangan & Akuntansi', desc:'Mockup laporan keuangan dan jurnal.', src:'/screenshots/finance-mock.png'},
    sales:{title:'Penjualan & E-commerce', desc:'Mockup pipeline penjualan dan integrasi e-commerce.', src:'/screenshots/sales-mock.png'},
    crm:{title:'CRM & Penanganan Pelanggan', desc:'Mockup pipeline dan profil pelanggan.', src:'/screenshots/crm-mock.png'},
    pos:{title:'Point of Sale (POS)', desc:'Mockup layar kasir cepat.', src:'/screenshots/pos-mock.png'},
    hr:{title:'SDM & Penggajian', desc:'Mockup daftar karyawan dan absensi.', src:'/screenshots/hr-mock.png'},
    reports:{title:'Laporan & BI', desc:'Mockup dashboard KPI dan laporan.', src:'/screenshots/reports-mock.png'},
    integration:{title:'Integrasi & API', desc:'Mockup pengaturan integrasi dan webhook.', src:'/screenshots/integration-mock.png'},
    dashboard:{title:'Overview Dashboard', desc:'Tampilan ringkasan metrik utama.', src:'/screenshots/dashboard-mock.png'}
  }
  // additional features to make count even (12)
  featureMeta.analytics = {title:'Analytics & BI', desc:'Mockup laporan analitik, pivot, dan drill-down.', src:'/screenshots/analytics-mock.png'}
  featureMeta.support = {title:'Support & Tickets', desc:'Mockup sistem tiket dan catatan komunikasi pelanggan.', src:'/screenshots/support-mock.png'}

  const scrollFeaturesBy = (delta) => {
    const el = featureRef.current
    if(!el) return
    el.scrollBy({left: delta, behavior:'smooth'})
  }

  // keyboard shortcuts: Escape to close modal/trial; arrows to navigate features
  useEffect(()=>{
    function onKey(e){
      if(e.key === 'Escape'){
        setDemoOpen(false)
        setShowTrial(false)
      }
      if(e.key === 'ArrowRight'){
        const idx = featuresOrder.indexOf(selectedFeature)
        const next = featuresOrder[(idx + 1) % featuresOrder.length]
        setSelectedFeature(next)
      }
      if(e.key === 'ArrowLeft'){
        const idx = featuresOrder.indexOf(selectedFeature)
        const prev = featuresOrder[(idx - 1 + featuresOrder.length) % featuresOrder.length]
        setSelectedFeature(prev)
      }
    }
    window.addEventListener('keydown', onKey)
    return ()=> window.removeEventListener('keydown', onKey)
  },[selectedFeature])

  // Auto-scroll to left slowly when not dragging
  const rafRef = useRef(null)
  useEffect(()=>{
    const el = featureRef.current
    if(!el) return
    let last = null
    function step(ts){
      if(isDownRef.current){ rafRef.current = requestAnimationFrame(step); return }
      if(!last) last = ts
      const delta = ts - last
      // scroll slowly: 0.02 px per ms => ~2px per 100ms
      const speed = 0.02
      const dir = lastDirectionRef.current || 'left'
      if(dir === 'right'){
        el.scrollLeft = el.scrollLeft + speed * delta
        // wrap-around if reached end
        if(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2){
          el.scrollLeft = 0
        }
      }else{
        // move leftwards
        el.scrollLeft = el.scrollLeft - speed * delta
        // wrap-around if we hit the start
        if(el.scrollLeft <= 0){
          // jump to near the end
          el.scrollLeft = Math.max(0, el.scrollWidth - el.clientWidth - 2)
        }
      }
      last = ts
      rafRef.current = requestAnimationFrame(step)
    }
    rafRef.current = requestAnimationFrame(step)
    return ()=>{ if(rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [])

  useEffect(()=>{
    // simple particle background canvas
    const canvas = canvasRef.current
    if(!canvas) return
    const ctx = canvas.getContext('2d')
    let w = canvas.width = canvas.offsetWidth
    let h = canvas.height = canvas.offsetHeight
    const particles = Array.from({length:36}).map(()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.6+0.4,vx:(Math.random()-0.5)/2,vy:(Math.random()-0.5)/2}))
    let raf
    function tick(){
      ctx.clearRect(0,0,w,h)
      particles.forEach(p=>{
        p.x += p.vx; p.y += p.vy
        if(p.x<0) p.x=w; if(p.x>w) p.x=0; if(p.y<0) p.y=h; if(p.y>h) p.y=0
        ctx.beginPath(); ctx.fillStyle = 'rgba(0,255,255,0.03)'; ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill()
      })
      raf = requestAnimationFrame(tick)
    }
    tick()
    const onResize = ()=>{w=canvas.width=canvas.offsetWidth;h=canvas.height=canvas.offsetHeight}
    window.addEventListener('resize', onResize)
    return ()=>{cancelAnimationFrame(raf);window.removeEventListener('resize', onResize)}
  },[])

  async function submitTrial(e){
    e.preventDefault()
    const fd = new FormData(e.target)
    const payload = {company: fd.get('company'), email: fd.get('email'), employees: fd.get('employees')}
    const res = await fetch('/api/trial', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify(payload)})
    const data = await res.json()
    setTrialMsg(data.message || 'Trial dimulai (mock)')
    setTimeout(()=>{setTrialMsg(''); setShowTrial(false)}, 1500)
  }

  async function submitContact(e){
    e.preventDefault()
    const fd = new FormData(e.target)
    const payload = {name:fd.get('name'), email:fd.get('email'), message:fd.get('message')}
    const res = await fetch('/api/contact', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify(payload)})
    const data = await res.json()
    setContactMsg(data.message || 'Pesan terkirim (mock)')
    e.target.reset()
    setTimeout(()=>setContactMsg(''),3000)
  }

  // focus trap & accessibility for modal dialogs (demo & trial)
  const modalRef = useRef(null)
  useEffect(()=>{
    const modalEl = modalRef.current
    if(demoOpen || showTrial){
      // lock scroll
      const prevOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      // focus first focusable element in modal
      const timer = setTimeout(()=>{
        if(modalEl){
          const focusable = modalEl.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
          ;(focusable || modalEl).focus()
        }
      }, 0)

      function handleKey(e){
        if(e.key === 'Escape'){
          setDemoOpen(false)
          setShowTrial(false)
        }
        if(e.key === 'Tab' && modalEl){
          // trap focus within modal
          const focusable = Array.from(modalEl.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
            .filter(el => !el.hasAttribute('disabled') && el.offsetParent !== null)
          if(focusable.length === 0) return
          const first = focusable[0]
          const last = focusable[focusable.length - 1]
          if(!e.shiftKey && document.activeElement === last){
            e.preventDefault(); first.focus()
          } else if(e.shiftKey && document.activeElement === first){
            e.preventDefault(); last.focus()
          }
        }
      }

      window.addEventListener('keydown', handleKey)
      return ()=>{
        clearTimeout(timer)
        window.removeEventListener('keydown', handleKey)
        document.body.style.overflow = prevOverflow || ''
      }
    }
  }, [demoOpen, showTrial])

  return (
    <Page>
      <Global />
          <Head>
            <title>Etyzeen ERP — Profil</title>
            <meta name="description" content="Kelola bisnis, keuangan, dan inventaris dengan akurasi tinggi — Etyzeen ERP. Coba demo gratis dan mulai trial sekarang." />
          </Head>

      <Header>
        <Brand>
          <LogoImg initial={{scale:0.96,opacity:0}} animate={{scale:1,opacity:1,transition:{duration:0.5,ease:[0.25,1,0.5,1]}}} whileHover={{scale:1.04}}>
            <Image src="https://iili.io/KHo0y7f.md.png" alt="Etyzeen" width={52} height={52} />
          </LogoImg>
          <div style={{display:'flex',flexDirection:'column',marginLeft:14,lineHeight:1}}>
            <BrandName initial={{y:6,opacity:0}} animate={{y:0,opacity:1,transition:{delay:0.06,duration:0.45}}} whileHover={{scale:1.02}}>Etyzeen <span>ERP</span></BrandName>
            <BrandTagline initial={{y:6,opacity:0}} animate={{y:0,opacity:1,transition:{delay:0.12,duration:0.45}}}>Solusi Akurat untuk Bisnis Anda.</BrandTagline>
          </div>
        </Brand>
        <Nav>
          <Link href="#features">Fitur</Link>
          <Link href="#pricing">Harga</Link>
          <Link href="#contact">Tanya</Link>
          {session?.user ? (
            <div style={{display:'flex',alignItems:'center',gap:10}}>
              <img src={session.user.image || '/placeholder.png'} alt={session.user.name || 'User'} style={{width:36,height:36,borderRadius:999,objectFit:'cover'}} />
              <div style={{fontWeight:800}}>{session.user.name}</div>
              <MGhostBtn onClick={()=>signOut()}>Keluar</MGhostBtn>
            </div>
          ) : (
            <MGhostBtn onClick={()=>signIn('google')}>Masuk</MGhostBtn>
          )}
          <Link href="/signup" legacyBehavior>
            <a style={{display:'inline-block'}}>
              <MAccentBtn style={{padding:'10px 16px'}}>Daftar</MAccentBtn>
            </a>
          </Link>
        </Nav>
        <button aria-label="Open menu" onClick={()=>setMobileNavOpen(true)} style={{marginLeft:12,background:'transparent',border:0,color:'var(--muted)',cursor:'pointer',display:'none'}} className="mobile-hamburger">☰</button>
        {mobileNavOpen && (
          <div style={{position:'fixed',inset:0,zIndex:80,background:'rgba(0,0,0,0.6)',display:'flex',justifyContent:'center',alignItems:'center'}}> 
            <div style={{background:'var(--bg)',padding:24,borderRadius:12,width:320}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
                <div style={{fontWeight:800}}>Menu</div>
                <button onClick={()=>setMobileNavOpen(false)} style={{background:'transparent',border:0,color:'var(--muted)'}}>✕</button>
              </div>
              <div style={{display:'flex',flexDirection:'column',gap:10}}>
                <Link href="#features">Fitur</Link>
                <Link href="#pricing">Harga</Link>
                <Link href="#contact">Tanya</Link>
                <Link href="/signup">Daftar</Link>
                {session?.user ? (
                  <a href="#" onClick={(e)=>{e.preventDefault(); signOut()}}>Keluar</a>
                ) : (
                  <a onClick={(e)=>{e.preventDefault(); signIn('google')}} href="#">Masuk</a>
                )}
              </div>
            </div>
          </div>
        )}
      </Header>

      <canvas ref={canvasRef} style={{position:'absolute',inset:0,zIndex:1,opacity:0.6}} />

      <Hero>
        <HeroLeft>
          <Tagline initial={{y:20,opacity:0}} animate={{y:0,opacity:1,transition:{delay:0.08,duration:0.6,ease:[0.25,1,0.5,1]}}}>Kelola Bisnis Anda dengan Akurasi dan Efisiensi dari Etyzeen ERP</Tagline>
          <Subtag initial={{y:20,opacity:0}} animate={{y:0,opacity:1,transition:{delay:0.16,duration:0.6,ease:[0.25,1,0.5,1]}}}>Solusi ERP lengkap untuk manajemen stok, keuangan, dan produksi dalam satu platform.</Subtag>
          <CTAwrap>
            <Link href="/signup" legacyBehavior>
              <a style={{display:'inline-block'}}>
                <MAccentBtn style={{padding:'12px 22px',fontSize:16}}>Mulai Gratis Sekarang</MAccentBtn>
              </a>
            </Link>
            <Link href="#features" legacyBehavior>
              <a style={{display:'inline-block'}}>
                <MGhostBtn>Pelajari Fitur</MGhostBtn>
              </a>
            </Link>
            <MGhostBtn onClick={()=>setDemoOpen(true)}>Coba Demo Gratis</MGhostBtn>
            <MGhostBtn onClick={()=>signIn('google')}>Masuk</MGhostBtn>
          </CTAwrap>
        </HeroLeft>

        <HeroCard initial={{y:18,opacity:0}} whileInView={{y:0,opacity:1}} viewport={{once:true}} transition={{delay:0.22,duration:0.6,ease:[0.25,1,0.5,1]}}>
          <DeviceFrame initial={{opacity:0,y:12}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:0.5}} transition={{duration:0.6,ease:[0.25,1,0.5,1]}} style={{width:660,height:360}}>
            <div className="screen" style={{overflow:'hidden',width:'100%',height:'100%',borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center',position:'relative'}}>
              <AnimatePresence mode="wait">
                {(() => {
                  const demoMap = {
                    inventory: '/placeholder-inventory.png',
                    purchases: '/placeholder-purchase.png',
                    manufacturing: '/placeholder-manufacturing.png',
                    // updated to use the screenshot/placeholder in public/screenshots/
                    finance: '/screenshots/keuangan-1.svg',
                    crm: '/placeholder-crm.png',
                    analytics: '/placeholder-analytics.png',
                    pos: '/placeholder-pos.png',
                    hr: '/placeholder-hr.png',
                    reports: '/placeholder-reports.png',
                    support: '/placeholder-support.png',
                    integration: '/placeholder-integration.png',
                    dashboard: '/placeholder.png'
                  }
                  const src = demoMap[selectedFeature] || demoMap.dashboard
                  return (
                    <motion.div key={selectedFeature} initial={{opacity:0,scale:0.98,y:6}} animate={{opacity:1,scale:1,y:0}} exit={{opacity:0,scale:0.98,y:6}} transition={{duration:0.36}} style={{width:'100%',height:'100%'}}>
                      <img loading="lazy" src={src} alt={`Demo ${selectedFeature}`} style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:10}} />
                      <div style={{position:'absolute',left:12,bottom:12,background:'rgba(0,0,0,0.36)',padding:'8px 10px',borderRadius:10,color:'white',fontSize:13,fontWeight:700}}>{(featureMeta[selectedFeature] && featureMeta[selectedFeature].title) || (selectedFeature==='dashboard'?'Overview': selectedFeature.charAt(0).toUpperCase() + selectedFeature.slice(1))}</div>
                    </motion.div>
                  )
                })()}
              </AnimatePresence>
              <OutlineSVG viewBox="0 0 660 360" preserveAspectRatio="xMidYMid meet">
                <circle cx="330" cy="180" r="150" />
              </OutlineSVG>
              <button onClick={()=>setDemoOpen(true)} style={{position:'absolute',left:'50%',top:'50%',transform:'translate(-50%,-50%)',zIndex:30,background:'rgba(0,0,0,0.5)',border:'1px solid rgba(255,255,255,0.06)',padding:14,borderRadius:999,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer'}}> 
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.6"><path d="M5 3v18l15-9-15-9z" /></svg>
              </button>
              <Spark style={{left:'18%',top:'22%',animationDelay:'0s'}} />
              <Spark style={{left:'72%',top:'18%',animationDelay:'0.18s'}} />
              <Spark style={{left:'58%',top:'68%',animationDelay:'0.36s'}} />
              <Spark style={{left:'28%',top:'72%',animationDelay:'0.54s'}} />
              <AnimatePresence>
                {isLoading && (
                  <LoadingOverlay key="loading" initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} exit={{opacity:0,y:6}} transition={{duration:0.26}}>
                    <div className="progress" />
                    <div className="spinner" />
                    <div className="bars">
                      <div className="bar" style={{animationDelay:'0s'}} />
                      <div className="bar" style={{animationDelay:'0.12s'}} />
                      <div className="bar" style={{animationDelay:'0.24s'}} />
                    </div>
                  </LoadingOverlay>
                )}
              </AnimatePresence>
            </div>
          </DeviceFrame>
          <AnimatePresence>
            {demoOpen && (
              <ModalBackdrop initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setDemoOpen(false)}>
                <ModalBox
                  ref={modalRef}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="demo-modal-title"
                  aria-describedby="demo-modal-desc"
                  initial={{y:18,opacity:0}} animate={{y:0,opacity:1}} exit={{y:12,opacity:0}} onClick={(e)=>e.stopPropagation()} className="blur-backdrop">
                  {(() => {
                    const meta = featureMeta[selectedFeature] || featureMeta.dashboard
                    const src = meta.src || '/placeholder.png'
                    return (
                      <div style={{width:880,maxWidth:'100%',height:480,background:'#000',borderRadius:10,display:'flex',alignItems:'stretch',justifyContent:'space-between',overflow:'hidden'}}>
                        <div style={{flex:'0 0 420px',padding:18,display:'flex',flexDirection:'column',justifyContent:'center',gap:10}}>
                          <h3 style={{margin:0}}>{meta.title}</h3>
                          <p style={{color:'var(--muted)',margin:0}}>{meta.desc}</p>
                          <div style={{marginTop:12}}>
                            <MAccentBtn onClick={()=>{ /* placeholder for CTA */ }}>Minta Demo Live</MAccentBtn>
                            <MGhostBtn style={{marginLeft:8}} onClick={()=>setDemoOpen(false)}>Tutup</MGhostBtn>
                          </div>
                        </div>
                        <div style={{flex:1,background:'#0a0a0a',display:'flex',alignItems:'center',justifyContent:'center'}}>
                          <img loading="lazy" src={src} alt={meta.title} style={{width:'100%',height:'100%',objectFit:'cover'}} />
                        </div>
                      </div>
                    )
                  })()}
                </ModalBox>
              </ModalBackdrop>
            )}
          </AnimatePresence>
        </HeroCard>
      </Hero>

      <Section id="features">
        <div>
          <div style={{position:'relative', marginBottom:18}}>
            <button aria-label="Scroll left" onClick={()=>scrollFeaturesBy(-320)} style={{position:'absolute',left:-8,top:'50%',transform:'translateY(-50%)',zIndex:40,background:'rgba(0,0,0,0.5)',border:0,color:'white',padding:10,borderRadius:999,cursor:'pointer'}}>◀</button>
            <div ref={featureRef} tabIndex={0} role="list" aria-label="Daftar fitur utama" className="feature-scroll" onPointerDown={onFeaturePointerDown} onPointerMove={onFeaturePointerMove} onPointerUp={onFeaturePointerUp} onPointerLeave={onFeaturePointerUp} style={{display:'flex',gap:12,overflowX:'auto',padding:12,marginTop:-28,WebkitOverflowScrolling:'touch',cursor:isDragging? 'grabbing':'grab',zIndex:30}}>
            {[
              {k:'inventory',icon:'stock',t:'Manajemen Stok & Produksi',d:'Alur lengkap untuk pengadaan, penerimaan gudang, manajemen lot/serial, dan perencanaan produksi (MRP). Optimalkan level stok, kurangi kelebihan stok, dan sinkronkan dengan penjualan secara real-time.'},
              {k:'purchases',icon:'purchase',t:'Pembelian & Supplier',d:'Kelola permintaan pembelian, approval, dan penerimaan barang. Lacak harga supplier, kondisi pembayaran, dan evaluasi performa supplier untuk negosiasi yang lebih baik.'},
              {k:'manufacturing',icon:'manufacturing',t:'Manufaktur & Work Orders',d:'Rencanakan work order, bill of materials (BOM), routing, dan jadwal produksi. Monitor WIP, costing, dan hasil produksi untuk visibilitas penuh terhadap fabrikasi.'},
              {k:'finance',icon:'finance',t:'Keuangan & Akuntansi',d:'Buku besar otomatis, rekonsiliasi bank, pengelolaan pajak, dan laporan keuangan yang mudah diekspor. Dukung multiple currency dan multi-company jika diperlukan.'},
              {k:'sales',icon:'ecom',t:'Penjualan & E-commerce',d:'Kelola penawaran, pesanan penjualan, invoice, dan integrasi dengan e-commerce serta marketplace. Otomatisasi workflow sales dan hubungkan langsung dengan stok.'},
              {k:'crm',icon:'crm',t:'CRM & Penanganan Pelanggan',d:'Pipeline penjualan, aktivitas follow-up, segmentasi pelanggan, dan integrasi email untuk meningkatkan konversi serta menjaga riwayat komunikasi pelanggan.'},
              {k:'pos',icon:'pos',t:'Point of Sale (POS)',d:'Sistem POS cepat dan offline-capable untuk toko fisik, termasuk manajemen kasir, barcode scanning, dan sinkronisasi transaksi dengan inventory.'},
              {k:'hr',icon:'hr',t:'SDM & Penggajian',d:'Manajemen karyawan, absensi, cuti, kontrak, dan modul penggajian terintegrasi untuk mempermudah administrasi HR.'},
              {k:'reports',icon:'reports',t:'Laporan & BI',d:'Laporan pra-bangun dan kustom, dashboard KPI, serta kemampuan eksport data untuk analitik lanjutan dan audit internal.'},
              {k:'analytics',icon:'reports',t:'Analytics & BI',d:'Laporan analitik, pivot, dan drill-down untuk insight operasional.'},
              {k:'integration',icon:'integration',t:'Integrasi & API',d:'Webhook, REST API, dan konektor siap pakai untuk menghubungkan ERP dengan sistem pembayaran, e-commerce, dan layanan eksternal lainnya.'},
              {k:'support',icon:'crm',t:'Support & Tickets',d:'Sistem tiket, SLA, dan histori komunikasi pelanggan untuk dukungan purna jual.'}
            ].map((f,i)=> (
              <FeatureChip
                key={f.k}
                title={f.t}
                role="listitem"
                onClick={()=>{ if(selectedFeature===f.k) return; setIsLoading(true); setTimeout(()=>{ setSelectedFeature(f.k); setIsLoading(false); setDemoOpen(true); }, 550)}}
                className={selectedFeature===f.k? 'active':''}
                aria-pressed={selectedFeature===f.k}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 300, damping: 18 }}
              >
                <IconWrap style={{width:56,height:56}}><Icon name={f.icon} /></IconWrap>
                <div style={{display:'flex',flexDirection:'column'}}>
                  <div style={{fontWeight:800,fontSize:16,color:'var(--fg)'}}>{f.t}</div>
                  <div style={{fontSize:13,color:'var(--muted)',maxWidth:520}}>{f.d}</div>
                </div>
              </FeatureChip>
            ))}
            </div>
            <button aria-label="Scroll right" onClick={()=>scrollFeaturesBy(320)} style={{position:'absolute',right:-8,top:'50%',transform:'translateY(-50%)',zIndex:40,background:'rgba(0,0,0,0.5)',border:0,color:'white',padding:10,borderRadius:999,cursor:'pointer'}}>▶</button>
          </div>

          <h3 style={{margin:0,fontSize:20,marginTop:6,marginBottom:18}}>Fitur Utama</h3>

          <Grid>
            {[
              'inventory','purchases','manufacturing','finance','sales','crm','pos','hr','reports','analytics','integration','support'
            ].map((k,i)=> (
              <FeatureCard key={k} className={`${k==='finance'? 'highlight':''} ${selectedFeature===k? 'active-card':''}`} custom={i} initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} whileHover={{scale:1.02}} viewport={{once:true,amount:0.18}} transition={{delay:i*0.06,duration:0.5,ease:[0.25,1,0.5,1]}}>
                <Row style={{alignItems:'flex-start',gap:14}}>
                  <IconWrap whileHover={{scale:1.06}}><Icon name={k==='purchases'? 'purchase': (k==='reports'?'reports': (k==='pos'?'pos': (k==='manufacturing'?'manufacturing': (k==='hr'?'hr': (k==='inventory'?'stock': (k==='sales'?'ecom': k))))))} /></IconWrap>
                  <div>
                    <FeatureTitle>{( {inventory:'Manajemen Stok & Produksi', purchases:'Pembelian & Supplier', manufacturing:'Manufaktur & Work Orders', finance:'Keuangan & Akuntansi', sales:'Penjualan & E-commerce', crm:'CRM & Penanganan Pelanggan', pos:'Point of Sale (POS)', hr:'SDM & Penggajian', reports:'Laporan & BI', analytics:'Analytics & BI', integration:'Integrasi & API', support:'Support & Tickets'} )[k]}</FeatureTitle>
                    <FeatureDesc>{( {inventory:'Alur lengkap untuk pengadaan, penerimaan gudang, manajemen lot/serial, dan perencanaan produksi (MRP). Optimalkan level stok dan sinkronkan dengan penjualan secara real-time.', purchases:'Kelola permintaan pembelian, approval, penerimaan barang, dan riwayat harga supplier untuk kontrol biaya yang lebih baik.', manufacturing:'Rencanakan work order, bill of materials (BOM), dan monitor WIP serta costing untuk visibilitas produksi.', finance:'Buku besar otomatis, rekonsiliasi bank, pengelolaan pajak, dan laporan yang mudah diekspor.' , sales:'Manajemen penawaran hingga invoice dengan integrasi marketplace dan automatisasi order flow.', crm:'Kelola pipeline, aktivitas follow-up, segmentasi pelanggan, dan riwayat komunikasi untuk meningkatkan retensi.', pos:'POS cepat untuk toko fisik dengan fitur barcode, diskon, dan sinkronisasi inventory.', hr:'Manajemen karyawan, absensi, cuti, dan payroll terintegrasi.', reports:'Dashboard KPI, laporan pra-bangun dan kustom untuk audit dan analitik.', analytics:'Laporan analitik, KPI lanjutan dan kemampuan drill-down untuk insight', support:'Sistem tiket, SLA, dan histori komunikasi untuk layanan pelanggan', integration:'REST API dan konektor untuk pembayaran, e-commerce, dan layanan eksternal.' } )[k]}</FeatureDesc>
                  </div>
                </Row>
              </FeatureCard>
            ))}
          </Grid>
        </div>
      </Section>

      <Section style={{textAlign:'center'}}>
        <div style={{maxWidth:900,margin:'0 auto',padding:'22px',borderRadius:12,background:'linear-gradient(180deg,rgba(255,255,255,0.01),transparent)',border:'1px solid rgba(255,255,255,0.03)'}}>
          <h3 style={{margin:0,fontSize:20}}>Ingin melihat langsung?</h3>
          <p style={{color:'var(--muted)'}}>Coba demo gratis kami dan lihat bagaimana Etyzeen menyederhanakan operasi Anda.</p>
          <div style={{display:'flex',justifyContent:'center',gap:12,marginTop:8}}>
            <MAccentBtn onClick={()=>setDemoOpen(true)}>Coba Demo Gratis</MAccentBtn>
            <Link href="#pricing" legacyBehavior>
              <a style={{display:'inline-block'}}>
                <MGhostBtn>Lihat Paket & Harga</MGhostBtn>
              </a>
            </Link>
          </div>
        </div>
      </Section>

      <Section id="pricing">
        <h3 style={{margin:0,fontSize:20}}>Paket & Harga</h3>
        <Prices>
          <PriceCard whileHover={{scale:1.02,boxShadow:'0 20px 50px rgba(0,255,255,0.06)'}}>
            <div style={{fontWeight:700,fontSize:16}}>Pro</div>
            <div style={{fontSize:22,fontWeight:800}}>Rp 45.000 <span style={{fontSize:12,fontWeight:400}}>/ bulan</span></div>
            <ul style={{marginTop:12,textAlign:'left'}}>
              <li>Manajemen inventaris (stok, penerimaan, produk)</li>
              <li>Pembuatan dan pengiriman invoice</li>
              <li>Integrasi e‑commerce dasar (sinkronisasi pesanan)</li>
              <li>Dasbor metrik penjualan dan laporan standar</li>
              <li>Point of Sale (fitur kasir dasar)</li>
              <li>CRM ringan: kontak & pipeline dasar</li>
              <li>Rekonsiliasi pembayaran & laporan pajak sederhana</li>
              <li>Support email dan dokumentasi</li>
            </ul>
            <div style={{marginTop:12,color:'var(--muted)'}}>Akses: <strong>1 user</strong></div>
            <div style={{marginTop:'auto'}}><MAccentBtn>Beli Paket Pro</MAccentBtn></div>
          </PriceCard>

          <PriceCard whileHover={{scale:1.02,boxShadow:'0 20px 50px rgba(0,255,255,0.08)'}}>
            <div style={{fontWeight:700,fontSize:16}}>Enterprise</div>
            <div style={{fontSize:22,fontWeight:800}}>Rp 125.000 <span style={{fontSize:12,fontWeight:400}}>/ bulan</span></div>
            <ul style={{marginTop:12,textAlign:'left'}}>
              <li>Inventory lanjutan: multi-warehouse, FIFO/LIFO, serial/lot tracking</li>
              <li>Manufaktur & Work Orders (BOM, routing, WIP)</li>
              <li>Pengelolaan pembelian & supplier dengan approval workflow</li>
              <li>Keuangan dan akuntansi lengkap: buku besar, rekonsiliasi, multi-currency</li>
              <li>Payroll & manajemen SDM</li>
              <li>Advanced BI & custom report builder</li>
              <li>API & webhook untuk integrasi khusus</li>
              <li>Role-based access control dan audit logs</li>
              <li>Offline-capable POS dan sinkronisasi cepat</li>
              <li>Priority support, onboarding, dan SLA lebih cepat</li>
            </ul>
            <div style={{marginTop:12,color:'var(--muted)'}}>Akses: <strong>5 user</strong></div>
            <div style={{marginTop:'auto'}}><MAccentBtn>Beli Paket Enterprise</MAccentBtn></div>
          </PriceCard>
        </Prices>
      </Section>

      {/* Section tambahan: Studi Kasus & Testimoni untuk memperpanjang halaman */}
      <Section style={{paddingTop:60,paddingBottom:80,background:'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,0.02))'}} id="case-studies">
        <h3 style={{margin:0,fontSize:20}}>Studi Kasus & Testimoni</h3>
        <p style={{color:'var(--muted)',maxWidth:900,marginTop:8}}>Beberapa pelanggan kami yang sukses menerapkan Etyzeen ERP untuk meningkatkan efisiensi operasional.</p>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:18,marginTop:18}}>
          <div style={{background:'linear-gradient(180deg,rgba(255,255,255,0.01),transparent)',padding:18,borderRadius:12,border:'1px solid rgba(255,255,255,0.03)'}}>
            <div style={{fontWeight:800}}>Toko Maju Jaya</div>
            <div style={{color:'var(--muted)',marginTop:8}}>Mengurangi waktu pemrosesan pesanan sebesar 40% setelah mengintegrasikan inventaris dan POS.</div>
            <div style={{marginTop:12,fontSize:13,color:'var(--muted)'}}>"Implementasi cepat, tim support responsif."</div>
          </div>
          <div style={{background:'linear-gradient(180deg,rgba(255,255,255,0.01),transparent)',padding:18,borderRadius:12,border:'1px solid rgba(255,255,255,0.03)'}}>
            <div style={{fontWeight:800}}>Pabrik Sari</div>
            <div style={{color:'var(--muted)',marginTop:8}}>Peningkatan visibilitas produksi dan pengurangan WIP, membantu perencanaan kapasitas lebih baik.</div>
            <div style={{marginTop:12,fontSize:13,color:'var(--muted)'}}>"Fitur MRP sangat membantu dalam perencanaan."</div>
          </div>
          <div style={{background:'linear-gradient(180deg,rgba(255,255,255,0.01),transparent)',padding:18,borderRadius:12,border:'1px solid rgba(255,255,255,0.03)'}}>
            <div style={{fontWeight:800}}>E-Commerce Kita</div>
            <div style={{color:'var(--muted)',marginTop:8}}>Sinkronisasi pesanan marketplace ke ERP mempercepat pemenuhan dan mengurangi kesalahan stok.</div>
            <div style={{marginTop:12,fontSize:13,color:'var(--muted)'}}>"Integrasi marketplace langsung sangat membantu."</div>
          </div>
        </div>
        <div style={{marginTop:18,display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:14}}>
          {Array.from({length:8}).map((_,i)=> (
            <div key={i} style={{background:'rgba(255,255,255,0.01)',padding:12,borderRadius:10,border:'1px solid rgba(255,255,255,0.02)'}}>
              <div style={{fontWeight:700}}>Testimoni Pelanggan #{i+1}</div>
              <div style={{color:'var(--muted)',fontSize:13,marginTop:6}}>Sebuah ringkasan singkat dari pelanggan yang menyukai platform kami.</div>
            </div>
          ))}
        </div>
      </Section>

      <Section id="contact">
        <h3 style={{margin:0,fontSize:20}}>Tanya / Hubungi Kami</h3>
        <div style={{display:'flex',gap:18,marginTop:12}}>
          <div style={{flex:1}}>
            <form onSubmit={submitContact}>
              <Row>
                <input name="name" placeholder="Nama" required style={{flex:1,padding:10,borderRadius:8,border:'1px solid rgba(255,255,255,0.04)',background:'transparent',color:'var(--fg)'}} />
                <input name="email" placeholder="Email" required style={{flex:1,padding:10,borderRadius:8,border:'1px solid rgba(255,255,255,0.04)',background:'transparent',color:'var(--fg)'}} />
              </Row>
              <textarea name="message" rows={4} placeholder="Pesan" required style={{width:'100%',marginTop:12,padding:10,borderRadius:8,border:'1px solid rgba(255,255,255,0.04)',background:'transparent',color:'var(--fg)'}} />
                <div style={{marginTop:12}}>
                <MAccentBtn type="submit">Kirim</MAccentBtn>
              </div>
            </form>
            {contactMsg && <div style={{marginTop:12}} className="notice">{contactMsg}</div>}
          </div>
          <div style={{width:320}}>
            <h4 style={{marginTop:0}}>Alamat Kantor</h4>
            <p style={{color:'var(--muted)'}}>Jl. Contoh No.1, Jakarta</p>
          </div>
        </div>
      </Section>

      <FooterWrap>
        <FooterGrid>
          <FooterCol>
            <FooterTitle>Produk</FooterTitle>
            <FooterLink href="#">Komunitas</FooterLink>
            <FooterLink href="#">Tutorial-tutorial</FooterLink>
            <FooterLink href="#">Dokumentasi</FooterLink>
            <FooterLink href="#">Forum</FooterLink>
            <FooterLink href="#">Open Source</FooterLink>
            <FooterLink href="#">Download</FooterLink>
            <FooterLink href="#">Runbot</FooterLink>
          </FooterCol>

          <FooterCol>
            <FooterTitle>Layanan</FooterTitle>
            <FooterLink href="#">Terjemahan</FooterLink>
            <FooterLink href="#">Layanan</FooterLink>
            <FooterLink href="#">Bantuan</FooterLink>
            <FooterLink href="#">Peningkatan</FooterLink>
            <FooterLink href="#">Custom Development</FooterLink>
            <FooterLink href="#">Pendidikan</FooterLink>
          </FooterCol>

          <FooterCol>
            <FooterTitle>Mitra & Komunitas</FooterTitle>
            <FooterLink href="#">Temukan Akuntan</FooterLink>
            <FooterLink href="#">Temukan Mitra</FooterLink>
            <FooterLink href="#">Menjadi mitra</FooterLink>
            <FooterLink href="#">Tugas</FooterLink>
            <FooterLink href="#">Acara</FooterLink>
            <FooterLink href="#">Podcast</FooterLink>
            <FooterLink href="#">Blog</FooterLink>
          </FooterCol>

          <FooterCol>
            <FooterTitle>Tentang</FooterTitle>
            <FooterLink href="#">Pelanggan</FooterLink>
            <FooterLink href="#">Hukum • Privasi</FooterLink>
            <FooterLink href="#">Keamanan</FooterLink>
            <FooterLink href="#">Perusahaan kami</FooterLink>
            <FooterLink href="#">Aset Merek</FooterLink>
            <FooterLink href="#">Hubungi kami</FooterLink>
          </FooterCol>
            </FooterGrid>
        <div style={{maxWidth:1100,margin:'18px auto 0',textAlign:'left'}}>
          <FooterNote>
            Etyzeen ERP adalah rangkaian aplikasi bisnis yang mencakup kebutuhan perusahaan Anda: CRM, eCommerce, akuntansi, inventaris, point of sale, manajemen proyek, dan lainnya.
            Mudah digunakan dan terintegrasi penuh adalah nilai utama Etyzeen ERP.
          </FooterNote>
          
        </div>
      </FooterWrap>

      <AnimatePresence>
        {showTrial && (
          <ModalBackdrop initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
            <ModalBox
              ref={modalRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="trial-modal-title"
              aria-describedby="trial-modal-desc"
              initial={{y:24,opacity:0}} animate={{y:0,opacity:1}} exit={{y:12,opacity:0}} className="blur-backdrop">
              <h3 style={{marginTop:0}}>Daftar Trial 14 hari</h3>
              <form onSubmit={submitTrial}>
                <input name="company" placeholder="Nama Perusahaan" required style={{width:'100%',padding:10,borderRadius:8,border:'1px solid rgba(255,255,255,0.04)',background:'transparent',color:'var(--fg)'}} />
                <input name="email" placeholder="Email" type="email" required style={{width:'100%',padding:10,borderRadius:8,border:'1px solid rgba(255,255,255,0.04)',background:'transparent',color:'var(--fg)',marginTop:8}} />
                <div style={{display:'flex',gap:8,marginTop:8}}>
                  <input name="employees" type="number" defaultValue={1} min={1} style={{flex:1,padding:10,borderRadius:8,border:'1px solid rgba(255,255,255,0.04)',background:'transparent',color:'var(--fg)'}} />
                  <MAccentBtn type="submit">Mulai Trial</MAccentBtn>
                </div>
              </form>
              {trialMsg && <div style={{marginTop:12}}>{trialMsg}</div>}
                <div style={{textAlign:'right',marginTop:12}}>
                <MGhostBtn onClick={()=>setShowTrial(false)}>Tutup</MGhostBtn>
              </div>
            </ModalBox>
          </ModalBackdrop>
        )}
      </AnimatePresence>

    </Page>
  )
}
