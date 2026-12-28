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
const STAFF_ROLE_ID = '1541326500463124531';       // ID Role nhân viên hỗ trợ
const MAX_TICKETS = 4;                             // Số lượng ticket tối đa mỗi người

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
    anhBanner: '', // Dán link ảnh banner vào đây nếu muốn chèn ảnh dưới cùng (để trống '' nếu không dùng)
    footerText: 'Kiwi • ticket system',
    nutBuy: {
        tenNut: 'buy',
        emoji: '<a:kw_buom:1514525740958224444>'
    },
    nutSupport: {
        tenNut: 'support',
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

        if (PANEL_CONFIG.anhBanner) {
            embed.setImage(PANEL_CONFIG.anhBanner);
        }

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

    // 2. Xử lý khi bấm nút Ticket Buy hoặc Ticket Support
    handleButton: async (interaction) => {
        const { customId, guild, user } = interaction;

        if (customId === 'ticket_buy' || customId === 'ticket_support') {
            const isBuy = customId === 'ticket_buy';
            const loaiTicket = isBuy ? 'buy' : 'support';
            const targetCategoryId = isBuy ? CATEGORY_BUY_ID : CATEGORY_SUPPORT_ID;

            // Đếm tổng số kênh ticket đang mở của khách này
            const userTickets = guild.channels.cache.filter(
                c => (c.parentId === CATEGORY_BUY_ID || c.parentId === CATEGORY_SUPPORT_ID) &&
                     c.topic === `TicketOwner:${user.id}`
            );

            // Kiểm tra giới hạn tối đa 4 ticket
            if (userTickets.size >= MAX_TICKETS) {
                const danhSachKenh = userTickets.map(c => `${c}`).join(', ');
                return interaction.reply({
                    content: `<a:kw_tucgian:1527353424864088255> Bạn chỉ được mở tối đa **${MAX_TICKETS} ticket** cùng lúc!\nCác kênh hiện tại của bạn: ${danhSachKenh}`,
                    ephemeral: true
                });
            }

            await interaction.deferReply({ ephemeral: true });

            const cleanUsername = user.username.toLowerCase().replace(/[^a-z0-9]/g, '');
            const soThuTu = userTickets.size + 1;
            const tenKenh = `${loaiTicket}-${cleanUsername}-${soThuTu}`;

            // Tạo kênh mới vào đúng Category Buy hoặc Support
            const ticketChannel = await guild.channels.create({
                name: tenKenh,
                type: ChannelType.GuildText,
                parent: targetCategoryId,
                topic: `TicketOwner:${user.id}`,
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
              // Tin nhắn chào mừng bên trong kênh vừa tạo
              // Tin nhắn chào mừng bên trong kênh vừa tạo
            const loiChao = isBuy
                ? `He nhô ${user}! <a:timtim:1584761012652081202>\n\n` +
                  `Cảm ơn bạn đã ghé shop và dành sự quan tâm đến sản phẩm của chúng mình ạa\n\n` +
                  `Bạn cứ thoải mái chia sẻ sản phẩm hoặc gói dịch vụ mà bạn đang quan tâm tại đây nha. Admin sẽ sớm có mặt để tư vấn, giải đáp thắc mắc và gửi báo giá chi tiết cho bạn.\n\n` +
                  `**Một chút lưu ý nhỏ:**\n` +
                  `> Bạn có thể hỏi bất cứ điều gì về sản phẩm trước khi quyết định mua.\n` +
                  `> Nếu có yêu cầu riêng, đừng ngần ngại chia sẻ với admin nhé!\n` +
                  `> Trong lúc chờ phản hồi, bạn hãy kiên nhẫn một chút nha. Chúng mình sẽ hỗ trợ bạn sớm nhất có thể.\n\n` +
                  `Cảm ơn bạn đã lựa chọn shop. Chúc bạn có một ngày thật vui vẻ! <a:thank:1584466392906862664>`
                : `Chào ${user}, bạn đã mở **Ticket Hỗ Trợ**!\nVui lòng mô tả vấn đề bạn đang gặp phải, <@&${STAFF_ROLE_ID}> sẽ kiểm tra giúp bạn.`;

            const welcomeEmbed = new EmbedBuilder()
                .setColor(PANEL_CONFIG.mauVien)
                .setTitle(`✦ ${loaiTicket.toUpperCase()} TICKET 𐙚`)
                .setDescription(loiChao)
                .setTimestamp();

            await ticketChannel.send({
                content: `${user} | <@&${STAFF_ROLE_ID}>`,
                embeds: [welcomeEmbed]
            });

            await interaction.editReply({
                content: `✅ Đã tạo ticket thành công tại ${ticketChannel} (${userTickets.size + 1}/${MAX_TICKETS})`
            });
                
        }
    },

    // 3. ĐÓNG TICKET BẰNG LỆNH GÕ (!close) - CHỈ ADMIN
    closeCommand: async (message) => {
        // Chỉ người có quyền Administrator mới dùng được lệnh này
        if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return; 
        }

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