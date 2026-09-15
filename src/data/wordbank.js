/**
 * SPELLING BEE CONTEST 2026 - WORDBANK
 *
 * Chép từ bảng in của trường (English / Science / Maths, chia cột theo độ dài từ).
 * `len` không lưu ở đây: độ dài được tính tự động từ số chữ cái, xem buildWordList().
 *
 * Mỗi từ:
 *   w    - từ tiếng Anh (giữ nguyên dấu cách / gạch nối như trong đề)
 *   vi   - nghĩa tiếng Việt (hiện SAU khi trả lời, hoặc dùng làm gợi ý cho từ trừu tượng)
 *   e    - emoji minh hoạ (dùng làm "ảnh" khi không có ảnh tự tải lên)
 *   art  - khoá hình vẽ SVG trong ./illustrations.js (cho khái niệm không có emoji)
 */

export const SUBJECTS = {
  en: { id: 'en', label: 'English', icon: '📖', color: '#5B8DEF' },
  sc: { id: 'sc', label: 'Science', icon: '🔬', color: '#2BB673' },
  ma: { id: 'ma', label: 'Maths', icon: '🔢', color: '#F2994A' },
};

const ENGLISH = [
  { w: 'city', vi: 'thành phố', e: '🏙️' },
  { w: 'drop', vi: 'giọt; làm rơi', e: '💧' },
  { w: 'fair', vi: 'công bằng; hội chợ', e: '🎡' },
  { w: 'foot', vi: 'bàn chân', e: '🦶' },
  { w: 'game', vi: 'trò chơi', e: '🎮' },
  { w: 'good', vi: 'tốt, giỏi', e: '👍' },
  { w: 'help', vi: 'giúp đỡ', e: '🤝' },
  { w: 'kick', vi: 'đá (chân)', e: '🦵' },
  { w: 'know', vi: 'biết', e: '💡' },
  { w: 'lake', vi: 'hồ nước', e: '🏞️' },
  { w: 'lots', vi: 'rất nhiều', e: '🔢' },
  { w: 'park', vi: 'công viên', e: '🏞️' },
  { w: 'race', vi: 'cuộc đua', e: '🏁' },
  { w: 'nice', vi: 'dễ thương, tử tế', e: '😊' },
  { w: 'skip', vi: 'nhảy dây; bỏ qua', e: '🤸' },
  { w: 'team', vi: 'đội, nhóm', e: '👥' },
  { w: 'toss', vi: 'tung, ném nhẹ', e: '🪙' },
  { w: 'town', vi: 'thị trấn', e: '🏘️' },
  { w: 'want', vi: 'muốn', e: '🙋' },
  { w: 'plan', vi: 'kế hoạch', e: '📋' },

  { w: 'areas', vi: 'khu vực, vùng', e: '🗺️' },
  { w: 'hands', vi: 'bàn tay', e: '🙌' },
  { w: 'cliff', vi: 'vách đá', e: '🧗' },
  { w: 'curry', vi: 'món cà ri', e: '🍛' },
  { w: 'event', vi: 'sự kiện', e: '🎪' },
  { w: 'often', vi: 'thường xuyên', e: '🔁' },
  { w: 'piano', vi: 'đàn piano', e: '🎹' },
  { w: 'plain', vi: 'đơn giản; đồng bằng', e: '🌾' },
  { w: 'score', vi: 'điểm số', e: '🏆' },
  { w: 'sunny', vi: 'có nắng', e: '☀️' },
  { w: 'tired', vi: 'mệt mỏi', e: '😴' },
  { w: 'urban', vi: 'thuộc thành thị', e: '🏢' },
  { w: 'please', vi: 'làm ơn', e: '🙏' },

  { w: 'bounce', vi: 'nảy lên, tưng', e: '⛹️' },
  { w: 'canyon', vi: 'hẻm núi', e: '🏜️' },
  { w: 'cities', vi: 'các thành phố', e: '🌆' },
  { w: 'clinic', vi: 'phòng khám', e: '🏥' },
  { w: 'colors', vi: 'màu sắc', e: '🎨' },
  { w: 'inside', vi: 'bên trong', e: '📦' },
  { w: 'boring', vi: 'chán', e: '🥱' },
  { w: 'fishing', vi: 'câu cá', e: '🎣' },
  { w: 'timing', vi: 'canh thời gian', e: '⏱️' },
  { w: 'people', vi: 'mọi người', e: '👨‍👩‍👧‍👦' },
  { w: 'indoor', vi: 'trong nhà', e: '🏠' },
  { w: 'player', vi: 'người chơi, cầu thủ', e: '⚽' },
  { w: 'packing', vi: 'đóng gói hành lý', e: '🧳' },
  { w: 'really', vi: 'thật sự', e: '‼️' },
  { w: 'sleepy', vi: 'buồn ngủ', e: '😪' },
  { w: 'stream', vi: 'dòng suối', e: '🏞️' },
  { w: 'suburb', vi: 'vùng ngoại ô', e: '🏡' },

  { w: 'another', vi: 'một cái khác', e: '➕' },
  { w: 'balance', vi: 'thăng bằng; cân', e: '⚖️' },
  { w: 'because', vi: 'bởi vì', e: '❓' },
  { w: 'country', vi: 'đất nước; nông thôn', e: '🌍' },
  { w: 'dancing', vi: 'nhảy múa', e: '💃' },
  { w: 'dresses', vi: 'những chiếc váy', e: '👗' },
  { w: 'factory', vi: 'nhà máy', e: '🏭' },
  { w: 'friends', vi: 'bạn bè', e: '👭' },
  { w: 'landing', vi: 'hạ cánh', e: '🛬' },
  { w: 'lessons', vi: 'bài học', e: '📚' },
  { w: 'monsoon', vi: 'gió mùa, mùa mưa', e: '🌧️' },
  { w: 'started', vi: 'đã bắt đầu', e: '🚦' },
  { w: 'surgeon', vi: 'bác sĩ phẫu thuật', e: '🧑‍⚕️' },
  { w: 'outdoor', vi: 'ngoài trời', e: '🏕️' },
  { w: 'weather', vi: 'thời tiết', e: '🌤️' },
  { w: 'wedding', vi: 'đám cưới', e: '💒' },
  { w: 'excited', vi: 'phấn khích', e: '🤩' },
  { w: 'machine', vi: 'máy móc', e: '⚙️' },

  { w: 'athletes', vi: 'vận động viên', e: '🏃' },
  { w: 'everyone', vi: 'mọi người', e: '🧑‍🤝‍🧑' },
  { w: 'favorite', vi: 'yêu thích nhất', e: '⭐' },
  { w: 'festival', vi: 'lễ hội', e: '🎊' },
  { w: 'hospital', vi: 'bệnh viện', e: '🏥' },
  { w: 'potatoes', vi: 'củ khoai tây', e: '🥔' },
  { w: 'services', vi: 'dịch vụ', e: '🛎️' },
  { w: 'shopping', vi: 'mua sắm', e: '🛒' },
  { w: 'skipping', vi: 'nhảy dây', e: '🤸' },
  { w: 'sledding', vi: 'trượt xe trên tuyết', e: '🛷' },
  { w: 'exciting', vi: 'thú vị, hào hứng', e: '🎢' },
  { w: 'together', vi: 'cùng nhau', e: '🤝' },
  { w: 'ceremony', vi: 'buổi lễ', e: '🎖️' },
  { w: 'timeline', vi: 'dòng thời gian', art: 'timeline' },
  { w: 'classmate', vi: 'bạn cùng lớp', e: '🧑‍🏫' },
  { w: 'ice skate', vi: 'giày trượt băng', e: '⛸️' },

  { w: 'different', vi: 'khác nhau', art: 'different' },
  { w: 'envelopes', vi: 'phong bì thư', e: '✉️' },
  { w: 'folk dance', vi: 'múa dân gian', e: '🕺' },
  { w: 'immigrant', vi: 'người nhập cư', e: '🛂' },
  { w: 'rural area', vi: 'vùng nông thôn', e: '🌾' },
  { w: 'urban area', vi: 'khu vực thành thị', e: '🏙️' },
  { w: 'expensive', vi: 'đắt tiền', e: '💰' },
  { w: 'nationality', vi: 'quốc tịch', e: '🛂' },
  { w: 'interesting', vi: 'thú vị', e: '🤔' },
  { w: 'get married', vi: 'kết hôn', e: '💍' },

  { w: 'belongings', vi: 'đồ đạc cá nhân', e: '🎒' },
  { w: 'boa constrictor', vi: 'trăn siết mồi', e: '🐍' },
  { w: 'championship', vi: 'giải vô địch', e: '🏆' },
  { w: 'experiences', vi: 'trải nghiệm', e: '🗺️' },
  { w: 'family reunion', vi: 'họp mặt gia đình', e: '👨‍👩‍👧‍👦' },
  { w: 'ice skating', vi: 'trượt băng', e: '⛸️' },
  { w: 'move abroad', vi: 'chuyển ra nước ngoài', e: '✈️' },
  { w: 'raking leaves', vi: 'cào lá rụng', e: '🍂' },
  { w: 'shopping mall', vi: 'trung tâm mua sắm', e: '🏬' },
  { w: 'throwing snowballs', vi: 'ném bóng tuyết', e: '❄️' },
  { w: 'university', vi: 'trường đại học', e: '🎓' },
  { w: 'vegetables', vi: 'rau củ', e: '🥦' },
];

const SCIENCE = [
  { w: 'dark', vi: 'tối', e: '🌑' },
  { w: 'lamp', vi: 'đèn', e: '💡' },
  { w: 'leaf', vi: 'chiếc lá', e: '🍃' },
  { w: 'root', vi: 'rễ cây', art: 'root' },
  { w: 'size', vi: 'kích cỡ', art: 'size' },
  { w: 'star', vi: 'ngôi sao', e: '⭐' },
  { w: 'stem', vi: 'thân cây', art: 'stem' },

  { w: 'block', vi: 'khối, vật cản', e: '🧱' },
  { w: 'light', vi: 'ánh sáng', e: '🔆' },
  { w: 'shape', vi: 'hình dạng', art: 'shape' },
  { w: 'shiny', vi: 'sáng bóng', e: '✨' },
  { w: 'torch', vi: 'đèn pin', e: '🔦' },
  { w: 'trunk', vi: 'thân cây to', art: 'trunk' },
  { w: 'water', vi: 'nước', e: '💧' },

  { w: 'candle', vi: 'cây nến', e: '🕯️' },
  { w: 'flower', vi: 'bông hoa', e: '🌸' },
  { w: 'mirror', vi: 'cái gương', e: '🪞' },
  { w: 'opaque', vi: 'đục, không cho ánh sáng qua', art: 'opaque' },
  { w: 'oxygen', vi: 'khí ô-xy', art: 'oxygen' },
  { w: 'shadow', vi: 'cái bóng', art: 'shadow' },
  { w: 'wilted', vi: 'héo, rũ xuống', e: '🥀' },

  { w: 'healthy', vi: 'khoẻ mạnh', e: '🥗' },
  { w: 'natural', vi: 'tự nhiên', e: '🌳' },
  { w: 'reflect', vi: 'phản chiếu', art: 'reflection' },
  { w: 'volcano', vi: 'núi lửa', e: '🌋' },

  { w: 'darkness', vi: 'bóng tối', art: 'darkness' },
  { w: 'unhealthy', vi: 'không tốt cho sức khoẻ', e: '🍔' },
  { w: 'human-made', vi: 'do con người tạo ra', e: '🏗️' },

  { w: 'carbon dioxide', vi: 'khí các-bô-níc (CO₂)', art: 'carbonDioxide' },
  { w: 'flowering plant', vi: 'cây có hoa', e: '🌻' },
  { w: 'photosynthesis', vi: 'quang hợp', art: 'photosynthesis' },
  { w: 'reflection', vi: 'sự phản chiếu', art: 'reflection' },
  { w: 'translucent', vi: 'mờ, cho một phần ánh sáng qua', art: 'translucent' },
  { w: 'transparent', vi: 'trong suốt', art: 'transparent' },
];

const MATHS = [
  { w: 'tens', vi: 'hàng chục', art: 'tens' },
  { w: 'ones', vi: 'hàng đơn vị', art: 'ones' },
  { w: 'more', vi: 'nhiều hơn', art: 'more' },
  { w: 'less', vi: 'ít hơn', art: 'less' },
  { w: 'mass', vi: 'khối lượng', e: '⚖️' },
  { w: 'full', vi: 'đầy', art: 'full' },
  { w: 'half', vi: 'một nửa', art: 'half' },

  { w: 'about', vi: 'khoảng chừng', e: '≈' },
  { w: 'metre', vi: 'mét (m)', e: '📏' },
  { w: 'grams', vi: 'gam (g)', e: '⚖️' },
  { w: 'litre', vi: 'lít (l)', art: 'litre' },
  { w: 'empty', vi: 'rỗng, hết', art: 'empty' },
  { w: 'whole', vi: 'nguyên, toàn bộ', art: 'whole' },
  { w: 'share', vi: 'chia đều', art: 'share' },

  { w: 'rounds', vi: 'làm tròn', art: 'rounds' },
  { w: 'length', vi: 'chiều dài', e: '📏' },
  { w: 'height', vi: 'chiều cao', art: 'height' },
  { w: 'taller', vi: 'cao hơn', art: 'taller' },
  { w: 'longer', vi: 'dài hơn', art: 'longer' },
  { w: 'amount', vi: 'số lượng', art: 'amount' },

  { w: 'compare', vi: 'so sánh', art: 'compare' },
  { w: 'shorter', vi: 'ngắn hơn / thấp hơn', art: 'shorter' },
  { w: 'lighter', vi: 'nhẹ hơn', art: 'lighter' },
  { w: 'count on', vi: 'đếm tiến lên', art: 'countOn' },
  { w: 'biggest', vi: 'lớn nhất', art: 'biggest' },
  { w: 'heavier', vi: 'nặng hơn', art: 'heavier' },

  { w: 'hundreds', vi: 'hàng trăm', art: 'hundreds' },
  { w: 'position', vi: 'vị trí', art: 'position' },
  { w: 'less than', vi: 'bé hơn (<)', art: 'lessThan' },
  { w: 'estimate', vi: 'ước lượng', art: 'estimate' },
  { w: 'kilogram', vi: 'ki-lô-gam (kg)', e: '⚖️' },
  { w: 'capacity', vi: 'sức chứa, dung tích', art: 'capacity' },
  { w: 'one third', vi: 'một phần ba (1/3)', art: 'oneThird' },

  { w: 'count back', vi: 'đếm lùi', art: 'countBack' },
  { w: 'numerator', vi: 'tử số', art: 'numerator' },
  { w: 'centimetre', vi: 'xăng-ti-mét (cm)', e: '📏' },
  { w: 'equal parts', vi: 'các phần bằng nhau', art: 'equalParts' },
  { w: 'one quarter', vi: 'một phần tư (1/4)', art: 'oneQuarter' },

  { w: 'greater than', vi: 'lớn hơn (>)', art: 'greaterThan' },
  { w: 'approximately', vi: 'xấp xỉ, khoảng', art: 'approximately' },
  { w: 'smallest', vi: 'nhỏ nhất', art: 'smallest' },
];

/** Số chữ cái thật sự (bỏ dấu cách và gạch nối) — dùng để chia nhóm độ dài như trong đề. */
export function letterCount(word) {
  return word.replace(/[^A-Za-z]/g, '').length;
}

/** Nhóm độ dài theo đúng cột của đề thi: 4, 5, 6, 7, 8, 9, 10+ */
export function lengthGroup(word) {
  const n = letterCount(word);
  if (n <= 4) return 4;
  if (n >= 10) return 10;
  return n;
}

export const LENGTH_GROUPS = [
  { value: 4, label: '4 chữ cái' },
  { value: 5, label: '5 chữ cái' },
  { value: 6, label: '6 chữ cái' },
  { value: 7, label: '7 chữ cái' },
  { value: 8, label: '8 chữ cái' },
  { value: 9, label: '9 chữ cái' },
  { value: 10, label: '10+ chữ cái' },
];

const RAW = [
  ...ENGLISH.map((x) => ({ ...x, subject: 'en' })),
  ...SCIENCE.map((x) => ({ ...x, subject: 'sc' })),
  ...MATHS.map((x) => ({ ...x, subject: 'ma' })),
];

/** Bộ từ gốc, đã chuẩn hoá. id ổn định theo môn + từ để lưu ảnh/tiến độ. */
export function buildWordList() {
  return RAW.map((x) => ({
    id: `${x.subject}:${x.w.toLowerCase().replace(/\s+/g, '_')}`,
    text: x.w,
    vi: x.vi,
    emoji: x.e || null,
    art: x.art || null,
    subject: x.subject,
    length: letterCount(x.w),
    group: lengthGroup(x.w),
  }));
}

export const WORDBANK = buildWordList();
