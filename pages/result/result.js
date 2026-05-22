const storage = require('../../utils/storage.js');
const util = require('../../utils/util.js');

Page({
  data: {
    gameResult: null,
    gameDuration: '',
    showPreview: false,
    shareImagePath: ''
  },

  onLoad: function() {
    const gameResult = wx.getStorageSync('gameResult');
    if (!gameResult) {
      wx.showToast({
        title: '没有找到对战记录',
        icon: 'none'
      });
      return;
    }

    const duration = Math.floor(3 + Math.random() * 2);
    const gameDuration = `${duration}分${Math.floor(Math.random() * 60)}秒`;

    this.setData({
      gameResult,
      gameDuration
    });
  },

  generateShareImage: function() {
    this.setData({ showPreview: true });
    
    wx.showLoading({
      title: '生成图片中...',
      mask: true
    });

    setTimeout(() => {
      this.drawShareCanvas();
    }, 100);
  },

  drawShareCanvas: function() {
    const ctx = wx.createCanvasContext('shareCanvas');
    const { gameResult, gameDuration } = this.data;
    const isWinner = gameResult.isWinner;

    ctx.setFillStyle('#6a1b9a');
    ctx.fillRect(0, 0, 300, 400);

    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, '#4a148c');
    gradient.addColorStop(0.5, '#7b1fa2');
    gradient.addColorStop(1, '#9c27b0');
    ctx.setFillStyle(gradient);
    ctx.fillRect(0, 0, 300, 400);

    ctx.setFillStyle('#ffffff');
    ctx.setFontSize(24);
    ctx.setTextAlign('center');
    ctx.fillText('🧙‍♀️ 女巫的毒药', 150, 40);

    ctx.setFillStyle(isWinner ? '#ffd700' : '#ff6b6b');
    ctx.setFontSize(32);
    ctx.fillText(isWinner ? '🏆 胜利！' : '💀 中毒', 150, 85);

    ctx.setFillStyle('#ffffff');
    ctx.setFontSize(14);
    ctx.fillText('————  VS  ————', 150, 120);

    ctx.setTextAlign('left');
    ctx.setFontSize(14);
    ctx.setFillStyle('#ffffff');
    ctx.fillText(isWinner ? '👑 获胜者' : '💀 中毒者', 30, 155);
    ctx.setFontSize(16);
    ctx.setFillStyle(isWinner ? '#ffd700' : '#ff6b6b');
    ctx.fillText(isWinner ? gameResult.winnerName : gameResult.loserName, 30, 180);

    ctx.setTextAlign('right');
    ctx.setFontSize(14);
    ctx.setFillStyle('#ffffff');
    ctx.fillText(isWinner ? '💀 中毒者' : '👑 获胜者', 270, 155);
    ctx.setFontSize(16);
    ctx.setFillStyle(isWinner ? '#ff6b6b' : '#ffd700');
    ctx.fillText(isWinner ? gameResult.loserName : gameResult.winnerName, 270, 180);

    ctx.setTextAlign('center');
    ctx.setFillStyle('rgba(255, 255, 255, 0.1)');
    ctx.fillRect(20, 200, 260, 60);

    ctx.setFillStyle('#ffffff');
    ctx.setFontSize(12);
    ctx.fillText(`对战轮数: ${gameResult.rounds}轮  |  时长: ${gameDuration}`, 150, 225);
    ctx.fillText(`挑战好友，一起来玩！`, 150, 245);

    if (gameResult.poisonItems && gameResult.poisonItems.length > 0) {
      ctx.setFillStyle('rgba(255, 107, 107, 0.2)');
      ctx.fillRect(20, 270, 260, 50);
      
      ctx.setFillStyle('#ffffff');
      ctx.setFontSize(12);
      ctx.fillText('💊 毒药揭晓', 150, 290);
      
      const poisonText = gameResult.poisonItems.map(p => `${p.playerName}: ${p.emoji}${p.name}`).join('  ');
      ctx.setFontSize(10);
      ctx.fillText(poisonText.substring(0, 30) + '...', 150, 310);
    }

    ctx.setFillStyle('rgba(255, 255, 255, 0.95)');
    ctx.fillRect(110, 330, 80, 60);
    
    ctx.setFillStyle('#6a1b9a');
    ctx.setFontSize(20);
    ctx.fillText('📱', 150, 355);
    ctx.setFontSize(10);
    ctx.fillText('小程序码', 150, 375);

    ctx.setFillStyle('rgba(255, 255, 255, 0.6)');
    ctx.setFontSize(10);
    ctx.fillText('长按识别  开始游戏', 150, 395);

    ctx.draw(false, () => {
      wx.hideLoading();
      wx.showToast({
        title: '图片生成成功',
        icon: 'success'
      });
    });
  },

  saveImage: function() {
    wx.showLoading({
      title: '保存中...',
      mask: true
    });

    wx.canvasToTempFilePath({
      canvasId: 'shareCanvas',
      success: (res) => {
        wx.saveImageToPhotosAlbum({
          filePath: res.tempFilePath,
          success: () => {
            wx.hideLoading();
            wx.showToast({
              title: '图片已保存',
              icon: 'success'
            });
          },
          fail: (err) => {
            wx.hideLoading();
            if (err.errMsg.includes('auth deny')) {
              wx.showModal({
                title: '需要授权',
                content: '需要您授权保存图片到相册',
                success: (modalRes) => {
                  if (modalRes.confirm) {
                    wx.openSetting();
                  }
                }
              });
            } else {
              wx.showToast({
                title: '保存失败',
                icon: 'none'
              });
            }
          }
        });
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({
          title: '生成图片失败',
          icon: 'none'
        });
      }
    });
  },

  closePreview: function() {
    this.setData({ showPreview: false });
  },

  playAgain: function() {
    wx.navigateBack({
      delta: 2,
      fail: () => {
        wx.reLaunch({
          url: '/pages/index/index'
        });
      }
    });
  },

  backToHome: function() {
    wx.reLaunch({
      url: '/pages/index/index'
    });
  },

  onShareAppMessage: function() {
    const { gameResult } = this.data;
    const isWinner = gameResult && gameResult.isWinner;
    
    return {
      title: isWinner 
        ? `我在「女巫的毒药」中${gameResult.rounds}轮击败了${gameResult.loserName}！` 
        : `我在「女巫的毒药」中了${gameResult.winnerName}的毒，快来替我报仇！`,
      path: '/pages/index/index',
      imageUrl: this.data.shareImagePath || ''
    };
  },

  onShareTimeline: function() {
    const { gameResult } = this.data;
    const isWinner = gameResult && gameResult.isWinner;
    
    return {
      title: isWinner 
        ? `我在「女巫的毒药」中获胜了！` 
        : `「女巫的毒药」太好玩了！`,
      query: ''
    };
  }
});
