function getUserInfo() {
  return wx.getStorageSync('userInfo');
}

function setUserInfo(userInfo) {
  wx.setStorageSync('userInfo', userInfo);
}

function updateUserStats(isWin) {
  const userInfo = getUserInfo();
  if (userInfo) {
    userInfo.totalGames++;
    userInfo.weekGames++;
    if (isWin) {
      userInfo.wins++;
      userInfo.weekWins++;
    }
    setUserInfo(userInfo);
  }
  return userInfo;
}

function getGameRecords() {
  return wx.getStorageSync('gameRecords') || [];
}

function addGameRecord(record) {
  const records = getGameRecords();
  records.unshift({
    ...record,
    id: 'record_' + Date.now(),
    timestamp: Date.now()
  });
  if (records.length > 100) {
    records.pop();
  }
  wx.setStorageSync('gameRecords', records);
}

function getRankingList() {
  const userInfo = getUserInfo();
  const mockUsers = [
    { id: 'u1', nickname: '魔法少女', avatar: '', weekGames: 25, weekWins: 18, winRate: 72 },
    { id: 'u2', nickname: '暗夜精灵', avatar: '', weekGames: 32, weekWins: 22, winRate: 69 },
    { id: 'u3', nickname: '毒液战士', avatar: '', weekGames: 28, weekWins: 18, winRate: 64 },
    { id: 'u4', nickname: '神秘巫师', avatar: '', weekGames: 40, weekWins: 24, winRate: 60 },
    { id: 'u5', nickname: '毒舌女王', avatar: '', weekGames: 35, weekWins: 20, winRate: 57 },
    { id: 'u6', nickname: '魔药大师', avatar: '', weekGames: 22, weekWins: 12, winRate: 55 },
    { id: 'u7', nickname: '黑暗骑士', avatar: '', weekGames: 30, weekWins: 15, winRate: 50 },
    { id: 'u8', nickname: '精灵猎手', avatar: '', weekGames: 26, weekWins: 12, winRate: 46 },
    { id: 'u9', nickname: '毒药新手', avatar: '', weekGames: 15, weekWins: 6, winRate: 40 },
    { id: 'u10', nickname: '倒霉蛋', avatar: '', weekGames: 20, weekWins: 5, winRate: 25 }
  ];

  const currentUserRank = {
    id: userInfo.id,
    nickname: userInfo.nickname,
    avatar: userInfo.avatar,
    weekGames: userInfo.weekGames,
    weekWins: userInfo.weekWins,
    winRate: userInfo.weekGames > 0 ? Math.round((userInfo.weekWins / userInfo.weekGames) * 100) : 0,
    isCurrentUser: true
  };

  let rankingList = [...mockUsers, currentUserRank];
  rankingList.sort((a, b) => b.winRate - a.winRate || b.weekWins - a.weekWins);
  
  rankingList = rankingList.slice(0, 10);
  
  rankingList.forEach((user, index) => {
    user.rank = index + 1;
  });

  return rankingList;
}

module.exports = {
  getUserInfo,
  setUserInfo,
  updateUserStats,
  getGameRecords,
  addGameRecord,
  getRankingList
};
