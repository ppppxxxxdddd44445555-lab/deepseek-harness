import { selectableModels } from './catalog.mjs';
/** Localized labels for the video page's model-dependent controls. */
export const videoControlCopy={
  zh:{reviseAll:'给整个分镜提意见',reviseShot:'修改这个镜头',feedback:'分镜修改意见',feedbackExample:'例如：增加产品特写，运镜更平稳，保留原台词。',revisionHint:'只修改画面与运镜，保留台词、镜头数量和时长；单镜修改保留其他镜头。修改完成后可编辑确认，再点击生成视频。',applyFeedback:'按意见修改分镜',feedbackRequired:'请填写 1–3000 字的修改意见。',noShot:'当前镜头已不存在，请重新打开分镜。',storyboardDetails:'分镜方案与修改说明',clearNew:'清空并新建',generateVideo:'生成视频',scriptHint:'只写完整文案、口播或剧情；逐秒画面与运镜在「分镜」中编辑。草稿自动保存，可直接生成视频。',model:'视频模型',chooseModel:'选择视频模型',resolution:'分辨率',duration:'时长（秒）',resolutionLabel:'视频分辨率',durationLabel:'视频生成时长',durationSlider:'视频时长滑块',empty:'暂无视频模型，请在设置 → 模型中添加视频模型或套餐。',unconfigured:'所选视频模型尚未配置，请在模型设置中配置后重试。'},
  en:{reviseAll:'Revise storyboard',reviseShot:'Revise this shot',feedback:'Storyboard feedback',feedbackExample:'For example: add product close-ups and smoother camera movement. Keep the dialogue.',revisionHint:'Edit visuals and camera movement while keeping dialogue, shot count and timing. A single-shot edit keeps all other shots. Review before generating video.',applyFeedback:'Apply feedback',feedbackRequired:'Enter feedback using 1–3000 characters.',noShot:'This shot is no longer available. Reopen the storyboard.',storyboardDetails:'Storyboard plan and revision notes',clearNew:'Clear and start new',generateVideo:'Generate video',scriptHint:'Write the full copy, dialogue or story here. Edit timed visuals and camera movement in Storyboard. Drafts save automatically; you can generate video directly.',model:'Video model',chooseModel:'Select video model',resolution:'Resolution',duration:'Duration (seconds)',resolutionLabel:'Video resolution',durationLabel:'Video generation duration',durationSlider:'Video duration slider',empty:'No video models. Add a video model or package in Settings → Models.',unconfigured:'Configure the selected video model in model settings, then try again.'},
};

/**
 * Keep video parameters within the selected Host model's capabilities.
 * @param video - Mutable video-page draft.
 * @param models - Current Host model directory.
 * @returns Selected video descriptor, or undefined when none is available.
 */
export function normalizeVideoParameters(video,models){
  const available=selectableModels(models,'video');
  const model=available.find(model=>model.id===video.modelId)||available.find(model=>model.configured)||available[0];
  if(!model)return;
  video.modelId=model.id;
  const caps=model.capabilities;
  const allowed=(value,list,fallback)=>list.includes(value)?value:list.includes(fallback)?fallback:list[0];
  video.resolution=allowed(video.resolution,caps.resolutions,'720p');
  video.ratio=allowed(video.ratio,caps.ratios,'9:16');
  const durations=caps.resolutionDurations?.[video.resolution.toUpperCase()]||caps.resolutionDurations?.[video.resolution]||caps.durations;
  const duration=Math.round(Number(video.duration)||5);
  video.duration=durations?.length
    ? durations.reduce((best,value)=>Math.abs(value-duration)<Math.abs(best-duration)?value:best)
    : Math.max(caps.minDuration,Math.min(caps.maxDuration,duration));
  return model;
}

/**
 * Synchronize duration inputs without replacing a slider during a drag.
 * @param root - Studio shadow root.
 * @param video - Mutable video draft.
 * @param models - Current Host model directory.
 * @param input - Slider or numeric input receiving the event.
 * @param commit - Whether a numeric edit should be normalized now.
 */
export function updateVideoDuration(root,video,models,input,commit){
  const model=models.find(model=>model.kind==='video'&&model.id===video.modelId);
  const caps=model?.capabilities;
  const values=caps?.resolutionDurations?.[video.resolution?.toUpperCase()]||caps?.resolutionDurations?.[video.resolution]||caps?.durations;
  const sliding=input.type==='range';
  video.duration=sliding&&values?.length?values[Number(input.value)]:Number(input.value);
  if(sliding||commit)normalizeVideoParameters(video,models);
  const slider=root.querySelector('[data-input="package-video-duration-slider"]');
  const number=root.querySelector('[data-input="package-video-duration"]');
  if(slider){slider.value=String(values?.length?Math.max(0,values.indexOf(video.duration)):video.duration);slider.setAttribute('aria-valuetext',String(video.duration)+' s');}
  if(number&&(sliding||commit))number.value=String(video.duration);
}

/**
 * Group the model selector with its ratio, resolution and duration controls.
 * @param root - Studio shadow root.
 * @param video - Normalized video draft.
 * @param model - Selected Host model descriptor, when available.
 * @param copy - Localized control labels.
 * @param selector - Existing model-selector renderer.
 */
export function renderVideoControls(root,video,model,copy,selector){
  const panel=root.querySelector('.v-settings');
  if(!panel||panel.querySelector('[data-package-video-model]'))return;
  const document=root.ownerDocument;
  const area=document.createElement('section');
  area.dataset.packageVideoModel='';area.className='v-section';
  const heading=document.createElement('h3');heading.textContent=copy.model;area.append(heading);
  area.insertAdjacentHTML('beforeend',selector('video',video.modelId,'package-video-model',copy.chooseModel));
  panel.prepend(area);
  if(!model){
    area.querySelector('select').disabled=true;
    const notice=document.createElement('p');notice.className='small muted';notice.setAttribute('role','status');notice.textContent=copy.empty;area.append(notice);
  }
  const ratio=panel.querySelector('select[aria-label="视频比例"]');
  const requirements=ratio?.closest('.form-row');
  if(!requirements)return;
  requirements.classList.remove('three');
  const grid=document.createElement('div');grid.className='form-row';grid.dataset.videoParameters='';
  area.append(grid);
  for(const [label,key]of [['目标平台','platform'],['视频语言','language'],['视频比例','ratio']]){
    const select=panel.querySelector('select[aria-label="'+label+'"]');
    select.dataset.input='package-video-'+key;
  }
  grid.append(ratio.closest('.field'));
  for(const segment of panel.querySelectorAll('.segment')){
    if(![...segment.querySelectorAll('button')].some(button=>/秒$/.test(button.dataset.value||'')))continue;
    if(segment.previousElementSibling?.matches('.field-label'))segment.previousElementSibling.remove();
    segment.remove();
  }
  const options=(select,values,value)=>{
    select.replaceChildren(...values.map(item=>{const option=document.createElement('option');option.value=String(item);option.textContent=String(item);option.selected=item===value;return option;}));
  };
  const field=(text,name,input)=>{
    const label=document.createElement(input.matches('input,select')?'label':'div');label.className='field';
    const caption=document.createElement('span');caption.className='field-label';caption.textContent=text;label.append(caption);
    input.setAttribute('aria-label',name);label.append(input);grid.append(label);
  };
  const caps=model?.capabilities;
  options(ratio,caps?.ratios||[],video.ratio);ratio.disabled=!model;
  const resolution=document.createElement('select');resolution.dataset.input='package-video-resolution';resolution.disabled=!model;
  options(resolution,caps?.resolutions||[],video.resolution);
  field(copy.resolution,copy.resolutionLabel,resolution);
  const durations=caps?.resolutionDurations?.[video.resolution?.toUpperCase()]||caps?.resolutionDurations?.[video.resolution]||caps?.durations;
  const duration=document.createElement('input');duration.type='number';
  duration.dataset.input='package-video-duration';duration.disabled=!model;
  duration.min=String(durations?.length?Math.min(...durations):caps?.minDuration||1);
  duration.max=String(durations?.length?Math.max(...durations):caps?.maxDuration||1);
  duration.step='1';duration.value=String(video.duration||'');duration.setAttribute('aria-label',copy.durationLabel);
  const slider=document.createElement('input');slider.type='range';slider.dataset.input='package-video-duration-slider';
  slider.min=durations?.length?'0':duration.min;slider.max=durations?.length?String(durations.length-1):duration.max;slider.step='1';
  slider.value=String(durations?.length?durations.indexOf(video.duration):video.duration);slider.disabled=!model||slider.min===slider.max;
  slider.setAttribute('aria-label',copy.durationSlider);slider.setAttribute('aria-valuetext',String(video.duration||'')+' s');
  const controls=document.createElement('div');controls.className='video-duration-control';controls.setAttribute('role','group');controls.append(slider,duration);
  field(copy.duration,copy.durationLabel,controls);
}
