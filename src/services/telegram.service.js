const axios = require('axios');
const Channel = require('../models/channel.model');

exports.generateInviteLink = async (channelId, userId) => {
  const channel = await Channel.findById(channelId);
  if (!channel) throw new Error('Channel not found');

  const url = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/createChatInviteLink`;

  try {
    const response = await axios.post(url, {
      chat_id: channel.telegramChatId,
      member_limit: 1,
      expire_date: Math.floor(Date.now() / 1000) + 3600,
      name: `User_${userId}`
    });

    if (response.data.ok) {
      return response.data.result.invite_link;
    } else {
      console.error("Telegram API Error:", response.data);
      return null;
    }
  } catch (err) {
    console.error("Telegram Error:", err.message);
    return null;
  }
};