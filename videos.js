// The short-form videos in the first carousel, in order. The first one starts in the middle.
// To add one, put the file in the videos folder and fill in `video`.
// `link` and `linkText` put a link on the video; `stats` adds a line of numbers.
const SHORT = [
  {
    name: "Stripe notifications", type: "Reel for @priymrj",
    video: "videos/stripe-notifications.mp4", poster: "videos/stripe-notifications.jpg",
    link: "https://www.instagram.com/priymrj/reel/DeO1tzWPy02/", linkText: "@priymrj on Instagram",
    // Public counts on the post, read on 26 December 2026.
    stats: "32,978 views · 1,968 likes",
  },
  {
    name: "Hook stacking", type: "Reel for @ant.lon",
    video: "videos/ant-lon.mp4", poster: "videos/ant-lon.jpg",
    link: "https://www.instagram.com/ant.lon/", linkText: "@ant.lon on Instagram",
  },
  {
    name: "Trust the process", type: "Reel for @raystonheem",
    video: "videos/rayston-process.mp4", poster: "videos/rayston-process.jpg",
    link: "https://www.instagram.com/raystonheem/reel/DdMvCEvSbLt/", linkText: "@raystonheem on Instagram",
  },
  {
    name: "I sold my Ferrari at 19", type: "Reel for @raystonheem",
    video: "videos/rayston-sold-ferrari.mp4", poster: "videos/rayston-sold-ferrari.jpg",
    link: "https://www.instagram.com/raystonheem/reel/Dc2-5VxyYul/", linkText: "@raystonheem on Instagram",
  },
  {
    name: "I bought a Ferrari at 18", type: "Reel for @raystonheem",
    video: "videos/rayston-ferrari-18.mp4", poster: "videos/rayston-ferrari-18.jpg",
    link: "https://www.instagram.com/raystonheem/reel/DcvbU7Syx1C/", linkText: "@raystonheem on Instagram",
  },
  {
    name: "Airbnb: Dubai vs USA", type: "Reel for @humzazafar",
    video: "videos/humza-airbnb.mp4", poster: "videos/humza-airbnb.jpg",
    link: "https://www.instagram.com/humzazafar/reel/Da7yHGbP9ea/", linkText: "@humzazafar on Instagram",
  },
  {
    name: "Take risks in your 20s", type: "Reel for @humzazafar",
    video: "videos/humza-twenties.mp4", poster: "videos/humza-twenties.jpg",
    link: "https://www.instagram.com/humzazafar/reel/DZyA91nMS8J/", linkText: "@humzazafar on Instagram",
  },
  {
    name: "Not every deal is worth taking", type: "Reel for @humzazafar",
    video: "videos/humza-deals.mp4", poster: "videos/humza-deals.jpg",
    link: "https://www.instagram.com/humzazafar/reel/DZmho-OvFgg/", linkText: "@humzazafar on Instagram",
  },
];

// The long-form (16:9) videos in the second carousel, filled in the same way.
const LONG = [
  {
    name: "What I learned from 2xIPO Founder About Building a Solid Business", type: "YouTube video for Giulio Becatti",
    poster: "videos/giulio-ipo-founder.jpg",
    link: "https://www.youtube.com/watch?v=asGSlpDKTNo", linkText: "Watch on YouTube",
  },
  {
    // First 63 seconds of the 20-minute edit. This export has a "preview" watermark: swap in a clean one.
    name: "5 days in London", type: "Vlog, opening minute",
    video: "videos/london-vlog.mp4", poster: "videos/london-vlog.jpg",
  },
  {
    // First 61 seconds of the 5-minute edit.
    name: "What is remote closing?", type: "Explainer, opening minute",
    video: "videos/closer.mp4", poster: "videos/closer.jpg",
  },
];
