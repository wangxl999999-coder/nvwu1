const items = require('../../utils/items.js');
const storage = require('../../utils/storage.js');
const util = require('../../utils/util.js');
const app = getApp();

Page({
  data: {
    roomId: '',
    playerCount: 2,
    isHost: false,
    quickMatch: false,
    gamePhase: 'waiting',
    players: [],
    currentPlayerIndex: 0,
    myPlayerIndex: 0,
    isMyTurn: false,
    myItems: [],
    publicItems: [],
    selectedPoisonId: '',
    allPoisonSet: false,
    round: 1,
    selectedItems: [],
    isWinner: false,
    winnerName: '',
    loserName: '',
    poisonItems: [],
    gameConfig: null
  },

  onLoad: function(options) {
    const roomId = options.roomId || '';
    const quickMatch = options.quickMatch === '1';
    const gameConfig = wx.getStorageSync('gameConfig') || {};
    
    const userInfo = storage.getUserInfo();
    const players = [{
      id: userInfo.id,
      nickname: userInfo.nickname,
      avatar: '',
      poisonSet: false,
      poisonId: '',
      isDead: false
    }];

    this.setData({
      roomId,
      quickMatch,
      playerCount: gameConfig.playerCount || 2,
      isHost: gameConfig.isHost !== false,
      gameConfig,
      players,
      myPlayerIndex: 0
    });

    app.globalData.roomId = roomId;

    if (quickMatch) {
      setTimeout(() => {
        this.simulateJoin();
      }, 1000);
    }
  },

  copyRoomId: function() {
    wx.setClipboardData({
      data: this.data.roomId,
      success: () => {
        wx.showToast({
          title: '房间号已复制',
          icon: 'success'
        });
      }
    });
  },

  simulateJoin: function() {
    const players = [...this.data.players];
    if (players.length >= this.data.playerCount) {
      wx.showToast({
        title: '房间已满',
        icon: 'none'
      });
      return;
    }

    const botNames = ['魔法学徒', '暗夜猎手', '毒药师', '神秘人'];
    const newPlayer = {
      id: 'bot_' + Date.now(),
      nickname: botNames[players.length - 1] || 'AI玩家',
      avatar: '',
      isBot: true,
      poisonSet: false,
      poisonId: '',
      isDead: false
    };

    players.push(newPlayer);
    this.setData({ players });

    if (players.length >= 2 && this.data.isHost) {
      wx.showToast({
        title: '玩家已加入，可以开始游戏',
        icon: 'none'
      });
    }
  },

  startGame: function() {
    const { players, gameConfig } = this.data;
    if (players.length < 2) {
      wx.showToast({
        title: '至少需要2名玩家',
        icon: 'none'
      });
      return;
    }

    const itemCount = 12;
    const myItems = items.getRandomItems(
      itemCount,
      gameConfig.itemTypes.food,
      gameConfig.itemTypes.daily
    );
    const publicItems = items.getRandomItems(
      itemCount + players.length,
      gameConfig.itemTypes.food,
      gameConfig.itemTypes.daily
    ).map(item => ({
      ...item,
      selected: false,
      revealed: false,
      isPoison: false,
      selectedBy: ''
    }));

    const playersWithItems = players.map((p, index) => ({
      ...p,
      items: items.getRandomItems(
        itemCount,
        gameConfig.itemTypes.food,
        gameConfig.itemTypes.daily
      )
    }));

    this.setData({
      gamePhase: 'setup',
      myItems,
      publicItems,
      players: playersWithItems
    });
  },

  selectPoison: function(e) {
    if (this.data.players[this.data.myPlayerIndex].poisonSet) {
      return;
    }
    const id = e.currentTarget.dataset.id;
    this.setData({ selectedPoisonId: id });
  },

  confirmPoison: function() {
    if (!this.data.selectedPoisonId) {
      wx.showToast({
        title: '请选择一个道具作为毒药',
        icon: 'none'
      });
      return;
    }

    const players = [...this.data.players];
    players[this.data.myPlayerIndex].poisonSet = true;
    players[this.data.myPlayerIndex].poisonId = this.data.selectedPoisonId;

    const publicItems = [...this.data.publicItems];
    const poisonItem = publicItems.find(item => item.id === this.data.selectedPoisonId);
    if (poisonItem) {
      poisonItem.isPoison = true;
      poisonItem.poisonOwner = players[this.data.myPlayerIndex].nickname;
    }

    this.setData({ players, publicItems });

    players.forEach((player, index) => {
      if (player.isBot && !player.poisonSet) {
        setTimeout(() => {
          this.setBotPoison(index);
        }, 500 + index * 300);
      }
    });

    this.checkAllPoisonSet();
  },

  setBotPoison: function(botIndex) {
    const players = [...this.data.players];
    const bot = players[botIndex];
    const availableItems = bot.items.filter(item => 
      !players.some(p => p.poisonId === item.id)
    );
    
    if (availableItems.length > 0) {
      const randomItem = availableItems[Math.floor(Math.random() * availableItems.length)];
      bot.poisonId = randomItem.id;
      bot.poisonSet = true;

      const publicItems = [...this.data.publicItems];
      const poisonItem = publicItems.find(item => item.id === randomItem.id);
      if (poisonItem) {
        poisonItem.isPoison = true;
        poisonItem.poisonOwner = bot.nickname;
      }

      this.setData({ players, publicItems });
      this.checkAllPoisonSet();
    }
  },

  checkAllPoisonSet: function() {
    const allSet = this.data.players.every(p => p.poisonSet);
    this.setData({ allPoisonSet: allSet });

    if (allSet) {
      setTimeout(() => {
        this.startPlayingPhase();
      }, 1000);
    }
  },

  startPlayingPhase: function() {
    const alivePlayers = this.data.players.filter(p => !p.isDead);
    const currentPlayerIndex = this.data.isHost ? 0 : 1;
    
    this.setData({
      gamePhase: 'playing',
      currentPlayerIndex,
      isMyTurn: currentPlayerIndex === this.data.myPlayerIndex
    });

    if (!this.data.isMyTurn && this.data.players[currentPlayerIndex].isBot) {
      setTimeout(() => {
        this.botSelectItem();
      }, 1500);
    }
  },

  selectItem: function(e) {
    if (!this.data.isMyTurn || this.data.gamePhase !== 'playing') {
      return;
    }

    const itemId = e.currentTarget.dataset.id;
    const item = this.data.publicItems.find(i => i.id === itemId);
    
    if (!item || item.selected) {
      return;
    }

    this.processItemSelection(itemId, this.data.myPlayerIndex);
  },

  botSelectItem: function() {
    const { publicItems, currentPlayerIndex, players } = this.data;
    const availableItems = publicItems.filter(item => !item.selected);
    
    if (availableItems.length === 0) return;

    const bot = players[currentPlayerIndex];
    const safeItems = availableItems.filter(item => !item.isPoison);
    const randomItem = safeItems.length > 0 && Math.random() > 0.3
      ? safeItems[Math.floor(Math.random() * safeItems.length)]
      : availableItems[Math.floor(Math.random() * availableItems.length)];

    this.processItemSelection(randomItem.id, currentPlayerIndex);
  },

  processItemSelection: function(itemId, playerIndex) {
    const publicItems = [...this.data.publicItems];
    const item = publicItems.find(i => i.id === itemId);
    const player = this.data.players[playerIndex];

    if (!item || item.selected) return;

    item.selected = true;
    item.selectedBy = player.nickname.charAt(0);

    const selectedItems = [...this.data.selectedItems, {
      id: item.id,
      name: item.name,
      emoji: item.emoji,
      playerName: player.nickname,
      playerIndex
    }];

    if (item.isPoison && item.poisonOwner !== player.nickname) {
      this.handlePoisonHit(item, playerIndex, publicItems, selectedItems);
      return;
    }

    this.setData({
      publicItems,
      selectedItems,
      round: Math.floor(selectedItems.length / this.data.players.filter(p => !p.isDead).length) + 1
    });

    this.nextTurn();
  },

  handlePoisonHit: function(item, playerIndex, publicItems, selectedItems) {
    item.revealed = true;
    
    const players = [...this.data.players];
    players[playerIndex].isDead = true;

    const alivePlayers = players.filter(p => !p.isDead);
    const isWinner = alivePlayers[0] && alivePlayers[0].id === storage.getUserInfo().id;
    const winner = alivePlayers[0] || {};
    const loser = players[playerIndex];

    const poisonItems = players
      .filter(p => p.poisonId)
      .map(p => {
        const poisonItem = items.getItemById(p.poisonId);
        return {
          playerId: p.id,
          playerName: p.nickname,
          id: p.poisonId,
          name: poisonItem ? poisonItem.name : '未知',
          emoji: poisonItem ? poisonItem.emoji : '❓'
        };
      });

    storage.updateUserStats(isWinner);

    const gameRecord = {
      roomId: this.data.roomId,
      playerCount: this.data.playerCount,
      isWinner,
      winnerName: winner.nickname || '',
      loserName: loser.nickname || '',
      poisonItems,
      rounds: this.data.round,
      punishmentTypes: this.data.gameConfig.punishmentTypes,
      timestamp: Date.now()
    };
    storage.addGameRecord(gameRecord);

    wx.setStorageSync('gameResult', {
      isWinner,
      winnerName: winner.nickname || '',
      loserName: loser.nickname || '',
      poisonItems,
      rounds: this.data.round,
      punishmentTypes: this.data.gameConfig.punishmentTypes
    });

    this.setData({
      publicItems,
      selectedItems,
      players,
      gamePhase: 'ended',
      isWinner,
      winnerName: winner.nickname || '',
      loserName: loser.nickname || '',
      poisonItems
    });
  },

  nextTurn: function() {
    const alivePlayers = this.data.players
      .map((p, i) => ({ ...p, index: i }))
      .filter(p => !p.isDead);

    if (alivePlayers.length <= 1) return;

    const currentAliveIndex = alivePlayers.findIndex(p => p.index === this.data.currentPlayerIndex);
    const nextAliveIndex = (currentAliveIndex + 1) % alivePlayers.length;
    const nextPlayerIndex = alivePlayers[nextAliveIndex].index;

    this.setData({
      currentPlayerIndex: nextPlayerIndex,
      isMyTurn: nextPlayerIndex === this.data.myPlayerIndex
    });

    if (!this.data.isMyTurn && this.data.players[nextPlayerIndex].isBot) {
      setTimeout(() => {
        this.botSelectItem();
      }, 1500);
    }
  },

  goPunishment: function() {
    wx.navigateTo({
      url: '/pages/punishment/punishment'
    });
  },

  backToHome: function() {
    wx.navigateBack({
      delta: 1,
      fail: () => {
        wx.switchTab({
          url: '/pages/index/index',
          fail: () => {
            wx.reLaunch({
              url: '/pages/index/index'
            });
          }
        });
      }
    });
  },

  onShareAppMessage: function() {
    return {
      title: `女巫的毒药 - 房间号 ${this.data.roomId}，快来加入我的游戏！`,
      path: `/pages/index/index?roomId=${this.data.roomId}`
    };
  }
});
