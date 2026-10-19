/** One marked mock catalog shared by pages and native selected-field queries. */
export class SharedMockOwner {
  #source;
  #seed;
  #reads = [];
  #maxReads;
  #advertising;
  constructor(seed, { MemoryProducts, options, maxReadLogEntries }) {
    if (seed.testData !== true) throw Error('Shared mock data requires an explicit mock marker');
    for (const row of seed.commerce) {
      if (!seed.products.some(product => product.id === row.productId) || !seed.shops.some(shop => shop.id === row.storeId)) throw Error('Unknown shared product or store pairing');
    }
    for (const kind of ['products', 'shops', 'creators']) {
      if (new Set(seed[kind].map(row => row.id)).size !== seed[kind].length) throw Error('Duplicate mock identity');
      if (seed[kind].some(row => !row.name.startsWith('【模拟】'))) throw Error('模拟数据名称必须保留【模拟】标记');
    }
    this.#seed = structuredClone(seed);
    this.#advertising=structuredClone(seed.advertising);
    this.#maxReads = maxReadLogEntries;
    this.#source = new MemoryProducts({ testData: true, products: seed.products, listings: seed.listings }, options);
  }
  #record(consumer, dataset, fields = []) {
    this.#reads.push({ at: new Date().toISOString(), consumer, dataset, fields: [...fields], testData: true });
    this.#reads = this.#reads.slice(-this.#maxReads);
  }
  /** ERP retains its validation and writes product changes to this same owner. */
  get productFace() {
    const owner = this;
    return { products() { owner.#record('ERP', 'product'); return owner.#source.products(); },
      replaceProducts(rows) {
        if (rows.some(row => !row.name.startsWith('【模拟】'))) throw Error('模拟产品名称须保留【模拟】标记');
        owner.#source.replaceProducts(rows);
      },
      get version() { return owner.#source.version; },
    };
  }
  /** Detached read log of actual page/query calls, without full business values. */
  readLog() { return structuredClone(this.#reads); }
  /** Current shared product facts projected for the Studio asset selector; no files or tasks are invented. */
  studioProducts(){
    this.#record('内容工作室','product');
    return this.#source.products().map(product=>({...product,desc:product.description||'',spec:product.material||'',
      platform:'亚马逊',region:'美国',cover:null,source:'共享模拟数据',testData:true}));
  }
  /** SP mock records joined to explicit Amazon listings and the current shared product facts. */
  advertisingCatalog(){
    this.#record('广告工作台','product/platform_listing/advertising');
    const stores=this.#seed.shops.filter(s=>s.platform==='amazon').map(s=>({...s,currency:'USD',timeZone:'America/Los_Angeles'}));
    const products=this.#source.products();
    const catalog=this.#seed.listings.filter(l=>l.platform==='amazon').map(listing=>{
      const p=products.find(row=>row.id===listing.productId);
      return {...p,id:p.id,productId:p.id,storeId:listing.storeId,asin:listing.platformId,owner:'advertiser',
        price:listing.price,currency:listing.currency,available:listing.inventory,testData:true,source:'共享模拟数据'};
    });
    return {...structuredClone(this.#advertising),stores,catalog,ads:this.#advertising.ads.map(ad=>{
      const p=catalog.find(p=>p.productId===ad.productId&&p.storeId===ad.storeId);
      if(!p)throw Error('广告缺少明确关联的共享商品');
      return {...p,...structuredClone(ad),name:p.name,sku:p.sku,asin:p.asin,price:p.price,available:p.available,testData:true};
    }),testData:true,sharedMock:true};
  }
  /** Commit local simulated advertising operations while product metadata stays owned by the product source.
   * @param value - Validated advertising service result; catalog and store projections are discarded.
   * @returns Nothing; an invalid product association preserves the previous advertising state.
   */
  replaceAdvertising(value){
    const next=structuredClone(value);delete next.catalog;delete next.stores;
    for(const row of next.ads){
      if(!this.#seed.listings.some(l=>l.platform==='amazon'&&l.productId===row.productId&&l.storeId===row.storeId))throw Error('广告商品关联无效');
      for(const key of ['name','sku','asin','brand','material','description','price','available','owner','imageKey'])delete row[key];
    }
    for(const kind of ['campaigns','adGroups','portfolios','strategies'])for(const row of next[kind]||[])if(row.name&&!row.name.startsWith('【模拟】'))row.name='【模拟】'+row.name;
    this.#advertising={...next,testData:true,sharedMock:true};
  }
  /** Current shared products plus explicitly paired TikTok observations for the existing page. */
  creatorCatalog() {
    this.#record('达人合作', 'product/store/creator');
    const shops = this.#seed.shops.filter(shop => shop.platform === 'tiktok');
    const products = this.#source.products().map(product => {
      const rows = this.#seed.commerce.filter(row => row.productId === product.id && shops.some(shop => shop.id === row.storeId));
      const pair = this.#seed.listings.find(row => row.productId === product.id && row.storeId === rows[0]?.storeId);
      return { ...rows[0], ...product, price: pair?.price ?? null, currency: pair?.currency ?? '', sales: rows[0]?.sales ?? null,
        gmv: rows[0]?.gmv ?? null, managedShopIds: rows.map(row => row.storeId),
        inviteStatuses: Object.fromEntries(rows.map(row => [row.storeId, 'active'])), sample: true };
    });
    const shopCatalog = this.#seed.commerce.map(row => {
      const product = products.find(p => p.id === row.productId), pair = this.#seed.listings.find(p => p.productId === row.productId && p.storeId === row.storeId);
      return { ...row, productId: product.id, shopId: row.storeId, platformProductId: pair.platformId,
        name: product.name, price: pair.price, currency: pair.currency, status: 'active', sample: true, source: '共享模拟数据', syncedAt: pair.contentModifiedAt };
    });
    return { shops: structuredClone(shops), products, creators: structuredClone(this.#seed.creators), shopCatalog,
      catalogSync: shops.map(shop => ({ shopId: shop.id, status: 'success', mode: 'shared-mock', revision: this.#source.version })) };
  }
  /** Passive common query providers; purpose is recorded as supplied by the actual consumer. */
  providers() {
    return this.#source.providers().map(provider => ({ ...provider,
      search: (spec, access, signal) => { this.#record(spec.purpose, spec.dataset, spec.fields); return provider.search(spec, access, signal); },
      get: (spec, access, signal) => { this.#record(spec.purpose, spec.dataset, spec.fields); return provider.get(spec, access, signal); },
    }));
  }
  /** Admin preview for the authenticated local owner, with every record marked as mock. */
  snapshot() { return { testData: true, label: '共享模拟数据', version: this.#source.version,
    products: this.#source.products(), shops: structuredClone(this.#seed.shops), creators: structuredClone(this.#seed.creators), reads: this.readLog(),
    coverage:{products:this.#source.products().length,shops:this.#seed.shops.length,listings:this.#seed.listings.length,creators:this.#seed.creators.length,
      campaigns:this.#advertising.campaigns.length,adGroups:this.#advertising.adGroups.length,ads:this.#advertising.ads.length,keywords:this.#advertising.keywords.length,searchTerms:this.#advertising.searchTerms.length,daily:this.#advertising.daily.length},period:structuredClone(this.#advertising.range) }; }
  /** Drain mock acquisitions on plugin unload. */
  close() { return this.#source.close(); }
}
