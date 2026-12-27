let engine;
self.onmessage=async({data})=>{
 try{
 if(!engine){
 const gpu=await navigator.gpu?.requestAdapter();
 if(!gpu)return postMessage({error:'设备未启用 WebGPU。'});
 postMessage({note:'正在加载本机 AI 运行库…'});
 const api=await import('https://esm.run/@mlc-ai/web-llm@0.2.89');
 const fmt=gpu.features.has('shader-f16')?'f16':'f32';
 const item=api.prebuiltAppConfig.model_list.find(m=>m.model_id==='Qwen3-1.7B-q4'+fmt+'_1-MLC')||api.prebuiltAppConfig.model_list.find(m=>m.model_id==='Qwen2.5-1.5B-Instruct-q4'+fmt+'_1-MLC');
 if(!item)throw Error('unsupported');
 engine=await api.CreateMLCEngine(item.model_id,{initProgressCallback:p=>postMessage({note:'正在准备本机模型 · '+Math.round(p.progress*100)+'%'})});
 }
 postMessage({note:'模型已就绪，正在撰写…'});
 const result=await engine.chat.completions.create({messages:[{role:'user',content:data.prompt+' /no_think'}],max_tokens:data.max,temperature:0.78,stream:true,extra_body:{enable_thinking:false}});
 let body='';
 for await(const chunk of result){body+=chunk.choices[0]?.delta?.content||'';postMessage({body:body.replace(/<think>[\s\S]*?<\/think>/g,'')})}
 postMessage({finish:true,body});
 }catch(e){postMessage({error:engine?'演绎中断，请缩短设定或检查显存。':'模型未能加载，请检查下载网络、显存与 WebGPU 支持。'})}
};
