const { Events, PermissionsBitField, EmbedBuilder } = require('discord.js');

module.exports = (client) => {
  // === SỬA 3 DÒNG NÀY ===
  const LEGIT_CHANNEL_ID = '1583338022395711630';
  const EMOJI_DAU = '<a:kw_xoayxoay:1527476159829250098>'; 
  const EMOJI_CUOI = '<a:thank:1584466392906862664>';
  // ======================

  client.on(Events.MessageCreate, async (message) => {
    if (message.author.bot) return;
    if (message.content.trim().toLowerCase() !== '!done') return;

    let customer = null;

    // 1. Tìm khách từ Channel Topic
    if (message.channel.topic) {
      const idMatch = message.channel.topic.match(/\d{17,20}/);
      if (idMatch) {
        customer = await client.users.fetch(idMatch[0]).catch(() => null);
      }
    }

    // 2. Tìm khách từ tin nhắn chào mừng đầu tiên của bot ticket
    if (!customer) {
      const firstMessages = await message.channel.messages.fetch({ after: '0', limit: 5 }).catch(() => null);
      const welcomeMsg = firstMessages?.find((m) => m.author.bot && m.mentions.users.size > 0);
      if (welcomeMsg) {
        customer = welcomeMsg.mentions.users.find((u) => !u.bot) || null;
      }
    }

    // 3. Tìm khách trong danh sách thành viên của kênh ticket
    if (!customer && message.guild) {
      await message.guild.members.fetch().catch(() => null);
      const ticketMember = message.channel.members.find(
        (m) =>
          !m.user.bot &&
          m.id !== message.author.id &&
          !m.permissions.has(PermissionsBitField.Flags.ManageMessages)
      );
      customer = ticketMember?.user || null;
    }

    if (!customer) {
      return message.reply('Không tự tìm thấy khách trong kênh này.');
    }

    // Tự động lấy link của chính kênh ticket bạn đang gõ !done
    const ticketLink = `<#${message.channel.id}>`;
    const dmText =
      `${EMOJI_DAU} : Đơn hàng **${ticketLink}** của bạn đã được hoàn thành.\n\n` +
      `Bạn nhớ để lại **feedback** tại kênh <#${LEGIT_CHANNEL_ID}> để shop xác nhận đơn và đảm bảo quyền lợi, các chính sách bảo hành cho bạn nhé.\n\n` +
      `Cảm ơn bạn đã tin tưởng và sử dụng dịch vụ của shop. Chúc bạn có trải nghiệm tốt! ${EMOJI_CUOI}\n` +
      `-# kênh giao dịch: ${ticketLink}`;

    try {
      await customer.send(dmText);
      await message.delete().catch(() => null);

      // Tạo khung Embed hoàn thành đơn gửi trong ticket
      const ticketEmbed = new EmbedBuilder()
        .setColor('#FFB6C1')
        .setDescription(
          `${EMOJI_DAU} Đơn hàng đã được xử lý hoàn tất và chuyển sang trạng thái hoàn thành. Thông báo xác nhận đã được gửi đến khách qua tin nhắn riêng rùi nhe ${EMOJI_CUOI}`
        );

      // 1. Gửi khung Embed ở trên trước
      await message.channel.send({
        embeds: [ticketEmbed]
      });

      // 2. Gửi dòng tag khách xin feedback ở ngay bên dưới Embed
      await message.channel.send(
        `<@${customer.id}> bạn vui lòng cho shop xin 1 feedback tại kênh <#${LEGIT_CHANNEL_ID}> nhé ạaa`
      );

    } catch (err) {
      if (err.code === 50007) {
        await message.channel.send(`Không gửi DM được cho <@${customer.id}> vì khách đang tắt nhận DM từ người lạ.`);
      } else {
        await message.channel.send(`Lỗi gửi DM: \`${err.message}\``);
      }
    }
  });
};