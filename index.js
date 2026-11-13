require('dotenv').config({ quiet: true });

const crypto = require('crypto');
const http = require('http');
const { Bot, GrammyError, webhookCallback } = require('grammy');

const bot = new Bot(process.env.BOT_TOKEN);

bot.catch(console.log);

const parseIds = value =>
    value
        ?.split(`,`)
        .map(id => id.trim())
        .filter(Boolean) || [];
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

const leaveUnauthorizedChat = async ctx => {
    if (isAllowedChat(ctx) || !['group', 'supergroup'].includes(ctx.chat?.type))
        return false;
    try {
        await ctx.leaveChat();
    } catch (error) {
        console.error('Failed to leave unauthorized chat:', error);
    }
    return true;
};

bot.on('my_chat_member', async ctx => {
    const status = ctx.myChatMember.new_chat_member.status;
    if (
        status === 'member' ||
        status === 'administrator' ||
        status === 'restricted'
    ) {
        await leaveUnauthorizedChat(ctx);
    }
});

bot.command(['start'], async ctx => {
    if (await leaveUnauthorizedChat(ctx)) return;
    if (!isAllowedUser(ctx)) {
        return;
    }

    return ctx.reply(
        "Hi, I'm a bot to unpin messages in your group when you post on the connected channel.",
    );
});

bot.on('message', async ctx => {
    if (await leaveUnauthorizedChat(ctx)) return;

    if (
        ctx.message.is_automatic_forward &&
        ctx.message.sender_chat?.type === 'channel'
    ) {
        try {
            await ctx.unpinChatMessage(ctx.message.message_id);
        } catch (error) {
            if (
                error instanceof GrammyError &&
                error.description.includes('MESSAGE_ID_INVALID')
            ) {
                return;
            }

            if (
                error instanceof GrammyError &&
                error.description.includes(
                    'not enough rights to manage pinned messages',
                )
            ) {
                try {
                    await ctx.leaveChat();
                } catch (leaveError) {
                    console.error(leaveError);
                }
            } else {
                console.error(error);
            }
        }
    }
});

if (process.env.PORT && process.env.WEBHOOK_URL) {
    const url = /^https?:\/\//.test(process.env.WEBHOOK_URL)
        ? process.env.WEBHOOK_URL
        : `https://${process.env.WEBHOOK_URL}`;
    const secretToken = crypto.randomBytes(32).toString('hex');
    const server = http.createServer(
        webhookCallback(bot, 'http', { secretToken }),
    );

    server.listen(process.env.PORT, async () => {
        await bot.api.setWebhook(url, { secret_token: secretToken });

        console.log(`Bot is online 🚀`);
        console.log(`URL: ${process.env.WEBHOOK_URL}`);
        console.log(`Port: ${process.env.PORT}`);
    });

    // Enable graceful stop
    process.once('SIGINT', () => server.close());
    process.once('SIGTERM', () => server.close());
} else {
    bot.start({ onStart: () => console.log('Bot is online 🚀') }).catch(
        error => {
            console.error('Polling failed:', error);
            process.exit(1);
        },
    );

    // Enable graceful stop
    process.once('SIGINT', () => bot.stop());
    process.once('SIGTERM', () => bot.stop());
}
