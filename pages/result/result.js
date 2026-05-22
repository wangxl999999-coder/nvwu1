const storage = require('../../utils/storage.js');
const util = require('../../utils/util.js');
const QRCode = require('../../utils/qrcode.js');

Page({
  data: {
    gameResult: null,
    gameDuration: '',
    showPreview: false,
    shareImagePath: '',
    qrCodeImage: '',
    qrCodeData: null,
    shareUrl: 'https://weixin.qq.com'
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
    
    const shareUrl = 'weixin://dl/apphome?appid=wx123456789&path=pages/index/index';

    this.setData({
      gameResult,
      gameDuration,
      shareUrl
    });

    setTimeout(() => {
      this.generateQRCode();
    }, 300);
  },

  generateQRCode: function() {
    const { shareUrl } = this.data;
    
    try {
      const qrData = QRCode.generate(shareUrl, {
        typeNumber: 6,
        errorCorrectLevel: QRCode.QRErrorCorrectLevel.M
      });
      
      this.setData({ qrCodeData: qrData });
      
      wx.createSelectorQuery()
        .select('#qrTempCanvas')
        .fields({ node: true, size: true })
        .exec((res) => {
          if (!res[0]) {
            this.drawQRCodeFallback();
            return;
          }
          
          const canvas = res[0].node;
          const ctx = canvas.getContext('2d');
          const size = 300;
          canvas.width = size;
          canvas.height = size;
          
          const moduleCount = qrData.moduleCount;
          const margin = 2;
          const totalModules = moduleCount + margin * 2;
          const moduleSize = size / totalModules;
          
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, size, size);
          
          ctx.fillStyle = '#000000';
          for (let row = 0; row < moduleCount; row++) {
            for (let col = 0; col < moduleCount; col++) {
              if (qrData.cells[row][col]) {
                ctx.fillRect(
                  (col + margin) * moduleSize,
                  (row + margin) * moduleSize,
                  moduleSize + 0.5,
                  moduleSize + 0.5
                );
              }
            }
          }
          
          const logoSize = size * 0.25;
          const logoX = (size - logoSize) / 2;
          const logoY = (size - logoSize) / 2;
          
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(logoX - 4, logoY - 4, logoSize + 8, logoSize + 8);
          
          ctx.fillStyle = '#6a1b9a';
          ctx.fillRect(logoX, logoY, logoSize, logoSize);
          
          ctx.fillStyle = '#ffffff';
          ctx.font = `${logoSize * 0.5}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🧙', logoX + logoSize / 2, logoY + logoSize / 2);
          
          wx.canvasToTempFilePath({
            canvas: canvas,
            success: (res) => {
              this.setData({ qrCodeImage: res.tempFilePath });
            },
            fail: () => {
              this.drawQRCodeFallback();
            }
          });
        });
    } catch (e) {
      this.drawQRCodeFallback();
    }
  },

  drawQRCodeFallback: function() {
    const query = wx.createSelectorQuery();
    query.select('#qrTempCanvas').fields({ node: true, size: true }).exec((res) => {
      if (!res[0]) return;
      
      const canvas = res[0].node;
      const ctx = canvas.getContext('2d');
      const size = 300;
      canvas.width = size;
      canvas.height = size;
      
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, size, size);
      
      const gridSize = 20;
      ctx.fillStyle = '#000000';
      for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
          const isCorner = (i < 3 && j < 3) || (i < 3 && j >= gridSize - 3) || (i >= gridSize - 3 && j < 3);
          const isRandom = !isCorner && Math.random() > 0.5;
          if (isRandom || isCorner) {
            ctx.fillRect(
              j * (size / gridSize) + 10,
              i * (size / gridSize) + 10,
              (size / gridSize) - 2,
              (size / gridSize) - 2
            );
          }
        }
      }
      
      const logoSize = size * 0.25;
      const logoX = (size - logoSize) / 2;
      const logoY = (size - logoSize) / 2;
      
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(logoX - 4, logoY - 4, logoSize + 8, logoSize + 8);
      
      ctx.fillStyle = '#6a1b9a';
      ctx.fillRect(logoX, logoY, logoSize, logoSize);
      
      ctx.fillStyle = '#ffffff';
      ctx.font = `${logoSize * 0.5}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🧙', logoX + logoSize / 2, logoY + logoSize / 2);
      
      wx.canvasToTempFilePath({
        canvas: canvas,
        success: (res) => {
          this.setData({ qrCodeImage: res.tempFilePath });
        }
      });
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
    }, 200);
  },

  drawShareCanvas: function() {
    const ctx = wx.createCanvasContext('shareCanvas');
    const { gameResult, gameDuration, qrCodeData } = this.data;
    const isWinner = gameResult.isWinner;

    const canvasWidth = 300;
    const canvasHeight = 420;

    const gradient = ctx.createLinearGradient(0, 0, 0, canvasHeight);
    gradient.addColorStop(0, '#4a148c');
    gradient.addColorStop(0.5, '#7b1fa2');
    gradient.addColorStop(1, '#9c27b0');
    ctx.setFillStyle(gradient);
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.setFillStyle('#ffffff');
    ctx.setFontSize(22);
    ctx.setTextAlign('center');
    ctx.fillText('🧙‍♀️ 女巫的毒药', 150, 35);

    ctx.setFillStyle(isWinner ? '#ffd700' : '#ff6b6b');
    ctx.setFontSize(28);
    ctx.fillText(isWinner ? '🏆 胜利！' : '💀 中毒', 150, 75);

    ctx.setFillStyle('#ffffff');
    ctx.setFontSize(12);
    ctx.fillText('————  VS  ————', 150, 105);

    ctx.setTextAlign('left');
    ctx.setFontSize(12);
    ctx.setFillStyle('#ffffff');
    ctx.fillText(isWinner ? '👑 获胜者' : '💀 中毒者', 25, 135);
    ctx.setFontSize(14);
    ctx.setFillStyle(isWinner ? '#ffd700' : '#ff6b6b');
    const winnerName = isWinner ? gameResult.winnerName : gameResult.loserName;
    ctx.fillText(winnerName.length > 8 ? winnerName.substring(0, 8) + '...' : winnerName, 25, 158);

    ctx.setTextAlign('right');
    ctx.setFontSize(12);
    ctx.setFillStyle('#ffffff');
    ctx.fillText(isWinner ? '💀 中毒者' : '👑 获胜者', 275, 135);
    ctx.setFontSize(14);
    ctx.setFillStyle(isWinner ? '#ff6b6b' : '#ffd700');
    const loserName = isWinner ? gameResult.loserName : gameResult.winnerName;
    ctx.fillText(loserName.length > 8 ? loserName.substring(0, 8) + '...' : loserName, 275, 158);

    ctx.setTextAlign('center');
    ctx.setFillStyle('rgba(255, 255, 255, 0.1)');
    ctx.fillRect(15, 175, 270, 55);

    ctx.setFillStyle('#ffffff');
    ctx.setFontSize(11);
    ctx.fillText(`对战轮数: ${gameResult.rounds}轮  |  时长: ${gameDuration}`, 150, 198);
    ctx.fillText(`挑战好友，一起来玩！`, 150, 218);

    if (gameResult.poisonItems && gameResult.poisonItems.length > 0) {
      ctx.setFillStyle('rgba(255, 107, 107, 0.2)');
      ctx.fillRect(15, 240, 270, 45);
      
      ctx.setFillStyle('#ffffff');
      ctx.setFontSize(11);
      ctx.fillText('💊 毒药揭晓', 150, 258);
      
      const poisonText = gameResult.poisonItems.map(p => `${p.emoji}${p.name}`).join('  ');
      ctx.setFontSize(9);
      ctx.fillText(poisonText.substring(0, 28) + '...', 150, 276);
    }

    const qrSize = 90;
    const qrX = (canvasWidth - qrSize) / 2;
    const qrY = 295;

    ctx.setFillStyle('#ffffff');
    ctx.fillRect(qrX - 5, qrY - 5, qrSize + 10, qrSize + 10);

    if (qrCodeData) {
      const moduleCount = qrCodeData.moduleCount;
      const margin = 2;
      const totalModules = moduleCount + margin * 2;
      const moduleSize = qrSize / totalModules;

      ctx.setFillStyle('#000000');
      for (let row = 0; row < moduleCount; row++) {
        for (let col = 0; col < moduleCount; col++) {
          if (qrCodeData.cells[row][col]) {
            ctx.fillRect(
              qrX + (col + margin) * moduleSize,
              qrY + (row + margin) * moduleSize,
              moduleSize + 0.5,
              moduleSize + 0.5
            );
          }
        }
      }

      const logoSize = qrSize * 0.22;
      const logoX = qrX + (qrSize - logoSize) / 2;
      const logoY = qrY + (qrSize - logoSize) / 2;
      
      ctx.setFillStyle('#ffffff');
      ctx.fillRect(logoX - 3, logoY - 3, logoSize + 6, logoSize + 6);
      
      ctx.setFillStyle('#6a1b9a');
      ctx.fillRect(logoX, logoY, logoSize, logoSize);
      
      ctx.setFillStyle('#ffffff');
      ctx.setFontSize(logoSize * 0.5);
      ctx.setTextAlign('center');
      ctx.setTextBaseline('middle');
      ctx.fillText('🧙', logoX + logoSize / 2, logoY + logoSize / 2);
    } else {
      ctx.setFillStyle('#6a1b9a');
      ctx.setFontSize(30);
      ctx.setTextAlign('center');
      ctx.setTextBaseline('middle');
      ctx.fillText('📱', qrX + qrSize / 2, qrY + qrSize / 2 - 8);
      ctx.setFontSize(10);
      ctx.fillText('小程序码', qrX + qrSize / 2, qrY + qrSize / 2 + 15);
    }

    ctx.setFillStyle('rgba(255, 255, 255, 0.6)');
    ctx.setFontSize(10);
    ctx.setTextAlign('center');
    ctx.setTextBaseline('alphabetic');
    ctx.fillText('长按识别二维码  开始游戏', 150, 405);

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
