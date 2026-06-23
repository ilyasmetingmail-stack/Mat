// 7. Sınıf Matematik Müfredatına Uygun Karma Soru Havuzu
// Tüm sorular MEB 7. Sınıf müfredatı kapsamındadır.
// Aşamalı zorluk dereceleri (1-15 Seviye)

const QUESTION_DATABASE = {
  // SEVİYE 1: Tam Sayılarla İşlemler (Kolay)
  1: [
    {
      q: "(-12) + (+7) işleminin sonucu kaçtır?",
      options: ["-19", "-5", "+5", "+19"],
      answer: 1
    },
    {
      q: "(-5) - (-8) işleminin sonucu kaçtır?",
      options: ["-13", "-3", "+3", "+13"],
      answer: 2
    },
    {
      q: "(-3) + (-4) - (+2) işleminin sonucu kaçtır?",
      options: ["-9", "-5", "-1", "+3"],
      answer: 0
    }
  ],

  // SEVİYE 2: Tam Sayılarla Çarpma ve Bölme
  2: [
    {
      q: "(-6) × (+4) işleminin sonucu kaçtır?",
      options: ["-24", "-10", "+10", "+24"],
      answer: 0
    },
    {
      q: "(-20) / (-4) işleminin sonucu kaçtır?",
      options: ["-5", "-4", "+4", "+5"],
      answer: 3
    },
    {
      q: "(-2)³ işleminin sonucu kaçtır?",
      options: ["-8", "-6", "+6", "+8"],
      answer: 0
    }
  ],

  // SEVİYE 3: Rasyonel Sayılar - Tanım ve Sayı Doğrusu
  3: [
    {
      q: "-3/4 rasyonel sayısı sayı doğrusunda hangi iki tam sayı arasındadır?",
      options: ["-2 ile -1", "-1 ile 0", "0 ile 1", "1 ile 2"],
      answer: 1
    },
    {
      q: "5/-2 rasyonel sayısının tam sayılı kesir olarak gösterimi hangisidir?",
      options: ["-2 tam 1/2", "-1 tam 1/2", "2 tam 1/2", "-5 tam 1/2"],
      answer: 0
    },
    {
      q: "Her tam sayı, paydası kaç olan bir rasyonel sayı olarak yazılabilir?",
      options: ["0", "1", "10", "-1"],
      answer: 1
    }
  ],

  // SEVİYE 4: Rasyonel Sayılarla Toplama ve Çıkarma
  4: [
    {
      q: "(1/2) + (1/3) işleminin sonucu kaçtır?",
      options: ["2/5", "5/6", "1/6", "5/5"],
      answer: 1
    },
    {
      q: "(3/4) - (1/2) işleminin sonucu kaçtır?",
      options: ["1/4", "2/4", "2/2", "1/2"],
      answer: 0
    },
    {
      q: "(-1/5) + (2/5) işleminin sonucu kaçtır?",
      options: ["-3/5", "-1/5", "1/5", "3/5"],
      answer: 2
    }
  ],

  // SEVİYE 5: Rasyonel Sayılarla Çarpma ve Bölme
  5: [
    {
      q: "(-2/3) × (3/4) işleminin sonucu kaçtır?",
      options: ["-2/4", "-1/2", "-6/7", "+1/2"],
      answer: 1
    },
    {
      q: "(2/5) / (4/7) işleminin sonucu kaçtır?",
      options: ["8/35", "7/10", "35/8", "5/7"],
      answer: 1
    },
    {
      q: "(-1/2)² işleminin sonucu kaçtır?",
      options: ["-1/4", "-1/2", "+1/4", "+1/2"],
      answer: 2
    }
  ],

  // SEVİYE 6: Ondalık Gösterim ve Devirli Sayılar
  6: [
    {
      q: "3/5 rasyonel sayısının ondalık gösterimi hangisidir?",
      options: ["0,3", "0,5", "0,6", "0,15"],
      answer: 2
    },
    {
      q: "0,272727... devirli ondalık gösteriminin devreden rakamları hangisidir?",
      options: ["2", "7", "27", "272"],
      answer: 2
    },
    {
      q: "1,2 (2 devirli) sayısı rasyonel olarak nasıl yazılır?",
      options: ["12/10", "11/9", "12/9", "10/9"],
      answer: 1
    }
  ],

  // SEVİYE 7: Cebirsel İfadelerle Toplama ve Çıkarma
  7: [
    {
      q: "(3x + 5) + (2x - 3) işleminin sonucu kaçtır?",
      options: ["5x + 8", "5x + 2", "x + 2", "5x - 2"],
      answer: 1
    },
    {
      q: "(4a - 2) - (2a + 5) işleminin sonucu kaçtır?",
      options: ["2a - 7", "2a + 3", "6a + 3", "2a - 3"],
      answer: 0
    },
    {
      q: "3 × (2x - 4) işleminin sonucu kaçtır?",
      options: ["6x - 4", "5x - 12", "6x - 12", "6x + 12"],
      answer: 2
    }
  ],

  // SEVİYE 8: Cebirsel İfade Örüntüleri ve Modelleme
  8: [
    {
      q: "Genel terimi 3n - 1 olan sayı örüntüsünün 5. terimi kaçtır?",
      options: ["12", "14", "15", "16"],
      answer: 1
    },
    {
      q: "4, 7, 10, 13, ... şeklinde devam eden örüntünün genel kuralı hangisidir?",
      options: ["3n", "3n + 1", "4n", "4n - 1"],
      answer: 1
    },
    {
      q: "Boyu 2x + 3 cm olan bir fidan her ay 5 cm uzamaktadır. 3 ay sonra fidanın boyu kaç cm olur?",
      options: ["2x + 8", "2x + 15", "2x + 18", "7x + 3"],
      answer: 2
    }
  ],

  // SEVİYE 9: Denklemler - Giriş
  9: [
    {
      q: "x + 5 = 12 ise x kaçtır?",
      options: ["5", "7", "17", "-7"],
      answer: 1
    },
    {
      q: "2x - 3 = 11 ise x kaçtır?",
      options: ["4", "7", "8", "14"],
      answer: 1
    },
    {
      q: "\"Hangi sayının 3 katının 2 eksiği 13'tür?\" sorusunu veren denklem hangisidir?",
      options: ["3x + 2 = 13", "3(x - 2) = 13", "3x - 2 = 13", "x/3 - 2 = 13"],
      answer: 2
    }
  ],

  // SEVİYE 10: Denklem Çözme - Orta
  10: [
    {
      q: "3x + 4 = x + 10 ise x kaçtır?",
      options: ["2", "3", "4", "7"],
      answer: 1
    },
    {
      q: "2 × (x - 3) = 8 ise x kaçtır?",
      options: ["5", "7", "10", "11"],
      answer: 1
    },
    {
      q: "5x - (2x + 3) = 6 ise x kaçtır?",
      options: ["1", "3", "4", "9"],
      answer: 1
    }
  ],

  // SEVİYE 11: Oran ve Orantı - Doğru Orantı
  11: [
    {
      q: "Bir sınıftaki kız öğrencilerin sayısının erkek öğrencilere oranı 3/4'tür. Sınıfta 12 kız öğrenci varsa kaç erkek öğrenci vardır?",
      options: ["9", "12", "15", "16"],
      answer: 3
    },
    {
      q: "3 saatte 240 km yol giden bir araç, aynı hızla 5 saatte kaç km yol gider?",
      options: ["300", "360", "400", "480"],
      answer: 2
    },
    {
      q: "a ve b doğru orantılıdır. a = 6 iken b = 15 ise, a = 10 iken b kaçtır?",
      options: ["20", "22", "25", "30"],
      answer: 2
    }
  ],

  // SEVİYE 12: Oran ve Orantı - Ters Orantı
  12: [
    {
      q: "Aynı güçteki 4 işçinin 12 günde bitirdiği bir işi, aynı güçteki 8 işçi kaç günde bitirir?",
      options: ["6", "8", "16", "24"],
      answer: 0
    },
    {
      q: "x ve y sayıları ters orantılıdır. x = 4 iken y = 9 ise, x = 6 iken y kaçtır?",
      options: ["4", "6", "9", "13.5"],
      answer: 1
    },
    {
      q: "Saatteki hızı 80 km olan bir araç iki şehir arasını 3 saatte gidiyor. Hızını 120 km'ye çıkarırsa aynı yolu kaç saatte gider?",
      options: ["1.5", "2", "2.5", "4.5"],
      answer: 1
    }
  ],

  // SEVİYE 13: Yüzdeler - Hesaplamalar
  13: [
    {
      q: "80 sayısının %25'i kaçtır?",
      options: ["10", "20", "25", "30"],
      answer: 1
    },
    {
      q: "%30'u 60 olan sayı kaçtır?",
      options: ["150", "180", "200", "300"],
      answer: 2
    },
    {
      q: "50 sayısı 200 sayısının yüzde kaçıdır?",
      options: ["%10", "%20", "%25", "%50"],
      answer: 2
    }
  ],

  // SEVİYE 14: Yüzde Problemleri
  14: [
    {
      q: "120 TL'ye alınan bir ürün %20 kârla kaç TL'ye satılır?",
      options: ["132", "140", "144", "150"],
      answer: 2
    },
    {
      q: "%30 indirimle 140 TL'ye satılan bir montun indirimsiz fiyatı kaç TL'dir?",
      options: ["170", "182", "200", "220"],
      answer: 2
    },
    {
      q: "Bir sınıftaki 30 öğrenciden 12'si kız öğrencidir. Buna göre sınıfın yüzde kaçı erkek öğrencidir?",
      options: ["%40", "%50", "%60", "%70"],
      answer: 2
    }
  ],

  // SEVİYE 15: Açılar, Çokgenler ve Daire - Kavramsal
  15: [
    {
      q: "İki paralel doğrunun bir kesenle yaptığı açılardan biri 75° ise, bu açının bütünleyeni olan dış ters açının ölçüsü kaç derecedir?",
      options: ["75°", "95°", "105°", "115°"],
      answer: 2
    },
    {
      q: "İç açılarının toplamı 1080° olan düzgün çokgen kaç kenarlıdır?",
      options: ["6", "8", "10", "12"],
      answer: 1
    },
    {
      q: "Yarıçapı 5 cm olan bir dairenin alanı kaç cm²'dir? (π = 3 alınız)",
      options: ["15", "30", "50", "75"],
      answer: 3
    }
  ]
};

// --- DENKLEM USTASI CEBİRSEL HESAP SINIFLANDIRMA VERİTABANI (100 Olay) ---
const ENERGY_DATABASE = [
  // Denklem (equation) - contains an equals sign and a variable
  { text: "2x + 5 = 15", type: "kinetic" },
  { text: "x - 8 = -2", type: "kinetic" },
  { text: "5y = 35", type: "kinetic" },
  { text: "2a - 4 = 10", type: "kinetic" },
  { text: "x/3 + 1 = 5", type: "kinetic" },
  { text: "7 - x = 12", type: "kinetic" },
  { text: "4b + 2 = 14", type: "kinetic" },
  { text: "2(x - 3) = 8", type: "kinetic" },
  { text: "3x = -15", type: "kinetic" },
  { text: "y + 9 = 9", type: "kinetic" },
  { text: "4m - 7 = 5", type: "kinetic" },
  { text: "12 - 2x = 6", type: "kinetic" },
  { text: "x + 2 = 3x - 4", type: "kinetic" },
  { text: "5 + a = -2", type: "kinetic" },
  { text: "3(y + 1) = 15", type: "kinetic" },
  { text: "20 / x = 4", type: "kinetic" },
  { text: "-2y + 4 = 8", type: "kinetic" },
  { text: "x/2 - 3 = 1", type: "kinetic" },
  { text: "5b = 0", type: "kinetic" },
  { text: "4(2x - 1) = 12", type: "kinetic" },
  { text: "z - 11 = 2", type: "kinetic" },
  { text: "2x = 3x", type: "kinetic" },
  { text: "y/5 = -10", type: "kinetic" },
  { text: "8 - a = a", type: "kinetic" },
  { text: "3 + 2x = 11", type: "kinetic" },
  { text: "2x + 1 = -7", type: "kinetic" },
  { text: "9y - 5 = 4", type: "kinetic" },
  { text: "x - 4 = 4 - x", type: "kinetic" },
  { text: "5 - y = 0", type: "kinetic" },
  { text: "3a = 27", type: "kinetic" },
  { text: "2x + 7 = 1", type: "kinetic" },
  { text: "x + 12 = 25", type: "kinetic" },
  { text: "4a - 3 = 17", type: "kinetic" },
  { text: "3y/2 = 9", type: "kinetic" },
  { text: "2(x - 5) = -6", type: "kinetic" },

  // Cebirsel İfade (expression) - contains variables but no equals sign
  { text: "3x - 4", type: "elastic" },
  { text: "5a + 2b", type: "elastic" },
  { text: "x² - 1", type: "elastic" },
  { text: "2(y + 3)", type: "elastic" },
  { text: "4 - 3x", type: "elastic" },
  { text: "m/2", type: "elastic" },
  { text: "7ab", type: "elastic" },
  { text: "2x + 5y - 3", type: "elastic" },
  { text: "a² + b²", type: "elastic" },
  { text: "-3x + 8", type: "elastic" },
  { text: "2y - z", type: "elastic" },
  { text: "x³", type: "elastic" },
  { text: "4(a + b)", type: "elastic" },
  { text: "3x/4", type: "elastic" },
  { text: "5y - 9", type: "elastic" },
  { text: "x + y + z", type: "elastic" },
  { text: "-a - b", type: "elastic" },
  { text: "2x² + 5", type: "elastic" },
  { text: "3m - n + 2", type: "elastic" },
  { text: "xy/3", type: "elastic" },
  { text: "4x² - 9y", type: "elastic" },
  { text: "3(2x - 5)", type: "elastic" },
  { text: "a/3 + b/4", type: "elastic" },
  { text: "5x - y²", type: "elastic" },
  { text: "6ab - 3c", type: "elastic" },
  { text: "x/2 - y/3", type: "elastic" },
  { text: "-2(x + 4)", type: "elastic" },
  { text: "x² + 2x", type: "elastic" },
  { text: "5m + 3n - 1", type: "elastic" },
  { text: "2a - 5b", type: "elastic" },
  { text: "4x - y", type: "elastic" },
  { text: "x/4 + 1", type: "elastic" },
  { text: "a³ - b³", type: "elastic" },

  // Aritmetik İfade (arithmetic) - numbers and operations, no variables
  { text: "(-5) + 8", type: "gravitational" },
  { text: "12 / (-3)", type: "gravitational" },
  { text: "2³ - 5", type: "gravitational" },
  { text: "4 * 5 + 2", type: "gravitational" },
  { text: "(-8) - (-3)", type: "gravitational" },
  { text: "15 / 5 * 2", type: "gravitational" },
  { text: "100 - 45", type: "gravitational" },
  { text: "√16 + 3", type: "gravitational" },
  { text: "2 + 3 * 4", type: "gravitational" },
  { text: "(-1) - 9", type: "gravitational" },
  { text: "(-12) / 4 - 3", type: "gravitational" },
  { text: "3 * (-4) + 6", type: "gravitational" },
  { text: "10 - 2 * 3", type: "gravitational" },
  { text: "(-3)² + 4", type: "gravitational" },
  { text: "18 / (2 + 1)", type: "gravitational" },
  { text: "5 * 6 / 2", type: "gravitational" },
  { text: "14 - (-6)", type: "gravitational" },
  { text: "20 + 35 / 7", type: "gravitational" },
  { text: "(-2)³ / (-4)", type: "gravitational" },
  { text: "100 / (10 * 2)", type: "gravitational" },
  { text: "2 * 3 * 4 * 5", type: "gravitational" },
  { text: "(-7) * 2 + 10", type: "gravitational" },
  { text: "12 - 15 + 3", type: "gravitational" },
  { text: "25 / 5 - 5", type: "gravitational" },
  { text: "(-3) * (-3) - 9", type: "gravitational" },
  { text: "30 / (-6)", type: "gravitational" },
  { text: "5² - 4²", type: "gravitational" },
  { text: "10 * (-2) + 5", type: "gravitational" },
  { text: "(-8) / (-8)", type: "gravitational" },
  { text: "3 * 3 * 3", type: "gravitational" },
  { text: "(-50) + 25", type: "gravitational" },
  { text: "4 + 4 + 4 + 4", type: "gravitational" },
  { text: "(-20) / 5 + 4", type: "gravitational" },
  { text: "9 * 8 - 72", type: "gravitational" }
];
