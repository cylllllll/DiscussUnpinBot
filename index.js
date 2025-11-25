require(`dotenv`).config();

const { Telegraf } = require(`telegraf`);
const bot = new Telegraf(process.env.BOT_TOKEN);

bot.catch(console.log);

const allowedChatIds =
    process.env.ALLOWED_CHAT_IDS?.split(`,`).map(id => id.trim()).filter(Boolean) || [];

const isAllowedChat = ctx => {
    if (!allowedChatIds.length) {
        return true;
    }

    const chatId = ctx.chat?.id;
    if (!chatId) {
        return false;
    }

    return allowedChatIds.includes(String(chatId));
};

bot.command([`start`], ctx => {
  if (!isAllowedChat(ctx)) {
        return;
    } else {
        ctx.reply(
            `Hi, I'm a bot to unpin messages in your group when you post on the connected channel.`,
        );
  }
   
});

bot.on(`message`, async ctx => {
    if (!isAllowedChat(ctx)) {
        return;
    }

    if (ctx.message.sender_chat?.type === `channel`) {
        try {
            await ctx.unpinChatMessage(ctx.message.message_id);
        } catch (error) {
            console.error(error);
        }
    }
});
if (process.env.PORT && process.env.WEBHOOK_URL) {
    bot.launch({
        webhook: {
            domain: process.env.WEBHOOK_URL,
            port: process.env.PORT,
        },
    }).then(() =>
        console.log(
            `Bot is Online 🚀\nDOMAIN: ${process.env.WEBHOOK_URL}\nPORT: ${process.env.PORT}`,
        ),
    );
} else {
    bot.launch().then(() => console.log('Bot is Online  🚀'));
}

// Enable graceful stop
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
