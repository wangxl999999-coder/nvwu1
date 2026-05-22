const punishments = require('../../utils/punishments.js');

Page({
  data: {
    gameResult: null,
    activeType: 'performance',
    activeTypeName: '表演类',
    currentPunishment: null,
    enabledTypes: {
      performance: true,
      truth: true,
      physical: false
    },
    typeList: []
  },

  onLoad: function() {
    const gameResult = wx.getStorageSync('gameResult');
    const punishmentTypes = gameResult && gameResult.punishmentTypes ? gameResult.punishmentTypes : {
      performance: true,
      truth: true,
      physical: false
    };
    
    const activeType = this.getFirstEnabledType(punishmentTypes);
    
    this.setData({
      gameResult,
      enabledTypes: punishmentTypes,
      activeType
    });

    this.loadTypeList(activeType);
    this.rollPunishment();
  },

  getFirstEnabledType: function(types) {
    if (types.performance) return 'performance';
    if (types.truth) return 'truth';
    if (types.physical) return 'physical';
    return 'performance';
  },

  getTypeName: function(type) {
    const names = {
      performance: '表演类',
      truth: '真心话',
      physical: '实物类'
    };
    return names[type] || '';
  },

  loadTypeList: function(type) {
    let list = [];
    switch (type) {
      case 'performance':
        list = punishments.performancePunishments;
        break;
      case 'truth':
        list = punishments.truthPunishments;
        break;
      case 'physical':
        list = punishments.physicalPunishments;
        break;
    }
    this.setData({
      typeList: list,
      activeTypeName: this.getTypeName(type)
    });
  },

  switchType: function(e) {
    const type = e.currentTarget.dataset.type;
    if (!this.data.enabledTypes[type]) {
      wx.showToast({
        title: '该类型未开启',
        icon: 'none'
      });
      return;
    }
    
    this.setData({ activeType: type });
    this.loadTypeList(type);
    this.rollPunishment();
  },

  rollPunishment: function() {
    const enabledTypes = this.data.enabledTypes;
    const types = [];
    if (enabledTypes.performance) types.push('performance');
    if (enabledTypes.truth) types.push('truth');
    if (enabledTypes.physical) types.push('physical');
    
    const randomType = this.data.activeType;
    const punishment = punishments.getRandomPunishment([randomType]);
    
    this.setData({
      currentPunishment: punishment,
      activeType: randomType,
      activeTypeName: this.getTypeName(randomType)
    });

    wx.vibrateShort({
      type: 'medium'
    });
  },

  rerollPunishment: function() {
    this.rollPunishment();
  },

  selectPunishment: function(e) {
    const id = e.currentTarget.dataset.id;
    const punishment = punishments.getPunishmentById(id);
    if (punishment) {
      this.setData({ currentPunishment: punishment });
    }
  },

  acceptPunishment: function() {
    if (!this.data.currentPunishment) return;

    wx.showModal({
      title: '确认接受',
      content: `确定接受「${this.data.currentPunishment.name}」惩罚吗？`,
      success: (res) => {
        if (res.confirm) {
          const gameResult = this.data.gameResult;
          gameResult.punishment = this.data.currentPunishment;
          wx.setStorageSync('gameResult', gameResult);

          wx.showToast({
            title: '惩罚已确认！',
            icon: 'success'
          });

          setTimeout(() => {
            this.goResult();
          }, 1000);
        }
      }
    });
  },

  skipPunishment: function() {
    wx.showModal({
      title: '跳过惩罚',
      content: '确定要跳过惩罚环节吗？',
      success: (res) => {
        if (res.confirm) {
          this.goResult();
        }
      }
    });
  },

  goResult: function() {
    wx.navigateTo({
      url: '/pages/result/result'
    });
  },

  onShareAppMessage: function() {
    const isWinner = this.data.gameResult && this.data.gameResult.isWinner;
    return {
      title: isWinner 
        ? '我在「女巫的毒药」中获胜了！快来挑战我吧！' 
        : '我在「女巫的毒药」中了毒，快来替我报仇！',
      path: '/pages/index/index'
    };
  }
});
