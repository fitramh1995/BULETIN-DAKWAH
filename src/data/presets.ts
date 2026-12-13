import {
  BulletinData,
  BulletinTheme,
  SectionTypographyConfig,
  ThemePalette,
} from '../types/bulletin';

export const DEFAULT_TITLE_STYLE: SectionTypographyConfig = {
  fontFamily: 'editorial-serif',
  fontSize: 'md',
  color: '',
};

export const DEFAULT_SUBTITLE_STYLE: SectionTypographyConfig = {
  fontFamily: 'classic-serif',
  fontSize: 'md',
  color: '',
};

export const DEFAULT_BODY_STYLE: SectionTypographyConfig = {
  fontFamily: 'classic-serif',
  fontSize: 'md',
  color: '',
};

export const THEME_PALETTES: Record<BulletinTheme, ThemePalette> = {
  emerald: {
    id: 'emerald',
    name: 'Hijau Zamrud',
    subtitle: 'Klasik',
    swatchHex: '#065F46',
    primaryText: '#064E3B',
    headerBorder: '#065F46',
    accentBg: '#ECFDF5',
    accentBorder: '#A7F3D0',
    subtleText: '#047857',
    dropCapColor: '#065F46',
    columnRuleColor: '#D1FAE5',
    wisdomBg: '#F0FDF4',
    wisdomBorder: '#BBF7D0',
    footerBg: '#F8FAFC',
  },
  navy: {
    id: 'navy',
    name: 'Biru Dongker',
    subtitle: 'Elegan',
    swatchHex: '#1E3A8A',
    primaryText: '#1E293B',
    headerBorder: '#1E3A8A',
    accentBg: '#EFF6FF',
    accentBorder: '#BFDBFE',
    subtleText: '#1D4ED8',
    dropCapColor: '#1E3A8A',
    columnRuleColor: '#DBEAFE',
    wisdomBg: '#F8FAFC',
    wisdomBorder: '#CBD5E1',
    footerBg: '#F8FAFC',
  },
  'amber-gold': {
    id: 'amber-gold',
    name: 'Cokelat Emas',
    subtitle: 'Hangat',
    swatchHex: '#92400E',
    primaryText: '#451A03',
    headerBorder: '#92400E',
    accentBg: '#FFFBEB',
    accentBorder: '#FDE68A',
    subtleText: '#B45309',
    dropCapColor: '#92400E',
    columnRuleColor: '#FDE68A',
    wisdomBg: '#FEFCE8',
    wisdomBorder: '#FEF08A',
    footerBg: '#FAF8F5',
  },
  monochrome: {
    id: 'monochrome',
    name: 'Hitam-Putih',
    subtitle: 'Hemat Tinta Fotokopi',
    swatchHex: '#171717',
    primaryText: '#171717',
    headerBorder: '#171717',
    accentBg: '#F5F5F5',
    accentBorder: '#D4D4D4',
    subtleText: '#404040',
    dropCapColor: '#171717',
    columnRuleColor: '#E5E5E5',
    wisdomBg: '#FAFAFA',
    wisdomBorder: '#D4D4D4',
    footerBg: '#F5F5F5',
  },
};

export const SAMPLE_BULLETIN: BulletinData = {
  bulletinName: "Buletin Cahaya Jum'at",
  organizationName: 'Masjid Agung Al-Munawwarah',
  contactInfo: 'Jl. Merdeka Timur No. 45 · Takmir: 0812-3456-7890 · @masjidalmunawwarah',
  editionNumber: 'Edisi 142 · Tahun III',
  gregorianDate: "Jum'at, 11 Desember 2026",
  hijriDate: '2 Rajab 1448 H',
  paperSize: 'a4',
  orientation: 'portrait',
  marginMm: 13,
  columns: 2,
  theme: 'emerald',
  typography: 'serif',
  titleStyle: { ...DEFAULT_TITLE_STYLE },
  subtitleStyle: { ...DEFAULT_SUBTITLE_STYLE },
  bodyStyle: { ...DEFAULT_BODY_STYLE },

  bgEnabled: true,
  bgType: 'color',
  bgColor: '#FAFAF8',
  bgImageUrl: '',
  bgOpacity: 0.12,
  bgFit: 'cover',

  images: [],

  sponsorBanners: [],
  sponsorPlacement: 'last-page',
  sponsorSectionTitle: 'Space Sponsor & Produk Pilihan',

  articleTitle: 'Keutamaan Sedekah Subuh dan Rahasia Keberkahan Harta',
  articleSubtitle:
    'Mengawali pagi dengan berbagi bukan hanya mengundang doa malaikat, tetapi juga menenangkan jiwa sebelum kesibukan dunia dimulai.',
  authorName: 'Tim Redaksi Kajian Al-Munawwarah',
  articleBody: `Waktu subuh menyimpan ketenangan yang tidak dimiliki oleh waktu lain. Ketika sebagian besar manusia masih terlelap, seorang mukmin yang beranjak menunaikan salat subuh berjamaah dan membuka harinya dengan sedekah sejatinya sedang menanam benih keberkahan. Sedekah subuh tidak harus menunggu harta berlimpah; justru konsistensi dalam nominal yang tulus itulah yang menjadikannya istimewa di sisi Allah Ta'ala.

Dalam kehidupan sehari-hari, kita kerap mengira bahwa harta yang tersisa setelah dibelanjakan adalah milik kita sepenuhnya. Padahal, Islam mengajarkan sudut pandang sebaliknya: apa yang kita simpan mungkin menjadi warisan, sedangkan apa yang kita infakkan di jalan kebaikan itulah yang kekal menemani perjalanan menuju akhirat. Memulai hari dengan sedekah melatih hati untuk tidak diperbudak oleh rasa takut miskin dan kekhawatiran berlebihan terhadap rezeki.

## Doa Malaikat di Pagi Hari

Keistimewaan sedekah di waktu pagi ditegaskan langsung dalam hadis sahih tentang dua malaikat yang turun setiap terbit fajar. Salah satu malaikat memohonkan ganti yang berlipat bagi orang yang gemar berinfak, sementara malaikat lainnya mendoakan kebinasaan harta bagi mereka yang enggan berbagi padahal mampu. Doa malaikat adalah doa yang mustajab, sehingga membiasakan sedekah subuh berarti menghadirkan penjagaan langit atas usaha, keluarga, dan rezeki kita sepanjang hari.

## Langkah Sederhana yang Berdampak Besar

Menghidupkan amalan ini sangat mudah diterapkan bersama keluarga di rumah. Sediakan kotak khusus sedekah subuh di ruang tamu atau manfaatkan layanan infaq masjid setelah pulang dari salat berjamaah. Niatkan setiap rupiah untuk kemaslahatan umat, kelancaran urusan sesama, serta kesembuhan bagi keluarga yang sedang sakit. InsyaAllah, harta yang keluar di waktu fajar akan kembali dalam wujud ketenteraman hati dan keberkahan hidup yang tidak terduga.`,

  arabicQuote:
    'مَا مِنْ يَوْمٍ يُصْبِحُ الْعِبَادُ فِيهِ إِلَّا مَلَكَانِ يَنْزِلَانِ فَيَقُولُ أَحَدُهُمَا اللَّهُمَّ أَعْطِ مُنْفِقًا خَلَفًا وَيَقُولُ الْآخَرُ اللَّهُمَّ أَعْطِ مُمْسِكًا تَلَفًا',
  quoteTranslation:
    'Tidak ada satu subuh pun yang dialami hamba-hamba Allah kecuali turun kepada mereka dua malaikat. Salah satunya berdoa: Ya Allah, berikanlah ganti bagi orang yang berinfak. Sedangkan yang lainnya berdoa: Ya Allah, berikanlah kerusakan bagi orang yang menahan hartanya.',
  quoteSource: 'HR. Bukhari no. 1442 & Muslim no. 1010',

  showWisdomBox: true,
  wisdomTitle: 'Pojok Hikmah: Tiga Kunci Sedekah Pagi',
  wisdomContent:
    'Pertama, ikhlaskan niat semata mengharap ridha Allah sebelum melangkah bekerja. Kedua, jaga konsistensi meski dimulai dari nilai yang kecil. Ketiga, salurkan secara tertib kepada yatim, dhuafa, atau program kemakmuran masjid.',

  footerInfo:
    "Jadwal Kajian Rutin: Ba'da Maghrib Selasa (Tafsir Al-Qur'an) & Sabtu Subuh (Fiqih Ibadah) · Rekening Infaq Dakwah & Operasional Masjid: BSI 7123-456-789 a.n. Takmir Masjid Al-Munawwarah",
};

export const EMPTY_BULLETIN: BulletinData = {
  bulletinName: 'Buletin Mimbar Dakwah',
  organizationName: 'Takmir Masjid Al-Ikhlas',
  contactInfo: 'Alamat Masjid & Kontak Redaksi',
  editionNumber: 'Edisi 01',
  gregorianDate: "Jum'at, 11 Desember 2026",
  hijriDate: '2 Rajab 1448 H',
  paperSize: 'a4',
  orientation: 'portrait',
  marginMm: 13,
  columns: 2,
  theme: 'emerald',
  typography: 'serif',
  titleStyle: { ...DEFAULT_TITLE_STYLE },
  subtitleStyle: { ...DEFAULT_SUBTITLE_STYLE },
  bodyStyle: { ...DEFAULT_BODY_STYLE },

  bgEnabled: false,
  bgType: 'color',
  bgColor: '#FFFFFF',
  bgImageUrl: '',
  bgOpacity: 0.1,
  bgFit: 'cover',

  images: [],

  sponsorBanners: [],
  sponsorPlacement: 'last-page',
  sponsorSectionTitle: 'Space Sponsor & Produk Pilihan',

  articleTitle: '',
  articleSubtitle: '',
  authorName: 'Tim Redaksi Dakwah',
  articleBody: '',

  arabicQuote: '',
  quoteTranslation: '',
  quoteSource: '',

  showWisdomBox: true,
  wisdomTitle: 'Pojok Hikmah',
  wisdomContent: '',

  footerInfo:
    'Info Kajian Pekanan & Rekening Infaq Masjid dapat dituliskan di bagian kaki halaman ini.',
};
