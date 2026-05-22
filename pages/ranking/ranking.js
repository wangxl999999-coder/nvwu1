const storage = require('../../utils/storage.js');

Page({
  data: {
    rankingList: [],
    myRanking: null
  },

  onLoad: function() {
    this.loadRanking();
  },

  onShow: function() {
    this.loadRanking();
  },

  loadRanking: function() {
    wx.showLoading({
      title: '加载中...',
      mask: true
    });

    setTimeout(() => {
      const rankingList = storage.getRankingList();
      const userInfo = storage.getUserInfo();
      
      let myRanking = null;
      const myRankInList = rankingList.find(r => r.isCurrentUser);
      
      if (myRankInList) {
        myRanking = { ...myRankInList };
      } else if (userInfo) {
        myRanking = {
          rank: rankingList.length + 1,
          nickname: userInfo.nickname,
          avatar: userInfo.avatar,
          weekGames: userInfo.weekGames,
          weekWins: userInfo.weekWins,
          winRate: userInfo.weekGames > 0 ? Math.round((userInfo.weekWins / userInfo.weekGames) * 100) : 0
        };
      }

      this.setData({
        rankingList,
        myRanking
      });

      wx.hideLoading();
    }, 500);
  },

  viewPlayer: function(e) {
    const player = e.currentTarget.dataset.player;
    if (player) {
      const winRate = player.winRate || 0;
      const totalGames = player.weekGames || 0;
      const wins = player.weekWins || 0;
      
      wx.showModal({
        title: player.nickname,
        content: `胜率：${winRate}%\n胜场：${wins}\n场次：${totalGames}`,
        showCancel: false,
        confirmText: '知道了'
      });
    }
  },

  refreshRanking: function() {
    this.loadRanking();
    wx.showToast({
      title: '刷新成功',
      icon: 'success'
    });
  },

  onShareAppMessage: function() {
    return {
      title: '「女巫的毒药」排行榜，来看看你排第几！',
      path: '/pages/index/index'
    };
  },

  onPullDownRefresh: function() {
    this.loadRanking();
    wx.stopPullDownRefresh();
  }
});
