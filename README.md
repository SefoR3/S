# منصة اعتمدها - الوساطة المالية الموثوقة

منصة آمنة وموثوقة لإدارة المعاملات التجارية والمالية مع ضمان الحماية الكاملة لجميع الأطراف.

## 🚀 المميزات

- ✅ واجهة عربية كاملة ومتجاوبة
- ✅ نظام وساطة مالية آمن
- ✅ شات مباشر بين المشتري والبائع
- ✅ إدارة متطورة للمعاملات
- ✅ نظام إشعارات فوري
- ✅ تحليلات وإحصائيات متقدمة
- ✅ دعم PWA (Progressive Web App)
- ✅ حماية كاملة للمعاملات

## 📋 المتطلبات

- Node.js (الإصدار 14 أو أحدث)
- npm أو yarn
- متصفح حديث يدعم JavaScript ES6+

## 🛠️ التثبيت والتشغيل

### 1. استنساخ المشروع
```bash
git clone https://github.com/yourusername/brokerage-platform.git
cd brokerage-platform
```

### 2. تثبيت التبعيات
```bash
npm install
```

### 3. تشغيل التطبيق

#### للتطوير:
```bash
npm run dev
```

#### للإنتاج:
```bash
npm start
```

#### تشغيل الخادم مباشرة:
```bash
npm run server
```

### 4. الوصول للتطبيق
افتح المتصفح واذهب إلى: `http://localhost:3000`

## 🔧 إعدادات البيئة

### متغيرات البيئة (اختيارية)

أنشئ ملف `.env` في مجلد المشروع:

```env
NODE_ENV=production
PORT=3000
SESSION_SECRET=your-super-secret-key
DATABASE_URL=postgres://username:password@host:port/database
```

## 🗄️ قاعدة البيانات

### SQLite (افتراضي)
- يتم إنشاء قاعدة البيانات تلقائياً
- ملف قاعدة البيانات: `brokerage.db`

### PostgreSQL (للإنتاج)
- قم بتعيين `DATABASE_URL` في متغيرات البيئة
- سيتم استخدام PostgreSQL بدلاً من SQLite

## 👤 حساب المشرف الافتراضي

- **اسم المستخدم:** admin
- **كلمة المرور:** admin123

## 🔍 فحص صحة التطبيق

```bash
node healthcheck.js
```

## 📁 هيكل المشروع

```
brokerage-platform/
├── public/                 # الملفات العامة
│   ├── index.html         # الصفحة الرئيسية
│   ├── styles.css         # ملفات التصميم
│   ├── script.js          # ملفات JavaScript
│   └── manifest.json      # إعدادات PWA
├── server.js              # خادم Express
├── start.js               # ملف بدء التشغيل
├── healthcheck.js         # فحص صحة التطبيق
├── package.json           # إعدادات المشروع
└── README.md             # هذا الملف
```

## 🚨 حل المشاكل الشائعة

### 1. مشكلة "Module not found"
```bash
# إعادة تثبيت التبعيات
rm -rf node_modules package-lock.json
npm install
```

### 2. مشكلة في قاعدة البيانات
```bash
# حذف قاعدة البيانات وإعادة إنشاؤها
rm brokerage.db
npm start
```

### 3. مشكلة في المنفذ
```bash
# تغيير المنفذ
PORT=3001 npm start
```

### 4. مشكلة في الملفات العامة
```bash
# التحقق من وجود الملفات
ls -la public/
```

### 5. مشكلة في الصلاحيات (Linux/Mac)
```bash
# إعطاء صلاحيات التنفيذ
chmod +x start.js
```

## 🔧 إعدادات الاستضافة

### Heroku
```bash
# إضافة متغيرات البيئة
heroku config:set NODE_ENV=production
heroku config:set SESSION_SECRET=your-secret-key

# نشر التطبيق
git push heroku main
```

### Vercel
```bash
# نشر التطبيق
vercel --prod
```

### Railway
```bash
# نشر التطبيق
railway up
```

## 📊 API Endpoints

### المصادقة
- `POST /api/login` - تسجيل الدخول
- `POST /api/register` - إنشاء حساب جديد
- `POST /api/logout` - تسجيل الخروج

### المعاملات
- `GET /api/transactions` - جلب معاملات المستخدم
- `POST /api/transactions` - إنشاء معاملة جديدة
- `GET /api/transactions/:id` - جلب تفاصيل معاملة

### الإحصائيات
- `GET /api/statistics` - إحصائيات عامة
- `GET /api/admin/statistics` - إحصائيات المشرف

### صحة التطبيق
- `GET /api/health` - فحص صحة التطبيق

## 🛡️ الأمان

- تشفير كلمات المرور باستخدام bcrypt
- حماية من CSRF
- جلسات آمنة
- تحقق من الصلاحيات
- حماية من SQL Injection

## 📱 PWA Features

- يمكن تثبيت التطبيق كتطبيق محلي
- يعمل بدون اتصال بالإنترنت (Offline)
- إشعارات فورية
- تحديثات تلقائية

## 🤝 المساهمة

1. Fork المشروع
2. إنشاء فرع جديد (`git checkout -b feature/amazing-feature`)
3. Commit التغييرات (`git commit -m 'Add amazing feature'`)
4. Push للفرع (`git push origin feature/amazing-feature`)
5. فتح Pull Request

## 📄 الرخصة

هذا المشروع مرخص تحت رخصة MIT - انظر ملف [LICENSE](LICENSE) للتفاصيل.

## 📞 الدعم

إذا واجهت أي مشاكل:

1. تحقق من [Issues](https://github.com/yourusername/brokerage-platform/issues)
2. أنشئ Issue جديد مع تفاصيل المشكلة
3. ارفق لقطات شاشة إذا لزم الأمر

## 🔄 التحديثات

### الإصدار 3.0.0
- تحسينات في الأداء
- إصلاح مشاكل الاستضافة
- إضافة فحص صحة التطبيق
- تحسين معالجة الأخطاء

---

**ملاحظة:** تأكد من تحديث كلمة مرور المشرف الافتراضي في الإنتاج! 