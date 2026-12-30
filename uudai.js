const { Events, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = (client) => {
    client.on(Events.GuildMemberAdd, async (member) => {
        // Bỏ qua nếu thành viên mới là bot
        if (member.user.bot) return;

        try {
            // Thay ID_KENH_TICKET bên dưới bằng ID thật của kênh mở ticket
            const idKenhTicket = '1510517481087963158'; 
            const linkKenhTicket = `https://discord.com/channels/1483387861167509556/1510517481087963158/${idKenhTicket}`;

            const noiDungTinNhan = 
`# <a:emoji_139:1587136779847209134> ƯU ĐÃI CHÀO MỪNG THÀNH VIÊN MỚI 

* Chào mừng ${member} đã ghé thăm với **${member.guild.name}**
* Để chào đón thành viên mới, shop gửi tặng bạn những ưu đãi đặc biệt cho lần đầu trải nghiệm. Đừng bỏ lỡ nhé!! <a:chayvong:1587137790758494369>

### <a:lovu:1587137382560309383> Bảng giá ưu đãi:
* Nicho trial 3 tháng: **45k**
* Nicho trial 4 tháng: **55k**
* Nicho 2 tháng: **88k**
* Nicho 1 năm: **800k**

### <a:lovu:1587137382560309383> Ưu đãi dịch vụ khác:
* deco login chỉ từ 21k
* gip từ 30k/1

Cảm ơn bạn đã ghé thăm! Chúc bạn có trải nghiệm thật vui vẻ cùng shop! <a:thank:1584466392906862664>`;

            const embedUuDai = new EmbedBuilder()
                .setColor(0xFFFFFE)
                .setDescription(noiDungTinNhan);

            // Tạo nút bấm dẫn tới kênh ticket
            const nutTicket = new ButtonBuilder()
                .setLabel('Mở Ticket Nhận Ưu Đãi Ngay')
                .setEmoji('<a:emoji_138:1587136762906415335>') // Bạn cũng có thể đổi thành ID emoji của server, vd: '1587137382560309383'
                .setStyle(ButtonStyle.Link)
                .setURL(linkKenhTicket);

            const hangNut = new ActionRowBuilder().addComponents(nutTicket);

            await member.send({ 
                embeds: [embedUuDai], 
                components: [hangNut] 
            });

            console.log(`Đã gửi DM ưu đãi cho ${member.user.tag}`);
        } catch (error) {
            console.log(`Không thể gửi DM cho ${member.user.tag} (Có thể họ đã khóa DM).`);
        }
    });
};