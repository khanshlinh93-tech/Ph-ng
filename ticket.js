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
const MAX_TICKETS = 4; 
const LOG_CHANNEL_ID = '1498503086371508305'; // ID kênh lưu lịch sử ticket trong server (để trống '' nếu không dùng)                            // Số lượng ticket tối đa mỗi người

// ================= 2. TỰ CHỈNH SỬA NỘI DUNG BẢNG TICKET =================
const PANEL_CONFIG = {
    mauVien: '#ffb6c1', // Mã màu viền bên trái (hồng pastel)
    tieuDe: '✦ Kiwii\'s tickets 𐙚',
    noiDung: 
        '╭・ Vui lòng mở ticket đúng mục/mục đích.\n' +
        '> **Buy:** mua sản phẩm.\n' +
        '> **Sup:** hỗ trợ và giải đáp thắc mắc.\n' +
        '───────────────────────\n\n' +
        '<a:kw_canh_bao:1505779536061796513> **LƯU Ý:** Vui lòng không mở ticket với mục đích troll, spam hoặc phá rối.\n' +
        'Những trường hợp cố tình vi phạm có thể bị xử lý bằng hình thức ban',
    anhBanner: 'https://cdn.discordapp.com/attachments/1535884106670276698/1587055437390545007/IMG_5337.png?ex=6b338c0e&is=6b323a8e&hm=c3bac4dd91eca78c60d1d3b8cfec55e1bb77867c4a7e16b901a2fb11f0ee8980&',
    footerText: 'Kiwi • ticket system',
    nutBuy: {
        tenNut: 'BUY',
        emoji: '<a:kw_buom:1514525740958224444>'
    },
    nutSupport: {
        tenNut: 'SUPPORT',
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
  // 3. ĐÓNG TICKET & GỬI TRANSCRIPT VỀ DM CHO MEMBER (!close hoặc +close) - CHỈ ADMIN
       closeCommand: async (message) => {
        if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return;
        }

        const isTicketChannel =
            message.channel.parentId === CATEGORY_BUY_ID ||
            message.channel.parentId === CATEGORY_SUPPORT_ID ||
            message.channel.name.startsWith('buy-') ||
            message.channel.name.startsWith('support-') ||
            message.channel.name.startsWith('od-');

        if (!isTicketChannel) {
            return message.reply('❌ Lệnh này chỉ dùng được bên trong kênh ticket!');
        }

        await message.channel.send('🔒 Đang lưu lịch sử trò chuyện và đóng ticket sau **5 giây**...');

        try {
            // 1. Lấy full 100% tin nhắn trong kênh
            let allMessages = [];
            let lastId;
            while (true) {
                const options = { limit: 100 };
                if (lastId) options.before = lastId;
                const fetched = await message.channel.messages.fetch(options);
                allMessages.push(...fetched.values());
                if (fetched.size < 100) break;
                lastId = fetched.last().id;
            }
            allMessages.reverse();

            // 2. Tạo nội dung file .txt (lọc bỏ tin nhắn hệ thống của bot)
            let logText = `=== LỊCH SỬ TICKET: #${message.channel.name} ===\n`;
            logText += `Server: ${message.guild.name}\n`;
            logText += `Đóng bởi: ${message.author.tag}\n`;
            logText += `Thời gian đóng: ${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}\n`;
            logText += `==========================================\n\n`;

            for (const msg of allMessages) {
                if (msg.author.bot) continue; // Bỏ qua tin nhắn của bot cho sạch log
                const time = new Date(msg.createdTimestamp).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
                const content = msg.content ? msg.content : '[Hình ảnh / Tệp đính kèm]';
                const attachments = msg.attachments.size > 0
                    ? ` (Link đính kèm: ${msg.attachments.map(a => a.url).join(', ')})`
                    : '';
                logText += `[${time}] ${msg.author.tag}: ${content}${attachments}\n`;
            }

            const transcriptFile = {
                attachment: Buffer.from(logText, 'utf-8'),
                name: `transcript-${message.channel.name}.txt`
            };

             // 3. Tìm chủ nhân ticket
            let customerId = null;
            if (message.channel.topic && message.channel.topic.startsWith('TicketOwner:')) {
                customerId = message.channel.topic.split(':')[1];
            } else {
                const userOverwrite = message.channel.permissionOverwrites.cache.find(
                    ow => ow.type === 1 && ow.id !== message.client.user.id
                );
                if (userOverwrite) customerId = userOverwrite.id;
            }

            // Tạo Embed dùng chung cho cả Member và Kênh Log
            const logEmbed = new EmbedBuilder()
                .setColor(PANEL_CONFIG.mauVien)
                .setTitle('📄 LỊCH SỬ TICKET ĐÃ ĐÓNG')
                .setDescription(
                    `• **Ticket:** \`#${message.channel.name}\`\n` +
                    `• **Khách hàng:** ${customerId ? `<@${customerId}>` : 'Không xác định'}\n` +
                    `• **Đóng bởi:** ${message.author}\n\n` +
                    `File transcript chi tiết được đính kèm bên trên nhé! <a:thank:1584466392906862664>`
                )
                .setFooter({ text: PANEL_CONFIG.footerText })
                .setTimestamp();

            // 4A. Gửi về DM cho Member
            if (customerId) {
                const customer = await message.client.users.fetch(customerId).catch(() => null);
                if (customer) {
                    await customer.send({
                        embeds: [logEmbed],
                        files: [transcriptFile]
                    }).catch(() => {});
                }
            }

            // 4B. Gửi vào kênh Log Ticket của Server (NẰM NGAY DƯỚI ĐOẠN GỬI CHO MEMBER)
            if (LOG_CHANNEL_ID) {
                const logChannel = await message.guild.channels.fetch(LOG_CHANNEL_ID).catch(() => null);
                if (logChannel) {
                    await logChannel.send({
                        embeds: [logEmbed],
                        files: [transcriptFile]
                    }).catch((err) => console.error('Lỗi gửi vào kênh Log:', err));
                }
            }
        } catch (err) {
            console.error('Lỗi khi tạo/gửi transcript:', err);
        }

        // 5. Xóa kênh sau 5 giây
        setTimeout(() => {
            message.channel.delete().catch(() => {});
        }, 5000);
    }
};
 // 4. LỆNH XÁC NHẬN ĐƠN HÀNG (+od <tên đơn>)
    orderCommand: async (message) => {
        const isStaff =
            message.member.roles.cache.has(STAFF_ROLE_ID) ||
            message.member.permissions.has(PermissionsBitField.Flags.Administrator);

        if (!isStaff) return;

        const isTicketChannel =
            message.channel.parentId === CATEGORY_BUY_ID ||
            message.channel.parentId === CATEGORY_SUPPORT_ID ||
            message.channel.name.startsWith('buy-') ||
            message.channel.name.startsWith('support-') ||
            message.channel.name.startsWith('od-');

        if (!isTicketChannel) {
            return message.reply('❌ Lệnh `+od` chỉ dùng được bên trong kênh ticket!');
        }

        const tenDon = message.content.slice(3).trim();
        if (!tenDon) {
            return message.reply('⚠️ Vui lòng nhập tên đơn hàng! Ví dụ: `+od hihi`');
        }

        // Nối thêm tên đơn vào cuối tên kênh hiện tại (vd: buy-fadedkiss -> buy-fadedkiss-hihi)
        const tenDonSach = tenDon.toLowerCase().replace(/\s+/g, '-');
        const tenKenhMoi = `${message.channel.name}-${tenDonSach}`;
        await message.channel.setName(tenKenhMoi).catch(() => {});

        // Tìm chủ nhân ticket
        let customerId = null;
        if (message.channel.topic && message.channel.topic.startsWith('TicketOwner:')) {
            customerId = message.channel.topic.split(':')[1];
        } else {
            const userOverwrite = message.channel.permissionOverwrites.cache.find(
                ow => ow.type === 1 && ow.id !== message.client.user.id
            );
            if (userOverwrite) customerId = userOverwrite.id;
        }

        // Embed gửi về DM cho khách
        const dmEmbed = new EmbedBuilder()
            .setColor(PANEL_CONFIG.mauVien)
            .setTitle('<a:timtim:1584761012652081202> Thông báo nhỏ đến khách iu!')
            .setDescription(
                `> Sản phẩm khách iu vừa đặt là hàng pre-order. Vì vậy, khách iu vui lòng kiên nhẫn chờ sốp xử lý đơn hàng trong khoảng **24–48 giờ** nha!\n` +
                `> Sốp sẽ cố gắng hoàn tất và gửi sản phẩm đến khách iu trong thời gian sớm nhất có thể. <:kw_dorogrin:1531541893047910550>\n\n` +
                `Cảm ơn khách iu đã tin tưởng, lựa chọn và ủng hộ **kiwi**! Chúc khách iu có một trải nghiệm mua sắm thật vui vẻ nhe! `
            )
            .setFooter({ text: PANEL_CONFIG.footerText })
            .setTimestamp();

        // Embed thông báo hiển thị trong kênh Ticket
        const ticketEmbed = new EmbedBuilder()
            .setColor(PANEL_CONFIG.mauVien)
            .setTitle('⏳ ĐƠN HÀNG ĐANG ĐƯỢC XỬ LÝ')
            .setDescription(
                `• **Khách hàng:** ${customerId ? `<@${customerId}>` : 'Khách hàng'}\n` +
                `• **Sản phẩm / Đơn:** \`${tenDon}\`\n` +
                `• **Trạng thái:** Đang xử lý (24–48h)\n\n` +
                `Đơn hàng đã được ghi nhận, shop sẽ sớm xử lí và gửi sản phẩm tới khách iu ạ <:kw_om_hoa:1542549499187036210>`
            )
            .setTimestamp();

        // Gửi DM về cho khách
        if (customerId) {
            const customer = await message.client.users.fetch(customerId).catch(() => null);
            if (customer) {
                await customer.send({ embeds: [dmEmbed] }).catch(() => {});
            }
        }

        // Gửi thông báo vào kênh Ticket
        await message.channel.send({
            content: customerId ? `<@${customerId}>` : null,
            embeds: [ticketEmbed]
        });
    }