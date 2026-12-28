# Aset Medieval Airbnb

Audit 20 mockup menghasilkan 57 WebP dan 19 SVG. Semua path di bawah relatif terhadap folder ini. Gunakan [logo Manor](../documentations/brands/manor-wood.png), [font](../documentations/brands/fonts.css) dan [ikon Phosphor](../applications/manor/assets/Phosphor.woff2) dari proyek. Nama dan lambang di mockup memiliki beberapa variasi. Stok gambar [penginapan lama](../applications/manor/assets/) bisa dipakai untuk kartu tambahan.

## Aset per halaman

Gunakan `textures/parchment.webp` untuk latar umum. Header halaman dalam memakai `backgrounds/castle-header.webp` dan bagian bawah memakai `backgrounds/mountain-silhouette.webp`. Untuk dekorasi, gunakan `ornaments/gold-corner.webp` dan `ornaments/gold-divider.webp`. Gambar dan logo berikut melengkapi aset bersama tersebut.

| Mockup | Aset |
| --- | --- |
| User 01 · Beranda | `backgrounds/home-hero.webp`, `illustrations/categories/`, `illustrations/traveler.webp`, `illustrations/lantern-and-books.webp`, `backgrounds/burgundy-footer.webp`, `brands/social/` |
| User 02 · Hasil Pencarian | `backgrounds/search-valley.webp`, `properties/`, `illustrations/amenities/` |
| User 03 · Detail Penginapan | `properties/stonebridge-inn.webp`, enam gambar di `properties/stonebridge-inn/`, `illustrations/amenities/`, `avatars/` |
| User 04 · Login | `backgrounds/auth-inn.webp`, `brands/social/google.svg`, `brands/social/apple.svg`, `backgrounds/burgundy-footer.webp` |
| User 05 · Register | Latar, logo login dan footer yang sama dengan User 04 |
| User 06 · Checkout | `brands/payments/`, `ornaments/wax-seal.webp`, `properties/stonebridge-inn.webp` |
| User 07 · Pesanan Saya | `properties/` untuk empat penginapan di daftar |
| User 08 · Detail Pesanan | `properties/stonebridge-inn.webp`, `avatars/innkeeper.webp`, `brands/payments/visa.svg` |
| User 09 · Profil | `avatars/traveler.webp`, `brands/social/github.svg`, `brands/social/instagram.svg` |
| User 10 · Undangan Co-host | `illustrations/co-host.webp`, `avatars/`, `properties/stonebridge-inn.webp`, `properties/silverlake-villa.webp` |
| Host 01 · Dasbor | Lima eksterior di `properties/` dan potret di `avatars/` |
| Host 02 · Detail dan Kalender | `properties/stonebridge-inn.webp`, galeri `properties/stonebridge-inn/`, `illustrations/amenities/`, `avatars/` |
| Host 03 · Reservasi | `avatars/` dan `properties/` untuk daftar serta detail |
| Admin 01 · Dasbor | `illustrations/admin-castle.webp`, `ornaments/key-pennant.webp`, `properties/`, `avatars/` |
| Admin 02 · Penginapan | `properties/` dan `avatars/` |
| Admin 03 · Pemesanan | `properties/` dan `avatars/` |
| Admin 04 · Pengguna | `avatars/` |
| Admin 05 · Peran dan Akses | `avatars/` dan ikon Phosphor |
| Admin 06 · Laporan | `properties/` untuk daftar teratas dan `avatars/` |
| Admin 07 · Pengaturan | Logo Manor dari `documentations/brands/` dan `avatars/` |

Ketujuh mockup Admin memakai `illustrations/admin-castle.webp` di sidebar. Tabel, grafik dan kalender dapat dirender dari data saat implementasi. Tiga tampilan kamar berukuran 504 × 504 piksel, begitu juga ruang makan, kamar mandi dan teras. Mockup menyebut 24 foto. Galeri contoh berisi tujuh gambar unik termasuk eksterior.

## Sumber ikon

- [idn-finlogos 2.5.0](https://github.com/hafidznoor/idn-finlogos) oleh Hafidz Noor Fauzi. Sebelas SVG asli di `brands/payments/` untuk penggunaan nonkomersial sesuai [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). [Ketentuan aset](brands/payments/LICENSE-ASSETS) dan [pemberitahuan merek](brands/payments/NOTICE).
- [Simple Icons 11.15.0](https://github.com/simple-icons/simple-icons/tree/11.15.0) menyediakan delapan SVG monokrom asli di `brands/social/`. [Lisensi](brands/social/LICENSE.md).

## Prompt ilustrasi

ImageGen bawaan menghasilkan 21 gambar sumber. Lima gambar berisi beberapa ilustrasi yang diekspor ke file individual. Referensi memakai nama folder dan nomor urut mockup. Prompt umum untuk semua gambar berikut.

> Create a standalone web illustration asset for a medieval fantasy travel marketplace. Match the reference’s detailed painted storybook style, luminous sunlit watercolor, rich warm brown outlines, antique golden details, elegant natural colors. Ignore all UI in the reference. No typography, letters, captions, labels, UI, icons overlaid, frames, border or watermark.

### hero · user01 · latar penuh

Wide landscape 3:2 panorama for the hero at the top of the homepage: magnificent timber-and-stone inn occupying the RIGHT HALF of the painting, glowing arched windows, ivy, flowers, hanging burgundy banner with gold key emblem, lanterns, barrels, cobblestone path. In the middle, stone bridge across a river, waterfall and castle on a high cliff. Left third is an atmospheric pale warm cream sky and distant faded countryside with almost no detail, dissolving into ivory paper along left edge for future text. No text.

### auth · user04 · latar penuh

Portrait 2:3 tall, fill the whole canvas with the painted scene of the left side of the login reference. A rustic arched stone inn entrance on the left with tall open door and warm lamplight, backpack and rolled blankets leaning on a barrel in foreground, purple wisteria overhead, golden key motif on a burgundy hanging pennant, a stone bridge over a river, distant castle and waterfall to right in bright blue sky. No words or chalkboard.

### search · user02 · latar penuh

Ultra wide landscape panoramic header strip, aspect 4:1 or wider. At left edge a small group of medieval half timbered inns at a stone bridge, at right edge a fairytale stone castle on a hill, between them a quiet, very light parchment-colored open sky and distant pastel hills. Keep the center almost blank and the horizon low. All scenery concentrated in a shallow horizontal strip.

### castle · user10 · transparan

Very wide landscape, a watercolor vignette for a right aligned heading decoration. A cool blue distant mountain range and sunlit arched aqueduct leading to a golden medieval castle sitting on a forested hill on the far right. The left half is nearly empty, gradually fading into transparent. Entire scene must be trimmed by soft natural watercolor strokes, fully transparent outside it, no paper or solid backdrop.

### mountains · user02 · transparan

Extremely wide horizontal panoramic footer landscape strip with a transparent background above. Layered dusty rose watercolor mountain silhouettes, deep wine burgundy evergreen trees at the two bottom corners, very tiny spired castle on a high distant hill to the right, open valley in the middle. Keep all mountains in the lower half, the top half is transparent sky. No foreground objects or words.

### parchment · user01 · latar penuh

Square 1:1 seamless tileable texture, flat scan of very light warm ivory unbleached parchment paper, as in the blank areas of the reference. Only very subtle organic fibers and fine minute specks, uniform color #f8ecdd, no edges, no shadow, no stains, no illustration.

### stonebridge-inn · user03 · latar penuh

A single wide 3:2 exterior view of the medieval Stonebridge Inn seen in the reference. A charming grand two story timber-framed English inn under a slate roof, golden glowing windows at early evening, a red pennant with a gold key by its stone arched door, hanging lantern, flower baskets, outdoor tables, cobbled lane and the faint castle over a bridge in the distance. Fill the entire frame with the scene.

### interiors · user03 · latar penuh

One 3 by 2 photographic gallery atlas, overall landscape 3:2 aspect. Six separate paintings, all rectangular cells are exactly equal in size, aligned precisely on thirds and halves. Absolutely no gaps, borders or padding. Each cell fills its own rectangle. Show six interior rooms at the same medieval Stonebridge Inn in the reference, visually distinct, golden candlelight, oak beams, elegant. TOP ROW left to right: (1) standard room with a single queen bed, red canopy and cream linens; (2) deluxe king room, a single large carved wooden bed with blue and gold drapes, sunlight through arched window; (3) family room with TWO side by side queen beds with ivory duvets. BOTTOM ROW: (4) grand tavern dining hall with long set dinner tables, chandelier and fireplace, (5) luxurious bathroom with a copper freestanding bathtub, shower, stone walls and arched window, (6) exterior terrace with breakfast table overlooking a medieval arched bridge, river and castle. No people. No text.

### categories · user01 · transparan

A single transparent sprite sheet of TEN distinct medieval fantasy property-type thumbnail illustrations, matching the small buildings in the property type strip of the reference. EXACTLY FIVE COLUMNS TWO ROWS in a wide 5:2 landscape canvas. Each miniature is centered on a regular equal grid, isolated from others with generous gaps of transparent background all around the silhouette, no connecting ground. TOP ROW left to right: grand Parisian hotel with a dome, timber inn with golden windows, sunny Mediterranean villa, multistory town apartment block, log cabin among trees. BOTTOM ROW: alpine lodge with blue mountains, resort with turquoise pool and lush garden, great English manor, romantic French chateau with turrets, large fortified castle with many blue spires. Footprint of each little building 78% of its grid cell, consistent scale. No cards, no typography.

### portraits · user09 · latar penuh

Square portrait atlas of 9 medieval fantasy travelers. EXACT 3x3 grid, equal sized square images edge to edge NO GAPS or borders. Each portrait a distinct single character head and shoulders, face centered within middle 60% so it can be used as a circular avatar. Simple warm textured brown backgrounds. First row: dark wavy haired bearded young traveler in burgundy cloak, mature innkeeper with brown beard, noble woman with black hair. Second row: smiling woman in moss-green cloak, young tan-skinned man in leather jerkin, fair auburn-haired woman. Third row: older grey bearded noble, young black woman with braided hair, Asian young man with tied hair. Painterly delicately rendered portraits, like the avatar on the reference. No insignia or words.

### co-host · user10 · latar penuh

A landscape 2:1 illustration, inspired by the little invitation panel on the right of this reference. Friendly bearded man in dark brown cloak and a woman with chestnut hair wearing a blue hooded cape standing side by side in a medieval village, discussing a parchment map they are holding together, castle and trees behind them, inviting warm sun. Include their heads and map in the center area. No lettering on map.

### traveler · user01 · transparan

A transparent illustrated cutout vignette of a young smiling medieval man in profile facing right, with a burgundy cloak, full leather backpack and rolled blanket, surrounded by a few leaves and branches. Waist up, like the lower left traveler vignette of the reference. A faint watercolor distant castle behind him on the right fading to transparent. No solid background. Horizontal landscape canvas.

### lantern · user01 · transparan

A transparent cutout vignette for a medieval newsletter banner: a glowing golden lantern standing on two old closed leather-bound books, a rolled map and a few brown and green leaves with a little gold vine, as seen on the lower left of the reference. Isolated on transparent background, landscape format, whole object, no clipped parts.

### sidebar · admin01 · transparan

A square watercolor spot landscape illustration of a single stone hilltop castle with blue spires on a sunlit forested hill, with pine trees near the bottom on the left, a distant pale blue mountain to the right. Like the tiny lower left sidebar picture in the reference. The edges of the illustration fade softly into transparent, no sky background, no letters.

### amenities · user03 · transparan

A single high quality asset atlas of TWELVE medieval fantasy RPG inventory icons, transparent, in a precisely aligned rectangular grid, 4 columns by 3 rows with equal square cells. Each is a separate isolated hand-painted detailed miniature object, warmly shaded with fine brown outline and burnished gold details. Consistent scale, centered within each cell, occupying 70% of each cell, clear empty transparent space between all illustrations. Row 1 left to right: a double wooden bed with burgundy blanket, a brass shower head with a few blue droplets, a freestanding antique copper bathtub, a folded stack of white towels. Row 2: breakfast tray with coffee mug and bread, wooden fireplace with flames, wooden beer tankard, blue swimming pool with ladder. Row 3: small potted garden with flowers, a wooden horse carriage representing parking, gold Wi-Fi signal symbol, a small golden shield with a crown symbol. No scenes, no people, no labels or dividers.

### ornaments · user06 · transparan

A single 2x2 atlas of four medieval fantasy decorative elements for a digital travel website, transparent background, with empty space between all elements. Each element centered inside its quadrant. Top left: a single intricate antique gold curved L-shaped top left corner ornament for a parchment panel. Top right: a burgundy cloth hanging pennant with gold edging and a small golden embroidered key, on a little wooden bar. Bottom left: a red wax seal embossed with a gold crown. Bottom right: a horizontal antique golden divider line with a tiny elegant symmetrical ornamental diamond in its middle, tapered ends. No labels, no words, no letters, no UI, no other objects.

### footer · user01 · latar penuh

Wide, extra panoramic landscape illustration 4:1 for the bottom of a fantasy travel site. Match only the very bottom dark wine red footer in this reference. A deep dark burgundy background, subtle textured parchment, muted dark mulberry distant rolling hills receding in the twilight, and near-black burgundy silhouettes of conifer trees and distant castle spires at both ends along the bottom. The upper two thirds and middle of the scene are very dark and quiet for future text overlay. No lettering or symbols, no elements of the interface.

### silverlake-villa · host-cohost01 · latar penuh

Standalone wide 3:2 outdoor image of the Silverlake Villa in the reference. White stucco stone elegant villa with terracotta roof, graceful arches and pillars, reflecting pool in foreground, shrubs and flowers in the garden, tall pine trees and blue mountains under a sunny summer sky. Bright sun and rich green scenery. No other buildings.

### elderwood-cabin · host-cohost01 · latar penuh

Standalone wide 3:2 exterior view of a cozy snow-covered wooden alpine cabin in a wintry evergreen forest at blue hour. Warm golden glow of its windows, smoke from a stone chimney, a colored lantern and a small snowy path, pine trees. Match the winter cabin in the reference.

### windcrest-castle · host-cohost01 · latar penuh

Standalone wide 3:2 painting of the castle from the reference. A sunlit white stone hilltop medieval castle with dark blue slate roofs and tall sharp towers, surrounded by deep green woods, golden trees and blue mountain peaks in the background, late afternoon golden light with a beautiful pink and orange sky. From a distant view looking up, castle prominent in center.

### riverholt-lodge · host-cohost01 · latar penuh

Standalone wide 3:2 illustration of a wooden medieval riverside lodge in summer. Golden light in the windows, pitched dark roof, pine trees and soft green mountains in distance, a small bridge over a fast flowing stream in the foreground, stone path up to the front porch. Match the lodge in the reference.

