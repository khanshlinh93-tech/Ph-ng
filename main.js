const { Client, Events, GatewayIntentBits, PermissionsBitField, EmbedBuilder, REST, Routes, SlashCommandBuilder, MessageFlags, AttachmentBuilder, ActionRowBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder, ContainerBuilder, TextDisplayBuilder, MediaGalleryBuilder, MediaGalleryItemBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');
let config = {};
try { config = require('./config'); } catch (e) {}
const token = process.env.TOKEN || config.token;
const tatsuApiKey = process.env.TATSU_API_KEY || config.tatsuApiKey;
const ticketSystem = require('./ticket.js');
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});
require('./uudai.js')(client);
require('./tinnhan.js')(client);
client.once(Events.ClientReady, async (readyClient) => {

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
            .toJSON(),  new SlashCommandBuilder()
        .setName('trutien')
        .setDescription('Trừ tiền của thành viên (Chỉ Admin)')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addUserOption(option =>
            option.setName('nguoidung')
                .setDescription('Chọn người cần trừ tiền')
                .setRequired(true))
        .addIntegerOption(option =>
            option.setName('sotien')
                .setDescription('Nhập số tiền muốn trừ')
                .setMinValue(1)
                .setRequired(true))
        .addStringOption(option =>
            option.setName('lydo')
                .setDescription('Lý do trừ tiền (không bắt buộc)')
                .setRequired(false))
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
 if (message.content === '!setupticket') {
        if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) return;
        await ticketSystem.sendPanel(message);
        return;
    }
       if (message.content === '!close' || message.content === '+close') {
        await ticketSystem.closeCommand(message);
        return;
    }
      if (message.content.startsWith('+od')) {
        await ticketSystem.orderCommand(message);
        return;
    }
    const isEmbed = message.content.toLowerCase().startsWith('!embed');
    const isDm = message.content.toLowerCase().startsWith('!dm');
    const isCongTien = message.content.toLowerCase().startsWith('!congtien');
    const isTruTien = message.content.toLowerCase().startsWith('!trutien');
    const isBangGia = message.content.toLowerCase().startsWith('!banggia');

    if (!isEmbed && !isDm && !isCongTien && !isTruTien && !isBangGia) return;

    // Kiểm tra quyền Admin
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
        return message.reply('❌ Chỉ Admin mới có quyền dùng lệnh này.');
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
  let soTienConLai = Math.abs(amount);
            let data;

            while (soTienConLai > 0) {
                const soTienGui = Math.min(soTienConLai, 100000);

                const response = await fetch(apiUrl, {
                    method: 'PATCH',
                    headers: {
                        'Authorization': tatsuApiKey,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        action: 0,
                        amount: soTienGui
                    })
                });

                if (!response.ok) {
                    const errData = await response.json();
                    throw new Error(errData.message || `Lỗi HTTP ${response.status}`);
                }

                data = await response.json();
                soTienConLai -= soTienGui;

                if (soTienConLai > 0) {
                    await new Promise(resolve => setTimeout(resolve, 1000));
                }
            }
  const soTienCong = Math.abs(amount);
            const tongTienMoi = data.points || 0;

                 const congTienEmbed = new EmbedBuilder()
                .setColor(0x2ECC71)
                .setTitle('<a:arr_tho:1505588267175907479> ‗ Cộng tiền thành công!')
                .setDescription(
                    `### **+${soTienCong.toLocaleString('vi-VN')} vnd** ´ˎ-\n\n` +
                    `Khách hàng: **${targetUser}**\n` +
                    `﹏ Số tiền đã chi: **${tongTienMoi.toLocaleString('vi-VN')}đ**`
                )
                .setThumbnail(targetUser.displayAvatarURL({ dynamic: true }))
                .setFooter({ text: message.guild.name })
                .setTimestamp();

            return message.channel.send({ embeds: [congTienEmbed] });
        } catch (error) {
            console.error('Lỗi Tatsu API:', error);
            return message.reply(`❌ Lỗi khi gọi Tatsu API: ${error.message}`);
        }
    }
      if (isTruTien) {
        const args = message.content.trim().split(/ +/);
        const targetUser = message.mentions.users.first();
        const amount = parseInt(args[2]);

        if (!targetUser || isNaN(amount)) {
            return message.reply('⚠️ Cú pháp sai! Hãy gõ: `!trutien @user <số_tiền>`');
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
                    action: 1,
                    amount: Math.abs(amount)
                })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.message || `Lỗi HTTP ${response.status}`);
            }

            const data = await response.json();
            const soTienTru = Math.abs(amount);
            const tongTienMoi = data.points || 0;

            const truTienEmbed = new EmbedBuilder()
                .setColor(0xFF6B6B)
                .setTitle('<a:arr_tho:1505588267175907479> Trừ tiền thành công')
                .setDescription(
                    `### **-${soTienTru.toLocaleString('vi-VN')} vnd ´ˎ-**\n` +
                    `Khách hàng: **${targetUser}**\n` +
                    `── Tổng tiền chi: **${tongTienMoi.toLocaleString('vi-VN')}đ**`
                )
                .setThumbnail(targetUser.displayAvatarURL({ dynamic: true }))
                .setFooter({ text: message.guild.name })
                .setTimestamp();

            return message.channel.send({ embeds: [truTienEmbed] });
        } catch (error) {
            console.error('Lỗi Tatsu API:', error);
            return message.reply(`❌ Lỗi khi gọi Tatsu API: ${error.message}`);
        }
    }
     if (isBangGia) {
        const phanNoiDung = new TextDisplayBuilder().setContent(
            '## Bảng giá Kiwii Store <a:arr_ngoi_sao:1514524921500536883>\n\n' +
            '>>> Chọn sản phẩm bạn quan tâm ở menu phía dưới để xem giá\n' +
            'Tạo phiếu mua hàng tại <#1510517481087963158> để được hỗ trợ nhanh nhất.'
        );

        const khungAnh = new MediaGalleryBuilder().addItems(
            new MediaGalleryItemBuilder()
                .setURL('https://cdn.discordapp.com/attachments/1558441740254445640/1586341866356473930/D8217395-3F2C-45C5-869C-CDB8A7E29235.gif?ex=6b30f37d&is=6b2fa1fd&hm=c49be49345d61bb487da88b8fe7e8924084e989dcae5c6e1a98368a71fd1ba20&')
        );

        const menuSanPham = new StringSelectMenuBuilder()
            .setCustomId('menu_bang_gia_kiwii')
            .setPlaceholder('Xem giá sản phẩm tại đây!')
            .addOptions(
                new StringSelectMenuOptionBuilder()
                    .setLabel('Nitro Boost')
                    .setDescription('Xem bảng giá Nitro')
                    .setValue('gia_nitro')
                    .setEmoji('<:ech1:1587288468982071478>'),
                new StringSelectMenuOptionBuilder()
                .setLabel('Nitro Boost (gia hạn)')
                .setDescription('Nitro gia hạn không cần nuôi mail')
                .setValue('gia_nitro_khong_nuoi')
                .setEmoji('<:ech2:1587289869862969365>'),
                new StringSelectMenuOptionBuilder()
                    .setLabel('Server Boost')
                    .setDescription('Xem bảng giá gói Boost Server')
                    .setValue('gia_boost')
                    .setEmoji('<:ech3:1587289945360564255>'),
                new StringSelectMenuOptionBuilder()
                    .setLabel('Decor Login')
                    .setDescription('Xem bảng giá trang trí hồ sơ')
                    .setValue('gia_deco')
                    .setEmoji('<:ech4:1587289980982788156>'),          
                new StringSelectMenuOptionBuilder()
                    .setLabel('Decor Gift')
                    .setDescription('Xem bảng giá trang trí hồ sơ')
                    .setValue('gia_decogift')
                    .setEmoji('<:ech5:1587290015757500570>'),
                new StringSelectMenuOptionBuilder()
                    .setLabel('Netflix Premium')
                    .setDescription('Xem bảng giá netflix ')
                    .setValue('gia_netflix')
                    .setEmoji('<:ech6:1587290055142154344>'),
                new StringSelectMenuOptionBuilder()
                .setLabel('YouTube Premium')
                .setDescription('Xem bảng giá yiutub')
                .setValue('gia_youtube')
                .setEmoji('<:ech7:1587290100105093231>'),
                  new StringSelectMenuOptionBuilder()
                .setLabel('Sản Phẩm Khác')
                .setDescription('Xem bảng giá các mặt hàng khác')
                .setValue('gia_khac')
                .setEmoji('<:ech8:1587290166660177971>')
            );

        const hangMenu = new ActionRowBuilder().addComponents(menuSanPham);

        const khungBangGia = new ContainerBuilder()
        .setAccentColor(0xFFFFFE)
            .addTextDisplayComponents(phanNoiDung)
            .addMediaGalleryComponents(khungAnh)
            .addActionRowComponents(hangMenu);

        await message.delete().catch(() => {});
        return message.channel.send({
            components: [khungBangGia],
            flags: MessageFlags.IsComponentsV2
        });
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
          await message.channel.send(`${message.author} Đã gửi ${isEmbed ? 'Embed' : 'DM'} cho ${target.tag}.`);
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
            const apiUrl = 'https://' + `api.tatsu.gg/v1/guilds/${interaction.guild.id}/members/${targetUser.id}/points`;

            const response = await fetch(apiUrl, {
                headers: { 'Authorization': tatsuApiKey }
            });

            let points = 0;
            if (response.ok) {
                const data = await response.json();
                points = data.points || 0;
            } else if (response.status !== 404) {
                throw new Error(`Tatsu API lỗi: ${response.status}`);
            }

            const embed = new EmbedBuilder()
                .setColor(0xDA70D6)
                .setAuthor({
                    name: interaction.guild.name,
                    iconURL: interaction.guild.iconURL({ dynamic: true })
                })
                .setThumbnail(targetUser.displayAvatarURL())
                .setDescription([
                    `<a:tim:1554524536769347671> **Thành viên:** ${targetUser.tag}`,
                    `<a:arr_buom:1514525740958224444> Tổng tiền đã chi tiêu: **${points.toLocaleString('vi-VN')}đ**`
                ].join('\n'))
                .setFooter({ text: 'cảm ơn bạn đã ủng hộ server!' })
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error('Lỗi /xemtien:', error);
               await interaction.editReply(`❌ Lỗi chi tiết: ${error.message}`);
        }
          }
});
client.on('interactionCreate', async (interaction) => {
     if (interaction.isButton()) {
        if (['ticket_buy', 'ticket_support', 'dong_ticket'].includes(interaction.customId)) {
            await ticketSystem.handleButton(interaction);
            return;
        }
    }
    if (!interaction.isStringSelectMenu()) return;

    
      
             if (interaction.customId === 'menu_bang_gia_kiwii') {
        try {
            await interaction.deferReply({ ephemeral: true });
            const luaChon = interaction.values[0];
            const priceEmbed = new EmbedBuilder().setColor(0xB8D8F8);

            if (luaChon === 'gia_nitro') {
                priceEmbed.setDescription(
                    '### <a:emoji_121:1583002106518835231>  Nitro Boost\n' +
                    '> Nitro 1 tháng: 90k\n' +
                    '> Nitro 2 tháng: 92k\n' +
                    '> Nitro 1 năm: 818k\n\n' +
                    'dành cho tài khoản đã từng dùng qua nitro\n\n' +
                    '### <a:emoji_120:1583002085006512249> Nitro Boost Trial\n' +
                    '> Nitro Trial 3 tháng: 50k\n' +
                    '> Nitro Trial 4 tháng: 70k\n\n' +
                    'dành cho acc chưa dùng nitro bao giờ và tạo trên 1 tháng\n\n' +
                    '<:emoji_105:1582770168143282288>  **Link promo 3 tháng:** 20k\n' +
                    '<:emoji_105:1582770168143282288>  **Gỡ thanh toán đỏ :** 25k'
                );
            } else if (luaChon === 'gia_nitro_khong_nuoi') {
                priceEmbed.setDescription(
                    '## <a:emoji_122:1583002129507811338> Nitro Boost không cần nuôi mail\n\n' +
                    '**Không phải nuôi mail, cần số điện thoại, có thể hủy bất cứ lúc nào**\n' +
                    '> 6 tháng: 355.000đ\n' +
                    '> 8 tháng: 455.000đ\n' +
                    '> 10 tháng: 550.000đ\n' +
                    '> 12 tháng: 650.000đ'
                );
            } else if (luaChon === 'gia_boost') {
                priceEmbed.setDescription(
                    '### <a:emoji_115:1582900734192656394> x1 Boost Server\n' +
                    '> 1 tháng: 8.5k\n' +
                    '> 3 tháng: 15k\n\n' +
                    '### <a:emoji_115:1582900734192656394> x7 Boost Server\n' +
                    '> 1 tháng: 60k\n' +
                    '> 3 tháng: 105k\n\n' +
                    '### <a:emoji_115:1582900734192656394> x14 Boost Server\n' +
                    '> 1 tháng: 125k\n' +
                    '> 3 tháng: 230k\n' +
                    '> 4 tháng: 250k'
                );
            } else if (luaChon === 'gia_deco') {
                priceEmbed.setDescription(
                    '## <:emoji_99:1582769766681018490> Decor Login có Nitro\n\n' +
                    '66.000đ  <a:muiten:1584203138011889734> 22.000đ\n' +
                    '79.000đ  <a:muiten:1584203138011889734> 34.000đ\n' +
                    '92.000đ  <a:muiten:1584203138011889734> 50.000đ\n' +
                    '105.000đ  <a:muiten:1584203138011889734> 63.000đ\n\n' +
                    '## <:emoji_99:1582769766681018490> Decor Login không Nitro\n\n' +
                    '79.000đ  <a:muiten:1584203138011889734> 34.000đ\n' +
                    '105.000đ  <a:muiten:1584203138011889734> 63.000đ\n' +
                    '131.000đ  <a:muiten:1584203138011889734> 85.000đ\n' +
                    '141.000đ  <a:muiten:1584203138011889734> 95.000đ\n' +
                    '146.000đ  <a:muiten:1584203138011889734> 103.000đ\n' +
                    '189.000đ  <a:muiten:1584203138011889734> 130.000đ'
                );
            } else if (luaChon === 'gia_decogift') {
                priceEmbed.setDescription(
                    '## <:emoji_110:1582770446275710996> Decor Gift\n\n' +
                    '66.000đ  <a:muiten:1584203138011889734>  36.000đ\n' +
                    '79.000đ  <a:muiten:1584203138011889734>  43.000đ\n' +
                    '92.000đ  <a:muiten:1584203138011889734>  52.000đ\n' +
                    '105.000đ  <a:muiten:1584203138011889734>  61.000đ\n' +
                    '118.000đ  <a:muiten:1584203138011889734>  72.000đ\n' +
                    '131.000đ  <a:muiten:1584203138011889734>  82.000đ\n' +
                    '141.000đ  <a:muiten:1584203138011889734>  86.000đ\n' +
                    '146.000đ  <a:muiten:1584203138011889734>  93.000đ\n' +
                    '205.000đ  <a:muiten:1584203138011889734>  115.000đ\n' +
                    '220.000đ  <a:muiten:1584203138011889734>  140.000đ\n' +
                    '300.000đ  <a:muiten:1584203138011889734>  200.000đ\n' +
                     '415.000đ  <a:muiten:1584203138011889734>  282.000đ\n\n' +
    '<:chibi:1582782776598462586> **Deco gift dạng badge giữ trong acc: +3k**\n' +
    '> • **Yêu cầu:** Không cần login acc, gửi link deco trực tiếp.\n' +
    '> • **Cách mua:** Mở ticket ngay tại https://discord.com/channels/1483387861167509556/1510517481087963158'
           );
} else if (luaChon === 'gia_netflix') {
                priceEmbed.setDescription(
                    '## <a:arr_emoji_112:1527476159829250098> Bảng Giá Netflix\n\n' +
                    'Profile riêng:\n' +
                    '> 1 tháng: 55.000đ\n' +
                    '> 3 tháng: 165.000đ\n\n' +
                    'Acc cấp riêng ( gồm 5 profile)\n' +
                    '> 200.000đ / 1 tài khoản'
                );
            } else if (luaChon === 'gia_youtube') {
                priceEmbed.setDescription(
                    '## <:emoji_119:1584204275532439643> YouTube Premium\n\n' +
                    '**là dạng family, có thể gia hạn**\n' +
                    '> 1 tháng: 20.000đ\n' +
                    '> 3 tháng: 60.000đ\n' +
                    '> 6 tháng: 200.000đ\n' +
                    '> 1 năm: 360.000đ\n' +
                    '> vĩnh viễn: 555.000đ\n\n' +
                    '<a:arr_cham_than:1514827502831403058> **Yêu cầu: Phải là mail chưa tham gia nhóm gia đình nào, trừ gia đình của sốp**'
);} else if (luaChon === 'gia_khac') {
                priceEmbed.setDescription(
                    '# <:arr_tuc:1527353957679239288> bảng giá thập cẩm\n\n' +
                    '**Locket Gold**\n' +
                    '> locket gold 1 năm bảo hành full: 25.000đ\n' +
                    '> locket gold vĩnh viễn bảo hành 1 năm: 40.000đ\n\n' +
                    '**Spotify Premium** (nâng chính chủ)\n' +
                    '> 1 tháng: 45.000đ\n' +
                    '> 3 tháng: 80.000đ\n' +
                    '> 6 tháng: 150.000đ\n' +
                    '> 12 tháng: 290.000đ\n' +
                    '> vĩnh viễn: 450.000đ\n\n' +
                    '**Chat Gipiti Plus**\n' +
                    '> 1 tháng: 150.000đ\n' +
                    '> 2 tháng: 300.000đ\n' +
                    '> dùng chung (tkhoan share): 90.000đ'
                );
            
            } else {
                priceEmbed.setDescription(`Chưa có giá cho mục: **${luaChon}**`);
            }

                        await interaction.editReply({
                embeds: [priceEmbed]
            });

                
              
          
        } catch (error) {
            console.error(error);
        }
    }
});
                

    function parseAmount(raw) {
  if (!raw) return null;
  const cleaned = raw.toLowerCase().replace(/,/g, '').trim();
  if (cleaned.endsWith('k')) return Math.round(parseFloat(cleaned) * 1000);
  if (cleaned.endsWith('m')) return Math.round(parseFloat(cleaned) * 1_000_000);
  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? Math.round(num) : null;
}

const WATCH_CHANNEL_ID = '1583338022395711630';
const TICKET_CATEGORY_ID = '1584546232842457229'; 
const STAFF_ROLE_ID = '1498243797631500328';

// 5 mốc role đã xếp từ cao xuống thấp (5m -> 50k)
const VIP_ROLES = [
{ minPoints: 1,       roleId: '1586233822184476814' },
  { minPoints: 5000000, roleId: '1587327058210586674' },
  { minPoints: 1000000, roleId: '1587326769948790966' },
  { minPoints: 500000,  roleId: '1587326143768567849' },
  { minPoints: 200000,  roleId: '1587325797742678153' },
  { minPoints: 50000,   roleId: '1587324702681211054' },
];

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;

  // === DÁN VÀO DÒNG 511 ===
  if (message.channelId === WATCH_CHANNEL_ID) {
    // 1. Tìm kênh ticket nằm trong Category Ticket mà member này có quyền truy cập
    const ticketChannel = message.guild.channels.cache.find(
      (ch) =>
        ch.parentId === TICKET_CATEGORY_ID &&
        ch.isTextBased() &&
        ch.permissionOverwrites.cache.has(message.author.id)
    );

    if (!ticketChannel) return; // Nếu member chưa mở ticket nào thì bỏ qua

    try {
      // 2. Gọi API Tatsu lấy tổng tiền đã chi của khách
       const response = await fetch(
        'https://api.' + 'tatsu.gg/v1/guilds/' + message.guild.id + '/members/' + message.author.id + '/points',
        {
          method: 'GET',
          headers: {
            // Đổi tên biến bên dưới cho khớp với file config.js của bạn
            Authorization: config.tatsuApiKey, 
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        const soTienDaChi = data.points || 0;

        // 3. Đối chiếu với 5 mốc (5m -> 50k) để tìm mốc cao nhất khách đạt được
        const mocDatDuoc = VIP_ROLES.find((tier) => soTienDaChi >= tier.minPoints);

        if (mocDatDuoc) {
          const member = await message.guild.members.fetch(message.author.id);

          // Add role trong âm thầm nếu khách chưa có
          if (!member.roles.cache.has(mocDatDuoc.roleId)) {
            await member.roles.add(mocDatDuoc.roleId);
          }
        }
      }
    } catch (error) {
      console.error('Lỗi khi check điểm Tatsu hoặc add role:', error);
    }

    // 4. Chỉ gửi thông báo legit bình thường như cũ
    await ticketChannel.send({
      content: `Ticket đã legit thành công. <@&${STAFF_ROLE_ID}> lo mà check rồi đóng ticket đi nhe <a:emoji_131:1584760589350076459>`,
      allowedMentions: { roles: [STAFF_ROLE_ID] },
    });

    return;
  }
  
    // --- DÁN CODE LỆNH +SEND VÀO ĐÂY (NGAY TRƯỚC DÒNG 561) ---
    if (message.content.startsWith('+send ')) {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
        return message.reply('Bạn không có quyền dùng lệnh này.');
      }

      const targetChannel = message.mentions.channels.first();
      if (!targetChannel) {
        return message.reply('Sai cú pháp! Hãy dùng: `+send #ten-kenh Nội dung`');
      }

      const content = message.content.replace(/^\+send\s+<#\d+>\s*/, '').trim();
      const files = message.attachments.map((attachment) => attachment.url);

      if (!content && files.length === 0) {
        return message.reply('Bạn chưa nhập nội dung hoặc đính kèm ảnh.');
      }

      try {
        await targetChannel.send({
          content: content || null,
          files: files,
        });
        await message.delete().catch(() => {});
      } catch (error) {
        console.error(error);
        message.reply('Không thể gửi tin nhắn vào kênh đó.');
      }
    }
  if (!message.content.startsWith('!qr')) return;

  console.log('[QR] Nhan lenh:', message.content);

  try {
    const args = message.content.slice(3).trim().split(/\s+/);
    const amount = parseAmount(args[0]);
    if (!amount) {
      return await message.reply('Nhập số tiền hợp lệ nhé, ví dụ: `!qr 35000` hoặc `!qr 35k`.');
    }

      const bankBin = '970449'; // Mã BIN chuẩn ngân hàng LPBank (LienVietPostBank)
    const account = '0328615189';
    const rawMemo = args.slice(1).join(' ') || `TT ${amount}`;

    // Tạo chuỗi chuẩn VietQR EMVCo
    function buildVietQR(bin, acc, amt, memo) {
      const f = (id, val) => id + String(val.length).padStart(2, '0') + val;
      const merchantAcc = f('00', 'A000000727') + f('01', f('00', bin) + f('01', acc)) + f('02', 'QRIBFTTA');
      const addData = f('08', memo);
      let payload = f('00', '01') + f('01', '12') + f('38', merchantAcc) + f('53', '704') + f('54', String(amt)) + f('58', 'VN') + f('62', addData) + '6304';
      let crc = 0xFFFF;
      for (let i = 0; i < payload.length; i++) {
        crc ^= payload.charCodeAt(i) << 8;
        for (let j = 0; j < 8; j++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
      }
      return payload + (crc & 0xFFFF).toString(16).toUpperCase().padStart(4, '0');
    }

    const qrText = buildVietQR(bankBin, account, amount, rawMemo);
      const qrUrl =
    'https://' + 'api.' + 'qrserver.com' +
    `/v1/create-qr-code/?size=280x280&margin=16&color=1E293B&bgcolor=FFFFFF&data=${encodeURIComponent(qrText)}`;

    const res = await fetch(qrUrl);
    if (!res.ok) throw new Error(`QR Server loi ${res.status}`);
    const imgBuffer = Buffer.from(await res.arrayBuffer());
    const qrFile = new AttachmentBuilder(imgBuffer, { name: 'vietqr.png' });

    const embed = new EmbedBuilder()
      .setTitle(`QR chuyển khoản — ${amount.toLocaleString('vi-VN')}đ`)
      .setDescription(`Ngân hàng: **LPBank**\nSTK: **${account}**\nChủ TK: **NGUYEN DINH PHUONG THAO**\nNội dung: \`${rawMemo}\``)
      .setImage('attachment://vietqr.png')
      .setColor(0xB8D8F8);

    await message.reply({ embeds: [embed], files: [qrFile] });
       
  } catch (err) {
    console.error('[QR ERROR]', err);
  }
    
    // --------------------------------------------------------

  }); // <--- Đây là dòng 561 cũ của bạn

console.log('Dang goi login voi token:', token ? 'Co token' : 'KHONG CO TOKEN');
client.login(token)
  .then(() => console.log('Login Discord thanh cong!'))
  .catch((err) => console.error('LOI LOGIN DISCORD:', err));


const http = require('http');
const PORT = process.env.PORT || 3000;

http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.write('Bot is alive!');
  res.end();
}).listen(PORT, '0.0.0.0', () => {
  console.log(`Web server dang chay tai cong ${PORT}`);
});

// Chống sập bot khi gặp lỗi bất ngờ
process.on('unhandledRejection', (err) => {
  console.error('Lỗi chưa được bắt:', err);
});
