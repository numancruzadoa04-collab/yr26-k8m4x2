/* ==========================================================================
   Numan & Jean — Our 2026 Rewind Configuration (Global Script)
   Sets window.REWIND_CONFIG so the app runs seamlessly on:
   - http://localhost:8765
   - GitHub Pages (https://)
   - file:// (zero ES module / fetch CORS errors)
   ========================================================================== */

window.REWIND_CONFIG = {
  meta: {
    title: 'Numan & Jean — Our 2026 Rewind',
    couple: 'Numan & Jean',
    initials: 'N & J',
    year: 2026,
    totalSlides: 13,
    passcode: '2230'
  },

  /* 00 Passcode Lock Screen Copy */
  lock: {
    kicker: '2026 WRAPPED • Us special',
    title: 'Our Year in Review',
    hint: 'enter our four numbers',
    wrongHint: 'hint: Day of our birth dates (ladies first) ♡',
    welcomeToast: 'Welcome aboard ♡'
  },

  /* Explosive Spotify Wrapped 2026 chromatic palettes */
  palettes: {
    obsidian: { a: '#00f0c8', b: '#ff2a85', c: '#2b6cff' },
    cobalt: { a: '#c8ff2e', b: '#00f0c8', c: '#1638f5' },
    magenta: { a: '#00f0c8', b: '#ff9e7a', c: '#e51968' },
    tangerine: { a: '#c8ff2e', b: '#ff2a85', c: '#ff4f17' },
    emerald: { a: '#1ed760', b: '#f0ff66', c: '#08694b' },
    ultraviolet: { a: '#00f0c8', b: '#ff3b9a', c: '#3b128f' },
    lime: { a: '#0a0a0e', b: '#1ed760', c: '#c8ff2e' },
    coral: { a: '#f0ff66', b: '#00f0c8', c: '#ff3864' }
  },

  /* Verified face-first CSS objectPosition map from data/curated-media.json */
  facePositions: {
    'assets/curated/photos/feb-automathic-uplb.jpg': '50% 45%',
    'assets/curated/photos/mar-11-cubao-expo.jpg': '50% 50%',
    'assets/curated/photos/mar-12-dmnd-mirror.jpg': '38% 52%',
    'assets/curated/photos/mar-12-dmnd-dawn.jpg': '50% 58%',
    'assets/curated/photos/mar-12-dmnd-pizza.jpg': '55% 28%',
    'assets/curated/photos/mar-12-swimming-selfie.jpg': '50% 34%',
    'assets/curated/photos/mar-12-swimming-jean.jpg': '50% 24%',
    'assets/curated/photos/apr-12-park-dinner.jpg': '50% 55%',
    'assets/curated/photos/may-17-study-selfie.jpg': '50% 10%',
    'assets/curated/photos/may-17-bingsu-collage.jpg': '50% 18%',
    'assets/curated/photos/may-17-study-cafe.jpg': '50% 52%',
    'assets/curated/photos/may-17-jean-chopsticks.jpg': '50% 26%',
    'assets/curated/photos/may-17-bouquet-bench.jpg': '52% 28%',
    'assets/curated/photos/may-17-bouquet-glow.jpg': '54% 26%',
    'assets/curated/photos/may-17-bouquet-couple.jpg': '48% 24%',
    'assets/curated/photos/jun-01-ek-hero-selfie.jpg': '50% 24%',
    'assets/curated/photos/jun-01-ek-coffee-selfie.jpg': '42% 46%',
    'assets/curated/photos/jun-01-ek-carousel.jpg': '50% 56%',
    'assets/curated/photos/jun-01-ek-eldar.jpg': '44% 38%',
    'assets/curated/photos/jun-01-ek-silly-selfie.jpg': '50% 4%',
    'assets/curated/photos/jun-13-obsession-stare.jpg': '50% 46%',
    'assets/curated/photos/jun-13-life4cuts.jpg': '50% 42%',
    'assets/curated/photos/jun-18-museum-date.jpg': '50% 45%',
    'assets/curated/photos/oct-22-birthday-jean.jpg': '48% 28%',
    'assets/curated/photos/oct-22-birthday-gifts.jpg': '50% 52%',
    'assets/curated/photos/oct-22-birthday-bouquet.jpg': '50% 48%',
    'assets/curated/photos/oct-25-friends-neallos.jpg': '50% 28%',
    'assets/curated/photos/oct-25-friends-jean.jpg': '52% 28%',
    'assets/curated/photos/oct-25-friends-rd.jpg': '50% 34%',
    'assets/curated/photos/obsessions-ml-couple-dp.jpg': '50% 44%',
    'assets/curated/photos/plushie-family-crew.jpg': '50% 48%',
    'assets/curated/photos/plushie-family-cozy.jpg': '50% 42%',
    'assets/curated/vision/board-1.jpg': '50% 50%',
    'assets/curated/vision/board-2.jpg': '50% 50%',
    'assets/curated/vision/board-3.jpg': '50% 50%',
    'assets/curated/vision/pin-ek.jpg': '50% 62%',
    'assets/curated/vision/pin-aquarium.jpg': '50% 46%',
    'assets/curated/vision/pin-kbbq.jpg': '50% 48%',
    'assets/curated/vision/pin-movie.jpg': '50% 62%',
    'assets/curated/vision/pin-bouquet.jpg': '50% 46%',
    'assets/curated/vision/pin-plushies.jpg': '50% 44%',
    'assets/curated/clips/upload-s01-hero-1798716101438.mp4': '36% 41%',
    'assets/curated/photos/upload-s02-opt-1-1798716599360.jpg': '64% 81%',
    'assets/curated/photos/upload-s02-opt-2-1798716552512.jpg': '50% 35%',
    'assets/curated/photos/upload-s02-opt-3-1798716652428.jpg': '50% 35%',
    'assets/curated/clips/upload-s03-feb-1-1798717051605.mp4': '62% 77%',
    'assets/curated/clips/upload-s03-feb-2-1798716937942.mp4': '50% 35%',
    'assets/curated/clips/upload-s03-feb-3-1798716930296.mp4': '50% 35%',
    'assets/curated/photos/upload-s06-still-1-1798727290803.jpg': '50% 35%',
    'assets/curated/clips/jun-12-dinner-date.mp4': '58% 100%',
    'assets/curated/photos/upload-s06-still-3-1798721282373.jpg': '50% 35%',
    'assets/curated/clips/upload-s06-still-4-1798721593116.mov': '50% 35%',
    'assets/curated/photos/upload-s07-opt-2-1798727872786.jpg': '50% 35%',
    'assets/curated/photos/upload-s09-holo-1-1798728000262.jpg': '50% 35%',
    'assets/curated/photos/upload-s09-holo-2-1798728150925.jpg': '50% 35%',
    'assets/curated/clips/upload-s09-holo-3-1798727844058.mp4': '50% 35%',
    'assets/curated/photos/upload-s10-pin-1-back-1798728350905.jpg': '50% 35%',
    'assets/curated/clips/mar-29-samgyup-dragons.mp4': '50% 74%',
    'assets/curated/photos/upload-s10-pin-4-back-1798728362284.jpg': '50% 35%',
    'assets/curated/clips/upload-s12-tile-01-1798728901919.mp4': '50% 35%',
    'assets/curated/clips/upload-s12-tile-03-1798729621539.mp4': '50% 35%',
    'assets/curated/clips/upload-s12-tile-04-1798729327113.mov': '50% 35%',
    'assets/curated/clips/upload-s12-tile-05-1798729076300.mp4': '50% 35%',
    'assets/curated/clips/upload-s12-tile-06-1798729785871.mov': '50% 35%',
    'assets/curated/clips/upload-s12-tile-08-1798729159507.mov': '50% 35%'
  },

  /* Per-Slide Real Soundtrack (verified HTTPS 30s .m4a previews + art from data/music-catalog.json) */
  slideTracks: [
    // 01 Cover — The Marías — No One Noticed
    {
      title: 'No One Noticed',
      artist: 'The Marías',
      album: 'Submarine',
      previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/46/59/68/465968ed-5c6d-0f97-167d-6f53b74793fc/mzaf_12576584058255046082.plus.aac.p.m4a',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/0b/4d/b6/0b4db6bd-2d40-55a5-1714-67f5c816294d/075679659644.jpg/600x600bb.jpg'
    },
    // 02 Quiz 01 — Clairo — Juna
    {
      title: 'Juna',
      artist: 'Clairo',
      album: 'Charm',
      previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/27/d5/3c/27d53ce4-078a-6a6d-a9a3-17262fadbaf2/mzaf_16775832885644337028.plus.aac.p.m4a',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/f7/8c/19/f78c1951-ced5-fea6-251b-50914d96fd62/00196922948305_Cover.jpg/600x600bb.jpg'
    },
    // 03 Feb Fair & Valentine's — Olivia Rodrigo — u + me = <3
    {
      title: 'u + me = <3',
      artist: 'Olivia Rodrigo',
      album: 'you seem pretty sad for a girl so in love',
      previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/70/fc/38/70fc381b-1b14-28a3-34a4-050588d2dc46/mzaf_9301241217597877382.plus.aac.p.m4a',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/b9/92/51/b9925128-dac6-2cef-5674-d5ebbe1a4e83/26UMGIM75556.rgb.jpg/600x600bb.jpg'
    },
    // 04 March Flip Polaroid Deck — Malcolm Todd — Roommates
    {
      title: 'Roommates',
      artist: 'Malcolm Todd',
      album: 'Roommates - Single',
      previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/b2/e4/53/b2e45397-6552-2d33-99c8-f32c8171117e/mzaf_4737854752524974918.plus.aac.p.m4a',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/33/b8/5a/33b85ad4-cfd1-bcb8-444b-15329d4965ef/196871375542.jpg/600x600bb.jpg'
    },
    // 05 Spring & School Era Tickets — beabadoobee — Glue Song
    {
      title: 'Glue Song',
      artist: 'beabadoobee',
      album: 'Glue Song - Single',
      previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/f9/6f/60/f96f6026-4134-b49b-234b-275b8ff5b6c9/mzaf_17653663805376085940.plus.aac.p.m4a',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/76/6e/b6/766eb6e4-d746-00cf-7009-5d3719854f65/196922349447_Cover.jpg/600x600bb.jpg'
    },
    // 06 Summer Cinema Living Stills — The Marías — Cariño
    {
      title: 'Cariño',
      artist: 'The Marías',
      album: 'Superclean, Vol. II - EP',
      previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/b9/53/d5/b953d5ab-f3ae-dc71-8d71-6427ba2da296/mzaf_11962207921471707962.plus.aac.p.m4a',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/71/5f/fc/715ffc50-c006-500b-ad3e-830a6a6bbc70/artwork.jpg/600x600bb.jpg'
    },
    // 07 Quiz 02 Obsession Vibe — Dearveni — Rockstar
    {
      title: 'Rockstar',
      artist: 'Dearveni',
      album: 'Love, Veni - EP',
      previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/b7/bd/88/b7bd886f-b870-5a4c-ead4-04b0dfc133a8/mzaf_12403419208146935246.plus.aac.p.m4a',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/95/da/4a/95da4a87-aefd-b224-232c-a9bd5953c287/artwork.jpg/600x600bb.jpg'
    },
    // 08 Scratch-to-Reveal Secret — Clairo — Sexy to Someone
    {
      title: 'Sexy to Someone',
      artist: 'Clairo',
      album: 'Charm',
      previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ea/c7/f5/eac7f557-744e-8e60-234a-d8c8bd05083d/mzaf_3249852329690523100.plus.aac.p.m4a',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/f7/8c/19/f78c1951-ced5-fea6-251b-50914d96fd62/00196922948305_Cover.jpg/600x600bb.jpg'
    },
    // 09 Fall Milestones Holo Cards — beabadoobee — The Perfect Pair
    {
      title: 'The Perfect Pair',
      artist: 'beabadoobee',
      album: 'Beatopia (The Antidote Edition)',
      previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/70/46/57/7046570b-6c08-db30-d592-c49758b11d6c/mzaf_8837665103830691332.plus.aac.p.m4a',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/15/13/6b/15136b77-3a59-2f4e-d0ae-588f8d64802b/196922094361_Cover.jpg/600x600bb.jpg'
    },
    // 10 Vision Board -> Reality — Malcolm Todd — Art House
    {
      title: 'Art House',
      artist: 'Malcolm Todd',
      album: 'Art House - Single',
      previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d1/55/39/d15539e1-7115-e1da-bce1-c55bb3409d46/mzaf_8742515426904770489.plus.aac.p.m4a',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/52/d2/a5/52d2a57a-1f90-b66c-9a34-69f6477f2c1b/196871375559.jpg/600x600bb.jpg'
    },
    // 11 Plushie Family & Welcome Lou — Clairo — Bubble Gum
    {
      title: 'Bubble Gum',
      artist: 'Clairo',
      album: 'Bubble Gum - Single',
      previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/5e/f3/72/5ef372b4-2da2-014f-e109-b9658086f7fe/mzaf_3809837188035124442.plus.aac.p.m4a',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/9b/f8/54/9bf854d7-cfec-6e5e-d42f-97a77fd358bb/5059033334878_cover.jpg/600x600bb.jpg'
    },
    // 12 Scrapbook Mosaic — The Marías — Sienna
    {
      title: 'Sienna',
      artist: 'The Marías',
      album: 'Submarine',
      previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/94/b3/c3/94b3c3c1-4eba-4239-fa31-3d8bbea65b28/mzaf_5004823772581160721.plus.aac.p.m4a',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/0b/4d/b6/0b4db6bd-2d40-55a5-1714-67f5c816294d/075679659644.jpg/600x600bb.jpg'
    },
    // 13 Closing Love Letter & Poster — Clairo — Sofia
    {
      title: 'Sofia',
      artist: 'Clairo',
      album: 'Immunity',
      previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ab/07/c3/ab07c302-c230-3ea4-1b42-5106ac1fa63e/mzaf_10931443449617694693.plus.aac.p.m4a',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/f2/47/06/f24706bc-a90c-f730-bd8a-586ddde8af3e/829299184631.jpg/600x600bb.jpg'
    }
  ],

  /* Slide 01: Spotify Wrapped 2026 Cover */
  cover: {
    kicker: '2026 WRAPPED',
    badge: 'TOP 0.001% COUPLE',
    dateRange: 'JAN 2026 — DEC 2026',
    photoLabel: 'JUN 01 • ENCHANTED KINGDOM',
    headline: 'Numan & Jean',
    headlineItalic: '2026 Wrapped.',
    note: 'Unload the chapters of our dates, staycations, vision board wins, food trips, and all the song in between.',
    heroMedia: {
      src: 'assets/curated/clips/upload-s01-hero-1798716101438.mp4',
      type: 'video',
      alt: 'Numan and Jean 2026 Wrapped video cover',
      objectPosition: '36% 41%'
    }
  },

  /* Slides 02 & 07: Interactive Quizzes */
  quizzes: [
    {
      id: 'first-date',
      kicker: 'CHAPTER 02 • MEMORY CHECK',
      question: 'What was our',
      questionItalic: 'first date of 2026?',
      prompt: 'Pick one — every option unlocks a real moment.',
      options: [
        {
          key: 'A',
          label: 'A simple study date',
          isCorrect: true,
          badge: 'EXACTLY RIGHT ★',
          response: 'We just had to think of a reason to see eachother, luckily we both needed to lock in and start the year with a study date.',
          handNote: 'day one vibes.',
          media: {
            src: 'assets/curated/photos/upload-s02-opt-1-1798716599360.jpg',
            type: 'image',
            objectPosition: '64% 81%',
            alt: 'January 27 study date photo'
          }
        },
        {
          key: 'B',
          label: 'AutoMathic Contest',
          isCorrect: false,
          badge: 'CLOSE • FEB 7–9',
          response: 'Close! February na niyan when we recreated our first date and celebrated my top 8 win! Still a fun weekend with you. Fantasy talaga',
          handNote: 'brains + romance.',
          media: {
            src: 'assets/curated/photos/upload-s02-opt-2-1798716552512.jpg',
            type: 'image',
            objectPosition: '50% 35%',
            alt: 'AutoMathic Contest photo'
          }
        },
        {
          key: 'C',
          label: 'Feb Fair & Valentine’s',
          isCorrect: false,
          badge: 'WRONG WEEK • FEB 12–14',
          response: 'Iconic guess, wrong month! Feb Fair lights and Valentine’s magic came right after — we’re saving that for the next slide.',
          handNote: 'core memory tho.',
          media: {
            src: 'assets/curated/photos/upload-s02-opt-3-1798716652428.jpg',
            type: 'image',
            alt: 'Feb Fair Valentines photo'
          }
        },
        {
          key: 'D',
          label: 'Manila Ocean Park',
          isCorrect: false,
          badge: 'MARCH ERA • MAR 13',
          response: 'We met so much before this! Still one of out best dates so gets',
          handNote: 'so pretty there.',
          media: {
            src: 'assets/curated/clips/mar-13-oceanpark.mp4',
            type: 'video',
            objectPosition: '50% 100%',
            alt: 'Manila Ocean Park clip'
          }
        }
      ]
    },
    {
      id: 'obsession-2026',
      kicker: 'CHAPTER 07 • BE HONEST',
      question: 'Which 2026 obsession',
      questionItalic: 'took over our lives?',
      prompt: 'No wrong answers — tap the one that ran the group chat.',
      options: [
        {
          key: 'I',
          label: 'Mobile Legends',
          isCorrect: true,
          badge: 'VERDICT • DUO QUEUE LEGENDS',
          response: 'Jean carrying with Mage and MM Triple kills while Numan does Roam. Umabot pa sa point where both of us got matching pfp (barbie slay)',
          handNote: 'mythic in love.',
          media: {
            src: 'assets/curated/photos/obsessions-ml-couple-dp.jpg',
            type: 'image',
            alt: 'Barbie movie couple DP on Mobile Legends'
          }
        },
        {
          key: 'II',
          label: 'Rubik’s Cube Obsession',
          isCorrect: true,
          badge: 'VERDICT • TWIST & TURN ERA',
          response: "Yiheng Wang kasalanan mo 'to, we got too obsessed and did it in the most serious moments HAHA IYKYK",
          handNote: 'still somehow cute.',
          media: {
            src: 'assets/curated/photos/upload-s07-opt-2-1798727872786.jpg',
            type: 'image',
            objectPosition: '50% 35%',
            alt: 'Rubiks cube obsession photo'
          }
        },
        {
          key: 'III',
          label: 'Endless Video Calls',
          isCorrect: true,
          badge: 'VERDICT • ALWAYS ON CALL',
          response: 'Even when we were miles apart, the call stayed open through review sesh, yapping, sleepy smiles, and quiet screens.',
          handNote: 'best part of the day.',
          media: {
            src: 'assets/curated/clips/obsessions-video-calls.mp4',
            type: 'video',
            alt: 'Video calls montage clip'
          }
        },
        {
          key: 'IV',
          label: 'Study Dates',
          isCorrect: true,
          badge: 'VERDICT • SWEETEST ROUTINE',
          response: 'Even when we are busy we manage to have time with eachother by doing the work next to eachother (dali nga lang madistract jk) best study buddy',
          handNote: '10/10 study buddy.',
          media: {
            src: 'assets/curated/photos/may-17-study-selfie.jpg',
            type: 'image',
            alt: 'May 17 study date couple selfie'
          }
        }
      ]
    }
  ],

  /* Slide 03: Feb Fair & Valentine's Living Montage (3 tilted cards) */
  febMontage: {
    kicker: 'CHAPTER 03 • FEB 07 — 14',
    title: 'Feb Fair &',
    titleItalic: "Valentine's.",
    subtitle: 'AutoMathic Top 8 straight into fairy lights & late-night campus music.',
    footerNote: 'Tap any polaroid to play or zoom it full-screen.',
    handNote: 'top 8 + v-day ♥',
    items: [
      {
        src: 'assets/curated/clips/upload-s03-feb-1-1798717051605.mp4',
        type: 'video',
        objectPosition: '62% 77%',
        date: 'FEB 14, 2026',
        label: 'Feb Fair Valentine’s',
        caption: 'feb 14 under the lights'
      },
      {
        src: 'assets/curated/clips/upload-s03-feb-2-1798716937942.mp4',
        type: 'video',
        objectPosition: '50% 35%',
        date: 'FEB 7–9, 2026',
        label: 'No Reaction',
        caption: 'No Reaction'
      },
      {
        src: 'assets/curated/clips/upload-s03-feb-3-1798716930296.mp4',
        type: 'video',
        date: 'FEB 12, 2026',
        label: 'Feb Fair Night',
        caption: 'feb 12 crowd & music'
      }
    ]
  },

  /* Slide 04: March Adventures — 6-Card Flip Polaroid Deck */
  polaroids: [
    {
      period: 'MAR 11 • CUBAO EXPO',
      title: 'Best of Luck',
      caption: 'thrift corners, warm lights, and strolling hand in hand.',
      stamp: 'CUBAO EXPO',
      tilt: '-2.6deg',
      tapeClass: 'washi-tape--pink',
      tapeAngle: '-3deg',
      src: 'assets/curated/photos/mar-11-cubao-expo.jpg',
      type: 'image',
      alt: 'Cubao Expo Best of Luck date photo',
      objectPosition: '50% 42%'
    },
    {
      period: 'MAR 12 • DMND STAYCATION',
      title: 'Skyline Morning',
      caption: 'cozy staycation, sunrise skyline, and zero rush to sleep.',
      stamp: 'DMND • 5:59 AM',
      tilt: '2.4deg',
      tapeClass: 'washi-tape--cream',
      tapeAngle: '3.5deg',
      src: 'assets/curated/photos/mar-12-dmnd-dawn.jpg',
      type: 'image',
      alt: 'DMND dawn skyline view',
      objectPosition: '50% 50%'
    },
    {
      period: 'MAR 12 • NIGHT SWIM',
      title: 'Poolside Selfie',
      caption: 'wet hair, cool air, and laughing straight into the flash.',
      stamp: 'SWIMMING',
      tilt: '-2deg',
      tapeClass: 'washi-tape--sage',
      tapeAngle: '-2deg',
      src: 'assets/curated/photos/mar-12-swimming-selfie.jpg',
      type: 'image',
      alt: 'March 12 swimming night selfie',
      objectPosition: '50% 35%'
    },
    {
      period: 'MAR 13 • OCEAN PARK',
      title: 'Under the Blue',
      caption: 'jellyfish glow and slowing down inside Manila Ocean Park.',
      stamp: 'AQUARIUM',
      tilt: '2.8deg',
      tapeClass: 'washi-tape--periwinkle',
      tapeAngle: '4deg',
      src: 'assets/curated/clips/mar-13-oceanpark.mp4',
      type: 'video',
      alt: 'Manila Ocean Park date clip',
      objectPosition: '50% 45%'
    },
    {
      period: 'MAR 23 • OVEN-BAKED LOVE',
      title: 'Cookies & Walk',
      caption: 'Fresh cookies I baked for you right after getting my oven — plus dinner and a slow night walk.',
      stamp: 'MAR 23',
      tilt: '-2.2deg',
      tapeClass: 'washi-tape--pink',
      tapeAngle: '-3.5deg',
      src: 'assets/curated/clips/mar-23-cookies-walk.mp4',
      type: 'video',
      alt: 'Cookies, dinner, and night walk clip',
      objectPosition: '50% 45%'
    },
    {
      period: 'MAR 29 • STAYCATION NIGHT',
      title: 'Samgyup + Dragons',
      caption: 'grilled feast and a cozy Dragons staycation to end March smiling.',
      stamp: 'MAR 29',
      tilt: '2.1deg',
      tapeClass: 'washi-tape--cream',
      tapeAngle: '2.5deg',
      src: 'assets/curated/clips/mar-29-samgyup-dragons.mp4',
      type: 'video',
      alt: 'Samgyup and dragons clip',
      objectPosition: '50% 45%'
    }
  ],

  /* Slide 05: Spring & School Era — 4 Perforated Ticket Stubs */
  tickets: [
    {
      id: 'spring-1',
      title: 'Park Date + Dinner',
      date: 'APR 12, 2026',
      venue: 'GREEN PARK • EVENING',
      seat: 'SLOW WALK',
      tag: 'ADMIT TWO',
      code: 'NJ-2026-0412',
      note: 'Golden grass, gentle breeze, and dinner that stretched past sunset.',
      src: 'assets/curated/photos/apr-12-park-dinner.jpg',
      type: 'image',
      alt: 'April 12 park date and dinner'
    },
    {
      id: 'spring-2',
      title: 'Study Dates Era',
      date: 'APR 17 & MAY 17–18',
      venue: 'CAFE & BINGSU BREAK',
      seat: 'TABLES FOR 2',
      tag: 'CORE ROUTINE',
      code: 'NJ-2026-0517',
      note: 'Bingsu, iced coffee, messy notes, and a pink bouquet that lit up the whole bench.',
      src: 'assets/curated/photos/may-17-study-cafe.jpg',
      type: 'image',
      alt: 'May 17 study cafe notes and coffee'
    },
    {
      id: 'spring-3',
      title: 'New SY Charm',
      date: 'MAY 20, 2026',
      venue: 'GIFT FROM JEAN',
      seat: 'GOOD LUCK',
      tag: 'KEEPSAKE ★',
      code: 'NJ-2026-0520',
      note: 'The sweet school-year charm you got me — my lucky charm that helped me breeze through the whole sem.',
      src: 'assets/curated/clips/may-20-new-sy-charm.mp4',
      type: 'video',
      alt: 'Charm for new school year Jean got Numan'
    },
    {
      id: 'spring-4',
      title: 'School Visit',
      date: 'JUN 18, 2026',
      venue: 'SM MANILA',
      seat: 'SURPRISE VISIT',
      tag: 'BEST DAY',
      code: 'NJ-2026-0618',
      note: 'She came all the way to visit me at school and turned an ordinary day into a mini date.',
      src: 'assets/curated/clips/jun-18-sm-manila.mp4',
      type: 'video',
      alt: 'Jean visits Numan at school SM Manila clip'
    }
  ],

  /* Slide 06: Summer Cinema — 4 Living Stills */
  cinemaStills: [
    {
      chip: 'EK',
      label: 'ENCHANTED KINGDOM',
      timecode: 'JUN 01 • CAROUSEL',
      quote: '“fairy lights, ride lines, and smiling until our cheeks hurt.”',
      src: 'assets/curated/photos/upload-s06-still-1-1798727290803.jpg',
      type: 'image',
      alt: 'Enchanted Kingdom photo',
      objectPosition: '50% 35%',
      palette: { a: '#00f0c8', b: '#ff3b9a', c: '#3b128f' }
    },
    {
      chip: 'JUN 12',
      label: 'DINNER DATE',
      timecode: 'JUN 12 • AFTER DARK',
      quote: '“one table, warm lights, and nowhere else we wanted to be.”',
      src: 'assets/curated/clips/jun-12-dinner-date.mp4',
      type: 'video',
      alt: 'June 12 dinner date clip',
      objectPosition: '58% 100%',
      palette: { a: '#c8ff2e', b: '#2b6cff', c: '#271352' }
    },
    {
      chip: 'PLAYHAUS',
      label: 'OBSESSION + PLAYHAUS',
      timecode: 'JUN 13 • MOVIE NIGHT',
      quote: '“your hilarious ‘obsessive gf’ stare selfie — and we didn’t even take a pic at Playhaus because it was just that nice.”',
      src: 'assets/curated/photos/upload-s06-still-3-1798721282373.jpg',
      type: 'image',
      alt: 'June 13 Obsession movie and playful stare selfie',
      objectPosition: '50% 35%',
      palette: { a: '#ff2a85', b: '#00f0c8', c: '#1a0a3d' }
    },
    {
      chip: 'MUSEUM',
      label: 'MUSEUM DATE',
      timecode: 'JUN 18 • QUIET ART',
      quote: '“walking slow past every painting like we were in a film.”',
      src: 'assets/curated/clips/upload-s06-still-4-1798721593116.mov',
      type: 'video',
      alt: 'June 18 museum date clip',
      objectPosition: '50% 35%',
      palette: { a: '#f0ff66', b: '#00f0c8', c: '#25104f' }
    }
  ],

  /* Slide 08: Scratch-to-Reveal Secret */
  scratchSecret: {
    kicker: 'CHAPTER 08 • HIDDEN KEEPSAKE',
    headline: 'Under the foil,',
    headlineItalic: 'a secret.',
    foilTopText: 'RUB WITH YOUR THUMB',
    foilBottomText: 'to reveal my favorite note',
    revealTag: 'SECRET FRAME • MAY 17, 2026',
    revealTitle: 'my favorite glow of 2026',
    revealNote: 'Every time I look at this bouquet under the park lights, I remember how easy it feels to love you — loud days, quiet days, and every ordinary minute in between.',
    src: 'assets/curated/photos/may-17-bouquet-glow.jpg',
    type: 'image',
    alt: 'Bouquet glowing under evening park lights',
    objectPosition: '50% 42%'
  },

  /* Slide 09: Fall Milestones — 3D Holographic Prism Cards */
  holoCards: [
    {
      chip: 'OCT 22',
      rank: 'NO. 01',
      rarity: 'BIRTHDAY EDITION',
      title: 'Jean’s Birthday',
      date: 'OCT 22, 2026',
      place: 'GIFTS + MATCHA',
      note: 'Celebrating the brightest person in my 2026 with flowers, matcha, and a whole day just for you.',
      src: 'assets/curated/photos/upload-s09-holo-1-1798728000262.jpg',
      type: 'image',
      alt: 'Jean birthday portrait',
      objectPosition: '50% 35%'
    },
    {
      chip: 'OCT 25',
      rank: 'NO. 02',
      rarity: 'CORE MILESTONE',
      title: 'Meets My Friends',
      date: 'OCT 25, 2026',
      place: "NEALLO'S",
      note: 'First hangout natin sa malibay and my friends absolutely had a blast with u. On eof the most memorable nights esp going home tgt after',
      src: 'assets/curated/photos/upload-s09-holo-2-1798728150925.jpg',
      type: 'image',
      alt: 'Jean meets Numan friends at Neallos',
      objectPosition: '50% 35%'
    },
    {
      chip: 'NOV 13',
      rank: 'NO. 03',
      rarity: 'LATE FALL GEM',
      title: 'Glorietta + Rubik’s',
      date: 'NOV 13, 2026',
      place: 'GLORIETTA • RD STAYCATION',
      note: 'Cozy and chill date, cutie book sesh with the cutest girl',
      src: 'assets/curated/clips/upload-s09-holo-3-1798727844058.mp4',
      type: 'video',
      alt: 'November 13 Glorietta date and book sesh clip',
      objectPosition: '50% 35%'
    }
  ],

  /* Slide 10: 2026 Pinterest Vision Board -> Reality (real cropped pins + 3 full boards!) */
  visionBoard: {
    kicker: 'CHAPTER 10 • MANIFESTED IN 2026',
    headline: 'Vision board',
    headlineItalic: '→ reality.',
    subtitle: 'Tap each real Pinterest pin to flip it & stamp it accomplished ✓',
    boards: [
      {
        src: 'assets/curated/vision/board-1.jpg',
        type: 'image',
        date: 'BOARD 1 OF 3',
        label: 'Pinterest Vision Board',
        caption: 'Hand in hand. You & me. Today, tomorrow, forever — bouquets, plushies & cozy nights.'
      },
      {
        src: 'assets/curated/vision/board-2.jpg',
        type: 'image',
        date: 'BOARD 2 OF 3',
        label: 'Pinterest Vision Board',
        caption: 'Korean BBQ grills, movie theater nights & all the date ideas we manifested.'
      },
      {
        src: 'assets/curated/vision/board-3.jpg',
        type: 'image',
        date: 'BOARD 3 OF 3',
        label: 'Pinterest Vision Board',
        caption: 'Enchanted Kingdom Space Shuttle, aquarium silhouettes & 2026 adventures.'
      }
    ],
    items: [
      {
        tag: 'ENCHANTED KINGDOM',
        goal: 'Space Shuttle thrill',
        note: 'board 3 pin',
        date: 'JUN 01',
        realityTitle: 'EK Day!',
        tapeClass: 'washi-tape--periwinkle',
        pinImg: 'assets/curated/vision/pin-ek.jpg',
        reality: {
          src: 'assets/curated/photos/upload-s10-pin-1-back-1798728350905.jpg',
          type: 'image',
          objectPosition: '50% 35%',
          alt: 'Enchanted Kingdom couple selfie'
        }
      },
      {
        tag: 'AQUARIUM DATE',
        goal: 'Under the blue lights',
        note: 'board 3 pin',
        date: 'MAR 13',
        realityTitle: 'Ocean Park',
        tapeClass: 'washi-tape--sage',
        pinImg: 'assets/curated/vision/pin-aquarium.jpg',
        reality: {
          src: 'assets/curated/clips/mar-13-oceanpark.mp4',
          type: 'video',
          alt: 'Manila Ocean Park clip'
        }
      },
      {
        tag: 'KOREAN BBQ',
        goal: 'Samgyup feast night',
        note: 'board 2 pin',
        date: 'MAR 29',
        realityTitle: 'Samgyup + Dragons',
        tapeClass: 'washi-tape--cream',
        pinImg: 'assets/curated/vision/pin-kbbq.jpg',
        reality: {
          src: 'assets/curated/clips/mar-29-samgyup-dragons.mp4',
          type: 'video',
          objectPosition: '50% 74%',
          alt: 'Samgyup and dragons clip'
        }
      },
      {
        tag: 'MOVIE DATE',
        goal: 'Popcorn & holding hands',
        note: 'board 2 pin',
        date: 'JUN 13',
        realityTitle: 'Obsession + Playhaus',
        tapeClass: 'washi-tape--pink',
        pinImg: 'assets/curated/vision/pin-movie.jpg',
        reality: {
          src: 'assets/curated/photos/upload-s10-pin-4-back-1798728362284.jpg',
          type: 'image',
          objectPosition: '50% 35%',
          alt: 'June 13 Obsession movie and playful stare selfie'
        }
      },
      {
        tag: 'BOUQUETS',
        goal: 'Pretty blooms together',
        note: 'board 1 pin',
        date: 'MAY 17',
        realityTitle: 'Bouquet glow',
        tapeClass: 'washi-tape--cream',
        pinImg: 'assets/curated/vision/pin-bouquet.jpg',
        reality: {
          src: 'assets/curated/photos/may-17-bouquet-glow.jpg',
          type: 'image',
          alt: 'Bouquet glowing under evening park lights'
        }
      },
      {
        tag: 'PLUSHIES',
        goal: 'Bear & bunny family',
        note: 'board 1 pin',
        date: '2026',
        realityTitle: 'Plushie crew IRL',
        tapeClass: 'washi-tape--pink',
        pinImg: 'assets/curated/vision/pin-plushies.jpg',
        reality: {
          src: 'assets/curated/photos/plushie-family-crew.jpg',
          type: 'image',
          alt: 'The real plushie family crew'
        }
      }
    ]
  },

  /* Slide 11: The Plushie Family & Welcome Home, Lou (.mood-buttercream) */
  plushieFamily: {
    kicker: 'CHAPTER 11 • WELCOME HOME',
    headline: 'The plushie',
    headlineItalic: 'family.',
    badge: '2026 ADDITION • MEET LOU ♡',
    diaryTitle: 'ljus finally has a baby brother',
    diaryText: 'From pibble and ljus to the awkward dunkin pillow lore, glowing katie, — every cozy corner got softer this year, especially after Lou joined the family.',
    photos: [
      {
        src: 'assets/curated/photos/plushie-family-crew.jpg',
        type: 'image',
        shortLabel: 'the whole crew + lou ♡',
        date: '2026 • PLUSHIE FAMILY',
        label: 'Meet Lou & The Crew',
        caption: 'Ljus, Pibbie, Katie, and our newest 2026 family member, Lou'
      },
      {
        src: 'assets/curated/photos/plushie-family-cozy.jpg',
        type: 'image',
        shortLabel: 'Katie & cozy reads',
        date: '2026 • COZY NIGHT',
        label: 'Cozy Night In',
        caption: 'Katie, snacks, Baek Sehee books, and the sweetest little plushie cuddle crew.'
      }
    ]
  },

  /* Slide 12: Chronological Scrapbook Mosaic (12 tiles = crisp 3x4 grid, .mood-twilight) */
  mosaic: [
    {
      src: 'assets/curated/clips/upload-s12-tile-01-1798728901919.mp4',
      type: 'video',
      objectPosition: '50% 35%',
      shortDate: 'JAN 27',
      date: 'JAN 27, 2026',
      label: 'Study Date',
      caption: 'First date of 2026 — locked in (sort of) with notebooks.'
    },
    {
      src: 'assets/curated/clips/feb-14-valentines.mp4',
      type: 'video',
      shortDate: 'FEB 14',
      date: 'FEB 14, 2026',
      label: 'Valentine’s',
      caption: 'Valentine’s night lights and our favorite February soundtrack.'
    },
    {
      src: 'assets/curated/clips/upload-s12-tile-03-1798729621539.mp4',
      type: 'video',
      objectPosition: '50% 35%',
      shortDate: 'MAR 12',
      date: 'MAR 12, 2026',
      label: 'Staycations',
      caption: 'Mirror selfie during our cozy staycation streak.'
    },
    {
      src: 'assets/curated/clips/upload-s12-tile-04-1798729327113.mov',
      type: 'video',
      objectPosition: '50% 35%',
      shortDate: 'MAR 12',
      date: 'MAR 12, 2026',
      label: 'Selfies this year',
      caption: 'Lots of selfies this year'
    },
    {
      src: 'assets/curated/clips/upload-s12-tile-05-1798729076300.mp4',
      type: 'video',
      objectPosition: '50% 35%',
      shortDate: 'MAR 12',
      date: 'MAR 12, 2026',
      label: 'Poolside',
      caption: 'Jean by the pool right before the night swim laughs started.'
    },
    {
      src: 'assets/curated/clips/upload-s12-tile-06-1798729785871.mov',
      type: 'video',
      objectPosition: '50% 35%',
      shortDate: 'APR 17',
      date: 'APR 17, 2026',
      label: 'Cafe Date',
      caption: 'April study date — proving two heads are better than one.'
    },
    {
      src: 'assets/curated/photos/may-17-jean-chopsticks.jpg',
      type: 'image',
      shortDate: 'MAY 17',
      date: 'MAY 17, 2026',
      label: 'Snack Break',
      caption: 'That grin mid-bite that I had to save immediately.'
    },
    {
      src: 'assets/curated/clips/upload-s12-tile-08-1798729159507.mov',
      type: 'video',
      objectPosition: '50% 35%',
      shortDate: 'JUN 01',
      date: 'JUN 01, 2026',
      label: 'EK Clip',
      caption: 'Pure Enchanted Kingdom joy captured in motion.'
    },
    {
      src: 'assets/curated/clips/aug-13-dinner.mp4',
      type: 'video',
      shortDate: 'AUG 13',
      date: 'AUG 13, 2026',
      label: 'Aug Dinner',
      caption: 'August dinner date — catching up on everything and nothing.'
    },
    {
      src: 'assets/curated/photos/plushie-family-crew.jpg',
      type: 'image',
      shortDate: '2026',
      date: '2026 • WELCOME LOU',
      label: 'Plushie Crew',
      caption: 'Our whole plushie family welcoming Lou home!'
    },
    {
      src: 'assets/curated/photos/oct-22-birthday-bouquet.jpg',
      type: 'image',
      shortDate: 'OCT 22',
      date: 'OCT 22, 2026',
      label: 'Bday Blooms',
      caption: 'Birthday flowers for the girl who made all of 2026 softer.'
    },
    {
      src: 'assets/curated/photos/obsessions-ml-couple-dp.jpg',
      type: 'image',
      shortDate: '2026',
      date: 'ALL 2026',
      label: 'Barbie DP',
      caption: 'Jean locking Layla & dropping triple kills while I roam — with our girly Barbie movie couple DP.'
    }
  ],

  /* Slide 13: Closing Love Letter & 1080x1920 Poster Export */
  finale: {
    kicker: 'CHAPTER 13 • 13 / 13',
    heading: 'Here is to',
    headingItalic: 'every next year.',
    letter: 'Hand in hand. You & me. Today, tomorrow, forever. Thank you for making 2026 the warmest, funniest, softest year of my life — from our very first study date in January, to Feb Fair lights,super dami march dates, Enchanted Kingdom, your birthday celeb, welcoming Lou to our fam, and every late-night video call in between.',
    signoff: '— always yours, Numan ♥',
    footerNote: 'NUMAN & JEAN • OUR 2026 REWIND',
    posterStats: ['13 CHAPTERS', '56+ MEMORIES', 'JAN — DEC 2026'],
    posterQuote: '“Hand in hand. You & me. Today, tomorrow, forever.”',
    posterPhotos: [
      { src: 'assets/curated/photos/jun-01-ek-hero-selfie.jpg', objectPosition: '50% 24%' },
      { src: 'assets/curated/photos/may-17-bouquet-glow.jpg', objectPosition: '54% 26%' },
      { src: 'assets/curated/photos/oct-22-birthday-jean.jpg', objectPosition: '48% 28%' }
    ]
  }
};
