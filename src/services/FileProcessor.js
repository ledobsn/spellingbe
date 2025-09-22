import * as XLSX from 'xlsx';

export class FileProcessor {
  static async processExcelFile(file) {
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const words = [];
      
      // Process all sheets
      workbook.SheetNames.forEach((sheetName, sheetIndex) => {
        const worksheet = workbook.Sheets[sheetName];
        
        // Get all data from the sheet (including empty cells)
        const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1:A1');
        
        // Process all rows and columns
        for (let row = range.s.r; row <= range.e.r; row++) {
          for (let col = range.s.c; col <= range.e.c; col++) {
            const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
            const cell = worksheet[cellAddress];
            
            if (cell && cell.v !== undefined && cell.v !== null) {
              const cellText = cell.v.toString().trim();
              if (cellText) {
                // Split into individual words
                const individualWords = cellText.split(/\s+/).filter(word => word.length > 0);
                individualWords.forEach((word, wordIndex) => {
                  const cleanWord = word.replace(/[^\w]/g, ''); // Remove special characters
                  if (cleanWord.length > 0) {
                    words.push({
                      id: `word_${sheetIndex}_${row}_${col}_${wordIndex}_${Date.now()}`,
                      text: cleanWord,
                      translation: this.generateTranslation(cleanWord), // Auto-generate translation
                    });
                  }
                });
              }
            }
          }
        }
      });
      
      // Remove duplicates
      const uniqueWords = words.filter((word, index, self) => 
        index === self.findIndex(w => w.text.toLowerCase() === word.text.toLowerCase())
      );
      
      return { words: uniqueWords, success: true };
    } catch (error) {
      return { 
        words: [], 
        success: false, 
        error: `Error processing Excel file: ${error.message}` 
      };
    }
  }

  static async processWordFile(file) {
    try {
      // For Word files, we'll read as text and parse
      const text = await file.text();
      
      // Simple parsing - extract all words from text
      const lines = text.split('\n').filter(line => line.trim());
      const words = [];
      
      lines.forEach((line, index) => {
        // Extract all words from the line
        const wordsInLine = line.split(/\s+/).filter(word => word.length > 0);
        wordsInLine.forEach((word, wordIndex) => {
          const cleanWord = word.replace(/[^\w]/g, ''); // Remove special characters
          if (cleanWord.length > 0) {
            words.push({
              id: `word_${index}_${wordIndex}_${Date.now()}`,
              text: cleanWord,
              translation: this.generateTranslation(cleanWord), // Auto-generate translation
            });
          }
        });
      });
      
      return { words, success: true };
    } catch (error) {
      return { 
        words: [], 
        success: false, 
        error: `Error processing Word file: ${error.message}` 
      };
    }
  }

  static async processImageFile(file) {
    try {
      // For demo purposes, return sample words
      // In a real implementation, you'd use Tesseract.js
      const sampleWords = [
        { id: '1', text: 'Apple', translation: 'Quả táo' },
        { id: '2', text: 'Cat', translation: 'Con mèo' },
        { id: '3', text: 'Dog', translation: 'Con chó' },
      ];
      
      return { words: sampleWords, success: true };
    } catch (error) {
      return { 
        words: [], 
        success: false, 
        error: `Error processing image: ${error.message}` 
      };
    }
  }

  static generateTranslation(word) {
    // Comprehensive translation dictionary
    const translations = {
      // Animals
      'cat': 'con mèo', 'dog': 'con chó', 'bird': 'con chim', 'fish': 'con cá',
      'cow': 'con bò', 'pig': 'con heo', 'duck': 'con vịt', 'chicken': 'con gà',
      'horse': 'con ngựa', 'sheep': 'con cừu', 'goat': 'con dê', 'rabbit': 'con thỏ',
      'mouse': 'con chuột', 'elephant': 'con voi', 'lion': 'con sư tử', 'tiger': 'con hổ',
      'bear': 'con gấu', 'monkey': 'con khỉ', 'snake': 'con rắn', 'frog': 'con ếch',
      
      // Objects
      'book': 'quyển sách', 'house': 'ngôi nhà', 'car': 'xe hơi', 'bike': 'xe đạp',
      'ball': 'quả bóng', 'toy': 'đồ chơi', 'phone': 'điện thoại', 'computer': 'máy tính',
      'table': 'cái bàn', 'chair': 'cái ghế', 'bed': 'cái giường', 'door': 'cánh cửa',
      'window': 'cửa sổ', 'clock': 'đồng hồ', 'lamp': 'cái đèn', 'mirror': 'cái gương',
      'bag': 'cái túi', 'hat': 'cái mũ', 'shoes': 'đôi giày', 'clothes': 'quần áo',
      
      // Nature
      'tree': 'cây', 'flower': 'hoa', 'grass': 'cỏ', 'leaf': 'lá',
      'sun': 'mặt trời', 'moon': 'mặt trăng', 'star': 'ngôi sao', 'cloud': 'mây',
      'rain': 'mưa', 'snow': 'tuyết', 'wind': 'gió', 'fire': 'lửa',
      'water': 'nước', 'ice': 'băng', 'rock': 'đá', 'sand': 'cát',
      'mountain': 'núi', 'river': 'sông', 'lake': 'hồ', 'ocean': 'đại dương',
      
      // Food
      'food': 'thức ăn', 'bread': 'bánh mì', 'rice': 'cơm', 'meat': 'thịt',
      'fish': 'cá', 'chicken': 'gà', 'beef': 'thịt bò', 'pork': 'thịt heo',
      'fruit': 'trái cây', 'apple': 'quả táo', 'banana': 'quả chuối', 'orange': 'quả cam',
      'vegetable': 'rau củ', 'potato': 'khoai tây', 'tomato': 'cà chua', 'carrot': 'cà rốt',
      'milk': 'sữa', 'juice': 'nước ép', 'coffee': 'cà phê', 'tea': 'trà',
      
      // Colors
      'red': 'màu đỏ', 'blue': 'màu xanh', 'green': 'màu xanh lá', 'yellow': 'màu vàng',
      'black': 'màu đen', 'white': 'màu trắng', 'brown': 'màu nâu', 'pink': 'màu hồng',
      'purple': 'màu tím', 'orange': 'màu cam', 'gray': 'màu xám', 'silver': 'màu bạc',
      
      // Adjectives
      'big': 'to lớn', 'small': 'nhỏ bé', 'good': 'tốt', 'bad': 'xấu',
      'new': 'mới', 'old': 'cũ', 'hot': 'nóng', 'cold': 'lạnh',
      'fast': 'nhanh', 'slow': 'chậm', 'high': 'cao', 'low': 'thấp',
      'long': 'dài', 'short': 'ngắn', 'thick': 'dày', 'thin': 'mỏng',
      'heavy': 'nặng', 'light': 'nhẹ', 'strong': 'mạnh', 'weak': 'yếu',
      'clean': 'sạch', 'dirty': 'bẩn', 'full': 'đầy', 'empty': 'trống',
      
      // Actions
      'go': 'đi', 'come': 'đến', 'see': 'nhìn', 'hear': 'nghe',
      'eat': 'ăn', 'drink': 'uống', 'sleep': 'ngủ', 'play': 'chơi',
      'work': 'làm việc', 'study': 'học', 'read': 'đọc', 'write': 'viết',
      'run': 'chạy', 'walk': 'đi bộ', 'jump': 'nhảy', 'swim': 'bơi',
      'fly': 'bay', 'sit': 'ngồi', 'stand': 'đứng', 'open': 'mở', 'close': 'đóng',
      'give': 'cho', 'take': 'lấy', 'make': 'làm', 'do': 'làm',
      'help': 'giúp đỡ', 'find': 'tìm', 'look': 'nhìn', 'watch': 'xem',
      
      // Directions
      'up': 'lên', 'down': 'xuống', 'left': 'trái', 'right': 'phải',
      'front': 'trước', 'back': 'sau', 'inside': 'bên trong', 'outside': 'bên ngoài',
      
      // Basic words
      'yes': 'có', 'no': 'không', 'hello': 'xin chào', 'goodbye': 'tạm biệt',
      'thank': 'cảm ơn', 'please': 'xin lỗi', 'sorry': 'xin lỗi',
      'love': 'yêu', 'like': 'thích', 'want': 'muốn', 'need': 'cần',
      'have': 'có', 'know': 'biết', 'think': 'nghĩ', 'feel': 'cảm thấy',
      
      // Family
      'family': 'gia đình', 'father': 'bố', 'mother': 'mẹ', 'brother': 'anh/em trai',
      'sister': 'chị/em gái', 'baby': 'em bé', 'child': 'trẻ em', 'man': 'đàn ông',
      'woman': 'phụ nữ', 'boy': 'cậu bé', 'girl': 'cô bé', 'friend': 'bạn bè',
      
      // School
      'school': 'trường học', 'teacher': 'giáo viên', 'student': 'học sinh',
      'classroom': 'lớp học', 'desk': 'bàn học', 'pen': 'bút', 'pencil': 'bút chì',
      'paper': 'giấy', 'notebook': 'vở', 'bag': 'cặp sách',
      
      // Body parts
      'head': 'đầu', 'eye': 'mắt', 'nose': 'mũi', 'mouth': 'miệng',
      'ear': 'tai', 'hand': 'tay', 'foot': 'chân', 'leg': 'chân',
      'arm': 'cánh tay', 'finger': 'ngón tay', 'toe': 'ngón chân',
      
      // Time
      'time': 'thời gian', 'day': 'ngày', 'night': 'đêm', 'morning': 'sáng',
      'afternoon': 'chiều', 'evening': 'tối', 'today': 'hôm nay',
      'yesterday': 'hôm qua', 'tomorrow': 'ngày mai', 'week': 'tuần',
      'month': 'tháng', 'year': 'năm', 'hour': 'giờ', 'minute': 'phút',
      
      // Weather
      'weather': 'thời tiết', 'sunny': 'nắng', 'cloudy': 'nhiều mây',
      'rainy': 'mưa', 'snowy': 'tuyết', 'windy': 'gió', 'stormy': 'bão',
      
      // Numbers
      'one': 'một', 'two': 'hai', 'three': 'ba', 'four': 'bốn', 'five': 'năm',
      'six': 'sáu', 'seven': 'bảy', 'eight': 'tám', 'nine': 'chín', 'ten': 'mười',
      'eleven': 'mười một', 'twelve': 'mười hai', 'twenty': 'hai mươi',
      'thirty': 'ba mươi', 'forty': 'bốn mươi', 'fifty': 'năm mươi',
      'hundred': 'một trăm', 'thousand': 'một nghìn', 'million': 'một triệu'
    };
    
    return translations[word.toLowerCase()] || `từ "${word}"`;
  }

  static async getImageForWord(word) {
    // Generate a simple colored background with the word
    const canvas = document.createElement('canvas');
    canvas.width = 300;
    canvas.height = 200;
    const ctx = canvas.getContext('2d');
    
    // Create gradient background
    const gradient = ctx.createLinearGradient(0, 0, 300, 200);
    gradient.addColorStop(0, '#FFE4B5');
    gradient.addColorStop(1, '#FFB6C1');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 300, 200);
    
    // Add word text
    ctx.fillStyle = '#8B4513';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(word.toUpperCase(), 150, 100);
    
    // Add decorative border
    ctx.strokeStyle = '#8B4513';
    ctx.lineWidth = 3;
    ctx.strokeRect(5, 5, 290, 190);
    
    return canvas.toDataURL();
  }
}
