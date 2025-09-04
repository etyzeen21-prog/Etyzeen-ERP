export default function handler(req,res){
  if(req.method==='POST'){
    // mock login - in real app validate credentials
    const {email} = req.body
    return res.status(200).json({message:`Login berhasil untuk ${email} (mock)`})
  }
  res.status(405).json({message:'Method not allowed'})
}
