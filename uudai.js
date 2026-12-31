const { Events, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const fs = require('fs');
const path = require('path');

// Tạo đường dẫn tới file lưu danh sách người đã nhận ưu đãi
const fileDuLieu = path.join(__dirname, 'danhsach_uudai.json');

// Hàm đọc danh sách ID đã nhận
function layDanhSachDaNhan() {
    if (!fs.existsSync(fileDuLieu)) {
        fs.writeFileSync(fileDuLieu, JSON.stringify([]));
        return [];
    }
    const data = fs.readFileSync(fileDuLieu, 'utf8');
    return JSON.parse(data);
}

// Hàm lưu thêm ID mới vào danh sách
function luuNguoiDaNhan(userId) {
    const danhSach = layDanhSachDaNhan();
    if (!danhSach.includes(userId)) {
        danhSach.push(userId);
        fs.writeFileSync(fileDuLieu, JSON.stringify(danhSach, null, 2));
    }
}

module.exports = (client) => {
    client.on(Events.GuildMemberAdd, async (member) => {
        if (member.user.bot) return;

        // 1. Kiểm tra xem người này đã từng nhận ưu đãi chưa
        const danhSachDaNhan = layDanhSachDaNhan();
        if (danhSachDaNhan.includes(member.id)) {
            console.log(`${member.user.tag} đã từng nhận ưu đãi trước đó -> Bỏ qua.`);
            return; // Dừng lại, không gửi nữa
        }

        try {
            // Thay ID_KENH_TICKET bằng ID kênh ticket của bạn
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
Nếu chưa biết cách mua, bạn có thể tham khảo ở https://discord.com/channels/1483387861167509556/1588078599087591424 nhé 

Cảm ơn bạn đã ghé thăm! Chúc bạn có trải nghiệm thật vui vẻ cùng shop! <a:thank:1584466392906862664>`;

            const embedUuDai = new EmbedBuilder()
                .setColor(0xFFFFFE)
                .setDescription(noiDungTinNhan);

            const nutTicket = new ButtonBuilder()
                .setLabel('Mở Ticket Để Nhận Ưu Đãi')
                .setEmoji('<a:emoji_138:1587136762906415335>')
                .setStyle(ButtonStyle.Link)
                .setURL(linkKenhTicket);

            const hangNut = new ActionRowBuilder().addComponents(nutTicket);

            // 2. Gửi tin nhắn DM
            await member.send({ 
                embeds: [embedUuDai], 
                components: [hangNut] 
            });

            // 3. Ghi nhận ID người dùng vào file để lần sau không gửi lại
            luuNguoiDaNhan(member.id);
            console.log(`Đã gửi DM ưu đãi lần đầu và lưu ID của ${member.user.tag}`);

        } catch (error) {
            console.log(`Không thể gửi DM cho ${member.user.tag} (Có thể họ đã khóa DM).`);
        }
    });
};