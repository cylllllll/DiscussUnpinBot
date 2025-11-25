# DiscussUnpinBot

A Telegram bot to unpin/repin messages in your group when you post on the connected channel.

## Requirements

- Node.js v14 or later (required)

## Setup

1. `git clone https://github.com/AndrewLaneX/DiscussUnpinBot.git`
2. `cd DiscussUnpinBot`
3. `npm install`
4. Edit `.env`
    - `BOT_TOKEN=<bot token>`
    - (optional) `ALLOWED_CHAT_IDS=<comma separated chat ids>` to restrict the bot to specific groups/supergroups
    - (optional) `ALLOWED_USER_IDS=<comma separated user ids>` to restrict who can run commands (defaults to `ALLOWED_CHAT_IDS` when unset)
5. `npm start`
