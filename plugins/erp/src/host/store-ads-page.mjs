/** Read visible advertising tables from one authorized store tab without interacting with controls. */
function readAdvertisingPage(maxChars) {
 const url=new URL(location.href);
 const allowed=url.protocol==='https:'&&url.hostname==='advertising.amazon.com';
 const login=/\/ap\/(?:signin|cvf)|captcha/i.test(url.pathname)||!!document.querySelector('#ap_email,#captchacharacters,input[type="password"]');
 const visible=el=>el.getClientRects().length>0;
 const text=el=>(el?.innerText||el?.textContent||'').trim();
 let remaining=maxChars;
 const take=value=>{const out=String(value||'').slice(0,remaining);remaining-=out.length;return out;};
 const result={status:login?'login':allowed?'ready':'unsupported',url:location.href,title:document.title,text:'',tables:[],truncated:false};
 if(result.status!=='ready')return JSON.stringify(result);
 for(const table of document.querySelectorAll('table,[role="grid"],[role="table"]')) {
  if(!visible(table)||table.parentElement?.closest('table,[role="grid"],[role="table"]'))continue;
  const rows=[];
  for(const row of table.querySelectorAll('tr,[role="row"]')){
   if(!visible(row))continue;
   const cells=[...row.querySelectorAll('th,td,[role="columnheader"],[role="rowheader"],[role="cell"],[role="gridcell"]')].filter(visible).map(el=>take(text(el)));
   if(cells.some(Boolean))rows.push(cells);
   if(!remaining){result.truncated=true;break;}
  }
  if(rows.length)result.tables.push(rows);
  if(!remaining)break;
 }
 result.text=take(text(document.body));
 result.truncated=result.truncated||remaining===0;
 return JSON.stringify(result);
}

/** Build the fixed read-only advertising-page script.
 * @param maxChars Maximum combined table/text characters admitted from the page.
 * @returns Script with no user-supplied JavaScript or business writes.
 */
export function storeAdsPageScript(maxChars){return `(${readAdvertisingPage.toString()})(${JSON.stringify(maxChars)})`;}
