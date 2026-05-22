const storage = require('../../utils/storage.js');
const util = require('../../utils/util.js');

Page({
  data: {
    userInfo: null,
    weekWinRate: 0,
    showRoomModal: false,
    showJoinModal: false,
    showRulesModal: false,
    showMatching: false,
    playerCount: 2,
    punishmentTypes: {
      performance: true,
      truth: true,
      physical: false
    },
    itemTypes: {
      food: true,
      daily: true
    },
    roomInput: ''
  },

  onLoad: function() {
    this.loadUserInfo();
  },

  onShow: function() {
    this.loadUserInfo();
  },

  loadUserInfo: function() {
    const userInfo = storage.getUserInfo();
    const weekWinRate = userInfo && userInfo.weekGames > 0 
      ? Math.round((userInfo.weekWins / userInfo.weekGames) * 100) 
      : 0;
    this.setData({
      userInfo,
      weekWinRate
    });
  },

  createRoom: function() {
    this.setData({ showRoomModal: true });
  },

  closeRoomModal: function() {
    this.setData({ showRoomModal: false });
  },

  setPlayerCount: function(e) {
    const count = parseInt(e.currentTarget.dataset.count);
    this.setData({ playerCount: count });
  },

  togglePunishmentType: function(e) {
    const type = e.currentTarget.dataset.type;
    const punishmentTypes = { ...this.data.punishmentTypes };
    punishmentTypes[type] = !punishmentTypes[type];
    
    const hasActive = Object.values(punishmentTypes).some(v => v);
    if (!hasActive) {
      wx.showToast({
        title: '至少选择一种惩罚类型',
        icon: 'none'
      });
      return;
    }
    
    this.setData({ punishmentTypes });
  },

  toggleItemType: function(e) {
    const type = e.currentTarget.dataset.type;
    const itemTypes = { ...this.data.itemTypes };
    itemTypes[type] = !itemTypes[type];
    
    const hasActive = Object.values(itemTypes).some(v => v);
    if (!hasActive) {
      wx.showToast({
        title: '至少选择一种道具类型',
        icon: 'none'
      });
      return;
    }
    
    this.setData({ itemTypes });
  },

  confirmCreateRoom: function() {
    const roomId = util.generateRoomId();
    const gameConfig = {
      roomId,
      playerCount: this.data.playerCount,
      punishmentTypes: this.data.punishmentTypes,
      itemTypes: this.data.itemTypes,
      isHost: true
    };
    
    wx.setStorageSync('gameConfig', gameConfig);
    this.setData({ showRoomModal: false });
    
    wx.navigateTo({
      url: `/pages/game/game?roomId=${roomId}`
    });
  },

  joinRoom: function() {
    this.setData({ 
      showJoinModal: true,
      roomInput: ''
    });
  },

  closeJoinModal: function() {
    this.setData({ showJoinModal: false });
  },

  onRoomInput: function(e) {
    this.setData({ roomInput: e.detail.value.toUpperCase() });
  },

  confirmJoinRoom: function() {
    const roomId = this.data.roomInput.trim();
    if (!roomId || roomId.length !== 6) {
      wx.showToast({
        title: '请输入正确的房间号',
        icon: 'none'
      });
      return;
    }

    const gameConfig = {
      roomId,
      playerCount: 2,
      punishmentTypes: {
        performance: true,
        truth: true,
        physical: false
      },
      itemTypes: {
        food: true,
        daily: true
      },
      isHost: false
    };
    
    wx.setStorageSync('gameConfig', gameConfig);
    this.setData({ showJoinModal: false });
    
    wx.navigateTo({
      url: `/pages/game/game?roomId=${roomId}`
    });
  },

  quickMatch: function() {
    this.setData({ showMatching: true });
    
    setTimeout(() => {
      if (this.data.showMatching) {
        const roomId = util.generateRoomId();
        const gameConfig = {
          roomId,
          playerCount: 2,
          punishmentTypes: {
            performance: true,
            truth: true,
            physical: false
          },
          itemTypes: {
            food: true,
            daily: true
          },
          isHost: true,
          quickMatch: true
        };
        
        wx.setStorageSync('gameConfig', gameConfig);
        this.setData({ showMatching: false });
        
        wx.navigateTo({
          url: `/pages/game/game?roomId=${roomId}&quickMatch=1`
        });
      }
    }, 1500);
  },

  cancelMatching: function() {
    this.setData({ showMatching: false });
  },

  goRanking: function() {
    wx.navigateTo({
      url: '/pages/ranking/ranking'
    });
  },

  showRules: function() {
    this.setData({ showRulesModal: true });
  },

  closeRulesModal: function() {
    this.setData({ showRulesModal: false });
  },

  onShareAppMessage: function() {
    return {
      title: '女巫的毒药 - 超好玩的聚会小游戏',
      path: '/pages/index/index'
    };
  }
});
