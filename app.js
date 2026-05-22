App({
  onLaunch: function () {
    const userInfo = wx.getStorageSync('userInfo');
    if (!userInfo) {
      const newUser = {
        id: 'user_' + Date.now(),
        nickname: '神秘玩家' + Math.floor(Math.random() * 1000),
        avatar: '',
        totalGames: 0,
        wins: 0,
        weekGames: 0,
        weekWins: 0,
        lastWeekReset: this.getWeekStart()
      };
      wx.setStorageSync('userInfo', newUser);
    } else {
      if (userInfo.lastWeekReset !== this.getWeekStart()) {
        userInfo.weekGames = 0;
        userInfo.weekWins = 0;
        userInfo.lastWeekReset = this.getWeekStart();
        wx.setStorageSync('userInfo', userInfo);
      }
    }

    const gameRecords = wx.getStorageSync('gameRecords');
    if (!gameRecords) {
      wx.setStorageSync('gameRecords', []);
    }
  },

  getWeekStart: function() {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(now.setDate(diff));
    monday.setHours(0, 0, 0, 0);
    return monday.getTime();
  },

  globalData: {
    currentGame: null,
    roomId: null
  }
});
