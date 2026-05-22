const foodItems = [
  { id: 'f1', name: '巧克力蛋糕', emoji: '🎂', category: 'food' },
  { id: 'f2', name: '草莓冰淇淋', emoji: '🍦', category: 'food' },
  { id: 'f3', name: '珍珠奶茶', emoji: '🧋', category: 'food' },
  { id: 'f4', name: '烤肉串', emoji: '🍢', category: 'food' },
  { id: 'f5', name: '披萨', emoji: '🍕', category: 'food' },
  { id: 'f6', name: '汉堡', emoji: '🍔', category: 'food' },
  { id: 'f7', name: '寿司', emoji: '🍣', category: 'food' },
  { id: 'f8', name: '拉面', emoji: '🍜', category: 'food' },
  { id: 'f9', name: '炸鸡', emoji: '🍗', category: 'food' },
  { id: 'f10', name: '苹果', emoji: '🍎', category: 'food' },
  { id: 'f11', name: '葡萄', emoji: '🍇', category: 'food' },
  { id: 'f12', name: '西瓜', emoji: '🍉', category: 'food' },
  { id: 'f13', name: '咖啡', emoji: '☕', category: 'food' },
  { id: 'f14', name: '牛奶', emoji: '🥛', category: 'food' },
  { id: 'f15', name: '饼干', emoji: '🍪', category: 'food' },
  { id: 'f16', name: '糖果', emoji: '🍬', category: 'food' }
];

const dailyItems = [
  { id: 'd1', name: '手机', emoji: '📱', category: 'daily' },
  { id: 'd2', name: '钥匙', emoji: '🔑', category: 'daily' },
  { id: 'd3', name: '眼镜', emoji: '👓', category: 'daily' },
  { id: 'd4', name: '手表', emoji: '⌚', category: 'daily' },
  { id: 'd5', name: '雨伞', emoji: '☂️', category: 'daily' },
  { id: 'd6', name: '钱包', emoji: '👛', category: 'daily' },
  { id: 'd7', name: '口红', emoji: '💄', category: 'daily' },
  { id: 'd8', name: '香水', emoji: '🧴', category: 'daily' },
  { id: 'd9', name: '书本', emoji: '📚', category: 'daily' },
  { id: 'd10', name: '笔', emoji: '🖊️', category: 'daily' },
  { id: 'd11', name: '耳机', emoji: '🎧', category: 'daily' },
  { id: 'd12', name: '相机', emoji: '📷', category: 'daily' },
  { id: 'd13', name: '剪刀', emoji: '✂️', category: 'daily' },
  { id: 'd14', name: '胶带', emoji: '📏', category: 'daily' },
  { id: 'd15', name: '信封', emoji: '✉️', category: 'daily' },
  { id: 'd16', name: '礼物盒', emoji: '🎁', category: 'daily' }
];

function getRandomItems(count, includeFood = true, includeDaily = true) {
  let pool = [];
  if (includeFood) pool = pool.concat(foodItems);
  if (includeDaily) pool = pool.concat(dailyItems);
  
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

function getItemById(id) {
  const allItems = [...foodItems, ...dailyItems];
  return allItems.find(item => item.id === id);
}

module.exports = {
  foodItems,
  dailyItems,
  getRandomItems,
  getItemById
};
