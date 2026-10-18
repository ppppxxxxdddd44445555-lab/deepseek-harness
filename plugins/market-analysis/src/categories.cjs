'use strict';

// Public Amazon.com Best Sellers category links read in a browser on 2026-10-15.
// Numeric department IDs cross-checked against Amazon's marketplace-specific
// Product Search API directory. A department:<slug> key is only an internal key
// when that directory does not publish a numeric ID; it is never a browse-node ID.
const VERIFIED_AT = '2026-10-15';
const API_DIRECTORY = 'https://docs.business.amazon.com/docs/product-search-api-categories';
const ROOT_DIRECTORY = 'https://www.amazon.com/Best-Sellers/zgbs';

function department(slug, name, zh, id) {
  return { id: id || `department:${slug}`, browseNodeId: id || null, name, zh,
    url: `https://www.amazon.com/zgbs/${slug}`, sourceUrl: ROOT_DIRECTORY,
    idSourceUrl: id ? API_DIRECTORY : null, verifiedAt: VERIFIED_AT };
}
function toy(id, name, zh, sourceId, children) {
  return { id, browseNodeId: id, name, zh, url: `https://www.amazon.com/zgbs/toys-and-games/${id}`,
    sourceUrl: sourceId ? `https://www.amazon.com/zgbs/toys-and-games/${sourceId}` : 'https://www.amazon.com/zgbs/toys-and-games',
    verifiedAt: VERIFIED_AT, ...(children ? { children } : {}) };
}

const EARLY_DEVELOPMENT = toy('21490695011', 'Early Development & Activity Toys', '早期发展与活动玩具', '196601011', [
  toy('21490697011', 'Abacuses', '算盘', '21490695011'),
  toy('21490696011', 'Activity Cubes', '活动方块', '21490695011'),
  toy('21490698011', 'Bead Mazes', '珠子迷宫', '21490695011'),
  toy('23566054011', 'Electronic Early Development Toys', '电子早教玩具', '21490695011'),
  toy('2522033011', 'Hammering & Pounding Toys', '锤击玩具', '21490695011'),
  toy('196610011', 'Push & Pull Toys', '推拉玩具', '21490695011'),
  toy('19431271011', 'Sorting & Stacking Toys', '分类与堆叠玩具', '21490695011'),
  toy('2522034011', 'Teaching Clocks', '教学时钟', '21490695011')
]);
const BABY_TOYS = toy('196601011', 'Baby & Toddler Toys', '婴幼儿玩具', null, [
  toy('21315185011', 'Activity Centers', '活动中心', '196601011'),
  toy('2522032011', 'Balls', '婴幼儿球类', '196601011'),
  toy('330390011', 'Bath Toys', '浴室玩具', '196601011'),
  toy('196604011', 'Car Seat & Stroller Toys', '汽车座椅与推车玩具', '196601011'),
  EARLY_DEVELOPMENT,
  toy('1243731011', 'Indoor Climbers & Play Structures', '室内攀爬与游乐设施', '196601011'),
  toy('196606011', 'Mirrors', '镜子', '196601011'),
  toy('196607011', 'Musical Toys', '音乐玩具', '196601011'),
  toy('196612011', 'Rattles & Plush Rings', '摇铃与毛绒环', '196601011'),
  toy('21403449011', 'Rocking Horses & Animals', '摇马与摇摇动物', '196601011'),
  toy('166048011', 'Spinning Tops', '陀螺', '196601011'),
  toy('389860011', 'Stick Horses', '木马棒', '196601011'),
  toy('166861011', 'Teethers', '牙胶玩具', '196601011')
]);
const TOYS = department('toys-and-games', 'Toys & Games', '玩具与游戏', '165793011');
TOYS.children = [
  toy('165993011', 'Action & Toy Figures', '人偶与玩偶', null),
  toy('166057011', 'Arts & Crafts', '艺术与手工', null), BABY_TOYS,
  toy('256994011', 'Bikes, Skates & Ride-Ons', '自行车、轮滑与骑乘玩具', null),
  toy('166092011', 'Building & Construction Toys', '积木与建造玩具', null),
  toy('166242011', 'Collectible Card Games', '集换式卡牌游戏', null),
  toy('166118011', 'Dolls & Accessories', '娃娃与配件', null),
  toy('166316011', 'Dressing Up & Costumes', '装扮与服饰', null),
  toy('166164011', 'Electronics for Kids', '儿童电子产品', null),
  toy('166220011', 'Games', '游戏', null),
  toy('166269011', 'Learning & Education', '学习与教育', null),
  toy('166326011', 'Musical Instruments', '儿童乐器', null),
  toy('166027011', 'Novelty & Gag Toys', '新奇与恶作剧玩具', null),
  toy('1266203011', 'Party Supplies', '派对用品', null),
  toy('23539911011', 'Play Vehicles', '玩具车', null),
  toy('166333011', 'Puppets & Puppet Theaters', '木偶与木偶剧场', null),
  toy('166359011', 'Puzzles', '拼图', null),
  toy('6925830011', 'Remote- & App-Controlled Toys', '遥控与应用控制玩具', null),
  toy('166420011', 'Sports & Outdoor Play', '运动与户外玩具', null),
  toy('166461011', 'Stuffed Animals & Toys', '毛绒动物与玩具', null)
];

const US = [
  department('amazon-devices', 'Amazon Devices & Accessories', '亚马逊设备与配件', '16333372011'),
  department('amazon-renewed', 'Amazon Renewed', '亚马逊翻新商品'),
  department('appliances', 'Appliances', '家用电器', '2619525011'),
  department('mobile-apps', 'Apps & Games', '应用与游戏', '2350149011'),
  department('arts-crafts', 'Arts, Crafts & Sewing', '艺术、手工与缝纫', '2617941011'),
  department('audible', 'Audible Books & Originals', '有声书与原创内容', '18145289011'),
  department('automotive', 'Automotive', '汽车用品', '15684181'),
  department('baby-products', 'Baby', '母婴用品', '165796011'),
  department('beauty', 'Beauty & Personal Care', '美容与个人护理', '3760911'),
  department('books', 'Books', '图书', '283155'),
  department('photo', 'Camera & Photo Products', '相机与摄影产品'),
  department('music', 'CDs & Vinyl', 'CD 与黑胶唱片', '5174'),
  department('wireless', 'Cell Phones & Accessories', '手机与配件', '2335752011'),
  department('fashion', 'Clothing, Shoes & Jewelry', '服装、鞋靴与珠宝', '7141123011'),
  department('coins', 'Collectible Coins', '收藏硬币'),
  department('pc', 'Computers & Accessories', '电脑与配件'),
  department('digital-educational-resources', 'Digital Educational Resources', '数字教育资源'),
  department('dmusic', 'Digital Music', '数字音乐', '163856011'),
  department('electronics', 'Electronics', '电子产品', '172282'),
  department('entertainment-collectibles', 'Entertainment Collectibles', '娱乐收藏品'),
  department('gift-cards', 'Gift Cards', '礼品卡', '2238192011'),
  department('grocery', 'Grocery & Gourmet Food', '食品与美食', '16310101'),
  department('handmade', 'Handmade Products', '手工制品', '11260432011'),
  department('hpc', 'Health & Household', '健康与家居用品', '3760901'),
  department('home-garden', 'Home & Kitchen', '家居与厨房', '1055398'),
  department('industrial', 'Industrial & Scientific', '工业与科研', '16310091'),
  department('digital-text', 'Kindle Store', 'Kindle 商店', '133140011'),
  department('kitchen', 'Kitchen & Dining', '厨房与餐饮'),
  department('movies-tv', 'Movies & TV', '电影与电视', '2625373011'),
  department('musical-instruments', 'Musical Instruments', '乐器', '11091801'),
  department('office-products', 'Office Products', '办公用品', '1064954'),
  department('lawn-garden', 'Patio, Lawn & Garden', '庭院、草坪与园艺', '2972638011'),
  department('pet-supplies', 'Pet Supplies', '宠物用品', '2619533011'),
  department('software', 'Software', '软件', '229534'),
  department('sporting-goods', 'Sports & Outdoors', '运动与户外', '3375251'),
  department('sports-collectibles', 'Sports Collectibles', '体育收藏品'),
  department('hi', 'Tools & Home Improvement', '工具与家装', '228013'), TOYS,
  department('boost', 'Unique Finds', '特色商品'),
  department('videogames', 'Video Games', '电子游戏', '468642')
];

// Each marketplace needs its own taxonomy. Do not silently substitute US nodes.
const REGIONAL_CATEGORIES = { US, UK: [], DE: [], JP: [] };
const CATEGORY_METADATA = {
  US: { sourceUrl: ROOT_DIRECTORY, idSourceUrl: API_DIRECTORY, verifiedAt: VERIFIED_AT,
    available: true, complete: false, directoryUrl: ROOT_DIRECTORY,
    coverage: '美国站官方大类；玩具与游戏、婴幼儿玩具、早期发展与活动玩具已收录下级分类。其他分支待补充。' },
  UK: { sourceUrl: API_DIRECTORY, verifiedAt: VERIFIED_AT, available: false, complete: false,
    directoryUrl: 'https://www.amazon.co.uk/Best-Sellers/zgbs', coverage: '英国站类目树待接入。' },
  DE: { sourceUrl: API_DIRECTORY, verifiedAt: VERIFIED_AT, available: false, complete: false,
    directoryUrl: 'https://www.amazon.de/gp/bestsellers', coverage: '德国站类目树待接入。' },
  JP: { sourceUrl: API_DIRECTORY, verifiedAt: VERIFIED_AT, available: false, complete: false,
    directoryUrl: 'https://www.amazon.co.jp/gp/bestsellers', coverage: '日本站类目树待接入。' }
};

function getCategories(region = 'US') {
  return REGIONAL_CATEGORIES[String(region).toUpperCase()] || [];
}
function findPath(id, region = 'US') {
  const target = String(id);
  function visit(nodes, ancestors) {
    for (const node of nodes) {
      const path = [...ancestors, node];
      if (node.id === target) return path;
      const childPath = visit(node.children || [], path);
      if (childPath.length) return childPath;
    }
    return [];
  }
  return visit(getCategories(region), []);
}
function findCategory(query, region = 'US') {
  const search = String(query ?? '').trim().toLocaleLowerCase();
  if (!search) return [];
  const exact = [], matches = [];
  function visit(nodes) {
    for (const node of nodes) {
      if (node.id === search) exact.push(node);
      else if (`${node.name} ${node.zh}`.toLocaleLowerCase().includes(search)) matches.push(node);
      visit(node.children || []);
    }
  }
  visit(getCategories(region));
  return [...exact, ...matches];
}

module.exports = { REGIONAL_CATEGORIES, CATEGORY_METADATA, getCategories, findCategory, findPath };
