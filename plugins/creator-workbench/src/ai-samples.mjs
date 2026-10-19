// Deliberately fictional data for the explicitly labelled example Provider.
export const samplePrompt='给这款宠物饮水机找英国达人，粉丝在1万到20万之间。希望以宠物日常内容为主，近30天有带货表现，内容风格自然。先给我一批合适的人选。';
export const sampleAnswer='找到 12位 值得进一步了解的创作者。已优先考虑内容匹配和近期表现，推荐名单在右侧。';
const samples=[
 ['lina.petdiary','avatar-lina.png','宠物日常',86200,48600,6.8,'未合作','内容匹配','宠物饮水与照护内容持续更新','内容主题集中在宠物日常，适合展示饮水习惯、换水和清洁过程。','尚未核实其当前报价和合作档期。'],
 ['anna.living','avatar-anna.png','家居与宠物',124000,62100,5.9,'未合作','场景自然','家居场景丰富，产品融入感较强','家居与宠物场景结合，可自然引入商品。','需核实宠物品类受众占比。'],
 ['max.and.milo','avatar-max.png','宠物测评',67500,34200,7.2,'有历史合作','测评细致','擅长实际使用对比，互动表现较好','经常展示宠物用品的清洗和使用体验。','需确认本次是否开启新一轮。'],
 ['emma.everyday','avatar-emma.png','生活记录',41800,21800,5.6,'未合作','中小达人','生活记录真实，适合体验式内容','生活记录形式适合自然植入产品体验。','宠物用品历史带货样本偏少。'],
 ['sara.homefinds','avatar-sara.png','居家好物',153000,57600,4.9,'未合作','带货活跃','居家好物内容稳定，有近期带货表现','可从便利性与维护角度制作居家内容。','需确认真实养宠场景。'],
 ['jay.petlife','avatar-jay.png','养宠生活',32600,16900,7.5,'未合作','垂直内容','养宠主题集中，受众互动较积极','内容集中在养宠日常，适合体验分享。','需确认商业交付经验。'],
 ['oliver.cats','avatar-max.png','宠物日常',57200,28400,6.2,'未合作','日常记录','持续发布猫咪饮水场景','猫咪日常视频适合饮水机展示。','需核实近期可合作时间。'],
 ['mia.cozyhome','avatar-anna.png','家居与宠物',98300,39100,5.3,'未合作','场景自然','家居与宠物内容结合','适合家居动线及清洁体验。','需核实受众数据。'],
 ['ethan.petreview','avatar-jay.png','宠物测评',114000,45800,6.1,'未合作','测评内容','偏好实际使用对比','可展示换水及噪声对比。','需核实设备表现。'],
 ['isla.catdiary','avatar-lina.png','宠物日常',28900,12700,7.1,'未合作','垂直内容','养猫日记内容集中','适合连续日常体验。','需确认授权条件。'],
 ['amelia.pets','avatar-emma.png','养宠生活',76200,35200,5.8,'未合作','持续更新','近期养宠内容更新稳定','内容适合产品清洁演示。','需核实商业排期。'],
 ['noah.homepets','avatar-sara.png','居家好物',135000,51200,5.1,'未合作','居家展示','自然分享养宠用品','适合空间布置和维护展示。','需确认产品尺寸。'],
];
export function exampleCreators(at='2026-10-19T10:28:00'){
 return samples.map(([name,avatar,category,followers,gmv,engagement,history,tag,reason,evidence,gap],i)=>({id:'ai-example-'+(i+1),name,nickname:name,handle:'@'+name,avatar,category,country:'英国',followers,gmv,engagement,history,tag,reason,evidence,gap,source:'第三方数据示例',sample:true,currency:'GBP',periodDays:30,capturedAt:at,platformCreatorId:'EXAMPLE-'+(i+1),evidenceIds:['example-record-'+(i+1)],sales:null,videos:null,growth:null,potential:null}));
}
