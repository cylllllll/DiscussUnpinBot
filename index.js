require(`dotenv`).config();

const { Telegraf } = require(`telegraf`);
const bot = new Telegraf(process.env.BOT_TOKEN);

bot.catch(console.log);

const parseIds = value => value?.split(`,`).map(id => id.trim()).filter(Boolean) || [];
const normalizeChatId = id => {
    const chatIdStr = `${id}`.trim();
    if (!chatIdStr) return null;
    if (chatIdStr.startsWith(`-100`)) return chatIdStr;
    if (/^-?\d+$/.test(chatIdStr)) {
        const digits = chatIdStr.replace(/^-?/, ``);
        return `-100${digits}`;
    }
    return chatIdStr;
};

const allowedChatIds = parseIds(process.env.ALLOWED_CHAT_IDS)
    .map(normalizeChatId)
    .filter(Boolean);
const allowedUserIds = parseIds(process.env.ALLOWED_USER_IDS) || allowedChatIds;

const isAllowedUser = ctx => {
    if (!allowedUserIds.length) {
        return true;
    }

    const userId = ctx.from?.id;
    if (!userId) {
        return false;
    }

    return allowedUserIds.includes(String(userId));
};

const isAllowedChat = ctx => {
    const chatId = ctx.chat?.id; // this is the current group/supergroup id
    const chatIdStr = String(chatId ?? ``);

    if (!allowedChatIds.length) {
        return true;
    }

    if (!chatId) {
        return false;
    }
    const matched = allowedChatIds.includes(chatIdStr);
    return matched;
};

bot.command([`start`], ctx => {
    if (!isAllowedUser(ctx)) {
        return;
    }

    ctx.reply(
        `Hi, I'm a bot to unpin messages in your group when you post on the connected channel.`,
    );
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
const startBot = async () => {
    try {
        if (process.env.PORT && process.env.WEBHOOK_URL) {
            await bot.launch({
                webhook: {
                    domain: process.env.WEBHOOK_URL,
                    port: Number(process.env.PORT),
                },
            });
            console.log(
                `Bot is Online 🚀 (webhook)\nDOMAIN: ${process.env.WEBHOOK_URL}\nPORT: ${process.env.PORT}`,
            );
        } else {
            await bot.telegram.deleteWebhook({ drop_pending_updates: true });
            await bot.launch({ dropPendingUpdates: true });
            console.log(`Bot is Online 🚀 `);
        }
    } catch (error) {
        console.error(`Failed to launch bot`, error);
        process.exit(1);
    }
};

startBot();
console.log(allowedChatIds)

// Enable graceful stop
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
