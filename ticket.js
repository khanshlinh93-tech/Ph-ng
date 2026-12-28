const {
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ChannelType,
    PermissionsBitField
} = require('discord.js');

// ================= 1. ĐIỀN ID SERVER CỦA BẠN VÀO ĐÂY =================
const CATEGORY_BUY_ID = '1584546232842457229';         // Category chứa các kênh sau khi bấm Ticket Buy
const CATEGORY_SUPPORT_ID = '1584546563697545216'; // Category chứa các kênh sau khi bấm Ticket Support
const STAFF_ROLE_ID = '1541326500463124531';  
const MAX_TICKETS = 4;           // ID Role nhân viên hỗ trợ

// ================= 2. TỰ CHỈNH SỬA NỘI DUNG BẢNG TICKET =================
const PANEL_CONFIG = {
    mauVien: '#ffb6c1', // Mã màu viền bên trái (hồng pastel)
    tieuDe: '✦ Kiwii\'s tickets 𐙚',
    noiDung: 
        '︶︶︶︶︶︶︶︶୨୧︶︶︶︶︶︶︶︶\n' +
        '╭・ only open a ticket to.... ︵ ★\n' +
        '＊   \' **buy** products / services ⪩.⪨.\n' +
        '(ᐢ..ᐢ)   ♪   ⌗ **support** & questions\n' +
        '⋮     .    ○ link with us\n' +
        '───────────────────────\n' +
        '♡     . **troll ticket = ban** 🤍',
    footerText: 'Kiwi • ticket system',
    nutBuy: {
        tenNut: '<a:kw_buom:1514525740958224444> buy',
        emoji: '<a:kw_buom:1514525740958224444>'
    },
    nutSupport: {
        tenNut: '<a:kw_buom:1514525740958224444> support',
        emoji: '<a:kw_buom:1514525740958224444>'
    }
};
// =======================================================================

module.exports = {
    // 1. Gửi bảng tạo ticket khi gõ !setupticket
    sendPanel: async (message) => {
        const embed = new EmbedBuilder()
            .setColor(PANEL_CONFIG.mauVien)
            .setTitle(PANEL_CONFIG.tieuDe)
            .setDescription(PANEL_CONFIG.noiDung)
            .setFooter({ text: PANEL_CONFIG.footerText });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('ticket_buy')
                .setLabel(PANEL_CONFIG.nutBuy.tenNut)
                .setEmoji(PANEL_CONFIG.nutBuy.emoji)
                .setStyle(ButtonStyle.Secondary),
            new ButtonBuilder()
                .setCustomId('ticket_support')
                .setLabel(PANEL_CONFIG.nutSupport.tenNut)
                .setEmoji(PANEL_CONFIG.nutSupport.emoji)
                .setStyle(ButtonStyle.Secondary)
        );

        await message.channel.send({ embeds: [embed], components: [row] });
    },

    // 2. Xử lý khi bấm nút Ticket Buy, Ticket Support hoặc Đóng Ticket
    handleButton: async (interaction) => {
        const { customId, guild, user } = interaction;

        // MỞ TICKET
        if (customId === 'ticket_buy' || customId === 'ticket_support') {
            const isBuy = customId === 'ticket_buy';
            const loaiTicket = isBuy ? 'buy' : 'support';
            const targetCategoryId = isBuy ? CATEGORY_BUY_ID : CATEGORY_SUPPORT_ID; // Tự động chọn Category tương ứng

            const cleanUsername = user.username.toLowerCase().replace(/[^a-z0-9]/g, '');
            const tenKenh = `${loaiTicket}-${cleanUsername}`;

            // Kiểm tra khách đã có kênh này đang mở chưa
            const kenhTonTai = guild.channels.cache.find(c => c.name === tenKenh);
            if (kenhTonTai) {
                return interaction.reply({
                    content: `<a:kw_tucgian:1527353424864088255> Bạn đang có một ticket **${loaiTicket.toUpperCase()}** mở tại ${kenhTonTai} rồi!`,
                    ephemeral: true
                });
            }

            await interaction.deferReply({ ephemeral: true });

            // Tạo kênh mới vào đúng Category Buy hoặc Support
            const ticketChannel = await guild.channels.create({
                name: tenKenh,
                type: ChannelType.GuildText,
                parent: targetCategoryId,
                permissionOverwrites: [
                    {
                        id: guild.id,
                        deny: [PermissionsBitField.Flags.ViewChannel],
                    },
                    {
                        id: user.id,
                        allow: [
                            PermissionsBitField.Flags.ViewChannel,
                            PermissionsBitField.Flags.SendMessages,
                            PermissionsBitField.Flags.AttachFiles
                        ],
                    },
                    {
                        id: STAFF_ROLE_ID,
                        allow: [
                            PermissionsBitField.Flags.ViewChannel,
                            PermissionsBitField.Flags.SendMessages,
                            PermissionsBitField.Flags.AttachFiles
                        ],
                    },
                ],
            });

            // Tin nhắn chào mừng bên trong kênh vừa tạo
            const loiChao = isBuy
                ? `Chào ${user}, cảm ơn bạn đã mở **Ticket Mua Hàng**!\nVui lòng gửi tên sản phẩm/gói bạn muốn mua, <@&${STAFF_ROLE_ID}> sẽ báo giá và hỗ trợ ngay.`
                : `Chào ${user}, bạn đã mở **Ticket Hỗ Trợ**!\nVui lòng mô tả vấn đề bạn đang gặp phải, <@&${STAFF_ROLE_ID}> sẽ kiểm tra giúp bạn.`;

            const welcomeEmbed = new EmbedBuilder()
                .setColor(PANEL_CONFIG.mauVien)
                .setTitle(`✦ ${loaiTicket.toUpperCase()} TICKET 𐙚`)
                .setDescription(loiChao)
                .setTimestamp();

            const closeRow = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId('dong_ticket')
                    .setLabel('Đóng Ticket')
                    .setEmoji('🔒')
                    .setStyle(ButtonStyle.Danger)
            );

            await ticketChannel.send({
                content: `${user} | <@&${STAFF_ROLE_ID}>`,
                embeds: [welcomeEmbed],
                components: [closeRow]
            });

            await interaction.editReply({
                content: `✅ Đã tạo ticket thành công tại ${ticketChannel}`
            });
        }

         // ĐÓNG TICKET BẰNG NÚT BẤM
        if (customId === 'dong_ticket') {
            await interaction.reply('🔒 Ticket sẽ tự động xóa sau **5 giây**...');
            setTimeout(() => {
                interaction.channel.delete().catch(() => {});
            }, 5000);
        }
    },

    // 3. ĐÓNG TICKET BẰNG LỆNH GÕ (!close)
    closeCommand: async (message) => {
        // Kiểm tra xem kênh đang gõ lệnh có phải là kênh ticket không
        const isTicketChannel =
            message.channel.parentId === CATEGORY_BUY_ID ||
            message.channel.parentId === CATEGORY_SUPPORT_ID;

        if (!isTicketChannel) {
            return message.reply('❌ Lệnh này chỉ dùng được bên trong kênh ticket!');
        }

        await message.channel.send('🔒 Ticket sẽ tự động xóa sau **5 giây**...');
        setTimeout(() => {
            message.channel.delete().catch(() => {});
        }, 5000);
    }
};