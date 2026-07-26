/**
 * Taklifnoma — Markaziy konfiguratsiya
 * Barcha matnlar, rasmlar va ma'lumotlar shu yerda tahrirlanadi.
 */

export interface TimelineEvent {
  title: string;
  time: string;
  description: string;
  icon: string;
}

export interface WeddingConfig {
  meta: {
    title: string;
    description: string;
    keywords: string;
    ogImage: string;
    author: string;
  };
  couple: {
    groom: string;
    bride: string;
    groomShort: string;
    brideShort: string;
  };
  wedding: {
    date: string;
    dateDisplay: string;
    time: string;
    countdownDate: string;
    venue: string;
    venueAddress: string;
    googleMapsUrl: string;
    googleMapsAppUrl: string;
    yandexMapsUrl: string;
    yandexMapsWebUrl: string;
    googleMapsEmbed: string;
    googleForm: {
      enabled: boolean;
      actionUrl: string;
      fieldName: string;
      fieldGuests: string;
      fieldAttending: string;
      fieldMessage: string;
    };
  };
  texts: {
    bismillah: string;
    invitation: string;
    openInvitation: string;
    countdownTitle: string;
    countdownSubtitle: string;
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
    dateLabel: string;
    timeLabel: string;
    venueLabel: string;
    openMaps: string;
    openNavigator: string;
    timelineTitle: string;
    footer: string;
    musicOn: string;
    musicOff: string;
    loading: string;
  };
  timeline: TimelineEvent[];
  music: {
    src: string;
    title: string;
    artist: string;
    autoplay: boolean;
    defaultMuted: boolean;
  };
  theme: {
    colors: {
      obsidian: string;
      charcoal: string;
      ivory: string;
      gold: string;
      champagne: string;
      pearl: string;
    };
  };
  githubPages: {
    basePath: string;
    repoName: string;
  };
}

const basePath = import.meta.env.BASE_URL;

export const config: WeddingConfig = {
  meta: {
    title: 'Djurayev Alisherbek & Djurayeva Gulnoza — To\'y Taklifnomasi',
    description:
      'Djurayev Alisherbek va Djurayeva Gulnoza to\'yiga sizni taklif qilamiz. 26 Avgust 2026.',
    keywords: 'to\'y, taklifnoma, wedding, Djurayev, Gulnoza, Alisherbek',
    ogImage: `${basePath}assets/images/og-cover.svg`,
    author: 'Djurayev Family',
  },

  couple: {
    groom: 'Alisherbek',
    bride: 'Gulnozaxon',
    groomShort: 'Alisherbek',
    brideShort: 'Gulnozaxon',
  },

  wedding: {
    date: '2026-08-26',
    dateDisplay: '26 Avgust 2026',
    time: '18:00',
    countdownDate: '2026-08-26T18:00:00+05:00',
    venue: 'Kimyogar',
    venueAddress: 'Toshkent sh., Chirchiq',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=41.465511,69.584555',
    googleMapsAppUrl: 'comgooglemaps://?q=41.465511,69.584555&zoom=16',
    yandexMapsUrl: 'yandexmaps://maps.yandex.ru/?ll=69.584555,41.465511&z=16',
    yandexMapsWebUrl: 'https://yandex.uz/maps/-/CTVkQ2lh',
    googleMapsEmbed: 'https://maps.google.com/maps?q=41.465511,69.584555&z=16&output=embed',
    googleForm: {
      enabled: true,
      actionUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSdAwZpZ8swylkf6sU13vHBmF9vmLW97B45z_Ulk_dzuwZaXJA/formResponse',
      fieldName: 'entry.1898079225',
      fieldGuests: 'entry.1564112764',
      fieldAttending: 'entry.1372231464',
      fieldMessage: 'entry.1522600841',
    },
  },

  texts: {
    bismillah: 'Bismillahu Rahmonu Rahim',
    invitation: 'Sizni bizning sevimli va muqaddas kunimizga — to\'yimizga dildan taklif qilamiz. 26 avgust 2026 yil, soat 18:00 da Kimyogar da biz bilan birga bo\'ling. Hurmat va quvonch bilan kutib olamiz.',
    openInvitation: 'Taklifnomani ochish',
    countdownTitle: 'To\'ygacha qolgan vaqt',
    countdownSubtitle: 'Har bir soniya yaqinroq...',
    days: 'Kun',
    hours: 'Soat',
    minutes: 'Daqiqa',
    seconds: 'Soniya',
    dateLabel: 'Sana',
    timeLabel: 'Vaqt',
    venueLabel: 'Manzil',
    openMaps: 'Xaritada ko\'rish',
    openNavigator: 'Navigatorni ochish',
    timelineTitle: 'To\'y dasturi',
    footer: 'Sizni sabrsizlik bilan kutamiz.',
    musicOn: 'Musiqani yoqish',
    musicOff: 'Musiqani o\'chirish',
    loading: 'Tayyorlanmoqda...',
  },

  timeline: [
    {
      title: 'Nikoh',
      time: '16:00',
      description: 'Nikoh marosimi boshlanadi',
      icon: 'heart',
    },
    {
      title: 'Kutib olish',
      time: '17:00',
      description: 'Mehmonlarni kutib olish marosimi',
      icon: 'users',
    },
    {
      title: 'To\'y',
      time: '18:00',
      description: 'Asosiy to\'y marosimi',
      icon: 'sparkles',
    },
    {
      title: 'Bayram',
      time: '20:00',
      description: 'Bayram dasturxon va raqs',
      icon: 'music',
    },
  ],

  music: {
    src: `${basePath}assets/music/music.mp3`,
    title: 'Piano Melodiya',
    artist: 'Klassik',
    autoplay: false,
    defaultMuted: true,
  },

  theme: {
    colors: {
      obsidian: '#0B0B0B',
      charcoal: '#121212',
      ivory: '#F6F3EE',
      gold: '#D4AF37',
      champagne: '#E6C89C',
      pearl: '#FFFFFF',
    },
  },

  githubPages: {
    basePath,
    repoName: 'taklifnoma',
  },
};

export default config;
