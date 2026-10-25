/** Official model IDs; capability ranges are supplied by the Host adapters. */
export const modelPresets = [
  { id: 'doubao-seed-2-0-mini-260428', name: 'Doubao Seed 2.0 Mini · 视觉分析', provider: 'doubao', kind: 'vision', capabilities: { editableShotPlan: true, referenceVideoAnalysis: true, frameAnalysis: true, audioTranscription: false, maxFrames: 12 } },
  { id: 'doubao-seedance-2-5-260628', name: 'Seedance 2.5', provider: 'seedance', kind: 'video', capabilities: { minDuration: 4, maxDuration: 30, resolutions: ['480p', '720p', '1080p'], ratios: ['16:9','4:3','1:1','3:4','9:16','21:9','adaptive'], referenceImages: true } },
  { id: 'doubao-seedance-2-0-260128', name: 'Seedance 2.0', provider: 'seedance', kind: 'video', capabilities: { minDuration: 4, maxDuration: 15, resolutions: ['480p','720p','1080p','4k'], ratios: ['16:9','4:3','1:1','3:4','9:16','21:9','adaptive'], referenceImages: true } },
  ...[['fast-260128','Fast'],['mini-260615','Mini']].map(([id,name])=>({ id: 'doubao-seedance-2-0-'+id, name: 'Seedance 2.0 '+name, provider: 'seedance', kind: 'video', capabilities: { minDuration: 4, maxDuration: 15, resolutions: ['480p','720p'], ratios: ['16:9','4:3','1:1','3:4','9:16','21:9','adaptive'], referenceImages: true } })),
  { id: 'doubao-seedance-1-0-pro-fast-251015', name: 'Seedance 1.0 Pro Fast', provider: 'seedance', kind: 'video', capabilities: { textToVideo: true, imageToVideo: true, minDuration: 2, maxDuration: 12, resolutions: ['480p','720p','1080p'], ratios: ['16:9','4:3','1:1','3:4','9:16','21:9','adaptive'], referenceImages: false, maxImages: 1, referenceVideos: false, referenceAudio: false, maxVideos: 0, maxAudios: 0, nativeAudio: false, approvedActorAssets: false, fixedDigitalHuman: false } },
  ...[['5-0-pro-260628','5.0 Pro',['1K','1.5K','2K'],1],['5-0-flash-260915','5.0 Flash',['1K','1.5K','2K'],1],['5-0-lite-260128','5.0 Lite',['2K','3K','4K'],4],['4-5-251128','4.5',['2K','4K'],4]].map(([id,name,sizes,maxImages])=>({ id:'doubao-seedream-'+id, name:'Seedream '+name, provider:'seedream', kind:'image', capabilities:{sizes,maxImages,ratios:['1:1','16:9','4:3','3:2','2:3','3:4','9:16','21:9'],productReference:true,textToImage:true,editing:true,maxReferenceImages:maxImages===1?10:14} })),
  { id:'seed-audio-1.0',name:'Seed-Audio 1.0',provider:'seed-audio',kind:'audio',capabilities:{formats:['mp3'],sampleRates:[48000],maxImages:1} },
];
for (const model of modelPresets.filter(model => model.provider === 'seedance')) model.capabilities.referenceImageLimits = { minSide: 300, maxSide: 6000, minRatio: 0.4, maxRatio: 2.5 };

/**
 * List configured models for a media kind, retaining setup choices when none are configured.
 * @param models - Host model descriptors, including independent connections.
 * @param kind - Requested media kind.
 * @returns Configured descriptors, or all descriptors of that kind when none are configured.
 */
export function selectableModels(models, kind) {
  const available = models.filter(model => model.kind === kind);
  const configured = available.filter(model => model.configured);
  return configured.length ? configured : available;
}

/**
 * Normalize a composer draft against the selected model without dropping its prompt or references.
 * @param draft - Mutable composer draft, with an independent selection for each media kind.
 * @param models - Host model descriptors.
 * @returns Selected descriptor, or undefined when the kind has no models.
 */
export function normalizeComposer(draft, models) {
  const kind = draft.type === '图片生成' ? 'image' : draft.type === '音频生成' ? 'audio' : 'video';
  const available = selectableModels(models.filter(m=>['seedance','seedream','seed-audio','aliyun'].includes(m.provider)),kind);
  draft.modelSelections ||= {};
  const selected = available.find(m=>m.id===draft.modelId) || available.find(m=>m.id===draft.modelSelections[kind]) || available.find(m=>m.configured) || available[0];
  if (!selected) return;
  draft.modelId=selected.id;draft.modelSelections[kind]=selected.id;
  const caps=selected.capabilities;
  const allowed=(value,list,fallback)=>list.includes(value)?value:list.includes(fallback)?fallback:list[0];
  if(kind==='audio'){
    draft.format=allowed(draft.format,caps.formats,'mp3');draft.sampleRate=allowed(draft.sampleRate,caps.sampleRates,48000);return selected;
  }
  const bank=kind==='image'?(draft.imageParameters ||= {}):(draft.videoParameters ||= {});
  const resolutions=kind==='image'?caps.sizes:caps.resolutions.map(r=>r.toUpperCase());
  const previous=bank.modelId===selected.id?bank:{ratio:draft.ratio,resolution:draft.resolution,count:draft.count,duration:draft.duration};
  bank.modelId=selected.id;
  bank.ratio=allowed(previous.ratio,caps.ratios,kind==='image'?'1:1':'9:16');
  if(kind==='video'&&caps.firstFrameAdaptiveOnly&&draft.mode==='首尾帧'&&draft.referenceIds?.length)bank.ratio='adaptive';
  bank.resolution=allowed(previous.resolution,resolutions,kind==='image'?'2K':'720P');
  bank.count=kind==='video'?1:Math.min(4,Math.max(1,Math.round(Number(previous.count)||1)));
  if(kind==='video'){bank.duration=Math.min(caps.maxDuration,Math.max(caps.minDuration,Math.round(Number(previous.duration)||5)));draft.mode=caps.referenceImages?draft.mode||'全能参考':'首尾帧';}
  Object.assign(draft,bank);
  return selected;
}
