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
                      englishDefinition: this.generateEnglishDefinition(cleanWord), // Auto-generate English definition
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
        // Skip comment lines (lines starting with #) and empty lines
        if (line.trim().startsWith('#') || line.trim() === '') return;
        
        // Extract all words from the line
        const wordsInLine = line.split(/\s+/).filter(word => word.length > 0);
        wordsInLine.forEach((word, wordIndex) => {
          const cleanWord = word.replace(/[^\w]/g, ''); // Remove special characters
          if (cleanWord.length > 0) {
            words.push({
              id: `word_${index}_${wordIndex}_${Date.now()}`,
              text: cleanWord,
              translation: this.generateTranslation(cleanWord), // Auto-generate translation
              englishDefinition: this.generateBilingualDefinition(cleanWord), // Auto-generate bilingual definition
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
        { id: '1', text: 'Apple', translation: 'Quả táo', englishDefinition: 'a round fruit with red or green skin' },
        { id: '2', text: 'Cat', translation: 'Con mèo', englishDefinition: 'a small domesticated carnivorous mammal' },
        { id: '3', text: 'Dog', translation: 'Con chó', englishDefinition: 'a domesticated carnivorous mammal' },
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

  static async loadSampleWords() {
    try {
      // Load sample words from the text file
      const sampleText = `### 3 ký tự
fur, gas, ice, tea, him, her, big, fin, fly, eat, air, one, two, six, ten, odd

### 4 ký tự
body, ears, eyes, legs, head, skin, nose, tail, calm, hunt, peck, worm, swim, live, warm, flow, heat, melt, open, pour, salt, zero, four, five, nine, more, same, lion, bird, fish, move, pupa

### 5 ký tự
gills, mouth, scales, wings, creep, fight, smart, great, climb, solid, steam, water, group, small, cream, fruit, pasta, salad, fierce, seven, eight, forty, fifty, drink, ocean, alive

### 6 ký tự
escape, gentle, squawk, strong, freeze, liquid, little, whales, candle, icicle, kettle, closed, coffee, change, scared, sugar, juice, three, order, tens, ones, even, grow, toddle, desert, forest, tadpole

### 7 ký tự
feathers, mammals, animals, friends, parents, berries, patient, balloon, popcorn, freezer, mixture, naught, twelve, twenty, thirty, eighty, babies, humans, toddlers, shelter, sixteen, fifteen, ninety

### 8 ký tự
amphibians, pinecone, delicious, favourite, counting, thirteen, fourteen, nineteen, mountain, butterfly

### >8 ký tự
plastic bags, vegetables, one hundred, different, reproduce, teenagers, caterpillar`;

      const words = [];
      const lines = sampleText.split('\n');
      
      lines.forEach((line, index) => {
        // Skip comment lines (lines starting with #) and empty lines
        if (line.trim().startsWith('#') || line.trim() === '') return;
        
        // Extract all words from the line
        const wordsInLine = line.split(',').map(word => word.trim()).filter(word => word.length > 0);
        wordsInLine.forEach((word, wordIndex) => {
          const cleanWord = word.replace(/[^\w\s]/g, '').trim(); // Remove special characters but keep spaces
          if (cleanWord.length > 0) {
            words.push({
              id: `sample_${index}_${wordIndex}_${Date.now()}`,
              text: cleanWord,
              translation: this.generateTranslation(cleanWord),
              englishDefinition: this.generateBilingualDefinition(cleanWord),
            });
          }
        });
      });
      
      return { words, success: true };
    } catch (error) {
      return { 
        words: [], 
        success: false, 
        error: `Error loading sample words: ${error.message}` 
      };
    }
  }

  static generateEnglishDefinition(word) {
    // Professional English-English dictionary definitions with Vietnamese translations
    const definitions = {
      // Animals - Professional definitions
      'cat': 'a small domesticated carnivorous mammal with soft fur, a short snout, and retractable claws',
      'dog': 'a domesticated carnivorous mammal that typically has a long snout, an acute sense of smell, and a barking call',
      'bird': 'a warm-blooded egg-laying vertebrate animal distinguished by the possession of feathers, wings, and a beak',
      'fish': 'a limbless cold-blooded vertebrate animal with gills and fins living wholly in water',
      'cow': 'a fully grown female animal of a domesticated breed of ox, kept to produce milk or beef',
      'pig': 'an omnivorous domesticated hoofed mammal with sparse bristly hair and a flat snout',
      'duck': 'a waterbird with a broad blunt bill, short legs, webbed feet, and a waddling gait',
      'chicken': 'a domestic fowl kept for its meat or eggs, typically having a red comb and wattles',
      'horse': 'a large plant-eating domesticated mammal with solid hoofs and a flowing mane and tail',
      'sheep': 'a domesticated ruminant mammal with a thick woolly coat and backward-curving horns',
      'goat': 'a hardy domesticated ruminant mammal that has backward-curving horns and a beard',
      'rabbit': 'a burrowing mammal with long ears, long hind legs, and a short tail',
      'mouse': 'a small rodent that typically has a pointed snout, relatively large ears and eyes, and a long tail',
      'elephant': 'a very large plant-eating mammal with a prehensile trunk, long curved ivory tusks, and large ears',
      'lion': 'a large tawny-colored cat that lives in prides, found in Africa and northwest India',
      'tiger': 'a very large solitary cat with a yellow-brown coat striped with black, native to the forests of Asia',
      'bear': 'a large heavy mammal with thick fur and a very short tail',
      'monkey': 'a small to medium-sized primate that typically has a long tail',
      'snake': 'a long limbless reptile which has no eyelids, a short tail, and jaws that are capable of considerable extension',
      'frog': 'a tailless amphibian with a short squat body, moist smooth skin, and very long hind legs for leaping',
      
      // Objects - Professional definitions
      'book': 'a written or printed work consisting of pages glued or sewn together along one side',
      'house': 'a building for human habitation, especially one that is lived in by a family or small group of people',
      'car': 'a road vehicle, typically with four wheels, powered by an internal combustion engine',
      'bike': 'a vehicle with two wheels in tandem, steered by handlebars and propelled by pedals',
      'ball': 'a solid or hollow sphere, especially one that is kicked, thrown, or hit in a game',
      'toy': 'an object for a child to play with, typically a model or miniature replica of something',
      'phone': 'a device used to communicate over a distance by converting sound into electrical signals',
      'computer': 'an electronic device for storing and processing data, typically in binary form',
      'table': 'a piece of furniture with a flat top and one or more legs, providing a level surface',
      'chair': 'a separate seat for one person, typically with a back and four legs',
      'bed': 'a piece of furniture for sleep or rest, comprising a mattress and a frame',
      'door': 'a hinged, sliding, or revolving barrier at the entrance to a building, room, or vehicle',
      'window': 'an opening in the wall or roof of a building or vehicle, fitted with glass',
      'clock': 'a mechanical or electrical device for measuring time, indicating hours, minutes, and sometimes seconds',
      'lamp': 'a device for giving light, either one consisting of an electric bulb or a burning wick',
      'mirror': 'a reflective surface, now typically of glass coated with a metal amalgam',
      'bag': 'a flexible container with an opening at the top, used for carrying things',
      'hat': 'a shaped covering for the head worn for warmth, as a fashion item, or as part of a uniform',
      'shoes': 'a covering for the foot, typically made of leather, having a sturdy sole and not reaching above the ankle',
      'clothes': 'items worn to cover the body; garments',
      
      // Nature - Professional definitions
      'tree': 'a woody perennial plant, typically having a single stem or trunk growing to a considerable height',
      'flower': 'the seed-bearing part of a plant, consisting of reproductive organs that are typically surrounded by brightly colored petals',
      'grass': 'vegetation consisting of typically short plants with long narrow leaves, growing wild or cultivated on lawns',
      'leaf': 'a flattened structure of a higher plant, typically green and blade-like, that is attached to a stem',
      'sun': 'the star around which the earth orbits, from which the earth receives light and warmth',
      'moon': 'the natural satellite of the earth, visible chiefly at night by reflected light from the sun',
      'star': 'a fixed luminous point in the night sky which is a large, remote incandescent body like the sun',
      'cloud': 'a visible mass of condensed water vapor floating in the atmosphere, typically high above the ground',
      'rain': 'moisture condensed from the atmosphere that falls visibly in separate drops',
      'snow': 'atmospheric water vapor frozen into ice crystals and falling in light white flakes',
      'wind': 'the perceptible natural movement of the air, especially in the form of a current of air',
      'fire': 'combustion or burning, in which substances combine chemically with oxygen from the air',
      
      // Food - Professional definitions
      'apple': 'the round fruit of a tree of the rose family, which typically has thin red or green skin',
      'banana': 'a long curved fruit which grows in clusters and has soft pulpy flesh and yellow skin',
      'orange': 'a round juicy citrus fruit with a tough bright reddish-yellow rind',
      'grape': 'a berry, typically green, purple, or black, growing in clusters on a grapevine',
      'bread': 'food made of flour, water, and yeast mixed together and baked',
      'milk': 'an opaque white fluid rich in fat and protein, secreted by female mammals',
      'water': 'a colorless, transparent, odorless liquid that forms the seas, lakes, rivers, and rain',
      'juice': 'the liquid obtained from or present in fruit or vegetables',
      'cake': 'a sweet baked food made from a mixture of flour, sugar, and other ingredients',
      'cookie': 'a sweet biscuit having a chewy texture and typically containing pieces of chocolate or fruit',
      
      // Colors
      'red': 'the color of blood', 'blue': 'the color of the sky',
      'green': 'the color of grass', 'yellow': 'the color of the sun',
      'black': 'the darkest color', 'white': 'the lightest color',
      'purple': 'a color between red and blue', 'pink': 'a pale red color',
      'orange': 'a color between red and yellow', 'brown': 'a dark orange color',
      
      // Basic words
      'hello': 'a greeting', 'goodbye': 'a farewell', 'yes': 'an affirmative response',
      'no': 'a negative response', 'please': 'a polite request', 'thank': 'an expression of gratitude',
      'sorry': 'an expression of regret', 'help': 'assistance or support',
      
      // Family
      'mother': 'a female parent', 'father': 'a male parent', 'sister': 'a female sibling',
      'brother': 'a male sibling', 'baby': 'a very young child', 'family': 'a group of related people',
      
      // School
      'school': 'an institution for education', 'teacher': 'a person who teaches',
      'student': 'a person who is learning', 'book': 'a written or printed work',
      'pen': 'a writing instrument', 'pencil': 'a writing tool with graphite',
      
      // Body parts
      'head': 'the upper part of the body', 'eye': 'the organ of sight',
      'nose': 'the organ of smell', 'mouth': 'the opening for eating and speaking',
      'hand': 'the end part of the arm', 'foot': 'the end part of the leg',
      
      // Time
      'time': 'the indefinite continued progress of existence', 'day': 'a 24-hour period',
      'night': 'the period of darkness', 'morning': 'the early part of the day',
      'afternoon': 'the period after midday', 'evening': 'the period before night',
      
      // Weather
      'weather': 'the state of the atmosphere', 'hot': 'having a high temperature',
      'cold': 'having a low temperature', 'warm': 'having a moderate temperature',
      'cool': 'having a pleasantly low temperature',
      
      // Numbers
      'one': 'the number 1', 'two': 'the number 2', 'three': 'the number 3',
      'four': 'the number 4', 'five': 'the number 5', 'six': 'the number 6',
      'seven': 'the number 7', 'eight': 'the number 8', 'nine': 'the number 9',
      'ten': 'the number 10',
      
      // Sample words from file - Professional definitions
      'fur': 'the short, fine, soft hair of certain animals',
      'gas': 'a substance that is neither solid nor liquid at ordinary temperatures',
      'ice': 'frozen water, a brittle transparent crystalline solid',
      'tea': 'a hot drink made by infusing the dried, crushed leaves of the tea plant in boiling water',
      'him': 'used as the object of a verb or preposition to refer to a male person',
      'her': 'used as the object of a verb or preposition to refer to a female person',
      'big': 'of considerable size or extent',
      'fin': 'a flattened appendage on various parts of the body of many aquatic vertebrates',
      'fly': 'move through the air using wings',
      'eat': 'put food into the mouth and chew and swallow it',
      'air': 'the invisible gaseous substance surrounding the earth',
      'odd': 'different from what is usual or expected; strange',
      'body': 'the physical structure of a person or an animal',
      'ears': 'the organ of hearing and balance in humans and other vertebrates',
      'eyes': 'the organ of sight in humans and animals',
      'legs': 'each of the limbs on which a person or animal walks and stands',
      'skin': 'the thin layer of tissue forming the natural outer covering of the body',
      'nose': 'the part projecting above the mouth on the face of a person or animal',
      'tail': 'the hindmost part of an animal, especially when prolonged beyond the rest of the body',
      'calm': 'not showing or feeling nervousness, anger, or other strong emotions',
      'hunt': 'pursue and kill wild animals for food or sport',
      'peck': 'bite or strike with the beak',
      'worm': 'a long, thin soft-bodied invertebrate animal',
      'swim': 'propel the body through water by using the limbs',
      'live': 'remain alive',
      'warm': 'of or at a fairly or comfortably high temperature',
      'flow': 'move along or out steadily and continuously in a current or stream',
      'heat': 'the quality of being hot; high temperature',
      'melt': 'make or become liquefied by heat',
      'open': 'not closed or barred',
      'pour': 'flow rapidly in a steady stream',
      'salt': 'a white crystalline substance that gives seawater its characteristic taste',
      'zero': 'no quantity or number; nought; the figure 0',
      'four': 'equivalent to the sum of two and two; one more than three; 4',
      'five': 'equivalent to the sum of two and three; one more than four; 5',
      'nine': 'equivalent to the sum of four and five; one more than eight; 9',
      'more': 'a greater or additional amount or degree',
      'same': 'identical; not different',
      'lion': 'a large tawny-colored cat that lives in prides, found in Africa and northwest India',
      'bird': 'a warm-blooded egg-laying vertebrate animal distinguished by the possession of feathers, wings, and a beak',
      'fish': 'a limbless cold-blooded vertebrate animal with gills and fins living wholly in water',
      'move': 'go in a specified direction or manner; change position',
      'pupa': 'an insect in its inactive immature form between larva and adult',
      'gills': 'the respiratory organ of aquatic animals, consisting of a filamentous structure',
      'mouth': 'the opening in the lower part of the human face, surrounded by the lips',
      'scales': 'each of the small overlapping horny or bony plates protecting the skin of fish and reptiles',
      'wings': 'a modified forelimb that bears large feathers and is used for flying',
      'creep': 'move slowly and carefully in order to avoid being heard or noticed',
      'fight': 'take part in a violent struggle involving the exchange of physical blows',
      'smart': 'having or showing a quick-witted intelligence',
      'great': 'of ability, quality, or eminence considerably above average',
      'climb': 'go or come up a slope, incline, or staircase, especially by using the feet and sometimes the hands',
      'solid': 'firm and stable in shape; not liquid or fluid',
      'steam': 'the vapor into which water is converted when heated, forming a white mist of minute water droplets',
      'water': 'a colorless, transparent, odorless liquid that forms the seas, lakes, rivers, and rain',
      'group': 'a number of people or things that are located, gathered, or classed together',
      'small': 'of a size that is less than normal or usual',
      'cream': 'the thick white or pale yellow fatty liquid which rises to the top when milk is left to stand',
      'fruit': 'the sweet and fleshy product of a tree or other plant that contains seed',
      'pasta': 'a dish originally from Italy consisting of dough made from durum wheat and water',
      'salad': 'a cold dish of various mixtures of raw or cooked vegetables',
      'fierce': 'having or displaying an intense or ferocious aggressiveness',
      'seven': 'equivalent to the sum of three and four; one more than six; 7',
      'eight': 'equivalent to the sum of four and four; one more than seven; 8',
      'forty': 'equivalent to the product of four and ten; 40',
      'fifty': 'equivalent to the product of five and ten; 50',
      'drink': 'take liquid into the mouth and swallow',
      'ocean': 'a very large expanse of sea, in particular each of the main areas into which the sea is divided',
      'alive': 'living, not dead'
    };
    
    return definitions[word.toLowerCase()] || `a word meaning "${word}"`;
  }

  static generateBilingualDefinition(word) {
    const englishDef = this.generateEnglishDefinition(word);
    const vietnameseDef = this.generateVietnameseDefinition(word);
    return `${englishDef} (${vietnameseDef})`;
  }

  static generateVietnameseDefinition(word) {
    // Professional Vietnamese definitions for English words
    const vietnameseDefinitions = {
      // Animals
      'cat': 'một loài động vật có vú nhỏ được thuần hóa, thuộc bộ ăn thịt, có bộ lông mềm mại, mõm ngắn và móng vuốt có thể thu vào',
      'dog': 'một loài động vật có vú được thuần hóa, thuộc bộ ăn thịt, thường có mõm dài, khứu giác cực kỳ nhạy bén và tiếng sủa đặc trưng',
      'bird': 'một loài động vật có xương sống máu nóng đẻ trứng, được phân biệt bởi việc sở hữu bộ lông vũ, đôi cánh và chiếc mỏ',
      'fish': 'một loài động vật có xương sống máu lạnh không có chi, với hệ thống mang và vây, sinh sống hoàn toàn trong môi trường nước',
      'cow': 'một con vật cái trưởng thành thuộc giống bò được thuần hóa, được nuôi dưỡng để sản xuất sữa hoặc cung cấp thịt bò',
      'pig': 'một loài động vật có vú được thuần hóa có móng guốc, thuộc nhóm ăn tạp, có bộ lông thưa thớt và mõm phẳng',
      'duck': 'một loài chim nước có chiếc mỏ rộng và cùn, chân ngắn với màng bơi và dáng đi lạch bạch đặc trưng',
      'chicken': 'một loài gia cầm được nuôi để lấy thịt hoặc trứng, thường có chiếc mào đỏ và yếm cổ',
      'horse': 'một loài động vật có vú được thuần hóa ăn cỏ, có kích thước lớn với móng guốc cứng và bờm cùng đuôi dài',
      'sheep': 'một loài động vật có vú nhai lại được thuần hóa với bộ lông dày và sừng cong về phía sau',
      
      // Objects
      'book': 'một tác phẩm viết hoặc in bao gồm các trang được dán hoặc khâu lại với nhau dọc theo một cạnh',
      'house': 'một tòa nhà dành cho con người sinh sống, đặc biệt là nơi được một gia đình hoặc nhóm nhỏ người cư trú',
      'car': 'một phương tiện đường bộ, thường có bốn bánh xe, được cung cấp năng lượng bởi động cơ đốt trong',
      'bike': 'một phương tiện có hai bánh xe xếp hàng dọc, được điều khiển bằng tay lái và được đẩy bằng bàn đạp',
      'ball': 'một hình cầu đặc hoặc rỗng, đặc biệt là một quả bóng được đá, ném hoặc đánh trong các trò chơi',
      'toy': 'một vật thể được thiết kế để trẻ em chơi đùa, thường là mô hình hoặc bản sao thu nhỏ của một thứ gì đó',
      'phone': 'một thiết bị được sử dụng để giao tiếp qua khoảng cách bằng cách chuyển đổi âm thanh thành tín hiệu điện',
      'computer': 'một thiết bị điện tử để lưu trữ và xử lý dữ liệu, thường ở dạng mã nhị phân',
      'table': 'một món đồ nội thất có mặt phẳng và một hoặc nhiều chân, cung cấp một bề mặt phẳng để sử dụng',
      'chair': 'một chỗ ngồi riêng biệt cho một người, thường có lưng tựa và bốn chân',
      
      // Nature
      'tree': 'một loài thực vật lâu năm có gỗ, thường có một thân hoặc gốc duy nhất mọc đến độ cao đáng kể',
      'flower': 'phần sinh sản của cây, bao gồm các cơ quan sinh sản thường được bao quanh bởi những cánh hoa màu sắc rực rỡ',
      'grass': 'thảm thực vật bao gồm các loài thực vật ngắn điển hình với lá dài và hẹp, mọc hoang hoặc được trồng trên bãi cỏ',
      'leaf': 'cấu trúc phẳng của một loài thực vật cao hơn, thường có màu xanh và hình lưỡi dao, được gắn vào thân',
      'sun': 'ngôi sao mà trái đất quay quanh, từ đó trái đất nhận được ánh sáng và hơi ấm',
      'moon': 'vệ tinh tự nhiên của trái đất, có thể nhìn thấy chủ yếu vào ban đêm bằng ánh sáng phản chiếu từ mặt trời',
      'star': 'một điểm sáng cố định trên bầu trời đêm, là một thiên thể lớn, xa xôi phát sáng như mặt trời',
      'cloud': 'một khối lượng có thể nhìn thấy của hơi nước ngưng tụ lơ lửng trong khí quyển, thường ở cao trên mặt đất',
      'rain': 'hơi ẩm ngưng tụ từ khí quyển rơi xuống có thể nhìn thấy thành những giọt riêng biệt',
      'snow': 'hơi nước khí quyển đóng băng thành tinh thể băng và rơi thành những bông tuyết trắng nhẹ',
      
      // Food
      'apple': 'quả tròn của một cây thuộc họ hoa hồng, thường có vỏ mỏng màu đỏ hoặc xanh lá',
      'banana': 'một loại quả dài cong mọc thành chùm và có thịt mềm cùng vỏ màu vàng',
      'orange': 'một loại quả cam có múi tròn với vỏ cứng màu đỏ cam sáng',
      'grape': 'một quả mọng, thường có màu xanh, tím hoặc đen, mọc thành chùm trên cây nho',
      'bread': 'thực phẩm làm từ bột mì, nước và men trộn với nhau và được nướng chín',
      'milk': 'một chất lỏng trắng đục giàu chất béo và protein, được tiết ra bởi động vật có vú cái',
      'water': 'một chất lỏng không màu, trong suốt, không mùi tạo thành biển, hồ, sông và mưa',
      'juice': 'chất lỏng thu được từ hoặc có trong trái cây hoặc rau quả',
      'cake': 'một loại thực phẩm ngọt được nướng làm từ hỗn hợp bột mì, đường và các thành phần khác',
      'cookie': 'một loại bánh quy ngọt có kết cấu dai và thường chứa các mảnh sô cô la hoặc trái cây',
      
      // Basic words
      'hello': 'được sử dụng như một lời chào hoặc để bắt đầu cuộc trò chuyện điện thoại',
      'goodbye': 'được sử dụng để bày tỏ lời chúc tốt đẹp khi chia tay hoặc kết thúc cuộc trò chuyện',
      'yes': 'được sử dụng để đưa ra phản hồi khẳng định',
      'no': 'được sử dụng để đưa ra phản hồi phủ định',
      'please': 'được sử dụng trong yêu cầu lịch sự hoặc chấp nhận',
      'thank': 'bày tỏ lòng biết ơn với ai đó',
      'sorry': 'cảm thấy hối tiếc hoặc ăn năn',
      'help': 'làm cho ai đó dễ dàng làm điều gì đó bằng cách cung cấp dịch vụ hoặc tài nguyên của mình',
      
      // Family
      'mother': 'một người phụ nữ trong mối quan hệ với con cái của cô ấy',
      'father': 'một người đàn ông trong mối quan hệ với con cái của anh ấy',
      'sister': 'một người phụ nữ hoặc cô gái trong mối quan hệ với các con gái và con trai khác của cha mẹ cô ấy',
      'brother': 'một người đàn ông hoặc cậu bé trong mối quan hệ với các con trai và con gái khác của cha mẹ anh ấy',
      'baby': 'một đứa trẻ rất nhỏ, đặc biệt là một đứa trẻ mới sinh hoặc gần đây',
      'family': 'một nhóm bao gồm cha mẹ và con cái sống cùng nhau trong một hộ gia đình',
      
      // Numbers
      'one': 'số thứ tự thấp nhất; một nửa của hai; số 1',
      'two': 'tương đương với tổng của một và một; một ít hơn ba; số 2',
      'three': 'tương đương với tổng của một và hai; một nhiều hơn hai; số 3',
      'four': 'tương đương với tổng của hai và hai; một nhiều hơn ba; số 4',
      'five': 'tương đương với tổng của hai và ba; một nhiều hơn bốn; số 5',
      'six': 'tương đương với tổng của ba và ba; một nhiều hơn năm; số 6',
      'seven': 'tương đương với tổng của ba và bốn; một nhiều hơn sáu; số 7',
      'eight': 'tương đương với tổng của bốn và bốn; một nhiều hơn bảy; số 8',
      'nine': 'tương đương với tổng của bốn và năm; một nhiều hơn tám; số 9',
      'ten': 'tương đương với tổng của năm và năm; một nhiều hơn chín; số 10'
    };
    
    return vietnameseDefinitions[word.toLowerCase()] || `một từ có nghĩa là "${word}"`;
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
    // Generate an illustrated image for the word
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    
    // Create colorful gradient background
    const gradient = ctx.createRadialGradient(200, 150, 0, 200, 150, 200);
    gradient.addColorStop(0, '#FFE4E1');
    gradient.addColorStop(0.5, '#FFB6C1');
    gradient.addColorStop(1, '#FFA0B4');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 400, 300);
    
    // Add decorative elements based on word category
    this.addDecorativeElements(ctx, word);
    
    // Add word text with shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    
    ctx.fillStyle = '#2C3E50';
    ctx.font = 'bold 32px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(word.toUpperCase(), 200, 150);
    
    // Reset shadow
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    
    // Add decorative border with rounded corners effect
    ctx.strokeStyle = '#E74C3C';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 384, 284);
    
    // Add corner decorations
    ctx.fillStyle = '#E74C3C';
    ctx.fillRect(0, 0, 20, 20);
    ctx.fillRect(380, 0, 20, 20);
    ctx.fillRect(0, 280, 20, 20);
    ctx.fillRect(380, 280, 20, 20);
    
    return canvas.toDataURL();
  }

  static addDecorativeElements(ctx, word) {
    const wordLower = word.toLowerCase();
    
    // Add category-specific decorative elements
    if (this.isAnimal(wordLower)) {
      this.drawAnimalElements(ctx, wordLower);
    } else if (this.isFood(wordLower)) {
      this.drawFoodElements(ctx, wordLower);
    } else if (this.isNature(wordLower)) {
      this.drawNatureElements(ctx, wordLower);
    } else if (this.isObject(wordLower)) {
      this.drawObjectElements(ctx, wordLower);
    } else {
      this.drawGenericElements(ctx);
    }
  }

  static isAnimal(word) {
    const animals = ['cat', 'dog', 'bird', 'fish', 'cow', 'pig', 'duck', 'chicken', 'horse', 'sheep', 'goat', 'rabbit', 'mouse', 'elephant', 'lion', 'tiger', 'bear', 'monkey', 'snake', 'frog'];
    return animals.includes(word);
  }

  static isFood(word) {
    const foods = ['apple', 'banana', 'orange', 'grape', 'bread', 'milk', 'water', 'juice', 'cake', 'cookie', 'tea', 'salt'];
    return foods.includes(word);
  }

  static isNature(word) {
    const nature = ['tree', 'flower', 'grass', 'leaf', 'sun', 'moon', 'star', 'cloud', 'rain', 'snow', 'wind', 'fire'];
    return nature.includes(word);
  }

  static isObject(word) {
    const objects = ['book', 'house', 'car', 'bike', 'ball', 'toy', 'phone', 'computer', 'table', 'chair', 'bed', 'door', 'window', 'clock', 'lamp', 'mirror', 'bag', 'hat', 'shoes', 'clothes'];
    return objects.includes(word);
  }

  static drawAnimalElements(ctx, word) {
    // Draw paw prints
    ctx.fillStyle = 'rgba(139, 69, 19, 0.3)';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(50 + i * 30, 50, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(50 + i * 30, 70, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  static drawFoodElements(ctx, word) {
    // Draw food-related shapes
    ctx.fillStyle = 'rgba(255, 165, 0, 0.3)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(350 + i * 15, 50, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  static drawNatureElements(ctx, word) {
    // Draw nature elements
    ctx.fillStyle = 'rgba(34, 139, 34, 0.3)';
    ctx.beginPath();
    ctx.arc(50, 250, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(350, 250, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  static drawObjectElements(ctx, word) {
    // Draw geometric shapes
    ctx.fillStyle = 'rgba(70, 130, 180, 0.3)';
    ctx.fillRect(50, 50, 20, 20);
    ctx.fillRect(330, 50, 20, 20);
    ctx.fillRect(50, 230, 20, 20);
    ctx.fillRect(330, 230, 20, 20);
  }

  static drawGenericElements(ctx) {
    // Draw stars
    ctx.fillStyle = 'rgba(255, 215, 0, 0.4)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(80 + i * 60, 80, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
