// Shared samples for the post content renderer. Data only: the tests use them
// to prove the sanitizer, and the dev page uses them for a visual check.
export const POST_CONTENT_SAMPLES = {
  scriptTag: {
    label: "اسکریپت خام",
    source: '<script>alert("xss-1")</script>',
  },
  imgOnerror: {
    label: "تصویر خام با onerror",
    source: '<img src=x onerror=alert("xss-2")>',
  },
  javascriptLink: {
    label: "لینک javascript",
    source: '[click](javascript:alert("xss-3"))',
  },
  javascriptLinkMixedCase: {
    label: "لینک javascript با حروف بزرگ و کوچک",
    source: '[click](JaVaScRiPt:alert("xss-4"))',
  },
  dataLink: {
    label: "لینک data",
    source: "[click](data:text/html,hello)",
  },
  javascriptImage: {
    label: "تصویر با javascript",
    source: '![x](javascript:alert("xss-6"))',
  },
  httpImage: {
    label: "تصویر با http",
    source: "![x](http://example.com/a.png)",
  },
  dataImage: {
    label: "تصویر با data",
    source: "![x](data:image/png;base64,AAAA)",
  },
  httpsImage: {
    label: "تصویر https (فعلاً حذف می‌شود)",
    source: "![نمونه](https://example.com/a.png)",
  },
  cloudinaryImage: {
    label: "تصویر مجاز از حساب کلادینری ما",
    source:
      "![ok](https://res.cloudinary.com/demo/image/upload/v1700000000/blog/user1/abc123.jpg)",
  },
  cloudinaryOtherCloud: {
    label: "تصویر از کلاد دیگری",
    source:
      "![x](https://res.cloudinary.com/other/image/upload/v1700000000/blog/user1/abc123.jpg)",
  },
  cloudinaryTransformation: {
    label: "تصویر با تبدیل دستی در آدرس",
    source:
      "![x](https://res.cloudinary.com/demo/image/upload/w_9000,e_blur:2000/v1700000000/a.jpg)",
  },
  cloudinaryFetch: {
    label: "تصویر با نوع تحویل fetch",
    source:
      "![x](https://res.cloudinary.com/demo/image/fetch/https://evil.example/a.png)",
  },
  cloudinaryTraversal: {
    label: "تصویر با پیمایش مسیر",
    source:
      "![x](https://res.cloudinary.com/demo/image/upload/v1/../../other/image/upload/v1/x.jpg)",
  },
  cloudinaryHttp: {
    label: "تصویر کلادینری با http",
    source: "![x](http://res.cloudinary.com/demo/image/upload/v1700000000/a.jpg)",
  },
  cloudinaryCredentials: {
    label: "تصویر با نام کاربری و رمز در آدرس",
    source:
      "![x](https://user:pass@res.cloudinary.com/demo/image/upload/v1700000000/a.jpg)",
  },
  cloudinaryPort: {
    label: "تصویر با پورت در آدرس",
    source:
      "![x](https://res.cloudinary.com:8443/demo/image/upload/v1700000000/a.jpg)",
  },
  cloudinaryQuery: {
    label: "تصویر با پارامتر پرس‌وجو",
    source:
      "![x](https://res.cloudinary.com/demo/image/upload/v1700000000/a.jpg?x=1)",
  },
  cloudinarySvg: {
    label: "تصویر svg در کلادینری",
    source: "![x](https://res.cloudinary.com/demo/image/upload/v1700000000/a.svg)",
  },
  cloudinaryNoVersion: {
    label: "تصویر کلادینری بدون بخش نسخه",
    source: "![x](https://res.cloudinary.com/demo/image/upload/a.jpg)",
  },
  cloudinaryLookalikeHost: {
    label: "تصویر با میزبان شبیه‌سازی‌شده",
    source:
      "![x](https://res.cloudinary.com.evil.example/demo/image/upload/v1700000000/a.jpg)",
  },
  iframeTag: {
    label: "iframe خام",
    source: '<iframe src="https://example.com"></iframe>',
  },
  styleAndForm: {
    label: "style و form خام",
    source:
      '<style>body{display:none}</style><form action="https://example.com"><input name="a"></form>',
  },
  svgTag: {
    label: "svg خام",
    source: '<svg onload=alert("xss-7")></svg>',
  },
  externalLink: {
    label: "لینک خارجی",
    source: "[مثال](https://example.com)",
  },
  internalAndHashLinks: {
    label: "لینک داخلی و لنگر",
    source: "[داشبورد](/dashboard) و [بخش](#section)",
  },
  mailtoLink: {
    label: "لینک mailto",
    source: "[ایمیل](mailto:test@example.com)",
  },
  hiddenCharInProtocol: {
    label: "کاراکتر مخفی در پروتکل",
    source: '[click](java&#x09;script:alert("xss-8"))',
  },
  onclickInLinkTitle: {
    label: "رویداد در عنوان لینک",
    source: '[a](https://example.com "x\\" onclick=\\"alert(1)")',
  },
  normalPersian: {
    label: "متن فارسی عادی",
    source: `# عنوان اصلی

## زیرعنوان

این یک متن **پررنگ**، *مورب* و ~~خط‌خورده~~ است.

- آیتم اول
- آیتم دوم

1. مرحله اول
2. مرحله دوم

- [x] انجام شد
- [ ] انجام نشد

> این یک نقل‌قول است.

---

https://example.com

\`\`\`ts
const answer: number = 42;
\`\`\`

دستور \`npm run lint\` را اجرا کنید.

| ستون اول | ستون دوم |
| --- | --- |
| یک | دو |
| سه | چهار |`,
  },
} as const satisfies Record<string, { label: string; source: string }>;
