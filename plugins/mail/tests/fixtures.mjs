/** Browser-only examples; never saved to the mail owner. */
export const accounts = [
 {id:'outlook-us',name:'美国店铺',email:'store-us@outlook.com',oauthProvider:'microsoft',status:'ok',folders:[{id:'orders',name:'订单通知',rule:{}}]},
 {id:'outlook-eu',name:'欧洲店铺',email:'store-eu@outlook.com',oauthProvider:'microsoft',status:'ok',folders:[]},
 {id:'gmail-customer',name:'客户咨询',email:'customers@gmail.com',oauthProvider:'google',status:'ok',folders:[]},
 {id:'gmail-partner',name:'合作联系',email:'partners@gmail.com',oauthProvider:'google',status:'ok',folders:[]}
];
export const messages = [
 {key:'us-message',accountId:'outlook-us',folder:'inbox',fromName:'Amazon Seller Central',fromAddress:'notification@example.com',subject:'新的买家消息',snippet:'买家询问订单的配送进度',text:'你收到一条新的买家消息。\n买家希望了解订单的预计配送时间，请前往卖家后台查看详情。',to:'store-us@outlook.com',smartFolders:['orders']},
 {key:'gmail-message',accountId:'gmail-customer',folder:'inbox',fromName:'客户咨询',fromAddress:'customer@example.com',subject:'产品规格与报价咨询',snippet:'您好，请问这款产品是否支持定制',text:'您好，请问这款产品是否支持定制？',to:'customers@gmail.com',smartFolders:[]},
 {key:'eu-message',accountId:'outlook-eu',folder:'inbox',fromName:'Amazon Seller Central',fromAddress:'orders@example.com',subject:'订单发货提醒',snippet:'您的订单已完成发货，请及时核对',text:'您的订单已完成发货。',to:'store-eu@outlook.com',smartFolders:[]},
 {key:'partner-message',accountId:'gmail-partner',folder:'inbox',fromName:'合作伙伴',fromAddress:'partner@example.com',subject:'样品寄送安排',snippet:'我们已安排样品寄送',text:'我们已安排样品寄送，请查收。',to:'partners@gmail.com',smartFolders:[]}
].map((message,index)=>({...message,date:'2026-10-19T02:'+String(24-index*3).padStart(2,'0')+':00.000Z',seen:true,star:false,hasAttachment:false,attachments:[]}));
export const stats = Object.fromEntries(accounts.map((account,index)=>[account.id,{inboxUnread:5-index,sentTotal:2,folders:{orders:{hits:1,unread:1}}}]));
