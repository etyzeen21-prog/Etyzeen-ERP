export default function handler(req,res){
  const clientId = process.env.GOOGLE_CLIENT_ID || ''
  const redirect = process.env.GOOGLE_REDIRECT_URI || ''
  if(!clientId || !redirect){
    return res.status(400).json({message:'Google OAuth not configured. Set GOOGLE_CLIENT_ID and GOOGLE_REDIRECT_URI in environment.'})
  }
  const scope = encodeURIComponent('openid email profile')
  const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirect)}&response_type=code&scope=${scope}&access_type=offline&prompt=consent`
  res.status(200).json({url})
}
