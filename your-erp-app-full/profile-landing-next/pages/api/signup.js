export default function handler(req,res){
  if(req.method !== 'POST') return res.status(405).json({message:'Method not allowed'})
  const {email,company,employees} = req.body || {}
  console.log('Signup mock', {email,company,employees})
  return res.status(200).json({message:'Pendaftaran berhasil (mock). Cek email untuk instruksi.'})
}
