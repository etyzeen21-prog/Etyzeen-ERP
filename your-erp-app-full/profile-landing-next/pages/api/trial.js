export default function handler(req, res){
  if(req.method !== 'POST') return res.status(405).json({message:'Method not allowed'})
  const {company, email, employees} = req.body || {}
  console.log('Trial started (mock):', {company,email,employees})
  // In real app create tenant record, send email, etc.
  return res.status(200).json({message:'Trial dimulai (mock). Cek email untuk instruksi.'})
}
