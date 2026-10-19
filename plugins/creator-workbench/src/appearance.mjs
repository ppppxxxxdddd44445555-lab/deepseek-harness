// Appearance-only mapping. Business fields, DOM geometry and page routes stay intact.
const groups=[
 ['var(--olda-accent)','#ff7417','#ff7618','#f77516','#fb923c','#de6a13','#eb6610','#ed751e','#e97a2b','#f58b3c','#f5822c','#e96d14','#fc842e','#ec721d','#ed7c26','#e87922','#f48a38','#fa862e','#e66b12','#c96116','#ff8a38','#fa8737','#f98b3f','#ff9952'],
 ['var(--olda-accent-soft)','#fff3e7','#fff3e8','#fff8f0','#fff8ee','#fff0df','#fff4e9','#fff2e4','#fff9f3','#fff2e6','#fff5eb','#fff7ee','#fff8ef','#fff2e3','#ffeddb','#fff0e4','#fff7ef'],
 ['var(--olda-bg)','#f3f5f8'],
 ['var(--olda-subtle)','#f8fafc','#fafbfd','#f7f9fc','#f0f3f7','#f6f8fb','#f1f3f6','#f6f8fa'],
 ['var(--olda-border)','#eff2f6','#f0f2f6','#eef1f5','#e7ecf2','#eef2f6','#e3e9f1','#e3e8ef','#e7ebf1','#e8edf4','#e2e8f0','#e2e7ee','#edf0f5','#e9edf4','#e5eaf1','#dee6ef','#e0e7f0'],
 ['var(--olda-text)','#263449','#34435a','#13263f','#1c2d44','#26384d','#34485f','#263c54'],
 ['var(--olda-muted)','#8b9ab0','#63738a','#95a1b1','#6d7c91','#a5aebc','#96a1b0','#8f9bb0','#97a3b5','#8998ad','#a4afbd','#9aa7b8','#9aa7b6','#5e7087','#8d9bb0','#a0adbd','#96a4b6','#9ba9b9','#4b6079','#61738b','#8497ad','#3e5571','#5e728c','#5b708a'],
 ['var(--olda-success)','#30b18c','#38a588','#69cbb2'],
];
export const colorMap=Object.fromEntries(groups.flatMap(([to,...from])=>from.map(v=>[v,to])));
export const withReferenceColors=s=>s.replace(/#[0-9a-fA-F]{3,8}\b/g,value=>colorMap[value.toLowerCase()]||value);
