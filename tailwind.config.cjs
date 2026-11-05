/** @type {import('tailwindcss').Config} */
const { Icons } = require("tailwindcss-plugin-icons");
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {},
  },
  plugins: [
    Icons(() => ({
      tabler: {
        includeAll: true,
      },
      mdi: {
        includeAll: true,
      },
    })),
  ],

  safelist: [
    "i-tabler-brand-bilibili",
    "i-tabler-brand-tiktok",
    "i-tabler-brand-zhihu",
    "i-tabler-brand-douban",
    "i-mdi-wechat",
    "i-mdi-link-variant",
    "i-mdi-rss",
    "i-mdi-twitter",
    "i-mdi-facebook",
    "i-mdi-instagram",
    "i-mdi-dribbble",
    "i-mdi-sina-weibo",
    "i-mdi-qqchat",
    "i-mdi-telegram",
    "i-mdi-email",
    "i-mdi-github",
  ],
};
