#!/usr/bin/env node

/**
 * ملف بدء تشغيل التطبيق
 * يتعامل مع الأخطاء المحتملة في الاستضافة
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🚀 بدء تشغيل منصة اعتمدها...');

// التحقق من وجود الملفات المطلوبة
const requiredFiles = [
  'server.js',
  'package.json',
  'public/index.html',
  'public/styles.css',
  'public/script.js'
];

console.log('📁 التحقق من وجود الملفات المطلوبة...');

for (const file of requiredFiles) {
  const filePath = path.join(__dirname, file);
  if (!fs.existsSync(filePath)) {
    console.error(`❌ الملف غير موجود: ${file}`);
    process.exit(1);
  }
  console.log(`✅ ${file}`);
}

// التحقق من وجود مجلد node_modules
const nodeModulesPath = path.join(__dirname, 'node_modules');
if (!fs.existsSync(nodeModulesPath)) {
  console.log('📦 تثبيت التبعيات...');
  const install = spawn('npm', ['install'], { 
    stdio: 'inherit',
    shell: true 
  });
  
  install.on('close', (code) => {
    if (code === 0) {
      console.log('✅ تم تثبيت التبعيات بنجاح');
      startServer();
    } else {
      console.error('❌ فشل في تثبيت التبعيات');
      process.exit(1);
    }
  });
} else {
  startServer();
}

function startServer() {
  console.log('🔄 بدء تشغيل الخادم...');
  
  const server = spawn('node', ['server.js'], { 
    stdio: 'inherit',
    shell: true 
  });
  
  server.on('close', (code) => {
    if (code !== 0) {
      console.error(`❌ الخادم توقف مع الكود: ${code}`);
      process.exit(code);
    }
  });
  
  server.on('error', (error) => {
    console.error('❌ خطأ في تشغيل الخادم:', error);
    process.exit(1);
  });
  
  // معالجة إشارات الإيقاف
  process.on('SIGINT', () => {
    console.log('\n🛑 إيقاف الخادم...');
    server.kill('SIGINT');
  });
  
  process.on('SIGTERM', () => {
    console.log('\n🛑 إيقاف الخادم...');
    server.kill('SIGTERM');
  });
} 