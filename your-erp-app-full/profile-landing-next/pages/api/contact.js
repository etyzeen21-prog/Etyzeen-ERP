export default function handler(req, res){
  if(req.method !== 'POST') return res.status(405).json({message:'Method not allowed'})
  const {name, email, message} = req.body || {}
  console.log('Contact received (mock):', {name,email,message})
  // In real app, save to DB or forward to email provider
  return res.status(200).json({message:'Pesan berhasil dikirim (mock).'})
}
