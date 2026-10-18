/** Manual fee estimate. exchangeRate is CNY per USD; fee inputs are per unit. */
const CURRENCIES = new Set(['CNY','USD']);
const money = value => Math.round((value + Number.EPSILON) * 100) / 100;
const absent = value => value === undefined || value === null || value === '';
export function calculateHeadFreight(input={},channel={}){
 if(!Array.isArray(input.cartons)||!input.cartons.length||input.cartons.length>100)throw Error('请填写1至100行箱规');
 const outputCurrency=currency(input.currency||channel.currency||'CNY','结算货币'),channelCurrency=currency(channel.currency||'CNY','渠道货币');
 if(channel.status==='停用')throw Error('物流渠道已停用');
 const exchangeRate=outputCurrency===channelCurrency?1:numeric(input.exchangeRate,'渠道货币兑换结算货币的汇率',{positive:true});
 const mode=channel.billingMode||'weight',divisor=numeric(channel.divisor,'材积系数',{positive:true,fallback:6000}),step=numeric(channel.weightStep,'重量进位',{positive:true,fallback:0.5}),minimum=numeric(channel.minimumWeight,'最低计费重',{fallback:0});
 if(!['weight','volume'].includes(mode))throw Error('渠道计费方式无效');
 const rate=numeric(mode==='volume'?channel.perCbmRate:channel.perKgRate,'渠道费率'),base=numeric(channel.baseFee,'渠道固定费用',{fallback:0});
 const lines=input.cartons.map((r,index)=>{
  const boxes=numeric(r.boxes,'箱数',{positive:true,integer:true}),unitsPerBox=numeric(r.unitsPerBox,'每箱单品数量',{positive:true,integer:true});
  if(!['kg','lb'].includes(r.weightUnit||'kg')||!['cm','in'].includes(r.lengthUnit||'cm'))throw Error('重量或长度单位无效');
  const grossWeight=numeric(r.grossWeight,'每箱包装毛重',{positive:true})*(r.weightUnit==='lb'?0.45359237:1),factor=r.lengthUnit==='in'?2.54:1;
  const length=numeric(r.length,'长',{positive:true})*factor,width=numeric(r.width,'宽',{positive:true})*factor,height=numeric(r.height,'高',{positive:true})*factor;
  const volume=length*width*height/1000000,dimensionalWeight=length*width*height/divisor,chargeableWeight=Math.ceil((Math.max(grossWeight,dimensionalWeight,minimum)-1e-10)/step)*step;
  return {index:index+1,boxes,unitsPerBox,quantity:boxes*unitsPerBox,grossWeight:grossWeight*boxes,dimensionalWeight:dimensionalWeight*boxes,chargeableWeight:Math.round(chargeableWeight*boxes*1e9)/1e9,volume:volume*boxes,length,width,height};
 });
 const sum=k=>lines.reduce((n,r)=>n+r[k],0),quantity=sum('quantity'),boxes=sum('boxes'),volume=Math.round(sum('volume')*1e12)/1e12,chargeableWeight=Math.round(sum('chargeableWeight')*1e9)/1e9,rawFreight=base+(mode==='volume'?volume:chargeableWeight)*rate,originalFreight=money(rawFreight),totalFreight=money(rawFreight*exchangeRate);
 if(!Number.isSafeInteger(quantity)||!Number.isSafeInteger(boxes)||!Number.isSafeInteger(Math.round(totalFreight*100)))throw Error('箱数、件数或费用超过支持范围');
 return {kind:'head-freight',currency:outputCurrency,channelCurrency,exchangeRate,quantity,boxes,volume,grossWeight:sum('grossWeight'),dimensionalWeight:sum('dimensionalWeight'),chargeableWeight,originalFreight,totalFreight,unitFreight:money(totalFreight/quantity),boxFreight:money(totalFreight/boxes),method:channel.method||'',billingMode:mode,rate,baseFee:base,lines,rules:{divisor,weightStep:step,minimumWeight:minimum}};
}
function numeric(value,label,{positive=false,integer=false,fallback}={}) {
  if (absent(value) && fallback !== undefined) value=fallback;
  if (absent(value) || typeof value==='boolean' || (typeof value==='object')) throw new Error(`${label}必须填写有效数字`);
  const number=Number(value);
  if (!Number.isFinite(number) || number<0 || (positive && number<=0) || (integer && !Number.isInteger(number)))
    throw new Error(`${label}必须为${integer?'正整数':positive?'大于零的数字':'非负有限数字'}`);
  return number;
}
function currency(value,label) {
  if (!CURRENCIES.has(value)) throw new Error(`${label}仅支持 CNY 或 USD`);
  return value;
}
function convert(value,from,to,exchangeRate) {
  return from===to ? value : from==='USD' ? value*exchangeRate : value/exchangeRate;
}

export function calculateEstimate(input={},channel={}) {
  if (!['FBA','FBM'].includes(input.mode)) throw new Error('配送模式必须为 FBA 或 FBM');
  const outputCurrency=currency(input.currency ?? 'USD','售价币种');
  const costsCurrency=currency(input.costsCurrency ?? outputCurrency,'成本币种');
  const exchangeRate=numeric(input.exchangeRate,'汇率',{positive:true});
  const quantity=numeric(input.quantity ?? input.quantities,'数量',{positive:true,integer:true,fallback:1});
  const grossWeight=numeric(input.grossWeight ?? input.packagingGrossWeight,'包装毛重 kg',{positive:true});
  const dimensions=input.packagingDimensions ?? input.dimensions ?? {};
  const length=numeric(dimensions.length,'包装尺寸长度 cm',{positive:true});
  const width=numeric(dimensions.width,'包装尺寸宽度 cm',{positive:true});
  const height=numeric(dimensions.height,'包装尺寸高度 cm',{positive:true});
  const divisor=numeric(channel.divisor,'材积系数',{positive:true,fallback:5000});
  const weightStep=numeric(channel.weightStep,'重量进位 kg',{positive:true,fallback:0.5});
  const minimumWeight=numeric(channel.minimumWeight,'最低计费重量 kg',{fallback:0});
  const dimensionalWeight=length*width*height/divisor;
  const chargeableWeight=Math.round(Math.ceil((Math.max(grossWeight,dimensionalWeight,minimumWeight)-Number.EPSILON)/weightStep)*weightStep*1e9)/1e9;
  if (!Number.isFinite(dimensionalWeight) || !Number.isFinite(chargeableWeight)) throw new Error('包装尺寸或重量过大，无法测算');

  const salePrice=numeric(input.salePrice,'售价',{fallback:0});
  const shippingIncome=numeric(input.shippingIncome,'运费收入',{fallback:0});
  const discount=numeric(input.discount,'折扣',{fallback:0});
  if (discount>salePrice+shippingIncome) throw new Error('折扣不能超过售价与运费收入之和');
  const unitRevenue=money(salePrice+shippingIncome-discount);
  const platformFeeRate=numeric(input.platformFeeRate,'平台费率 %',{fallback:0});
  if (platformFeeRate>100) throw new Error('平台费率必须在 0 到 100 之间');
  const channelCurrency=currency(channel.currency ?? costsCurrency,'渠道币种');
  const baseFee=numeric(channel.baseFee,'渠道固定费用',{fallback:0});
  const perKgRate=numeric(channel.perKgRate,'渠道每 kg 费率',{fallback:0});
  const freightSource=absent(input.freight)?'channel':'manual';
  if (freightSource==='channel' && absent(channel.perKgRate) && absent(channel.baseFee))
    throw new Error('请填写运费或选择已维护费率的物流渠道');
  const freightRaw=freightSource==='manual' ? numeric(input.freight,'运费') : baseFee+chargeableWeight*perKgRate;
  const freight=money(convert(freightRaw,freightSource==='manual'?costsCurrency:channelCurrency,outputCurrency,exchangeRate));
  const feeFields=[['purchaseCost','采购成本'],['platformFee','平台固定费用'],['marketingCost','营销成本'],
    ['afterSalesCost','售后成本'],['tax','税费'],['fulfilmentFee',input.mode==='FBA'?'FBA 履约费':'FBM 履约费'],['storageFee','仓储费'],['otherFee','其他费用']];
  const fees=Object.fromEntries(feeFields.map(([key,label])=>[key,money(convert(numeric(input[key],label,{fallback:0}),costsCurrency,outputCurrency,exchangeRate))]));
  const percentagePlatformFee=money(unitRevenue*platformFeeRate/100);
  fees.platformFee=money(fees.platformFee+percentagePlatformFee);
  const detail=[{key:'purchaseCost',label:'采购成本',amount:fees.purchaseCost},
    {key:'freight',label:freightSource==='channel'?'渠道运费':'手动运费',amount:freight},
    ...feeFields.filter(([key])=>key!=='purchaseCost').map(([key,label])=>({key,label:key==='platformFee'?'平台费用（固定＋费率）':label,amount:fees[key]}))];
  const costCents=detail.reduce((sum,row)=>sum+Math.round(row.amount*100),0);
  const revenueCents=Math.round(unitRevenue*100);
  if (![costCents*quantity,revenueCents*quantity].every(Number.isSafeInteger)) throw new Error('金额或数量过大，无法按分精确计算');
  const costTotal=costCents*quantity/100;
  const revenue=revenueCents*quantity/100;
  const netProfit=(revenueCents-costCents)*quantity/100;
  return {mode:input.mode,currency:outputCurrency,costsCurrency,exchangeRate,quantity,
    grossWeight,packagingDimensions:{length,width,height},dimensionalWeight,chargeableWeight,
    rules:{divisor,weightStep,minimumWeight,baseFee,perKgRate,currency:channelCurrency},freightSource,freight,
    unitRevenue,unitCostTotal:costCents/100,unitNetProfit:(revenueCents-costCents)/100,
    revenue,costTotal,netProfit,netMargin:revenueCents===0?null:money((revenueCents-costCents)/revenueCents*100),
    roi:costCents===0?null:money((revenueCents-costCents)/costCents*100),detail,
    basis:'手动维护费率；汇率为 1 USD 对应 CNY；费用按单件换算到售价币种并四舍五入到分后乘以数量'};
}
