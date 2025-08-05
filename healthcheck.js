/**
 * ملف التحقق من صحة التطبيق
 * يستخدم للتحقق من أن التطبيق يعمل بشكل صحيح
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const HOST = 'localhost';

// التحقق من وجود الملفات المطلوبة
function checkFiles() {
  const requiredFiles = [
    'server.js',
    'package.json',
    'public/index.html',
    'public/styles.css',
    'public/script.js'
  ];
  
  const missingFiles = [];
  
  for (const file of requiredFiles) {
    const filePath = path.join(__dirname, file);
    if (!fs.existsSync(filePath)) {
      missingFiles.push(file);
    }
  }
  
  return missingFiles;
}

// التحقق من اتصال قاعدة البيانات
function checkDatabase() {
  try {
    const sqlite3 = require('sqlite3').verbose();
    const dbPath = path.join(__dirname, 'brokerage.db');
    
    return new Promise((resolve) => {
      const db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
          resolve({ status: 'error', message: 'فشل في الاتصال بقاعدة البيانات' });
        } else {
          db.get('SELECT 1', (err) => {
            if (err) {
              resolve({ status: 'error', message: 'فشل في استعلام قاعدة البيانات' });
            } else {
              resolve({ status: 'ok', message: 'قاعدة البيانات تعمل بشكل صحيح' });
            }
          });
        }
      });
    });
  } catch (error) {
    return Promise.resolve({ status: 'error', message: 'خطأ في تحميل قاعدة البيانات' });
  }
}

// التحقق من الخادم
function checkServer() {
  return new Promise((resolve) => {
    const req = http.get(`http://${HOST}:${PORT}/api/health`, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          resolve({ status: 'ok', message: 'الخادم يعمل بشكل صحيح', data: response });
        } catch (error) {
          resolve({ status: 'error', message: 'خطأ في استجابة الخادم' });
        }
      });
    });
    
    req.on('error', (error) => {
      resolve({ status: 'error', message: 'فشل في الاتصال بالخادم' });
    });
    
    req.setTimeout(5000, () => {
      req.destroy();
      resolve({ status: 'error', message: 'انتهت مهلة الاتصال بالخادم' });
    });
  });
}

// تشغيل جميع الفحوصات
async function runHealthCheck() {
  console.log('🔍 بدء فحص صحة التطبيق...\n');
  
  // فحص الملفات
  console.log('📁 فحص الملفات المطلوبة...');
  const missingFiles = checkFiles();
  if (missingFiles.length === 0) {
    console.log('✅ جميع الملفات موجودة');
  } else {
    console.log('❌ الملفات المفقودة:', missingFiles.join(', '));
  }
  
  // فحص قاعدة البيانات
  console.log('\n🗄️ فحص قاعدة البيانات...');
  const dbStatus = await checkDatabase();
  if (dbStatus.status === 'ok') {
    console.log('✅', dbStatus.message);
  } else {
    console.log('❌', dbStatus.message);
  }
  
  // فحص الخادم
  console.log('\n🌐 فحص الخادم...');
  const serverStatus = await checkServer();
  if (serverStatus.status === 'ok') {
    console.log('✅', serverStatus.message);
  } else {
    console.log('❌', serverStatus.message);
  }
  
  // ملخص النتائج
  console.log('\n📊 ملخص النتائج:');
  const allChecks = [
    { name: 'الملفات', status: missingFiles.length === 0 ? 'ok' : 'error' },
    { name: 'قاعدة البيانات', status: dbStatus.status },
    { name: 'الخادم', status: serverStatus.status }
  ];
  
  const passedChecks = allChecks.filter(check => check.status === 'ok').length;
  const totalChecks = allChecks.length;
  
  allChecks.forEach(check => {
    const icon = check.status === 'ok' ? '✅' : '❌';
    console.log(`${icon} ${check.name}: ${check.status === 'ok' ? 'جيد' : 'مشكلة'}`);
  });
  
  console.log(`\n🎯 النتيجة الإجمالية: ${passedChecks}/${totalChecks} فحوصات ناجحة`);
  
  if (passedChecks === totalChecks) {
    console.log('🎉 التطبيق يعمل بشكل صحيح!');
    process.exit(0);
  } else {
    console.log('⚠️ هناك مشاكل في التطبيق تحتاج إلى حل');
    process.exit(1);
  }
}

// تشغيل الفحص إذا تم استدعاء الملف مباشرة
if (require.main === module) {
  runHealthCheck();
}

module.exports = {
  checkFiles,
  checkDatabase,
  checkServer,
  runHealthCheck
}; 