// Animation keys only. Index 1–122 follows the V6 cards, 123–133 are alternate takes on existing skills.
export type V6Element = 'FIRE' | 'WATER' | 'LIGHT' | 'DARK' | 'METAL' | 'LIGHTNING' | 'VOID' | 'EARTH' | 'NATURE' | 'SUPPORT' | 'SELF';
export type V6Aim = 'self' | 'ally' | 'team' | 'one' | 'pair' | 'row' | 'cycle';
export interface V6Card {
  id: string; name: string; aim: V6Aim; element: V6Element; secondary?: V6Element; original?: string;
  release: number; hits: number[]; end: number; plus?: boolean; tell?: boolean; proc?: boolean;
}
export const V6_CARDS = [
  { id: 'v6_001', name: 'Phân Thân Bóng Đêm', aim: 'self', element: 'DARK', release: 260, hits: [540], end: 1150, proc: true },
  { id: 'v6_002', name: 'Dạ Yến', aim: 'one', element: 'DARK', release: 260, hits: [540], end: 1350, plus: true },
  { id: 'v6_003', name: 'Ấn Tam Lôi', aim: 'one', element: 'LIGHTNING', release: 280, hits: [610], end: 1280, plus: true },
  { id: 'v6_004', name: 'Tích Điện', aim: 'self', element: 'LIGHTNING', release: 300, hits: [640], end: 1180, proc: true },
  { id: 'v6_005', name: 'Thảm Lửa Cuộn', aim: 'row', element: 'FIRE', release: 410, hits: [780], end: 1790, plus: true },
  { id: 'v6_006', name: 'Quá Tải', aim: 'self', element: 'METAL', release: 260, hits: [590], end: 1230, proc: true },
  { id: 'v6_007', name: 'Giáp Gai', aim: 'self', element: 'METAL', release: 250, hits: [480], end: 1100, proc: true },
  { id: 'v6_008', name: 'Quang Hợp', aim: 'team', element: 'NATURE', release: 330, hits: [710], end: 1600, plus: true },
  { id: 'v6_009', name: 'Luống Gai Ngầm', aim: 'one', element: 'NATURE', release: 320, hits: [680], end: 1490, proc: true, plus: true },
  { id: 'v6_010', name: 'Hạt Lửa Ngủ', aim: 'ally', element: 'FIRE', release: 320, hits: [690], end: 1390, proc: true },
  { id: 'v6_011', name: 'Ấn Chắn Đôi', aim: 'ally', element: 'METAL', release: 230, hits: [510], end: 1190, proc: true },
  { id: 'v6_012', name: 'Vớt Kho Báu', aim: 'one', element: 'WATER', release: 280, hits: [620], end: 1480, plus: true },
  { id: 'v6_013', name: 'Vũ Điệu Lụa Lửa', aim: 'one', element: 'FIRE', release: 260, hits: [520, 730, 940], end: 1640, plus: true },
  { id: 'v6_014', name: 'Cầu Gai Độc', aim: 'self', element: 'NATURE', release: 240, hits: [490], end: 1210, proc: true },
  { id: 'v6_015', name: 'Vách Sóng', aim: 'one', element: 'WATER', release: 270, hits: [580], end: 1300, plus: true },
  { id: 'v6_016', name: 'Vành Rạn Giữ Chân', aim: 'one', element: 'EARTH', release: 320, hits: [710], end: 1530 },
  { id: 'v6_017', name: 'Miệng Lò Tí Hon', aim: 'self', element: 'FIRE', release: 310, hits: [600], end: 1240, proc: true },
  { id: 'v6_018', name: 'Vỗ Sóng Đôi', aim: 'pair', element: 'WATER', release: 290, hits: [590, 810], end: 1530, plus: true },
  { id: 'v6_019', name: 'Nhặt Gai Độc', aim: 'ally', element: 'NATURE', release: 330, hits: [690], end: 1490, plus: true },
  { id: 'v6_020', name: 'Vòm Đá Xếp Bậc', aim: 'team', element: 'EARTH', release: 340, hits: [690], end: 1660 },
  { id: 'v6_021', name: 'Chuyền Chớp', aim: 'ally', element: 'LIGHTNING', release: 250, hits: [520], end: 1280, plus: true },
  { id: 'v6_022', name: 'Khóa Neo', aim: 'one', element: 'METAL', release: 350, hits: [680], end: 1560, plus: true },
  { id: 'v6_023', name: 'Bản In Mực', aim: 'one', element: 'DARK', release: 310, hits: [660], end: 1550, plus: true },
  { id: 'v6_024', name: 'Chuông Báo Bình Minh', aim: 'ally', element: 'LIGHT', release: 320, hits: [650], end: 1460, plus: true },
  { id: 'v6_025', name: 'Đế Khiên Tích Nộ', aim: 'self', element: 'SUPPORT', release: 300, hits: [550], end: 1220, proc: true },
  { id: 'v6_026', name: 'Lời Hẹn Phản Đòn', aim: 'self', element: 'SELF', release: 260, hits: [510], end: 1090, proc: true },
  { id: 'v6_027', name: 'Phá Vòng Vây', aim: 'row', element: 'SELF', release: 350, hits: [710], end: 1580 },
  { id: 'v6_028', name: 'Điểm Hẹn', aim: 'one', element: 'SELF', release: 220, hits: [490], end: 1170, proc: true },
  { id: 'v6_029', name: 'Đổi Đà', aim: 'one', element: 'SELF', release: 250, hits: [520], end: 1300, plus: true },
  { id: 'v6_030', name: 'Lách Qua Kẽ Hở', aim: 'one', element: 'SELF', release: 270, hits: [550], end: 1260, plus: true },
  { id: 'v6_031', name: 'Hạt Phép Hẹn Giờ', aim: 'one', element: 'SELF', release: 330, hits: [650], end: 1280, proc: true },
  { id: 'v6_032', name: 'Gương Đổi Sắc', aim: 'ally', element: 'SELF', release: 300, hits: [630], end: 1250 },
  { id: 'v6_033', name: 'Rút Chỉ Phép', aim: 'one', element: 'SELF', release: 290, hits: [590], end: 1380, plus: true },
  { id: 'v6_034', name: 'Gọi Bạn Trở Về', aim: 'ally', element: 'SUPPORT', release: 410, hits: [940], end: 2030 },
  { id: 'v6_035', name: 'Chia Bữa', aim: 'team', element: 'SUPPORT', release: 300, hits: [670], end: 1530 },
  { id: 'v6_036', name: 'Đèn Trông Đêm', aim: 'team', element: 'SUPPORT', release: 350, hits: [740], end: 1520, proc: true },
  { id: 'v6_037', name: 'Đảo Đón Bình Minh', aim: 'team', element: 'EARTH', release: 650, hits: [1500], end: 3250, plus: true },
  { id: 'v6_038', name: 'Chòm Sao Lạc Nhịp', aim: 'row', element: 'VOID', release: 680, hits: [1460], end: 3180, plus: true },
  { id: 'v6_039', name: 'Cầu Vồng Qua Mưa', aim: 'team', element: 'LIGHT', release: 630, hits: [1430], end: 3120 },
  { id: 'v6_040', name: 'Ấn Mực Đêm', aim: 'one', element: 'DARK', release: 650, hits: [1320, 1530, 1740, 1950], end: 3230 },
  { id: 'v6_041', name: 'Lụa Lửa Khai Hoa', aim: 'row', element: 'FIRE', release: 660, hits: [1490], end: 3210, plus: true },
  { id: 'v6_042', name: 'Rạp Xiếc Thủy Triều', aim: 'row', element: 'WATER', release: 620, hits: [1480], end: 3300 },
  { id: 'v6_043', name: 'Bão Điện Đại Dương', aim: 'row', element: 'WATER', secondary: 'LIGHTNING', release: 540, hits: [1210], end: 2680, plus: true },
  { id: 'v6_044', name: 'Rừng Hoa Rực Cháy', aim: 'row', element: 'FIRE', secondary: 'NATURE', release: 550, hits: [1240], end: 2720, plus: true },
  { id: 'v6_045', name: 'Thành Đồng Bất Diệt', aim: 'team', element: 'EARTH', secondary: 'METAL', release: 540, hits: [1180], end: 2540, proc: true },
  { id: 'v6_046', name: 'Nhật Nguyệt Giao Hòa', aim: 'row', element: 'LIGHT', secondary: 'DARK', release: 640, hits: [1290], end: 2820, plus: true },
  { id: 'v6_047', name: 'Suối Nguồn Sự Sống', aim: 'team', element: 'WATER', secondary: 'NATURE', release: 510, hits: [1170], end: 2650, plus: true },
  { id: 'v6_048', name: 'Thiên Lôi Hỏa Vũ', aim: 'one', element: 'FIRE', secondary: 'LIGHTNING', release: 530, hits: [1210, 1420, 1630], end: 2750 },
  { id: 'v6_049', name: 'Đại Thụ Hộ Mệnh', aim: 'team', element: 'EARTH', secondary: 'NATURE', release: 560, hits: [1280], end: 2730, plus: true, proc: true },
  { id: 'v6_050', name: 'Ngân Hà Thức Giấc', aim: 'row', element: 'LIGHT', secondary: 'VOID', release: 620, hits: [1390], end: 2950, plus: true },
  { id: 'v6_051', name: 'Sóng Hồi Âm', aim: 'pair', element: 'WATER', release: 280, hits: [560, 770], end: 1330, plus: true },
  { id: 'v6_052', name: 'Tàn Tro Mở Lối', aim: 'one', element: 'FIRE', release: 260, hits: [540], end: 1220 },
  { id: 'v6_053', name: 'Hạt Dẻ Chia Đôi', aim: 'one', element: 'NATURE', release: 300, hits: [610], end: 1480, plus: true },
  { id: 'v6_054', name: 'Dây Sấm Chùng', aim: 'one', element: 'LIGHTNING', release: 280, hits: [510], end: 1180 },
  { id: 'v6_055', name: 'Đá Lót Đường', aim: 'one', element: 'EARTH', release: 300, hits: [630], end: 1490, plus: true },
  { id: 'v6_056', name: 'Kẹp Đồng Lệch Nhịp', aim: 'one', element: 'METAL', release: 240, hits: [490], end: 1160 },
  { id: 'v6_057', name: 'Đèn Soi Khe Hở', aim: 'one', element: 'LIGHT', release: 290, hits: [560], end: 1450, plus: true },
  { id: 'v6_058', name: 'Mực Che Tàn Lửa', aim: 'one', element: 'DARK', release: 320, hits: [600], end: 1270 },
  { id: 'v6_059', name: 'Khoảng Trống Nhỏ', aim: 'one', element: 'VOID', release: 320, hits: [610], end: 1240, plus: true },
  { id: 'v6_060', name: 'Bong Bóng Giữ Mưa', aim: 'ally', element: 'WATER', release: 320, hits: [650], end: 1320, proc: true },
  { id: 'v6_061', name: 'Bấc Lửa Hai Đầu', aim: 'one', element: 'FIRE', release: 310, hits: [650], end: 1290, proc: true },
  { id: 'v6_062', name: 'Rễ Chia Ngọt', aim: 'ally', element: 'NATURE', release: 360, hits: [710], end: 1400, proc: true },
  { id: 'v6_063', name: 'Cột Thu Lôi', aim: 'self', element: 'LIGHTNING', release: 300, hits: [610], end: 1300, proc: true },
  { id: 'v6_064', name: 'Địa Tầng Mỏng', aim: 'one', element: 'EARTH', release: 350, hits: [660], end: 1290, proc: true },
  { id: 'v6_065', name: 'Chuông Đồng Rỗng', aim: 'one', element: 'METAL', release: 310, hits: [590], end: 1410, plus: true },
  { id: 'v6_066', name: 'Kính Hứng Ban Mai', aim: 'ally', element: 'LIGHT', release: 280, hits: [570], end: 1170, proc: true },
  { id: 'v6_067', name: 'Đèn Mực Tắt Dần', aim: 'one', element: 'DARK', release: 330, hits: [660], end: 1260, proc: true },
  { id: 'v6_068', name: 'Vòng Khuyết Năng Lượng', aim: 'one', element: 'VOID', release: 320, hits: [630], end: 1240, proc: true },
  { id: 'v6_069', name: 'Đập Nước Ba Cửa', aim: 'row', element: 'WATER', release: 620, hits: [760], end: 2150, tell: true, plus: true },
  { id: 'v6_070', name: 'Lò Sao Rạn Vỏ', aim: 'row', element: 'FIRE', release: 600, hits: [820], end: 2310, tell: true, plus: true },
  { id: 'v6_071', name: 'Vườn Chuông Trái Mùa', aim: 'team', element: 'NATURE', release: 540, hits: [650], end: 1900, tell: true, plus: true },
  { id: 'v6_072', name: 'Bàn Cân Sét', aim: 'one', element: 'LIGHTNING', release: 580, hits: [620, 830], end: 1970, tell: true, plus: true },
  { id: 'v6_073', name: 'Nhật Thực Lệch Pha', aim: 'row', element: 'DARK', release: 680, hits: [900], end: 2380, tell: true, plus: true },
  { id: 'v6_074', name: 'Khe Nứt Ghép Đôi', aim: 'pair', element: 'VOID', release: 650, hits: [780], end: 2170, tell: true, plus: true },
  { id: 'v6_075', name: 'Mưa Ngược Đáy Giếng', aim: 'row', element: 'WATER', release: 320, hits: [680], end: 1490 },
  { id: 'v6_076', name: 'Muối Trong Vết Nứt', aim: 'one', element: 'WATER', release: 270, hits: [570], end: 1250, plus: true },
  { id: 'v6_077', name: 'Vũng Nước Mượn Mặt', aim: 'one', element: 'WATER', release: 380, hits: [710], end: 1520, plus: true },
  { id: 'v6_078', name: 'Triều Chôn Tiếng', aim: 'row', element: 'WATER', release: 380, hits: [710], end: 1420, proc: true },
  { id: 'v6_079', name: 'Than Đói', aim: 'one', element: 'FIRE', release: 290, hits: [590], end: 1370, plus: true },
  { id: 'v6_080', name: 'Tro Bít Lò', aim: 'row', element: 'FIRE', release: 350, hits: [690], end: 1510 },
  { id: 'v6_081', name: 'Nợ Lửa', aim: 'one', element: 'FIRE', release: 310, hits: [610], end: 1310 },
  { id: 'v6_082', name: 'Lồng Đèn Tàn Bấc', aim: 'self', element: 'FIRE', release: 300, hits: [610], end: 1390, proc: true },
  { id: 'v6_083', name: 'Hoa Nở Dưới Đất', aim: 'one', element: 'NATURE', release: 270, hits: [550], end: 1280, plus: true },
  { id: 'v6_084', name: 'Gai Mọc Trong Khiên', aim: 'one', element: 'NATURE', release: 290, hits: [610], end: 1260, proc: true },
  { id: 'v6_085', name: 'Rừng Nấm Tắt Màu', aim: 'pair', element: 'NATURE', release: 370, hits: [720], end: 1560, plus: true },
  { id: 'v6_086', name: 'Kén Rỗng', aim: 'ally', element: 'NATURE', release: 340, hits: [760], end: 1600 },
  { id: 'v6_087', name: 'Sấm Mất Tiếng', aim: 'one', element: 'LIGHTNING', release: 330, hits: [570, 780], end: 1360 },
  { id: 'v6_088', name: 'Kim Chỉ Bão', aim: 'one', element: 'LIGHTNING', release: 290, hits: [610], end: 1320, plus: true },
  { id: 'v6_089', name: 'Lưới Điện Rò', aim: 'one', element: 'LIGHTNING', release: 270, hits: [620], end: 1240, proc: true },
  { id: 'v6_090', name: 'Đánh Cắp Tiếng Sấm', aim: 'one', element: 'LIGHTNING', release: 300, hits: [640], end: 1430, plus: true },
  { id: 'v6_091', name: 'Hố Sụt Không Đáy', aim: 'one', element: 'EARTH', release: 320, hits: [670], end: 1460, plus: true },
  { id: 'v6_092', name: 'Bụi Hóa Thạch', aim: 'row', element: 'EARTH', release: 330, hits: [690], end: 1510, plus: true },
  { id: 'v6_093', name: 'Nấm Mồ Của Đá', aim: 'self', element: 'EARTH', release: 360, hits: [710], end: 1390, proc: true },
  { id: 'v6_094', name: 'Bậc Đá Lùi', aim: 'team', element: 'EARTH', release: 330, hits: [640], end: 1250, proc: true },
  { id: 'v6_095', name: 'Đinh Rỉ Nở Hoa', aim: 'one', element: 'METAL', release: 260, hits: [530], end: 1220, plus: true },
  { id: 'v6_096', name: 'Lưỡi Cưa Mất Răng', aim: 'pair', element: 'METAL', release: 310, hits: [610, 820], end: 1430 },
  { id: 'v6_097', name: 'Giáp Khâu Chỉ Gỉ', aim: 'self', element: 'METAL', release: 310, hits: [690], end: 1420 },
  { id: 'v6_098', name: 'Xích Giữ Lời Thề', aim: 'ally', element: 'METAL', release: 330, hits: [700], end: 1520, proc: true },
  { id: 'v6_099', name: 'Tia Nắng Rỗng Lõi', aim: 'one', element: 'LIGHT', release: 280, hits: [570], end: 1240 },
  { id: 'v6_100', name: 'Bình Minh Sai Hẹn', aim: 'one', element: 'LIGHT', release: 340, hits: [690], end: 1410, proc: true, plus: true },
  { id: 'v6_101', name: 'Hào Quang Sứt Mép', aim: 'ally', element: 'LIGHT', release: 300, hits: [600], end: 1310, proc: true },
  { id: 'v6_102', name: 'Thánh Đường Không Bóng', aim: 'team', element: 'LIGHT', release: 380, hits: [770], end: 1570, proc: true },
  { id: 'v6_103', name: 'Bóng Đổ Muộn', aim: 'one', element: 'DARK', release: 270, hits: [550], end: 1240, proc: true },
  { id: 'v6_104', name: 'Mộng Đen Mượn Chỗ', aim: 'one', element: 'DARK', release: 320, hits: [660], end: 1430, plus: true },
  { id: 'v6_105', name: 'Màn Đêm Ăn Đèn', aim: 'row', element: 'DARK', release: 380, hits: [730], end: 1480, plus: true },
  { id: 'v6_106', name: 'Tấm Màn Không Chủ', aim: 'ally', element: 'DARK', release: 310, hits: [640], end: 1300, proc: true },
  { id: 'v6_107', name: 'Nút Thắt Không Gian', aim: 'pair', element: 'VOID', release: 320, hits: [640], end: 1560, plus: true },
  { id: 'v6_108', name: 'Tiếng Vọng Bỏ Quên', aim: 'one', element: 'VOID', release: 290, hits: [590], end: 1280, proc: true },
  { id: 'v6_109', name: 'Chỗ Trống Giữa Hai Nhịp', aim: 'ally', element: 'VOID', release: 320, hits: [620], end: 1250, proc: true },
  { id: 'v6_110', name: 'Đáy Bình Không Đầy', aim: 'one', element: 'VOID', release: 300, hits: [610], end: 1270, proc: true },
  { id: 'v6_111', name: 'Rạn Muối Trổ Gai', aim: 'one', element: 'WATER', secondary: 'NATURE', release: 380, hits: [740], end: 1570, plus: true },
  { id: 'v6_112', name: 'Mưa Sắt Hóa Than', aim: 'row', element: 'METAL', secondary: 'FIRE', release: 360, hits: [720], end: 1540, plus: true },
  { id: 'v6_113', name: 'Đèn Sét Trong Sương', aim: 'pair', element: 'LIGHTNING', secondary: 'DARK', release: 340, hits: [630, 850], end: 1460, plus: true },
  { id: 'v6_114', name: 'Bùn Nuốt Ánh Ngọc', aim: 'one', element: 'EARTH', secondary: 'LIGHT', release: 330, hits: [670], end: 1500, plus: true },
  { id: 'v6_115', name: 'Dây Leo Cắm Vào Hư Vô', aim: 'one', element: 'NATURE', secondary: 'VOID', release: 330, hits: [650], end: 1460, plus: true },
  { id: 'v6_116', name: 'Gương Sắt Mặt Trăng', aim: 'ally', element: 'METAL', secondary: 'DARK', release: 310, hits: [660], end: 1290, proc: true },
  { id: 'v6_117', name: 'Biển Treo Ngược', aim: 'row', element: 'WATER', release: 700, hits: [850], end: 2310, tell: true, plus: true },
  { id: 'v6_118', name: 'Đêm Cháy Lạnh', aim: 'row', element: 'FIRE', secondary: 'DARK', release: 660, hits: [920], end: 2440, tell: true, plus: true },
  { id: 'v6_119', name: 'Rừng Rễ Ngược', aim: 'row', element: 'NATURE', release: 720, hits: [870], end: 2190, tell: true, plus: true },
  { id: 'v6_120', name: 'Đại Hồng Chung Rạn Vỡ', aim: 'row', element: 'METAL', secondary: 'LIGHTNING', release: 680, hits: [810], end: 2250, tell: true, plus: true },
  { id: 'v6_121', name: 'Nhà Nguyện Của Bóng Rỗng', aim: 'team', element: 'LIGHT', secondary: 'DARK', release: 670, hits: [740], end: 2070, tell: true, plus: true },
  { id: 'v6_122', name: 'Khe Trời Nuốt Tên', aim: 'one', element: 'VOID', release: 720, hits: [880], end: 2400, tell: true, plus: true },
  { id: 'v6_123', name: 'Nện Vỡ Giáp', aim: 'one', element: 'SELF', release: 300, hits: [610], end: 1330, original: 'skill_cl_armor_crush', plus: true },
  { id: 'v6_124', name: 'Màn Dung Nham', aim: 'row', element: 'FIRE', release: 360, hits: [800], end: 1780, original: 'skill_hg_lava', plus: true },
  { id: 'v6_125', name: 'Gọi Sấm', aim: 'row', element: 'LIGHTNING', release: 430, hits: [820], end: 1800, original: 'skill_ld_call_thunder', plus: true },
  { id: 'v6_126', name: 'Chém Thép', aim: 'one', element: 'METAL', release: 210, hits: [450], end: 980, original: 'skill_tg_steel_slash', plus: true },
  { id: 'v6_127', name: 'Húc Khiên', aim: 'one', element: 'METAL', release: 270, hits: [590], end: 1240, original: 'skill_e_shield_bash', plus: true },
  { id: 'v6_128', name: 'Mưa Chông Thép', aim: 'cycle', element: 'METAL', release: 350, hits: [710, 920, 1130, 1340], end: 2040, original: 'skill_tg_spike_barrage' },
  { id: 'v6_129', name: 'Sóng Vỗ Về', aim: 'ally', element: 'SUPPORT', release: 300, hits: [620], end: 1350, proc: true, original: 'skill_nh_soothe' },
  { id: 'v6_130', name: 'Mây Bụi', aim: 'row', element: 'EARTH', release: 320, hits: [670], end: 1530, original: 'skill_qs_dust_cloud', plus: true },
  { id: 'v6_131', name: 'Lửa Tượng Thần', aim: 'pair', element: 'FIRE', release: 360, hits: [690], end: 1580, original: 'skill_e_idol_flame', plus: true },
  { id: 'v6_132', name: 'Xung Khe Nứt', aim: 'row', element: 'VOID', release: 340, hits: [670], end: 1490, proc: true, original: 'skill_e_rift_pulse', plus: true },
  { id: 'v6_133', name: 'Lăn Tảng', aim: 'pair', element: 'EARTH', release: 350, hits: [690, 910], end: 1640, original: 'skill_qs_boulder_roll', plus: true },
] as const satisfies readonly V6Card[];

type Key = typeof V6_CARDS[number]['id'];
export type V6Mode = 'cast' | 'plus' | 'tell' | 'proc';
export type V6Id = Key | `${Extract<typeof V6_CARDS[number], { plus: true }>['id']}_plus` | `${Extract<typeof V6_CARDS[number], { tell: true }>['id']}_tell` | `${Extract<typeof V6_CARDS[number], { proc: true }>['id']}_proc`;
export interface V6Track {
  fx: V6Id; mode: V6Mode; card: V6Card; n: number;
  release: number; impact: number; settle: number; end: number;
  hits: number[];
  pose: { release: number; impact: number; end: number };
}

// Pose keys use the original drawing clock. Stage cues, audio and review controls use real milliseconds.
// Preserve the speed of the final snap, all chained hits, and the first recoil.
export function poseTime(track: V6Track, ms: number) {
  const { pose, release, impact, settle, end } = track;
  if (ms <= release) return ms * pose.release / release;
  const snap = Math.min(98, (pose.impact - pose.release) * .72);
  if (ms < impact - snap)
    return pose.release + (ms - release) * (pose.impact - pose.release - snap) / (impact - release - snap);
  if (ms <= settle) return pose.impact + ms - impact;
  const recoil = pose.impact + settle - impact;
  return recoil + (ms - settle) * (pose.end - recoil) / (end - settle);
}

function pace(card: V6Card, n: number, mode: V6Mode, pose: V6Track['pose']) {
  const proc = mode === 'proc', tell = mode === 'tell';
  const grand = !proc && n >= 37 && n <= 50;
  const group = ['team','row','cycle'].includes(card.aim);
  const round = (x:number) => Math.round(x/10)*10;
  const prep = proc ? 220 : tell ? 490 : grand ? 830 : group ? 570 : 470;
  const travel = proc ? 260 : tell ? 360 : grand ? 810 : group ? 480 : 400;
  const release = Math.max(prep, round(pose.release * (grand ? 1.31 : 1.67)));
  const impact = release + Math.max(travel, round((pose.impact - pose.release) * (grand ? 1.06 : 1.32)));
  const hits = proc || tell ? [impact] : card.hits.map(at => impact + at - card.hits[0]!);
  const stagger = !proc && group ? 240 : 0;
  const last = Math.max(hits[hits.length-1]! - impact, stagger);
  const peak = Math.min(last + (proc ? 150 : grand ? 270 : 200), pose.end - pose.impact - 140);
  const settle = impact + peak;
  const tail = Math.max(proc ? 410 : tell ? 520 : grand ? 920 : 650, round((pose.end - pose.impact - peak) * 1.18));
  const end = Math.min(3500, settle + tail);
  return { release, impact, hits, settle, end, pose };
}

// The two turns have independent clocks. No auto-release or simulated combat state in the factory.
export const V6_TRACKS = new Map<V6Id, V6Track>();
V6_CARDS.forEach(card => {
  const n = Number(card.id.slice(3));
  const add = (mode: V6Mode, release: number, impact: number, end: number) => {
    const fx = (mode === 'cast' ? card.id : `${card.id}_${mode}`) as V6Id;
    const timing = n === 43 ? {release:900,impact:1810,end:3470} : {release,impact,end};
    const beats = n === 43 ? {...timing, hits:[1810], settle:2320, pose:timing} : pace(card,n,mode,timing);
    V6_TRACKS.set(fx, { fx, mode, card, n, ...beats });
  };
  const tell = 'tell' in card;
  if (tell) add('tell', card.release / 2, card.release, card.release + 650);
  add('cast', tell ? 240 : card.release, card.hits[0], card.end);
  if ('plus' in card) add('plus', tell ? 240 : card.release, card.hits[0], card.end);
  if ('proc' in card) {
    const time: Record<number, number> = { 1: 200, 36: 420, 61: 260, 78: 260, 84: 300, 89: 220, 93: 350, 103: 320, 132: 200, 6: 320, 7: 180, 9: 300, 10: 400, 11: 220, 31: 220, 66: 220, 68: 250, 82: 330, 94: 240, 108: 240, 116: 590, 129: 380 };
    add('proc', 80, time[n] ?? 280, 890);
  }
});
