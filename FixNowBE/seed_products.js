const db = require('./src/config/db');

const products = [
  // PHỤ TÙNG
  {
    name: 'Lốp trước Michelin City Grip 2 90/90-14',
    product_code: 'PT-MICH-CG2',
    price: 950000,
    is_service: 0,
    quantity: 50,
    description: 'Lốp Michelin City Grip 2 dành cho xe tay ga (Air Blade, Vision). Chống trượt vượt trội trên đường ướt, bám đường cực tốt nhờ hợp chất silica mới, an toàn trên mọi hành trình.',
    image: 'https://cdn.honda.com.vn/parts/parts/1715848529-633-8b7762a5b67277b07d589f7fb961726a.jpg',
    category_id: 4,
    brand_id: 4,
    vehicle_type_id: 4
  },
  {
    name: 'Nhớt Motul 300V Factory Line 10W40 1L',
    product_code: 'PT-MOTUL-300V',
    price: 450000,
    is_service: 0,
    quantity: 100,
    description: 'Dầu nhớt tổng hợp 100% công nghệ ESTER Core, chuyên dụng cho xe số và xe côn tay hiệu suất cao. Bảo vệ động cơ tối đa, giúp máy bốc và mượt mà.',
    image: 'https://bizweb.dktcdn.net/100/116/615/products/motul-300v-tem-3-lop-phien-ban-2019-2020-nhotchinhhang-vn.jpg?v=1569472304953',
    category_id: 5,
    brand_id: 5,
    vehicle_type_id: 6
  },
  {
    name: 'Bugi NGK Iridium CPR9EAIX-9',
    product_code: 'PT-NGK-IRI01',
    price: 250000,
    is_service: 0,
    quantity: 200,
    description: 'Bugi Iridium cao cấp, tuổi thọ lên đến 50.000km. Đánh lửa nhạy, giúp tiết kiệm xăng và tăng tốc mượt mà. Phù hợp cho nhiều dòng xe tay ga và xe số.',
    image: 'https://bizweb.dktcdn.net/100/081/783/products/bugi-ngk-iridium.jpg?v=1477546765273',
    category_id: 7,
    brand_id: 8,
    vehicle_type_id: null
  },
  {
    name: 'Dây curoa Bando chính hãng Honda Air Blade',
    product_code: 'PT-BANDO-AB125',
    price: 350000,
    is_service: 0,
    quantity: 40,
    description: 'Dây curoa dẫn động Bando cao cấp. Độ bám puly cực tốt, giảm thiểu tối đa hiện tượng trượt, giúp xe tăng tốc êm ái, khắc phục tiếng ồn ở bộ nồi.',
    image: 'https://bizweb.dktcdn.net/100/116/615/products/day-curoa-bando-cho-airblade-125-lead-125-sh-mode-pcx-click-125-vario.jpg?v=1510214695033',
    category_id: 8,
    brand_id: 6,
    vehicle_type_id: 4
  },
  {
    name: 'Má phanh đĩa (Bố thắng) trước chính hãng Honda',
    product_code: 'PT-HONDA-BRAKE',
    price: 135000,
    is_service: 0,
    quantity: 150,
    description: 'Má phanh đĩa trước chính hãng Honda cho xe Wave RSX, Future, Winner. Vật liệu chịu nhiệt tốt, lực phanh chính xác, an toàn và không gây xước đĩa phanh.',
    image: 'https://cdn.honda.com.vn/parts/parts/1715848529-633-8b7762a5b67277b07d589f7fb961726a.jpg',
    category_id: 6,
    brand_id: 1,
    vehicle_type_id: 5
  },
  
  // DỊCH VỤ
  {
    name: 'Dịch vụ bảo dưỡng toàn diện xe tay ga',
    product_code: 'SV-MAINT-SCOOTER',
    price: 250000,
    is_service: 1,
    quantity: 999,
    description: 'Kiểm tra 22 hạng mục toàn diện: vệ sinh nồi, kim phun EFI, kiểm tra bugi, lọc gió, hệ thống phanh, bơm lốp, châm nước mát. Đảm bảo xe vận hành ổn định như mới.',
    image: 'https://shop2banh.vn/images/2021/08/20210817_157b85f6cecf8a800eabef71c0b9a8cf_1629166164.jpg',
    category_id: null,
    brand_id: null,
    vehicle_type_id: 4
  },
  {
    name: 'Cứu hộ kích bình ắc quy tận nơi',
    product_code: 'SV-BATTERY-RESCUE',
    price: 100000,
    is_service: 1,
    quantity: 999,
    description: 'Dịch vụ kích bình ắc quy chuyên nghiệp khi xe không nổ máy. Kỹ thuật viên FixNow sẽ đến tận nơi trong vòng 15-30 phút để hỗ trợ và kiểm tra rò rỉ điện.',
    image: 'https://aloxe.vn/wp-content/uploads/2020/09/cuu-ho-xe-may-6.jpg',
    category_id: 7,
    brand_id: null,
    vehicle_type_id: null
  },
  {
    name: 'Vá lốp không săm lưu động',
    product_code: 'SV-TIRE-RESCUE',
    price: 60000,
    is_service: 1,
    quantity: 999,
    description: 'Vá lốp không săm tận nơi bằng phương pháp vá rút hoặc vá mâm chuyên dụng, không làm hại mâm xe, giải quyết nhanh chóng sự cố thủng lốp dọc đường.',
    image: 'https://suaxeluudong.com/wp-content/uploads/2021/01/va-xe-may-luu-dong.jpg',
    category_id: 4,
    brand_id: null,
    vehicle_type_id: null
  },
  {
    name: 'Rửa xe bọt tuyết siêu sạch',
    product_code: 'SV-WASH-SNOW',
    price: 40000,
    is_service: 1,
    quantity: 999,
    description: 'Rửa xe bằng dung dịch bọt tuyết chuyên dụng, không hại sơn, tẩy sạch bùn đất cứng đầu. Bao gồm xịt bóng dàn áo và xịt dung dịch bảo vệ lốp.',
    image: 'https://vietnambiz.mediacdn.vn/171464876016439296/2020/8/22/rua-xe-may-3-1598064975765798031599.jpg',
    category_id: null,
    brand_id: null,
    vehicle_type_id: null
  }
];

async function seed() {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        
        for (const p of products) {
            const query = `
                INSERT INTO products 
                (name, product_code, price, is_service, image, quantity, description, category_id, brand_id, vehicle_type_id) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE 
                name=VALUES(name), price=VALUES(price), is_service=VALUES(is_service), image=VALUES(image), 
                quantity=VALUES(quantity), description=VALUES(description), category_id=VALUES(category_id), 
                brand_id=VALUES(brand_id), vehicle_type_id=VALUES(vehicle_type_id)
            `;
            
            await connection.query(query, [
                p.name, p.product_code, p.price, p.is_service, p.image, p.quantity, p.description, 
                p.category_id, p.brand_id, p.vehicle_type_id
            ]);
        }

        await connection.commit();
        console.log('Thêm phụ tùng và dịch vụ thành công!');
        process.exit(0);
    } catch (e) {
        await connection.rollback();
        console.error('Lỗi:', e);
        process.exit(1);
    } finally {
        connection.release();
    }
}
seed();
