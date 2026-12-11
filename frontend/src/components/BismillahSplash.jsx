@import "tailwindcss";

body {
  background-color: #faf6f0;
  color: #1e1e1e;
  font-family: "Inter", system-ui, sans-serif;
}

/* Regular Nastaliq + Thick White Sticker Outline (Headings & Banners) */
.urdu-sticker {
  font-family: "Jameel Noori Nastaleeq", "Noto Nastaliq Urdu", "Amiri", serif;
  font-weight: 400 !important;
  color: #0b1315;
  line-height: 2;
  letter-spacing: 0;
  paint-order: stroke fill;
  -webkit-text-stroke: 5px #ffffff;
  text-shadow:
    -2px -2px 0 #ffffff,
     2px -2px 0 #ffffff,
    -2px  2px 0 #ffffff,
     2px  2px 0 #ffffff,
     0px  3px 8px rgba(0, 0, 0, 0.28);
}

/* Regular Nastaliq + Clean White Sticker Outline (Subtitles, Badges, Buttons & Cards) */
.urdu-sticker-sm {
  font-family: "Jameel Noori Nastaleeq", "Noto Nastaliq Urdu", "Amiri", serif;
  font-weight: 400 !important;
  color: #0b1315;
  line-height: 1.95;
  letter-spacing: 0;
  paint-order: stroke fill;
  -webkit-text-stroke: 3.5px #ffffff;
  text-shadow:
    -1.5px -1.5px 0 #ffffff,
     1.5px -1.5px 0 #ffffff,
    -1.5px  1.5px 0 #ffffff,
     1.5px  1.5px 0 #ffffff,
     0px    2px   5px rgba(0, 0, 0, 0.22);
}