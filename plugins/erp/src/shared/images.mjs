export const IMAGE_LIMIT=5000000;
export function validateImageUpload(data){
 if(typeof data!=='string'||data.length>Math.ceil(IMAGE_LIMIT/3)*4+100)throw Error('每张图片不能超过5MB');
 const match=data.match(/^data:image\/(png|jpeg|gif);base64,([A-Za-z0-9+/]+={0,2})$/);if(!match)throw Error('图片格式仅支持JPG、PNG、GIF');
 let bytes;try{bytes=Uint8Array.from(atob(match[2]),v=>v.charCodeAt(0));}catch{throw Error('图片内容无效');}
 if(bytes.length>IMAGE_LIMIT)throw Error('每张图片不能超过5MB');
 const view=new DataView(bytes.buffer),kind=match[1];let width,height;
 if(kind==='png'&&bytes.length>=33&&[137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v)&&String.fromCharCode(...bytes.slice(12,16))==='IHDR'){width=view.getUint32(16);height=view.getUint32(20);}
 else if(kind==='gif'&&bytes.length>=14&&['GIF87a','GIF89a'].includes(String.fromCharCode(...bytes.slice(0,6)))){width=view.getUint16(6,true);height=view.getUint16(8,true);}
 else if(kind==='jpeg'&&bytes[0]===255&&bytes[1]===216){for(let pos=2;pos+8<bytes.length;){if(bytes[pos]!==255)break;const marker=bytes[pos+1];if(marker===217||marker===218)break;const size=view.getUint16(pos+2);if(size<2||pos+size+2>bytes.length)break;if([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(marker)){height=view.getUint16(pos+5);width=view.getUint16(pos+7);break;}pos+=size+2;}}
 if(!width||!height)throw Error('图片格式与实际内容不符或图片已损坏');
 if(width>10000||height>10000)throw Error('图片长宽不能超过10000×10000像素');
 return {width,height,size:bytes.length,type:'image/'+kind};
}
