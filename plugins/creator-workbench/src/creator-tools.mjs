/** Curated creator content directions; these are not an official platform taxonomy. */
export const CATEGORIES=[
 ['pets','宠物',['care','日常与护理'],['review','宠物用品测评'],['training','训练与科普']],
 ['home','家居生活',['daily','家居日常'],['storage','收纳清洁'],['decor','家居装饰']],
 ['beauty','美妆个护',['makeup','彩妆'],['skin','护肤'],['hair','美发护理']],
 ['fashion','时尚穿搭',['women','女装穿搭'],['men','男装穿搭'],['accessories','鞋包配饰']],
 ['food','美食烹饪',['cooking','家庭烹饪'],['baking','烘焙'],['review','食品测评']],
 ['sports','运动户外',['fitness','健身'],['outdoor','户外露营'],['sports','体育运动']],
 ['family','母婴亲子',['parenting','育儿日常'],['kids','儿童用品']],
 ['tech','数码科技',['devices','数码测评'],['appliances','家电体验']],
 ['travel','旅行出行',['travel','旅行记录'],['local','本地生活']],
 ['entertainment','娱乐与兴趣',['comedy','搞笑剧情'],['gaming','游戏'],['craft','手工创作']]
].map(([id,label,...children])=>({id,label,children:children.map(([key,name])=>({id:`${id}-${key}`,label:name}))}));
export const DIRECTIONS=['内容契合','垂直类目达人','中小达人','近期带货活跃','高互动达人','粉丝增长较快','寻找未合作达人'];
export const OUTPUTS=['国家与内容类目','粉丝数','互动率','近30天GMV','内容风格与受众','本店合作历史','推荐理由','数据缺口'];
export const SORTS=['推荐顺序','互动率','近30天GMV','粉丝数'];
/** Resolve a selected creator category to its full display path. */
export function categoryPath(id){for(const node of CATEGORIES){if(node.id===id)return node.label;const child=node.children.find(n=>n.id===id);if(child)return `${node.label} / ${child.label}`;}return '';}
/** Create an unsaved configuration without creating an AI task. */
export function createToolState(index,scope){return {index,shopId:scope.shopId||'',country:scope.country||'',productIds:[],content:'',preference:'',reference:'',traits:'',tab:'keywords',categories:[],keywords:'',direction:'内容契合',topic:'',followerMin:'',followerMax:'',engagement:'',gmv:'',period:'30',growth:'',activity:'',exclude:true,sort:SORTS[0],count:'10',outputs:[...OUTPUTS]};}
function invalid(message,field){const error=Error(message);error.field=field;throw error;}
function numeric(value,label,field,max=Number.MAX_SAFE_INTEGER){if(value==='')return null;const number=Number(value);if(!Number.isFinite(number)||number<0||number>max)invalid(`${label}请输入0至${max}之间的数字`,field);return number;}
/** Build a draft only; missing source metrics must never become fabricated filters. */
export function buildToolPrompt(s,products){
 const evidence='请注明数据来源、统计周期和采集时间；缺失的数据明确标注“暂无数据”，不推测、不编造。仅根据可核实资料推荐，说明限制。';
 if(s.index===0){
  if(!s.shopId)invalid('请选择所属店铺','shopId');
  if(!s.productIds.length||s.productIds.length>5)invalid('请选择1至5个店铺商品','productIds');
  const chosen=s.productIds.map(id=>products.find(p=>p.productId===id&&p.shopId===s.shopId&&(p.status==='active'||p.sharedRef)));
  if(chosen.some(p=>!p))invalid('商品目录已变化，请重新选择商品','productIds');
  return `请在 TikTok 为当前店铺商品寻找合适的达人。\n目标国家：${s.country||'以商品所属店铺为准'}\n推广商品：${chosen.map(p=>`「${p.name}」（${p.sharedRef?"公共商品引用："+JSON.stringify(p.sharedRef):"原插件商品编号："+p.productId}）`).join('、')}\n内容方向：${s.content.trim()||'结合商品特点推荐'}\n达人偏好：${s.preference.trim()||'不限，请说明匹配依据'}\n${evidence}`;
 }
 if(s.index===1){if(!s.reference.trim())invalid('请填写参考达人账号、主页链接或编号','reference');return `请在 TikTok 寻找与参考达人相近的创作者。\n参考达人：${s.reference.trim()}\n希望参考的特点：${s.traits.trim()||'内容风格、受众画像与带货能力'}\n${s.country?`目标国家：${s.country}\n`:''}请先核实参考达人身份，再逐项比较相似点与差异。\n${evidence}`;}
 if(!s.country)invalid('请选择目标国家','country');
 const min=numeric(s.followerMin,'粉丝最小值','followerMin'),max=numeric(s.followerMax,'粉丝最大值','followerMax');
 if(min!==null&&max!==null&&min>max)invalid('粉丝最小值不能大于最大值','followerMin');
 numeric(s.engagement,'互动率','engagement',100);numeric(s.gmv,'GMV','gmv');numeric(s.growth,'粉丝增长率','growth');
 const lines=['请在 TikTok 查找达人。',`目标国家：${s.country}`,`内容类目：${s.categories.map(categoryPath).filter(Boolean).join('、')||'不限'}`];
 if(s.tab==='keywords')lines.push(`内容方向与关键词：${s.keywords.trim()||'结合目标国家和所选类目探索合适的创作者'}`);
 else{
  lines.push(`查找方向：${s.direction}`);
  if(s.topic.trim())lines.push(`内容、风格或受众要求：${s.topic.trim()}`);
  if(min!==null||max!==null)lines.push(`粉丝范围：${min??'不限'} 至 ${max??'不限'}`);
  if(s.engagement!=='')lines.push(`最低互动率：${s.engagement}%`);
  if(s.gmv!=='')lines.push(`近${s.period}天最低GMV：${s.gmv}（按目标国家当地币种，注明币种）`);
  if(s.activity)lines.push(`近${s.period}天带货表现：${s.activity}`);
  if(s.growth!=='')lines.push(`近${s.period}天粉丝增长率至少：${s.growth}%`);
  if(s.direction==='寻找未合作达人'&&s.exclude)lines.push('排除与当前店铺已有合作记录的达人；若未提供本店合作记录，明确标注无法核实，不将未知视为未合作。');
 }
 lines.push(`排序：${s.sort}`,`期望推荐数量：${s.count}位；不足时按实际数量返回并说明原因。`,`输出字段：账号与主页链接${s.outputs.length?'、'+s.outputs.join('、'):''}`,evidence);
 return lines.join('\n');
}
