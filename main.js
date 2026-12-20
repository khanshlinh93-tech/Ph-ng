const { Client, Events, GatewayIntentBits, PermissionsBitField, EmbedBuilder, REST, Routes, SlashCommandBuilder, MessageFlags, AttachmentBuilder } = require('discord.js');
const { createCanvas, loadImage } = require('canvas');
let config = {};
try { config = require('./config'); } catch (e) {}
const token = process.env.TOKEN || config.token;
const tatsuApiKey = process.env.TATSU_API_KEY || config.tatsuApiKey;

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

client.once(Events.ClientReady, async (readyClient) => {
  console.log(`Ready! Logged in as ${readyClient.user.tag}`);

  const commands = [
       new SlashCommandBuilder()
            .setName('xemtien')
            .setDescription('Xem số tiền bạn đã sử dụng')
            .addUserOption(option =>
                option
                    .setName('user')
                    .setDescription('Chọn thành viên cần xem tiền (Chỉ Admin)')
                    .setRequired(false)
            )
            .toJSON()
  ];

  const rest = new REST({ version: '10' }).setToken(token);
try {
  const guildId = '1483387861167509556';

  // Dọn sạch lệnh cũ bị trùng
  await rest.put(Routes.applicationCommands(readyClient.user.id), { body: [] });
  await rest.put(Routes.applicationGuildCommands(readyClient.user.id, guildId), { body: [] });

  // Tạo lại đúng 1 lệnh duy nhất
  await rest.put(
    Routes.applicationGuildCommands(readyClient.user.id, guildId),
    { body: commands }
  );
  console.log('Đã tạo xong 1 lệnh /xemtien!');
} catch (err) {
  console.error('Lỗi tạo lệnh:', err);
}
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    // Kiểm tra xem người dùng đang gọi !dm hay !embed
    const isEmbed = message.content.toLowerCase().startsWith('!embed');
    const isDm = message.content.toLowerCase().startsWith('!dm');
    const isCongTien = message.content.toLowerCase().startsWith('!congtien');
     if (!isEmbed && !isDm && !isCongTien) return;

    // Kiểm tra quyền quản lý server
 if (!message.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
        return message.reply('Bạn không có quyền dùng lệnh này.');
    }

        const targetUser = message.mentions.users.first() || message.author;
const isXemTien = message.content.startsWith('!xemtien');

if (isXemTien) {
  try {
    const apiUrl = [
      // ... giữ nguyên code từ dòng 59 đến 86 của bạn ...
    ];
    // ...
  } catch (error) {
    console.error('Lỗi Tatsu API:', error);
    return message.reply(`❌ Lỗi khi kiểm tra tiền: ${error.message}`);
  }
}

if (isCongTien) {
  const args = message.content.trim().split(/ +/);
        const targetUser = message.mentions.users.first();
        const amount = parseInt(args[2]);

        if (!targetUser || isNaN(amount)) {
            return message.reply('⚠️ Cú pháp sai! Hãy gõ: `!congtien @user <số_điểm>`');
        }

        try {
            const apiUrl = [
            'https:/',
            'api.tatsu.gg',
            'v1',
            'guilds',
            message.guild.id,
            'members',
            targetUser.id,
            'points'
        ].join('/');
const response = await fetch(apiUrl, {
                method: 'PATCH',
                headers: {
                    'Authorization': tatsuApiKey,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    action: 0,
                    amount: Math.abs(amount)
                })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.message || `Lỗi HTTP ${response.status}`);
            }

            const data = await response.json();
  const soTienCong = Math.abs(amount);
            const tongTienMoi = data.points || 0;

              // 1. Tải ảnh nền mái hiên
            const bgUrl = 'https://cdn.discordapp.com/attachments/1558441740254445640/1583791634129231902/4a9cc360d0637929b16d3e2a48998ecb.jpg?ex=6b285527&is=6b2703a7&hm=a5c0e8dc6ee2591fb920f8044246f98c2667901b57a5a1713fe1422801d01e40&';
            const background = await loadImage(bgUrl);

            // Tạo khung vẽ đúng bằng kích thước ảnh nền
            const canvas = createCanvas(background.width, background.height);
            const ctx = canvas.getContext('2d');
            ctx.drawImage(background, 0, 0, canvas.width, canvas.height);

            // 2. Vẽ chữ đè vào vùng trắng bên dưới mái hiên
            ctx.fillStyle = '2b2d31';
""
            ctx.font = 'bold 34px Sans';
            ctx.fillText('<a:arr_tho:1505588267175907479> 𓄲 Cộng tiền thành công!', 45, 220);

            ctx.font = 'bold 42px Sans';
            ctx.fillText(`+${soTienCong.toLocaleString('vi-VN')} vnd ´ˎ-`, 65, 285);

            ctx.font = 'bold 26px Sans';
            ctx.fillText(`Khách hàng: ${targetUser.displayName}`, 45, 345);

            ctx.font = '26px Sans';
            ctx.fillText(`﹏ Số tiền đã chi: ${tongTienMoi.toLocaleString('vi-VN')} vnd`, 45, 390);

            // Dòng tên server & thời gian ở đáy ảnh
            ctx.fillStyle = '#5c5e66';
            ctx.font = '20px Sans';
            const timeStr = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
            ctx.fillText(`${message.guild.name}   •   Hôm nay lúc ${timeStr}`, 45, canvas.height - 30);

            // 3. Vẽ Avatar người nhận ở góc phải
            const avatarUrl = targetUser.displayAvatarURL({ extension: 'png', size: 256 });
            const avatar = await loadImage(avatarUrl);
            const avtSize = 145;
            const avtX = canvas.width - avtSize - 45;
            const avtY = 190;

            ctx.save();
            ctx.beginPath();
            ctx.roundRect(avtX, avtY, avtSize, avtSize, 20);
            ctx.clip();
            ctx.drawImage(avatar, avtX, avtY, avtSize, avtSize);
            ctx.restore();

            // 4. Xuất thành file ảnh và gửi lên Discord
            const attachment = new AttachmentBuilder(canvas.toBuffer(), { name: 'congtien.png' });
            return message.channel.send({ files: [attachment] });
        } catch (error) {
            console.error('Lỗi Tatsu API:', error);
            return message.reply(`❌ Lỗi khi gọi Tatsu API: ${error.message}`);
        }
    }
    const target = message.mentions.users.first();
    // Cắt bỏ chữ !dm hoặc !embed và @user để lấy nội dung
    const content = message.content.replace(/^!(dm|embed)\s*(<@!?\d+>)?\s*/i, '').trim();

    if (!target || !content) {
        return message.reply('Dùng đúng cú pháp: `!dm @user nội dung` hoặc `!embed @user nội dung`');
    }

  
    try {
        if (isEmbed) {
            // Nếu dùng !embed -> Gửi dạng khung Embed
            const dmEmbed = new EmbedBuilder()
                .setTitle(`Tin nhắn từ ${message.guild.name}`)
                .setDescription(content)
                .setColor(0xDA70D6)
                .setTimestamp();

            await target.send({ embeds: [dmEmbed] });
        } else {
            // Nếu dùng !dm -> Gửi tin nhắn văn bản bình thường
            await target.send(content);
        }

        // Xóa tin nhắn lệnh của bạn
        await message.delete().catch(err => console.error('Lỗi xóa tin nhắn:', err.message));

        // Nhắc tên bạn kèm thông báo
        await message.channel.send(`${message.author} Đã gửi DM cho ${target.tag}.`);
    } catch (err) {
        console.error('Lỗi gửi DM chi tiết:', err);
        await message.reply(`Không gửi được DM cho ${target.tag} (có thể người dùng đã tắt DM)`);
    }
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === 'xemtien') {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
const targetUser = interaction.options.getUser('user') || interaction.user;

if (targetUser.id !== interaction.user.id) {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
        return interaction.editReply('❌ Chỉ Admin mới có quyền xem tiền của người khác!');
    }
}
    try {
      const apiUrl = [
        'https:/',
        'api.tatsu.gg',
        'v1',
        'guilds',
        interaction.guild.id,
        'members',
        targetUser.id,
        'points'
      ].join('/');

      const response = await fetch(apiUrl, {
        headers: { 'Authorization': tatsuApiKey }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      const points = data.points || 0;

           const embed = new EmbedBuilder()
            .setColor(0xDA70D6)
            .setAuthor({
                name: interaction.guild.name,
                iconURL: interaction.guild.iconURL({ dynamic: true })
            })
            .setThumbnail(targetUser.displayAvatarURL())
            .setDescription([
                `<a:tim:1554524536769347671> **Thành viên:** ${targetUser.tag}`,
                `<a:arr_buom:1514525740958224444> Tổng tiền đã chi tiêu: **${points.toLocaleString()}**`
            ].join('\n'))
            .setFooter({ text: 'cảm ơn bạn đã ủng hộ server!' })
            .setTimestamp();
      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error('Lỗi /xemtien:', error);
      await interaction.editReply('❌ Không thể lấy dữ liệu lúc này.');
    }
  }
});

client.login(token);

const http = require('http');
http.createServer((req, res) => {
  res.write('Bot is alive!');
  res.end();
}).listen(process.env.PORT || 3000);