const { Client, GatewayIntentBits, PermissionsBitField } = require('discord.js');
const config = require('./config.json');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.content.startsWith('!dm')) return;

  // Chỉ cho phép người có quyền Quản lý server (tuỳ chọn)
  if (!message.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
    return message.reply('Bạn không có quyền dùng lệnh này.');
  }

  const target = message.mentions.users.first();
  const content = message.content.replace(/^!dm\s*(<@!?\d+>)?\s*/i, '').trim();

  if (!target || !content) {
    return message.reply('Dùng đúng cú pháp: `!dm @user nội dung`');
  }

  try {
    await target.send(content);
    await message.reply(`Đã gửi DM cho ${target.tag}.`);
  } catch (err) {
    await message.reply(`Không gửi được DM cho ${target.tag} (có thể họ đã tắt DM hoặc chặn bot).`);
  }
});

client.login(config.token);