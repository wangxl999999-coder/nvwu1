const performancePunishments = [
  { id: 'p1', type: 'performance', name: '学猫叫', description: '学三声猫叫，要可爱哦~', emoji: '🐱' },
  { id: 'p2', type: 'performance', name: '跳舞', description: '跳一段10秒的舞蹈', emoji: '💃' },
  { id: 'p3', type: 'performance', name: '唱歌', description: '唱一首歌的副歌部分', emoji: '🎤' },
  { id: 'p4', type: 'performance', name: '学狗叫', description: '学三声狗叫，要威武~', emoji: '🐶' },
  { id: 'p5', type: 'performance', name: '模仿表情包', description: '模仿一个表情包坚持5秒', emoji: '😜' },
  { id: 'p6', type: 'performance', name: '说情话', description: '对在场的人说一句土味情话', emoji: '💕' },
  { id: 'p7', type: 'performance', name: '摆造型', description: '摆三个不同的pose拍照', emoji: '📸' },
  { id: 'p8', type: 'performance', name: '学鸭子走', description: '学鸭子走3步', emoji: '🦆' }
];

const truthPunishments = [
  { id: 't1', type: 'truth', name: '真心话1', description: '你最近一次撒谎是在什么时候？', emoji: '🤥' },
  { id: 't2', type: 'truth', name: '真心话2', description: '你最想拥有的超能力是什么？', emoji: '🦸' },
  { id: 't3', type: 'truth', name: '真心话3', description: '你做过最尴尬的事情是什么？', emoji: '😳' },
  { id: 't4', type: 'truth', name: '真心话4', description: '你的初吻是在什么时候？', emoji: '💋' },
  { id: 't5', type: 'truth', name: '真心话5', description: '如果可以回到过去，你最想回到哪一天？', emoji: '⏳' },
  { id: 't6', type: 'truth', name: '真心话6', description: '你现在最想和谁说话？', emoji: '📞' },
  { id: 't7', type: 'truth', name: '真心话7', description: '你手机里最舍不得删的一张照片是什么？', emoji: '📱' },
  { id: 't8', type: 'truth', name: '真心话8', description: '你认为自己最大的优点和缺点是什么？', emoji: '✨' },
  { id: 't9', type: 'truth', name: '真心话9', description: '最近一次哭是因为什么？', emoji: '😢' },
  { id: 't10', type: 'truth', name: '真心话10', description: '你暗恋过多少人？', emoji: '😍' }
];

const physicalPunishments = [
  { id: 'ph1', type: 'physical', name: '发红包', description: '在群里发一个5元红包', emoji: '🧧' },
  { id: 'ph2', type: 'physical', name: '请喝奶茶', description: '请赢的人喝一杯奶茶', emoji: '🧋' },
  { id: 'ph3', type: 'physical', name: '请吃饭', description: '下次聚会请大家吃饭', emoji: '🍽️' },
  { id: 'ph4', type: 'physical', name: '洗一周碗', description: '承担家里一周的洗碗任务', emoji: '🍽️' },
  { id: 'ph5', type: 'physical', name: '跑腿', description: '帮大家取一次外卖', emoji: '🏃' },
  { id: 'ph6', type: 'physical', name: '买零食', description: '给大家买一次零食', emoji: '🍿' }
];

function getRandomPunishment(types = ['performance', 'truth', 'physical']) {
  let pool = [];
  if (types.includes('performance')) pool = pool.concat(performancePunishments);
  if (types.includes('truth')) pool = pool.concat(truthPunishments);
  if (types.includes('physical')) pool = pool.concat(physicalPunishments);
  
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex];
}

function getPunishmentById(id) {
  const all = [...performancePunishments, ...truthPunishments, ...physicalPunishments];
  return all.find(p => p.id === id);
}

module.exports = {
  performancePunishments,
  truthPunishments,
  physicalPunishments,
  getRandomPunishment,
  getPunishmentById
};
