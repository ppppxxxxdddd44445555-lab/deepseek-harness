export const STAGES = ['候选','邀约','寄样','待发布','已发布','已授权'];
export const MANAGED_SHOPS = [{id:'shop-us',name:'OLDA 美国店',market:'美国'},{id:'shop-uk',name:'OLDA 英国店',market:'英国'},{id:'shop-sea',name:'OLDA 东南亚店',market:'东南亚'}];
export function migrateShopData(data) {
 const shops=data.shops?.length?data.shops:structuredClone(MANAGED_SHOPS);
 return {...data,version:4,shops,deals:data.deals.map((d,i)=>({...d,shopId:shops.some(s=>s.id===d.shopId)?d.shopId:shops[i%shops.length].id}))};
}
export const shopScope = (rows,shopId='') => shopId?rows.filter(d=>d.shopId===shopId):rows;
export function shopCounts(rows,shopId='') {
 const scoped=shopScope(rows,shopId),counts=Object.fromEntries([...STAGES,'已作废'].map(s=>[s,scoped.filter(d=>d.stage===s).length]));
 return {'全部':STAGES.reduce((n,s)=>n+counts[s],0),...counts};
}
export function assignDealShop(deal,shopId,shops) {
 if(!shops.some(s=>s.id===shopId))throw new Error('请选择有效的所属店铺');
 return {...deal,shopId};
}
export const COUNTRIES = '美国,印度尼西亚,英国,越南,泰国,马来西亚,菲律宾,西班牙,墨西哥,德国,法国,意大利,巴西,日本,新加坡,奥地利,比利时,荷兰,波兰,葡萄牙'.split(',');
export const CREATOR_CATEGORIES = '购物与零售,家居、家具和电器,美妆,食品和饮料,服饰与配饰,媒体和娱乐,个人博客,音乐舞蹈,婴幼儿,运动、健身与户外活动,教育和培训,宠物,旅游观光,品牌,软件与应用,生活,艺术与手工艺,健康,专业服务,IT/高科技,理财与投资,游戏,政务,非政府组织,机械与设备,汽车与运输,公众人物,公共管理,房地产,餐厅&酒吧,美食&烹饪,搞笑,口型同步,动物与自然,社会,DIY和生活窍门,解压,动画与角色扮演,测评&产品教程,摄影,MCN,直播公会,其他'.split(',');
export const PRODUCT_CATEGORIES = '美妆个护,女装与女士内衣,保健,时尚配件,运动与户外,手机与数码,居家日用,食品饮料,汽车与摩托车,男装与男士内衣,收藏品,玩具和爱好,厨房用品,家装建材,电脑办公,箱包,鞋靴,五金工具,家纺布艺,家电,宠物用品,珠宝与衍生品,图书&杂志&音频,母婴用品,家具,儿童时尚,穆斯林时尚,二手,预订和优惠券,虚拟商品'.split(',');
export const CREATORS_MENU = ['达人搜索','涨粉达人榜','带货达人榜','蓝V达人榜','热门达人榜','黑马达人榜'];
export const PRODUCTS_MENU = ['商品搜索','销量榜','新品榜','热推榜','视频商品榜'];
export const BUTTONS = ['开始邀约','已邀约','已寄样','已发布','已授权'];
export const fmt = n => typeof n==='number' ? (Math.abs(n)>=1e8 ? (n/1e8).toFixed(2)+'亿' : Math.abs(n)>=1e4 ? (n/1e4).toFixed(2)+'万' : n.toLocaleString('zh-CN')) : (n??'—');
export const now = () => new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'}).replace(' ','T');
export function advance(deal, at=now()) {
 const i=STAGES.indexOf(deal.stage); if(i<0||i===5) throw new Error('当前状态不能推进');
 const stage=STAGES[i+1];return {...deal,stage,updated:at,everCooperated:deal.everCooperated||i>=1,history:[...deal.history,{stage,at,action:BUTTONS[i]}]};
}
export function voidDeal(deal, reason, at=now()) {
 if(!STAGES.slice(0,4).includes(deal.stage)) throw new Error('已发布、已授权或已作废的合作不能作废');
 if(!reason?.trim()) throw new Error('请填写作废原因');
 return {...deal,stage:'已作废',previousStage:deal.stage,reason:reason.trim(),voidAt:at,updated:at,history:[...deal.history,{stage:'已作废',at,action:reason.trim()}]};
}
export function creatorHistory(deals) {
 return [...new Set(deals.filter(d=>STAGES.indexOf(d.stage)>=1||d.history.some(h=>h.stage==='邀约'||STAGES.indexOf(h.stage)>=2)).map(d=>d.creatorId))].map(creatorId=>{
  const records=deals.filter(d=>d.creatorId===creatorId).sort((a,b)=>(b.created||'').localeCompare(a.created||''));
  const experienced=records.filter(d=>d.everCooperated||d.history.some(h=>['寄样','待发布','已发布','已授权'].includes(h.stage)));
  return {creatorId,records,status:experienced[0]?.stage||'无',count:experienced.length,active:records.filter(d=>!['已作废','已授权'].includes(d.stage)).length,complete:records.filter(d=>d.stage==='已授权').length};
 });
}
export function newDeal(creatorId, productId, at=now(), {allowUnassigned=false}={}) {
 if(!creatorId) throw new Error('请选择达人');if(!productId&&!allowUnassigned) throw new Error('请选择合作产品');
 return {id:'CO-'+Date.now().toString(36).toUpperCase()+'-'+(++newDeal.seq),creatorId,productId,stage:'候选',created:at,updated:at,everCooperated:false,history:[{stage:'候选',at,action:'创建合作'}],draft:'',language:'英语（美式）',terms:'佣金比例 15%\n免费寄送样品 ×1\n签收后 14 天内发布\n视频发布后 30 天内容授权',address:'',tracking:'',publishDate:'',videoUrl:'',code:'',sent:false};
}
newDeal.seq=0;
export function queryRows(rows, filters={}, sort='', direction='desc', page=1, size=8) {
 const all=rows.filter(row=>Object.entries(filters).every(([key,v])=>{
  if(v===''||v==null||v==='全部'||key.startsWith('_')) return true;
  if(key==='q') return [row.name,row.handle,row.id,row.nickname,row.dealId,row.productName].some(s=>String(s||'').toLowerCase().includes(String(v).toLowerCase()));
  if(key.endsWith('From')||key.endsWith('To')) {const field=key.replace(/From$|To$/,'');const x=String(row[field]||'').slice(0,10);return !!x&&(key.endsWith('From')?x>=v:x<=v);}
  if(typeof v==='string'&&v.includes('~')) {const [lo,hi]=v.split('~').map(Number);return Number(row[key])>=lo&&Number(row[key])<=hi;}
  return Array.isArray(row[key])?row[key].includes(v):String(row[key])===String(v);
 }));
 if(sort) all.sort((a,b)=>{const x=a[sort],y=b[sort];const cmp=typeof x==='number'&&typeof y==='number'?x-y:String(x||'').localeCompare(String(y||''));return direction==='asc'?cmp:-cmp;});
 const total=all.length,pages=Math.max(1,Math.ceil(total/size)),current=Math.min(pages,Math.max(1,page));
 return {rows:all.slice((current-1)*size,current*size),total,pages,page:current,all};
}
export function seed() {
 let r=917;const rand=()=>{r=(r*16807)%2147483647;return r/2147483647;};
 const baseNames=['lina.home','max.and.milo','sara.dailyfinds','jay.kitchen','anna.style','emma.beauty','tom.tech','lisa.fit'];
 const creators=Array.from({length:64},(_,i)=>{
  const followers=i<4?[128000,86000,234000,62000][i]:Math.round(8000+rand()*9800000);
  const sales=Math.round(300+rand()*380000); const name=i<8?baseNames[i]:['mia','noah','ava','leo','ella','harper','sophie','ben'][i%8]+'.'+['daily','studio','finds','living','review','world','home','official'][Math.floor(i/8)%8]+(i+1);
  return {id:'c'+(i+1),name,handle:'@'+name,nickname:name.split('.')[0],avatar:'avatar-'+['lina','max','sara','jay','anna','emma','tom','lisa'][i%8]+'.png',country:COUNTRIES[i%20],category:i<8?['家居、家具和电器','宠物','美妆','美食&烹饪','服饰与配饰','美妆','IT/高科技','运动、健身与户外活动'][i]:CREATOR_CATEGORIES[i%CREATOR_CATEGORIES.length],productCategory:i<8?['居家日用','宠物用品','美妆个护','厨房用品','居家日用','手机与数码','运动与户外','母婴用品'][i]:PRODUCT_CATEGORIES[i%30],followers,growth:Math.round(rand()*60000-1500),growthRate:+(rand()*15).toFixed(2),gender:i%3?'女性':'男性',age:['18-24','25-34','35-44','45-54','55+'][i%5],accountType:i%2?'个人账号':'企业账号',signed:i%3?'未签约':'已签约',verified:i%3===0?'蓝V':i%3===1?'黄V':'未认证',contact:i%2?'邮箱':'社交账号',selling:'是',method:i%2?'视频带货':'直播带货',likeRatio:+(rand()*200).toFixed(2),engagement:+(1+rand()*15).toFixed(2),sales,videoSales:Math.round(sales*.7),liveSales:Math.round(sales*.3),views:Math.round(5000+rand()*500000),commerceViews:Math.round(3000+rand()*250000),firstPublished:'202'+(i%5)+'-04-12',gmv:Math.round(sales*(12+rand()*35)),videos:Math.round(50+rand()*9000),likes:Math.round(rand()*2000000),potential:Math.round(65+rand()*34),products:Math.round(20+rand()*300),created:'2026-10-'+String(1+i%17).padStart(2,'0')};
 });
 const names=['便携随行补水杯','智能循环宠物饮水机','LED 环形补光化妆镜','多功能 mini 电煮锅','旅行收纳套装','无线降噪蓝牙耳机','天然橡胶瑜伽垫','儿童分格餐盘'];
 const images=['cup','pet','mirror','pot','organizer','earbuds','yogamat','kidsplate'];
 const products=Array.from({length:48},(_,i)=>{
  const sales=Math.round(500+rand()*200000),price=i<4?[24.99,39.99,32.99,45.99][i]:+(12+rand()*65).toFixed(2);
  return {id:'p'+(i+1),name:names[i%8]+(i<8?'':' · '+['轻享版','Pro','经典款','2026限定','升级版'][Math.floor(i/8)-1]),image:'product-'+images[i%8]+'.png',country:COUNTRIES[i%20],category:i<8?['居家日用','宠物用品','美妆个护','厨房用品','居家日用','手机与数码','运动与户外','母婴用品'][i]:PRODUCT_CATEGORIES[i%30],subcategory:['面部护理','身体护理','清洁用品','日用配件'][i%4],store:['OLDA Lifestyle','Pure Living','Everyday Studio','Milo & Co.','Glow Essentials','North Collective'][i%6],storeType:i%2?'跨境店':'本土店',newProduct:i%2?'是':'否',freeShipping:i%3?'是':'否',localWarehouse:i%2?'否':'是',explosive:i%3?'否':'是',status:i%9?'在售':'下架',created:'2026-10-'+String(1+i%17).padStart(2,'0'),price,commission:5+i%5*5,conversion:+(10+rand()*60).toFixed(2),sales,gmv:Math.round(sales*price),sales7:Math.round(sales*.16),gmv7:Math.round(sales*price*.16),sales3:Math.round(sales*.07),gmv3:Math.round(sales*price*.07),growthRate:+(rand()*150).toFixed(2),creators:Math.round(30+rand()*8000),method:i%2?'视频带货':'直播带货',rating:+(4+rand()).toFixed(1),stock:Math.round(1000+rand()*100000),views:Math.round(rand()*20000000),likes:Math.round(rand()*100000),comments:Math.round(rand()*10000),videos:Math.round(rand()*3000),published:'2026-10-'+String(1+i%17).padStart(2,'0')};
 });
 const stages=['邀约','寄样','待发布','已发布','已授权','候选','候选','已作废'];
 const deals=Array.from({length:24},(_,i)=>{
  const stage=stages[i%8],prior=stage==='已作废'?'待发布':stage,idx=STAGES.indexOf(prior),created='2026-10-'+String(1+i%12).padStart(2,'0')+'T09:30:00';
  const d={...newDeal('c'+(i<8?i%4+1:i%16+1),'p'+(i%12+1),created),id:'CO-202610-'+String(i+1).padStart(4,'0'),stage,everCooperated:idx>=2,owner:i%2?'Olivia':'Alex',history:STAGES.slice(0,idx+1).map((stage,j)=>({stage,at:'2026-10-'+String(1+i%12+j).padStart(2,'0')+'T10:24:00',action:j?BUTTONS[j-1]:'创建合作'})),sent:idx>=1&&i%3!==0};
  d.updated=d.history.at(-1).at;d.draft=`Hi ${creators.find(c=>c.id===d.creatorId).nickname}! We love your content and would love to collaborate on our ${products[i%12].name}. We'd be happy to send a free sample and offer a 15% commission. Would you be interested?`;
  if(idx>=3){d.address='128 Maple Avenue, Los Angeles, CA 90012';d.tracking='OLDA-US-'+(10000+i);d.publishDate='2026-10-22';}
  if(idx>=4) {d.videoUrl='https://www.tiktok.com/@'+creators[i%64].name+'/video/'+(746000000000+i);d.code=i%2?'SPARK-DEMO-'+i:'';d.videos=[{title:'Everyday product review',url:d.videoUrl,code:d.code},{title:'How I use it at home',url:d.videoUrl+'2',code:stage==='已授权'?'SPARK-DEMO-SECOND-'+i:''}];}
  if(stage==='已作废'){d.previousStage=prior;d.reason='达人档期调整，本次合作取消';d.voidAt=d.updated;d.history.push({stage,at:d.updated,action:d.reason});}
  return d;
 });
 const messages=deals.filter(d=>d.stage==='邀约').slice(0,3).map((d,i)=>({id:'msg'+i,dealId:d.id,unread:true,at:'2026-10-18T'+(10+i)+':24:00',text:i?'Thanks! Could you share the campaign brief and commission details?':'Hi! I would love to try this product. Could you confirm the delivery timeline?',direction:'in'}));
 return {version:3,creators,products,deals,messages};
}
