import Head from 'next/head'
import Link from 'next/link'
import {useState, useRef} from 'react'
import styled from 'styled-components'

const Page = styled.div`
  min-height:100vh;display:flex;align-items:center;justify-content:center;padding:32px;
  background: radial-gradient(1200px 600px at 10% 10%, rgba(0,191,255,0.04), transparent),
              radial-gradient(800px 400px at 90% 90%, rgba(0,191,255,0.02), transparent),
              linear-gradient(180deg,#040406,#0b0b0b 60%);
  font-family: 'Poppins', Roboto, system-ui, -apple-system, 'Segoe UI', sans-serif;
  color: #ffffff;
`;

const appear = `
  @keyframes fadeUp { from {opacity:0; transform: translateY(10px)} to {opacity:1; transform: translateY(0)} }
`;

const Card = styled.div`
  ${appear}
  animation: fadeUp 420ms cubic-bezier(.2,.9,.2,1) both;
  width:100%;max-width:560px;background:rgba(255,255,255,0.02);border-radius:14px;padding:48px 32px;border:1px solid rgba(255,255,255,0.04);box-shadow:0 18px 60px rgba(3,7,18,0.65);min-height:560px;
  backdrop-filter: blur(6px);
  @media(max-width:480px){padding:28px 18px;min-height:unset}
`;

const Title = styled.h2`margin:0 0 8px 0;font-size:22px;font-weight:800`;
const TopBrand = styled.div`font-family: 'Poppins', Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial; font-weight:800; font-size:26px; line-height:1; font-style:oblique; letter-spacing:-0.02em; text-shadow:0 1px 0 rgba(0,0,0,0.6); display:inline-flex; align-items:center; span{font-size:12px;font-weight:700;opacity:0.95;margin-left:8px;font-style:oblique;} @media(max-width:768px){font-size:18px; span{font-size:10px;}}`;
const Sub = styled.p`margin:0 0 18px 0;color:rgba(255,255,255,0.65);line-height:1.4`;
const Row = styled.div`display:flex;flex-direction:column;gap:12px;margin-bottom:16px`;

const Field = styled.label`display:block;position:relative;font-size:13px;color:rgba(255,255,255,0.7)`;
const Input = styled.input`
  width:100%;padding:12px 6px;background:transparent;border:0;border-bottom:1px solid rgba(255,255,255,0.06);color:inherit;outline:none;font-size:15px;transition:all .18s;
  &:focus{border-bottom-color:var(--accent,#00BFFF);padding-bottom:11px}
  &::placeholder{color:rgba(255,255,255,0.35)}
`;

const Actions = styled.div`display:flex;gap:12px;align-items:center;flex-wrap:wrap`;
const Btn = styled.button`background:linear-gradient(90deg,#00bfff,#66e6ff);color:#061018;border:0;padding:10px 16px;border-radius:12px;font-weight:800;cursor:pointer;transition:transform .18s,box-shadow .18s;box-shadow:0 10px 30px rgba(0,191,255,0.12);
  &:hover{transform:translateY(-4px);box-shadow:0 26px 80px rgba(0,191,255,0.16)}
`;
const Ghost = styled.button`background:transparent;border:1px solid rgba(255,255,255,0.06);color:inherit;padding:8px 12px;border-radius:10px;cursor:pointer`;
const Small = styled.div`font-size:13px;color:rgba(255,255,255,0.6)`;
const Divider = styled.div`height:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.04),transparent);margin:16px 0;border-radius:2px`;

const GoogleBtn = styled.button`display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,0.06);background:rgba(255,255,255,0.02);color:inherit;cursor:pointer;font-weight:700;transition:all .14s; &:hover{transform:translateY(-3px);background:rgba(255,255,255,0.03)}`;

export default function Signup(){
  const [company,setCompany] = useState('')
  const [email,setEmail] = useState('')
  const [employees,setEmployees] = useState('')
  const [msg,setMsg] = useState('')
  const [errors,setErrors] = useState({})
  const [codeSent,setCodeSent] = useState(false)
  const [verificationCode,setVerificationCode] = useState(new Array(6).fill(''))
  const [isVerified,setIsVerified] = useState(false)
  const inputsRef = useRef([])

  function handleDigitChange(e, idx){
    const val = e.target.value.replace(/\D/g,'').slice(-1)
    setVerificationCode(prev => {
      const next = [...prev]
      next[idx] = val
      return next
    })
    if(val && idx < 5){
      // focus next
      const nextInput = inputsRef.current[idx+1]
      if(nextInput) nextInput.focus()
    }
  }

  function handleDigitKeyDown(e, idx){
    if(e.key === 'Backspace'){
      if(verificationCode[idx]){
        // clear current
        setVerificationCode(prev => {
          const next = [...prev]
          next[idx] = ''
          return next
        })
      } else if(idx > 0){
        const prevInput = inputsRef.current[idx-1]
        if(prevInput) prevInput.focus()
      }
    }
  }

  async function handleSubmit(e){
    e.preventDefault()
    // client-side validation
    const nextErrors = {}
    if(!company || !company.trim()) nextErrors.company = 'Nama perusahaan diperlukan'
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if(!email || !emailRe.test(email)) nextErrors.email = 'Masukkan email yang valid'
  const digits = (employees || '').toString().replace(/\D/g,'')
  if(!digits || digits.length < 8) nextErrors.phone = 'Masukkan nomor telepon valid (minimal 8 angka)'
  if(!isVerified) nextErrors.phone = nextErrors.phone || 'Silakan verifikasi nomor telepon'

    if(Object.keys(nextErrors).length){
      setErrors(nextErrors)
      return
    }

    setErrors({})
    const res = await fetch('/api/trial',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({company,email,employees})})
    const data = await res.json()
    setMsg(data.message || 'Daftar berhasil (mock)')
  }

  function handleSendOrVerify(){
    // if code not yet sent, 'send' a mock code to the phone
    if(!codeSent){
      if(!employees || employees.toString().replace(/\D/g,'').length < 8){
        setErrors(prev=>({...prev, phone: 'Masukkan nomor telepon valid (minimal 8 angka)'}))
        return
      }
      // mock sending
      setCodeSent(true)
      setMsg('Kode verifikasi (mock) dikirim: 123456')
      // in real app, trigger SMS API here
      return
    }

    // if codeSent and not verified, attempt verify
    if(codeSent && !isVerified){
      const code = verificationCode.join('')
      if(code === '123456'){
        setIsVerified(true)
        setMsg('Nomor telepon terverifikasi')
        setErrors(prev=>({ ...prev, phone: null }))
      } else {
        setErrors(prev=>({ ...prev, phone: 'Kode verifikasi salah' }))
      }
    }
  }

  async function handleGoogle(){
    const res = await fetch('/api/auth/google')
    if(res.status===200){
      const data = await res.json()
      if(data.url) window.location.href = data.url
    } else {
      const data = await res.json()
      alert(data.message || 'Google OAuth belum dikonfigurasi pada server')
    }
  }

  return (
    <Page>
      <Head><title>Daftar — Etyzeen ERP</title></Head>
      <Card>
  <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:12,marginBottom:18}}>
              <img src="https://iili.io/KHo0y7f.md.png" alt="Etyzeen" style={{width:64,height:64,borderRadius:10,boxShadow:'0 8px 30px rgba(0,0,0,0.6)'}} />
              <TopBrand>Etyzeen <span>ERP</span></TopBrand>
            </div>
            <Title>Coba Gratis 14 Hari Sekarang</Title>
            <Sub>Isi data singkat untuk memulai percobaan. Anda juga dapat mendaftar cepat lewat Google.</Sub>
        <form onSubmit={handleSubmit}>
          <Row>
            <Field>
              <Input value={company} onChange={(e)=>setCompany(e.target.value)} placeholder="nama perusahaan" required />
              {errors.company && <div style={{color:'#ffb4b4',marginTop:8,fontSize:13}}>{errors.company}</div>}
            </Field>
            <Field>
              <Input value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="masukan email" type="email" required />
              {errors.email && <div style={{color:'#ffb4b4',marginTop:8,fontSize:13}}>{errors.email}</div>}
            </Field>
            <Field style={{display:'flex',alignItems:'center',gap:10}}>
              <Input value={employees} onChange={(e)=>setEmployees(e.target.value)} placeholder="nomor telepon untuk verifikasi" type="text" style={{flex:1}} />
              <button type="button" onClick={handleSendOrVerify} style={{padding:'8px 10px',borderRadius:10,border:'1px solid rgba(255,255,255,0.08)',background:'rgba(255,255,255,0.02)',color:'inherit',cursor:'pointer',fontWeight:700}}>{codeSent ? 'Verify' : 'Kirim Kode'}</button>
            </Field>
            {errors.phone && <div style={{color:'#ffb4b4',marginTop:8,fontSize:13}}>{errors.phone}</div>}
            {codeSent && !isVerified && (
              <div style={{marginTop:10,display:'flex',gap:8,alignItems:'center'}}>
                <div style={{display:'flex',gap:8}}>
                  {verificationCode.map((d,idx)=> (
                    <input key={idx} ref={el=>inputsRef.current[idx]=el} value={d} onChange={(e)=>handleDigitChange(e,idx)} onKeyDown={(e)=>handleDigitKeyDown(e,idx)} inputMode="numeric" pattern="[0-9]*" maxLength={1} style={{width:44,height:44,textAlign:'center',borderRadius:8,border:'1px solid rgba(255,255,255,0.08)',background:'transparent',color:'inherit',fontSize:18}} />
                  ))}
                </div>
                <button type="button" onClick={handleSendOrVerify} style={{padding:'8px 10px',borderRadius:10,border:'1px solid rgba(255,255,255,0.08)',background:'rgba(255,255,255,0.02)',color:'inherit',cursor:'pointer',fontWeight:700}}>Verifikasi</button>
              </div>
            )}
          </Row>

          <Actions>
            <Btn type="submit">Mulai Trial</Btn>
            <Ghost type="button" onClick={()=>window.location.href='/login'}>Masuk ke Akun</Ghost>
            <div style={{marginLeft:'auto'}}>
              <Small><Link href="/">Kembali ke Halaman Utama</Link></Small>
            </div>
          </Actions>
        </form>

        <Divider />

        <GoogleBtn onClick={handleGoogle} aria-label="Sign up with Google">
          <svg width="18" height="18" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M44.5 20H24v8.5h11.9C34.2 32.8 29.6 36 24 36c-7 0-12.8-5.8-12.8-12.8S17 10.4 24 10.4c3.2 0 6 1.1 8.2 3l5.6-5.6C35 4.7 29.9 2.4 24 2.4 12.3 2.4 2.4 12.3 2.4 24S12.3 45.6 24 45.6c11.7 0 21.6-9.9 21.6-21.6 0-1.4-.1-2.8-.6-4.1z" fill="#4285F4"/>
            <path d="M6.3 14.6l6.5 4.8C14.3 16.9 18.8 14 24 14c3.2 0 6 1.1 8.2 3l5.6-5.6C35 4.7 29.9 2.4 24 2.4 15.6 2.4 8.1 6.8 6.3 14.6z" fill="#34A853"/>
          </svg>
          Daftar dengan Google
        </GoogleBtn>

        {msg && <div style={{marginTop:12,color:'var(--muted)'}}>{msg}</div>}

      </Card>
    </Page>
  )
}
