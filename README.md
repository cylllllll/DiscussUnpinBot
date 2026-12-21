# DiscussUnpinBot

A Telegram bot to unpin/repin messages in your group when you post on the connected channel.

## Requirements

- Node.js v24 or later (required)

## Setup

1. `git clone https://github.com/cylllllll/DiscussUnpinBot.git`
2. `cd DiscussUnpinBot`
3. `npm install`
4. Edit `.env`
    - `BOT_TOKEN=<bot token>`
    - (optional) `ALLOWED_CHAT_IDS=<comma separated chat ids>` to restrict the bot to specific groups/supergroups
    - (optional) `ALLOWED_USER_IDS=<comma separated user ids>` to restrict who can run commands
5. `npm start`

When `ALLOWED_CHAT_IDS` is set, the bot leaves groups outside the allowlist when added or when it receives a message. The bot also leaves a group if Telegram reports it lacks permission to manage pinned messages.

## License

Andrew Lane's upstream code and other third-party contributions retain their existing terms. See [LICENSE](LICENSE) for the upstream MIT License. Original contributions owned and licensable by cylllllll are provided under [MITNC-1.0 (MIT + NO CLAUDE)](LICENSE-MITNC). Prior MIT grants are not revoked.
