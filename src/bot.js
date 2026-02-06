const { Telegraf } = require('telegraf');
const User = require('./models/user.model');
const InviteLink = require('./models/inviteLink.model');

const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN);

console.log("Initializing Invite Tracker Bot...");

bot.on('chat_member', async (ctx) => {
  const update = ctx.update.chat_member;
  const newStatus = update.new_chat_member.status;
  const oldStatus = update.old_chat_member.status;
  
  const isJoining = (oldStatus === 'left' || oldStatus === 'kicked' || oldStatus === 'restricted') 
    && (newStatus === 'member' || newStatus === 'administrator');
  
  if (isJoining) {
    const telegramId = update.new_chat_member.user.id.toString();
    const username = update.new_chat_member.user.username;
    const inviteLinkUsed = update.invite_link?.invite_link;
    
    console.log(`JOIN DETECTED | User: ${telegramId} | Link: ${inviteLinkUsed || "None"}`);
    
    if (inviteLinkUsed) {
      try {
        const linkRecord = await InviteLink.findOne({ link: inviteLinkUsed }).populate('userId');
        
        if (linkRecord) {
          if (linkRecord.isUsed) {
            console.log(`⚠️ Link already used by another user. User ${telegramId} cannot use it.`);
            
            // ✅ Send to CHANNEL instead of user's DM
            await ctx.reply(
              `⚠️ @${username || telegramId}, this invite link has already been used. Please contact support.`
            );
            
            // Optional: Remove the user automatically
            await ctx.banChatMember(telegramId);
            await ctx.unbanChatMember(telegramId); // Unban so they can rejoin with valid link
            
          } else {
            const user = linkRecord.userId;
            if (user) {
              user.telegramId = telegramId;
              user.telegramUsername = username;
              user.isTelegramLinked = true;
              await user.save();
              
              linkRecord.isUsed = true;
              linkRecord.usedAt = new Date();
              await linkRecord.save();
              
              console.log(`✅ SUCCESS: Linked User ${user.email} to Telegram ID ${telegramId}`);
              
              // ✅ Welcome message in channel
              await ctx.reply(
                `🎉 Welcome @${username || 'New Member'}! Your account has been linked successfully.`
              );
            }
          }
        } else {
          console.log("❌ Link used is not in our database.");
          
          // ✅ Send warning to channel
          await ctx.reply(
            `⚠️ @${username || telegramId}, this invite link is invalid. Please contact support.`
          );
        }
      } catch (err) {
        console.error("❌ DB Error:", err);
      }
    } else {
      console.log("ℹ️ User joined without a specific invite link.");
    }
  }
});

bot.launch({
    allowedUpdates: ['chat_member', 'message'] 
}).then(() => {
    console.log("Bot is Listening for Joins...");
});

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));

module.exports = bot;
