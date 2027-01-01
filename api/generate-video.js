// Gemini Omni Flash video generation. The API key stays server-side.
function fail(res,status,message){return res.status(status).json({error:message});}
module.exports=async function handler(req,res){
 res.setHeader("Cache-Control","no-store");
 res.setHeader("X-Content-Type-Options","nosniff");
 res.setHeader("Referrer-Policy","no-referrer");
 if(req.method!=="POST"){res.setHeader("Allow","POST");return fail(res,405,"Use POST to generate a video.");}
 if(!process.env.ALLOWED_ORIGIN||req.headers.origin!==process.env.ALLOWED_ORIGIN)return fail(res,403,"This website origin is not allowed.");
 const key=process.env.GEMINI_API_KEY;
 if(!key)return fail(res,503,"Google Gemini video is not activated yet. The academy owner must add GEMINI_API_KEY privately in Vercel.");
 const body=req.body||{};
 if(typeof body.prompt!=="string"||!body.prompt.trim()||body.prompt.length>3000)return fail(res,400,"Enter a video prompt between 1 and 3,000 characters.");
 const duration=Number(body.duration);
 if(![6,10,15].includes(duration))return fail(res,400,"Choose a supported video duration: 6, 10 or 15 seconds.");
 const ratio=["16:9","9:16"].includes(body.ratio)?body.ratio:"16:9";
 try{
  const upstream=await fetch("https://generativelanguage.googleapis.com/v1beta/interactions?key="+encodeURIComponent(key),{
   method:"POST",headers:{"Content-Type":"application/json"},
   body:JSON.stringify({model:"gemini-omni-1.2-flash",input:body.prompt.trim(),response_format:{type:"video",aspect_ratio:ratio,duration:duration+"s",resolution:"720p"}}),
   signal:AbortSignal.timeout(240000)
  });
  const payload=await upstream.json().catch(()=>({}));
  if(!upstream.ok){
   const message=payload.error&&typeof payload.error.message==="string"?payload.error.message:"";
   console.error("Gemini video request failed:",upstream.status,payload.error&&payload.error.status||"unknown");
   if(upstream.status===400)return fail(res,400,"Google rejected the video prompt or settings. Please adjust the prompt and try again.");
   if(upstream.status===401||upstream.status===403)return fail(res,502,"Google rejected the Gemini API key or this model is not enabled for its project.");
   if(upstream.status===429)return fail(res,429,"Google Gemini video quota or rate limit reached. Check AI Studio usage and billing.");
   if(upstream.status===402)return fail(res,402,"Google requires billing or an eligible plan for video generation. No billing changes were made.");
   return fail(res,502,message.slice(0,220)||"Google Gemini could not generate the video.");
  }
  let video;
  for(const step of (Array.isArray(payload.steps)?payload.steps:[])){
   if(step.type!=="model_output"||!Array.isArray(step.content))continue;
   video=step.content.find(item=>item.type==="video"&&typeof item.data==="string"&&item.data.length>100);
   if(video)break;
  }
  if(!video)return fail(res,502,"Google completed the request but did not return a video file. Check the model access and try again.");
  if(video.data.length>18000000)return fail(res,502,"The generated video is too large to deliver safely through this website. Try a shorter clip.");
  return res.status(200).json({status:"SUCCEEDED",model:"gemini-omni-1.2-flash",mimeType:video.mime_type||"video/mp4",videoData:"data:video/mp4;base64,"+video.data});
 }catch(error){
  console.error("Gemini video request failed:",error&&error.message||"unknown");
  return fail(res,504,"Google Gemini video generation timed out or could not be reached. Please try again later.");
 }
};
