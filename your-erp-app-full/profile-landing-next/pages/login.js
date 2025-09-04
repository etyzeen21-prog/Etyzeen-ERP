import Head from 'next/head'
import Link from 'next/link'
import {useState} from 'react'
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

export default function Login(){
  const [email,setEmail] = useState('')
  const [password,setPassword] = useState('')
  const [msg,setMsg] = useState('')
  const [show,setShow] = useState(false)

  async function handleSubmit(e){
    e.preventDefault()
    const res = await fetch('/api/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,password})})
    const data = await res.json()
    setMsg(data.message || 'Berhasil (mock)')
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
      <Head><title>Masuk — Etyzeen ERP</title></Head>
      <Card>
          <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:12,marginBottom:28}}>
          <img src="https://iili.io/KHo0y7f.md.png" alt="Etyzeen" style={{width:64,height:64,borderRadius:10,boxShadow:'0 8px 30px rgba(0,0,0,0.6)'}} />
          <TopBrand>Etyzeen <span>ERP</span></TopBrand>
        </div>
        <Title>Selamat datang kembali</Title>
        <Sub>Masuk ke dashboard Anda. Gunakan akun perusahaan atau masuk cepat lewat Google.</Sub>

        <form onSubmit={handleSubmit}>
          <Row>
            <Field>
              <Input value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="Email" type="email" required />
            </Field>
            <Field>
              <Field style={{position:'relative'}}>
                <Input value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="Password" type={show? 'text' : 'password'} required />
                <button type="button" onClick={()=>setShow(!show)} aria-label={show? 'Sembunyikan password' : 'Tampilkan password'} style={{position:'absolute',right:8,top:'50%',transform:'translateY(-50%)',background:'transparent',border:0,color:'rgba(255,255,255,0.85)',cursor:'pointer',padding:6,display:'flex',alignItems:'center',justifyContent:'center'}}>
                  {show ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 3l18 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M10.58 10.58a3 3 0 0 0 4.24 4.24" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M21.17 13.53C19.7 16.06 16.99 18 12 18c-4.99 0-7.7-1.94-9.17-4.47a1 1 0 0 1 0-1.06C4.3 9.94 7.01 8 12 8c1.17 0 2.25.12 3.17.34" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.24 12.53C3.71 15.06 6.42 17 11.41 17c4.99 0 7.7-1.94 9.17-4.47a1 1 0 0 0 0-1.06C19.11 8.94 16.4 7 11.41 7 6.42 7 3.71 8.94 2.24 11.47" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  )}
                </button>
              </Field>
            </Field>
          </Row>

          <Actions>
            <Btn type="submit">Masuk</Btn>
            <Ghost type="button" onClick={()=>window.location.href='/signup'}>Daftar</Ghost>
            <div style={{marginLeft:'auto'}}>
              <Small><Link href="/forgot">Lupa kata sandi?</Link></Small>
            </div>
          </Actions>
        </form>

        <Divider />

        <GoogleBtn onClick={handleGoogle} aria-label="Sign in with Google">
          <svg width="18" height="18" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M44.5 20H24v8.5h11.9C34.2 32.8 29.6 36 24 36c-7 0-12.8-5.8-12.8-12.8S17 10.4 24 10.4c3.2 0 6 1.1 8.2 3l5.6-5.6C35 4.7 29.9 2.4 24 2.4 12.3 2.4 2.4 12.3 2.4 24S12.3 45.6 24 45.6c11.7 0 21.6-9.9 21.6-21.6 0-1.4-.1-2.8-.6-4.1z" fill="#4285F4"/>
            <path d="M6.3 14.6l6.5 4.8C14.3 16.9 18.8 14 24 14c3.2 0 6 1.1 8.2 3l5.6-5.6C35 4.7 29.9 2.4 24 2.4 15.6 2.4 8.1 6.8 6.3 14.6z" fill="#34A853"/>
          </svg>
          Daftar / Masuk dengan Google
        </GoogleBtn>

        {msg && <div style={{marginTop:12,color:'var(--muted)'}}>{msg}</div>}

        <div style={{marginTop:12,color:'rgba(255,255,255,0.6)'}}>Belum punya akun? <Link href="/signup">Daftar</Link></div>
      </Card>
    </Page>
  )
}
