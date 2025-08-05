// استيراد المكتبات المطلوبة
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const path = require('path');
const cors = require('cors');
const fs = require('fs');

// إنشاء تطبيق Express
const app = express();
const PORT = process.env.PORT || 3000;

// إعداد قاعدة البيانات SQLite مع معالجة أفضل للمسارات
const dbPath = process.env.DATABASE_URL || path.join(__dirname, 'brokerage.db');
console.log('مسار قاعدة البيانات:', dbPath);

// التأكد من وجود مجلد البيانات
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
    console.log('تم إنشاء مجلد قاعدة البيانات:', dbDir);
}

// استخدام SQLite في التطوير أو PostgreSQL في الإنتاج
let db;
if (process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith('postgres://')) {
  // استخدام PostgreSQL في الإنتاج
  const { Pool } = require('pg');
  db = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });
  console.log('تم الاتصال بقاعدة بيانات PostgreSQL');
} else {
  // استخدام SQLite في التطوير
  db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('خطأ في الاتصال بقاعدة البيانات SQLite:', err);
    } else {
      console.log('تم الاتصال بقاعدة بيانات SQLite بنجاح');
    }
  });
}

// إنشاء جداول قاعدة البيانات
const initializeDatabase = async () => {
  try {
    if (process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith('postgres://')) {
      // PostgreSQL
      const client = await db.connect();
      
      // إنشاء جدول المستخدمين
      await client.query(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          username VARCHAR(255) UNIQUE NOT NULL,
          email VARCHAR(255) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          full_name VARCHAR(255) NOT NULL,
          phone VARCHAR(50),
          role VARCHAR(50) DEFAULT 'user',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
      
      // إنشاء جدول المعاملات
      await client.query(`
        CREATE TABLE IF NOT EXISTS transactions (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL,
          transaction_type VARCHAR(100) NOT NULL,
          category VARCHAR(100),
          item_name VARCHAR(255) NOT NULL,
          item_description TEXT,
          price_sar DECIMAL(10,2) NOT NULL,
          price_usd DECIMAL(10,2) NOT NULL,
          priority VARCHAR(50) DEFAULT 'medium',
          status VARCHAR(50) DEFAULT 'pending',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users (id)
        )
      `);
      
      // إنشاء حساب المشرف الافتراضي
      const adminCheck = await client.query('SELECT * FROM users WHERE username = $1', ['admin']);
      if (adminCheck.rows.length === 0) {
        const hashedPassword = await bcrypt.hash('admin123', 10);
        await client.query(
          'INSERT INTO users (username, email, password, full_name, role) VALUES ($1, $2, $3, $4, $5)',
          ['admin', 'admin@brokerage.com', hashedPassword, 'المشرف الرئيسي', 'admin']
        );
        console.log('تم إنشاء حساب المشرف الافتراضي: admin / admin123');
      }
      
      client.release();
    } else {
      // SQLite
      db.serialize(() => {
        // جدول المستخدمين - يحتوي على معلومات المستخدمين
        db.run(`CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          full_name TEXT NOT NULL,
          phone TEXT,
          role TEXT DEFAULT 'user',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
          if (err) {
            console.error('خطأ في إنشاء جدول المستخدمين:', err);
          } else {
            console.log('تم إنشاء جدول المستخدمين بنجاح');
          }
        });

        // جدول المعاملات - يحتوي على جميع المعاملات المالية
        db.run(`CREATE TABLE IF NOT EXISTS transactions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          transaction_type TEXT NOT NULL,
          category TEXT,
          item_name TEXT NOT NULL,
          item_description TEXT,
          price_sar REAL NOT NULL,
          price_usd REAL NOT NULL,
          priority TEXT DEFAULT 'medium',
          status TEXT DEFAULT 'pending',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users (id)
        )`, (err) => {
          if (err) {
            console.error('خطأ في إنشاء جدول المعاملات:', err);
          } else {
            console.log('تم إنشاء جدول المعاملات بنجاح');
          }
        });

        // إنشاء حساب المشرف الافتراضي إذا لم يكن موجوداً
        db.get('SELECT * FROM users WHERE username = ?', ['admin'], (err, admin) => {
          if (err) {
            console.error('خطأ في التحقق من وجود المشرف:', err);
          } else if (!admin) {
            bcrypt.hash('admin123', 10, (err, hashedPassword) => {
              if (err) {
                console.error('خطأ في تشفير كلمة مرور المشرف:', err);
              } else {
                db.run(
                  'INSERT INTO users (username, email, password, full_name, role) VALUES (?, ?, ?, ?, ?)',
                  ['admin', 'admin@brokerage.com', hashedPassword, 'المشرف الرئيسي', 'admin'],
                  function(err) {
                    if (err) {
                      console.error('خطأ في إنشاء حساب المشرف:', err);
                    } else {
                      console.log('تم إنشاء حساب المشرف الافتراضي: admin / admin123');
                    }
                  }
                );
              }
            });
          }
        });
      });
    }
    console.log('تم تهيئة قاعدة البيانات بنجاح');
  } catch (error) {
    console.error('خطأ في تهيئة قاعدة البيانات:', error);
  }
};

// تشغيل تهيئة قاعدة البيانات
initializeDatabase();

// إعداد Express middleware
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? false : true,
  credentials: true
}));
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

// إعداد الملفات الثابتة مع معالجة أفضل للمسارات
const publicPath = path.join(__dirname, 'public');
console.log('مسار الملفات العامة:', publicPath);

// التحقق من وجود مجلد public
if (!fs.existsSync(publicPath)) {
    console.error('مجلد public غير موجود في:', publicPath);
    // محاولة إنشاء المجلد
    try {
        fs.mkdirSync(publicPath, { recursive: true });
        console.log('تم إنشاء مجلد public');
    } catch (err) {
        console.error('خطأ في إنشاء مجلد public:', err);
    }
}

app.use(express.static(publicPath));

// إعداد الجلسات للمستخدمين
app.use(session({
  secret: process.env.SESSION_SECRET || 'brokerage-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000 // 24 ساعة
  }
}));

// الصفحة الرئيسية مع معالجة أفضل للأخطاء
app.get('/', (req, res) => {
  const indexPath = path.join(__dirname, 'public', 'index.html');
  console.log('محاولة الوصول إلى:', indexPath);
  
  // التحقق من وجود الملف
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    console.error('ملف index.html غير موجود في:', indexPath);
    // محاولة البحث في مجلدات أخرى
    const alternativePaths = [
      path.join(__dirname, 'index.html'),
      path.join(process.cwd(), 'public', 'index.html'),
      path.join(process.cwd(), 'index.html'),
      path.join(__dirname, '..', 'public', 'index.html')
    ];
    
    for (let altPath of alternativePaths) {
      if (fs.existsSync(altPath)) {
        console.log('تم العثور على الملف في:', altPath);
        return res.sendFile(altPath);
      }
    }
    
    // إذا لم يتم العثور على الملف، إرسال رسالة خطأ
    res.status(404).send(`
      <html dir="rtl">
        <head>
          <title>خطأ 404</title>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            .error { color: #dc2626; }
            .info { color: #6b7280; }
          </style>
        </head>
        <body>
          <h1 class="error">خطأ في تحميل الصفحة الرئيسية</h1>
          <p class="info">ملف index.html غير موجود في المسارات المتوقعة</p>
          <p class="info">المسارات المفحوصة:</p>
          <ul style="text-align: left; max-width: 600px; margin: 0 auto;">
            <li>${indexPath}</li>
            ${alternativePaths.map(p => `<li>${p}</li>`).join('')}
          </ul>
          <p class="info">يرجى التأكد من وجود ملف index.html في مجلد public</p>
        </body>
      </html>
    `);
  }
});

// API لتسجيل الدخول
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  
  try {
    let user;
    
    if (process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith('postgres://')) {
      // PostgreSQL
      const client = await db.connect();
      const result = await client.query('SELECT * FROM users WHERE username = $1', [username]);
      user = result.rows[0];
      client.release();
    } else {
      // SQLite
      user = await new Promise((resolve, reject) => {
        db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
          if (err) reject(err);
          else resolve(user);
        });
      });
    }
    
    if (!user) {
      return res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
    }
    
    // التحقق من كلمة المرور
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
    }
    
    // إنشاء جلسة للمستخدم
    req.session.userId = user.id;
    req.session.userRole = user.role;
    
    res.json({ 
      success: true, 
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        role: user.role
      }
    });
  } catch (error) {
    console.error('خطأ في تسجيل الدخول:', error);
    res.status(500).json({ error: 'خطأ في قاعدة البيانات' });
  }
});

// API لإنشاء حساب جديد
app.post('/api/register', (req, res) => {
  const { username, email, fullName, phone, password } = req.body;
  
  // التحقق من وجود المستخدم
  db.get('SELECT * FROM users WHERE username = ? OR email = ?', [username, email], (err, existingUser) => {
    if (err) {
      return res.status(500).json({ error: 'خطأ في قاعدة البيانات' });
    }
    
    if (existingUser) {
      return res.status(400).json({ error: 'اسم المستخدم أو البريد الإلكتروني موجود مسبقاً' });
    }
    
    // تشفير كلمة المرور
    bcrypt.hash(password, 10, (err, hashedPassword) => {
      if (err) {
        return res.status(500).json({ error: 'خطأ في تشفير كلمة المرور' });
      }
      
      // إدراج المستخدم الجديد
      db.run(
        'INSERT INTO users (username, email, password, full_name, phone) VALUES (?, ?, ?, ?, ?)',
        [username, email, hashedPassword, fullName, phone],
        function(err) {
          if (err) {
            return res.status(500).json({ error: 'خطأ في إنشاء الحساب' });
          }
          
          res.json({ success: true, message: 'تم إنشاء الحساب بنجاح' });
        }
      );
    });
  });
});

// API لتسجيل الخروج
app.post('/api/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'خطأ في تسجيل الخروج' });
    }
    res.json({ success: true });
  });
});

// API للتحقق من حالة تسجيل الدخول
app.get('/api/check-auth', (req, res) => {
  if (req.session.userId) {
    db.get('SELECT id, username, email, full_name, role FROM users WHERE id = ?', [req.session.userId], (err, user) => {
      if (err || !user) {
        return res.json({ authenticated: false });
      }
      res.json({ 
        authenticated: true, 
        user: user
      });
    });
  } else {
    res.json({ authenticated: false });
  }
});

// API للتحقق من صلاحيات المشرف
app.get('/api/check-admin', (req, res) => {
  if (req.session.userId && req.session.userRole === 'admin') {
    res.json({ isAdmin: true });
  } else {
    res.json({ isAdmin: false });
  }
});

// API لإنشاء معاملة جديدة
app.post('/api/transactions', (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'يجب تسجيل الدخول أولاً' });
  }
  
  const { transactionType, category, itemName, itemDescription, priceSAR, priceUSD, priority } = req.body;
  
  if (!transactionType || !itemName || !priceSAR || !priceUSD) {
    return res.status(400).json({ error: 'جميع الحقول المطلوبة يجب ملؤها' });
  }
  
  db.run(
    'INSERT INTO transactions (user_id, transaction_type, category, item_name, item_description, price_sar, price_usd, priority) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [req.session.userId, transactionType, category, itemName, itemDescription, priceSAR, priceUSD, priority || 'medium'],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'خطأ في إنشاء المعاملة' });
      }
      
      res.json({ 
        success: true, 
        transactionId: this.lastID,
        message: 'تم إنشاء المعاملة بنجاح' 
      });
    }
  );
});

// API لجلب معاملات المستخدم
app.get('/api/transactions', (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'يجب تسجيل الدخول أولاً' });
  }
  
  db.all(
    'SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC',
    [req.session.userId],
    (err, transactions) => {
      if (err) {
        return res.status(500).json({ error: 'خطأ في جلب المعاملات' });
      }
      
      res.json(transactions);
    }
  );
});

// API لجلب جميع المعاملات (للمشرفين فقط)
app.get('/api/admin/transactions', (req, res) => {
  if (!req.session.userId || req.session.userRole !== 'admin') {
    return res.status(403).json({ error: 'ليس لديك صلاحية للوصول إلى هذه البيانات' });
  }
  
  db.all(
    'SELECT t.*, u.username, u.full_name FROM transactions t JOIN users u ON t.user_id = u.id ORDER BY t.created_at DESC',
    (err, transactions) => {
      if (err) {
        return res.status(500).json({ error: 'خطأ في جلب المعاملات' });
      }
      
      res.json(transactions);
    }
  );
});

// API لجلب الإحصائيات العامة
app.get('/api/statistics', (req, res) => {
  // إحصائيات عامة للمنصة
  db.get('SELECT COUNT(*) as totalUsers FROM users', (err, userCount) => {
    if (err) {
      return res.status(500).json({ error: 'خطأ في جلب الإحصائيات' });
    }
    
    db.get('SELECT COUNT(*) as totalTransactions FROM transactions', (err, transactionCount) => {
      if (err) {
        return res.status(500).json({ error: 'خطأ في جلب الإحصائيات' });
      }
      
      db.get('SELECT SUM(price_sar) as totalValue FROM transactions', (err, totalValue) => {
        if (err) {
          return res.status(500).json({ error: 'خطأ في جلب الإحصائيات' });
        }
        
        // حساب متوسط وقت الإنجاز (افتراضي)
        const avgTime = 3.5;
        
        res.json({
          totalUsers: userCount.totalUsers,
          totalTransactions: transactionCount.totalTransactions,
          totalValue: totalValue.totalValue ? (totalValue.totalValue / 1000000) : 0, // تحويل إلى ملايين
          avgTime: avgTime
        });
      });
    });
  });
});

// API لجلب إحصائيات لوحة التحكم (للمشرفين)
app.get('/api/admin/statistics', (req, res) => {
  if (!req.session.userId || req.session.userRole !== 'admin') {
    return res.status(403).json({ error: 'ليس لديك صلاحية للوصول إلى هذه البيانات' });
  }
  
  db.get('SELECT COUNT(*) as totalTransactions FROM transactions', (err, totalCount) => {
    if (err) {
      return res.status(500).json({ error: 'خطأ في جلب الإحصائيات' });
    }
    
    db.get('SELECT COUNT(*) as pendingTransactions FROM transactions WHERE status = "pending"', (err, pendingCount) => {
      if (err) {
        return res.status(500).json({ error: 'خطأ في جلب الإحصائيات' });
      }
      
      db.get('SELECT COUNT(*) as completedTransactions FROM transactions WHERE status = "completed"', (err, completedCount) => {
        if (err) {
          return res.status(500).json({ error: 'خطأ في جلب الإحصائيات' });
        }
        
        db.get('SELECT SUM(price_sar) as totalValue FROM transactions', (err, totalValue) => {
          if (err) {
            return res.status(500).json({ error: 'خطأ في جلب الإحصائيات' });
          }
          
          res.json({
            totalTransactions: totalCount.totalTransactions,
            pendingTransactions: pendingCount.pendingTransactions,
            completedTransactions: completedCount.completedTransactions,
            totalValue: totalValue.totalValue || 0
          });
        });
      });
    });
  });
});

// API لجلب قائمة المستخدمين (للمشرفين)
app.get('/api/admin/users', (req, res) => {
  if (!req.session.userId || req.session.userRole !== 'admin') {
    return res.status(403).json({ error: 'ليس لديك صلاحية للوصول إلى هذه البيانات' });
  }
  
  db.all(
    'SELECT id, username, email, full_name, phone, role, created_at FROM users ORDER BY created_at DESC',
    (err, users) => {
      if (err) {
        return res.status(500).json({ error: 'خطأ في جلب المستخدمين' });
      }
      
      res.json(users);
    }
  );
});

// API لتحديث حالة المعاملة (للمشرفين)
app.put('/api/admin/transactions/:id/status', (req, res) => {
  if (!req.session.userId || req.session.userRole !== 'admin') {
    return res.status(403).json({ error: 'ليس لديك صلاحية لتحديث المعاملات' });
  }
  
  const { id } = req.params;
  const { status } = req.body;
  
  if (!['pending', 'completed', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'حالة غير صحيحة' });
  }
  
  db.run(
    'UPDATE transactions SET status = ? WHERE id = ?',
    [status, id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'خطأ في تحديث المعاملة' });
      }
      
      if (this.changes === 0) {
        return res.status(404).json({ error: 'المعاملة غير موجودة' });
      }
      
      res.json({ success: true, message: 'تم تحديث حالة المعاملة بنجاح' });
    }
  );
});

// API لحذف معاملة (للمشرفين)
app.delete('/api/admin/transactions/:id', (req, res) => {
  if (!req.session.userId || req.session.userRole !== 'admin') {
    return res.status(403).json({ error: 'ليس لديك صلاحية لحذف المعاملات' });
  }
  
  const { id } = req.params;
  
  db.run('DELETE FROM transactions WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'خطأ في حذف المعاملة' });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'المعاملة غير موجودة' });
    }
    
    res.json({ success: true, message: 'تم حذف المعاملة بنجاح' });
  });
});

// API لجلب تفاصيل معاملة محددة
app.get('/api/transactions/:id', (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'يجب تسجيل الدخول أولاً' });
  }
  
  const { id } = req.params;
  
  db.get(
    'SELECT * FROM transactions WHERE id = ? AND user_id = ?',
    [id, req.session.userId],
    (err, transaction) => {
      if (err) {
        return res.status(500).json({ error: 'خطأ في جلب تفاصيل المعاملة' });
      }
      
      if (!transaction) {
        return res.status(404).json({ error: 'المعاملة غير موجودة' });
      }
      
      res.json(transaction);
    }
  );
});

// API للبحث في المعاملات
app.get('/api/transactions/search', (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'يجب تسجيل الدخول أولاً' });
  }
  
  const { query, type, category, status } = req.query;
  let sql = 'SELECT * FROM transactions WHERE user_id = ?';
  let params = [req.session.userId];
  
  if (query) {
    sql += ' AND (item_name LIKE ? OR item_description LIKE ?)';
    params.push(`%${query}%`, `%${query}%`);
  }
  
  if (type) {
    sql += ' AND transaction_type = ?';
    params.push(type);
  }
  
  if (category) {
    sql += ' AND category = ?';
    params.push(category);
  }
  
  if (status) {
    sql += ' AND status = ?';
    params.push(status);
  }
  
  sql += ' ORDER BY created_at DESC';
  
  db.all(sql, params, (err, transactions) => {
    if (err) {
      return res.status(500).json({ error: 'خطأ في البحث' });
    }
    
    res.json(transactions);
  });
});

// API لجلب الإشعارات للمستخدم
app.get('/api/notifications', (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'يجب تسجيل الدخول أولاً' });
  }
  
  // محاكاة الإشعارات (في التطبيق الحقيقي ستكون من قاعدة بيانات منفصلة)
  const notifications = [
    {
      id: 1,
      type: 'transaction',
      title: 'معاملة جديدة',
      message: 'تم إنشاء معاملة جديدة بنجاح',
      isRead: false,
      createdAt: new Date().toISOString()
    },
    {
      id: 2,
      type: 'system',
      title: 'تحديث النظام',
      message: 'تم تحديث النظام بنجاح',
      isRead: true,
      createdAt: new Date(Date.now() - 86400000).toISOString()
    }
  ];
  
  res.json(notifications);
});

// API لتحديث حالة الإشعار
app.put('/api/notifications/:id/read', (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'يجب تسجيل الدخول أولاً' });
  }
  
  const { id } = req.params;
  
  // في التطبيق الحقيقي، سيتم تحديث قاعدة البيانات
  res.json({ success: true, message: 'تم تحديث حالة الإشعار' });
});

// API لتصدير المعاملات
app.get('/api/transactions/export', (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'يجب تسجيل الدخول أولاً' });
  }
  
  const { format = 'json' } = req.query;
  
  db.all('SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC', 
    [req.session.userId], (err, transactions) => {
    if (err) {
      return res.status(500).json({ error: 'خطأ في تصدير البيانات' });
    }
    
    if (format === 'csv') {
      // تحويل إلى CSV
      const csvHeader = 'ID,Type,Category,Item Name,Price SAR,Price USD,Status,Created At\n';
      const csvData = transactions.map(t => 
        `${t.id},${t.transaction_type},${t.category},${t.item_name},${t.price_sar},${t.price_usd},${t.status},${t.created_at}`
      ).join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=transactions.csv');
      res.send(csvHeader + csvData);
    } else {
      res.json(transactions);
    }
  });
});

// API للإحصائيات المتقدمة للمشرفين
app.get('/api/admin/advanced-stats', (req, res) => {
  if (!req.session.userId || req.session.userRole !== 'admin') {
    return res.status(403).json({ error: 'غير مصرح لك بالوصول' });
  }
  
  // إحصائيات متقدمة
  db.get(`
    SELECT 
      COUNT(*) as total_transactions,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_transactions,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_transactions,
      SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled_transactions,
      AVG(price_sar) as avg_price_sar,
      AVG(price_usd) as avg_price_usd,
      SUM(price_sar) as total_value_sar,
      SUM(price_usd) as total_value_usd
    FROM transactions
  `, [], (err, stats) => {
    if (err) {
      return res.status(500).json({ error: 'خطأ في جلب الإحصائيات' });
    }
    
    // إحصائيات حسب الفئة
    db.all('SELECT category, COUNT(*) as count FROM transactions GROUP BY category', [], (err, categoryStats) => {
      if (err) {
        return res.status(500).json({ error: 'خطأ في جلب إحصائيات الفئات' });
      }
      
      // إحصائيات حسب الشهر
      db.all(`
        SELECT 
          strftime('%Y-%m', created_at) as month,
          COUNT(*) as count,
          SUM(price_sar) as total_sar,
          SUM(price_usd) as total_usd
        FROM transactions 
        GROUP BY strftime('%Y-%m', created_at)
        ORDER BY month DESC
        LIMIT 12
      `, [], (err, monthlyStats) => {
        if (err) {
          return res.status(500).json({ error: 'خطأ في جلب الإحصائيات الشهرية' });
        }
        
        res.json({
          general: stats,
          byCategory: categoryStats,
          byMonth: monthlyStats
        });
      });
    });
  });
});

// API لتحديث إعدادات المستخدم
app.put('/api/user/settings', (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'يجب تسجيل الدخول أولاً' });
  }
  
  const { notifications_enabled, language, theme } = req.body;
  
  // في التطبيق الحقيقي، سيتم حفظ الإعدادات في قاعدة البيانات
  res.json({ 
    success: true, 
    message: 'تم تحديث الإعدادات بنجاح',
    settings: { notifications_enabled, language, theme }
  });
});

// API لجلب إعدادات المستخدم
app.get('/api/user/settings', (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'يجب تسجيل الدخول أولاً' });
  }
  
  // إعدادات افتراضية
  const settings = {
    notifications_enabled: true,
    language: 'ar',
    theme: 'dark'
  };
  
  res.json(settings);
});

// API للبحث المتقدم في المعاملات
app.get('/api/transactions/advanced-search', (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'يجب تسجيل الدخول أولاً' });
  }
  
  const { 
    query, 
    type, 
    category, 
    status, 
    minPrice, 
    maxPrice, 
    startDate, 
    endDate,
    priority 
  } = req.query;
  
  let sql = 'SELECT * FROM transactions WHERE user_id = ?';
  let params = [req.session.userId];
  
  if (query) {
    sql += ' AND (item_name LIKE ? OR item_description LIKE ?)';
    params.push(`%${query}%`, `%${query}%`);
  }
  
  if (type) {
    sql += ' AND transaction_type = ?';
    params.push(type);
  }
  
  if (category) {
    sql += ' AND category = ?';
    params.push(category);
  }
  
  if (status) {
    sql += ' AND status = ?';
    params.push(status);
  }
  
  if (priority) {
    sql += ' AND priority = ?';
    params.push(priority);
  }
  
  if (minPrice) {
    sql += ' AND price_sar >= ?';
    params.push(minPrice);
  }
  
  if (maxPrice) {
    sql += ' AND price_sar <= ?';
    params.push(maxPrice);
  }
  
  if (startDate) {
    sql += ' AND created_at >= ?';
    params.push(startDate);
  }
  
  if (endDate) {
    sql += ' AND created_at <= ?';
    params.push(endDate);
  }
  
  sql += ' ORDER BY created_at DESC';
  
  db.all(sql, params, (err, transactions) => {
    if (err) {
      return res.status(500).json({ error: 'خطأ في البحث المتقدم' });
    }
    
    res.json({
      transactions,
      total: transactions.length,
      filters: { query, type, category, status, minPrice, maxPrice, startDate, endDate, priority }
    });
  });
});

// نقطة نهاية للتحقق من صحة التطبيق
app.get('/api/health', (req, res) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: require('./package.json').version,
    database: 'connected',
    memory: process.memoryUsage(),
    platform: process.platform,
    nodeVersion: process.version
  };
  
  res.json(health);
});

// معالج الأخطاء العام
app.use((err, req, res, next) => {
  console.error('خطأ في الخادم:', err);
  res.status(500).json({ error: 'خطأ داخلي في الخادم' });
});

// معالج للطرق غير الموجودة
app.use((req, res) => {
  res.status(404).json({ error: 'المسار غير موجود' });
});

// بدء تشغيل الخادم
app.listen(PORT, () => {
  console.log(`الخادم يعمل على المنفذ ${PORT}`);
  console.log(`يمكنك الوصول إلى الموقع على: http://localhost:${PORT}`);
}); 