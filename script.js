// تهيئة المتغيرات العامة
let currentUser = null;
let notifications = [];
let isLoggedIn = false;

// تهيئة الصفحة عند التحميل
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    initializeAnimations();
});

// تهيئة التطبيق
function initializeApp() {
    // تهيئة مكتبة AOS
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 1000,
            easing: 'ease-in-out',
            once: true,
            mirror: false,
            offset: 100
        });
    }
    
    // تهيئة العدادات
    initializeCounters();
    
    // تهيئة شريط التنقل
    initializeNavigation();
    
    // تهيئة زر العودة للأعلى
    initializeBackToTop();
}

// إعداد مستمعي الأحداث
function setupEventListeners() {
    // مستمعي النوافذ المنبثقة
    setupModalListeners();
    
    // مستمعي النماذج
    setupFormListeners();
    
    // مستمعي التنقل
    setupNavigationListeners();
    
    // مستمعي التمرير
    setupScrollListeners();
}

// تهيئة النوافذ المنبثقة
function setupModalListeners() {
    // إغلاق النوافذ عند النقر خارجها
    window.addEventListener('click', function(event) {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            if (event.target === modal) {
                closeModal(modal.id);
            }
        });
    });
    
    // إغلاق النوافذ بالضغط على ESC
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            const openModals = document.querySelectorAll('.modal[style*="display: block"]');
            openModals.forEach(modal => {
                closeModal(modal.id);
            });
        }
    });
}

// إعداد مستمعي النماذج
function setupFormListeners() {
    // نموذج تسجيل الدخول
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // نموذج فتح الحساب
    const accountForm = document.getElementById('accountForm');
    if (accountForm) {
        accountForm.addEventListener('submit', handleAccountCreation);
    }
    
    // نموذج البحث
    const searchForm = document.getElementById('searchForm');
    if (searchForm) {
        searchForm.addEventListener('submit', handleSearch);
    }
    
    // نموذج الاتصال
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContact);
    }
}

// إعداد مستمعي التنقل
function setupNavigationListeners() {
    // زر القائمة للهواتف
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });
    }
    
    // إغلاق القائمة عند النقر على رابط
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (navMenu) {
                navMenu.classList.remove('active');
            }
        });
    });
}

// إعداد مستمعي التمرير
function setupScrollListeners() {
    window.addEventListener('scroll', function() {
        handleScroll();
    });
}

// تهيئة العدادات
function initializeCounters() {
    const counters = document.querySelectorAll('.counter');
    
    const observerOptions = {
        threshold: 0.5,
        rootMargin: '0px 0px -100px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.textContent.replace(/[^\d]/g, ''));
                animateCounter(counter, target);
                observer.unobserve(counter);
            }
        });
    }, observerOptions);
    
    counters.forEach(counter => {
        observer.observe(counter);
    });
}

// تحريك العدادات
function animateCounter(counter, target) {
    let current = 0;
    const increment = target / 100;
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        
        const displayValue = counter.textContent.includes('+') ? 
            '+' + Math.floor(current) + counter.textContent.replace(/[\d+]/g, '').replace(/[^\w]/g, '') :
            Math.floor(current);
        
        counter.textContent = displayValue;
    }, 20);
}

// تهيئة التنقل
function initializeNavigation() {
    // تحديث الرابط النشط
    updateActiveNavLink();
    
    // إضافة تأثير التمرير لشريط التنقل
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 4px 30px rgba(30, 58, 138, 0.2)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = '0 4px 30px rgba(30, 58, 138, 0.15)';
        }
    });
}

// تحديث الرابط النشط
function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    
    window.addEventListener('scroll', function() {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + current) {
                link.classList.add('active');
            }
        });
    });
}

// تهيئة زر العودة للأعلى
function initializeBackToTop() {
    const backToTopBtn = document.getElementById('backToTop');
    
    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
}

// معالجة التمرير
function handleScroll() {
    const backToTopBtn = document.getElementById('backToTop');
    
    if (backToTopBtn) {
        if (window.scrollY > 300) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    }
}

// تهيئة التحريكات
function initializeAnimations() {
    // تحريك العناصر العائمة
    animateFloatingElements();
    
    // تحريك الأيقونات
    animateIcons();
}

// تحريك العناصر العائمة
function animateFloatingElements() {
    const floatingElements = document.querySelectorAll('.floating-element');
    
    floatingElements.forEach((element, index) => {
        element.style.animationDelay = `${index * 0.2}s`;
    });
}

// تحريك الأيقونات
function animateIcons() {
    const icons = document.querySelectorAll('.service-icon i, .stat-icon i, .certificate-icon i');
    
    icons.forEach(icon => {
        icon.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.2) rotate(10deg)';
        });
        
        icon.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1) rotate(0deg)';
        });
    });
}

// عرض النوافذ المنبثقة
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        
        // تحريك النافذة
        setTimeout(() => {
            modal.querySelector('.modal-content').style.transform = 'scale(1)';
            modal.querySelector('.modal-content').style.opacity = '1';
        }, 10);
    }
}

// إغلاق النوافذ المنبثقة
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        const modalContent = modal.querySelector('.modal-content');
        modalContent.style.transform = 'scale(0.8)';
        modalContent.style.opacity = '0';
        
        setTimeout(() => {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }, 300);
    }
}

// عرض نافذة تسجيل الدخول
function showLoginModal() {
    showModal('loginModal');
}

// عرض نافذة فتح الحساب
function showAccountModal() {
    showModal('accountModal');
}

// عرض نافذة البحث
function showSearchModal() {
    showModal('searchModal');
}

// عرض نافذة الخدمات
function showServicesModal() {
    // يمكن إضافة نافذة للخدمات لاحقاً
    alert('سيتم إضافة نافذة الخدمات قريباً');
}

// تبديل اللغة
function toggleLanguage() {
    const languageBtn = document.querySelector('.btn-language');
    if (languageBtn) {
        const currentText = languageBtn.textContent;
        if (currentText === 'English') {
            languageBtn.textContent = 'العربية';
            // هنا يمكن إضافة منطق تغيير اللغة
        } else {
            languageBtn.textContent = 'English';
            // هنا يمكن إضافة منطق تغيير اللغة
        }
    }
}

// معالجة تسجيل الدخول
function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!username || !password) {
        showAlert('يرجى ملء جميع الحقول', 'error');
        return;
    }
    
    // محاكاة تسجيل الدخول
    setTimeout(() => {
        isLoggedIn = true;
        currentUser = {
            username: username,
            role: 'user'
        };
        
        closeModal('loginModal');
        showAlert('تم تسجيل الدخول بنجاح', 'success');
        updateUIAfterLogin();
    }, 1000);
}

// معالجة فتح الحساب
function handleAccountCreation(event) {
    event.preventDefault();
    
    const accountType = document.getElementById('accountType').value;
    const accountName = document.getElementById('accountName').value;
    const accountEmail = document.getElementById('accountEmail').value;
    const accountPhone = document.getElementById('accountPhone').value;
    
    if (!accountType || !accountName || !accountEmail || !accountPhone) {
        showAlert('يرجى ملء جميع الحقول', 'error');
        return;
    }
    
    // محاكاة فتح الحساب
    setTimeout(() => {
        closeModal('accountModal');
        showAlert('تم فتح الحساب بنجاح! سنتواصل معك قريباً', 'success');
    }, 1000);
}

// معالجة البحث
function handleSearch(event) {
    event.preventDefault();
    
    const searchQuery = document.getElementById('searchQuery').value;
    
    if (!searchQuery.trim()) {
        showAlert('يرجى إدخال كلمة البحث', 'error');
        return;
    }
    
    // محاكاة البحث
    setTimeout(() => {
        closeModal('searchModal');
        showAlert(`تم البحث عن: "${searchQuery}"`, 'info');
    }, 500);
}

// معالجة نموذج الاتصال
function handleContact(event) {
    event.preventDefault();
    
    const contactName = document.getElementById('contactName').value;
    const contactEmail = document.getElementById('contactEmail').value;
    const contactSubject = document.getElementById('contactSubject').value;
    const contactMessage = document.getElementById('contactMessage').value;
    
    if (!contactName || !contactEmail || !contactSubject || !contactMessage) {
        showAlert('يرجى ملء جميع الحقول', 'error');
        return;
    }
    
    // محاكاة إرسال الرسالة
    setTimeout(() => {
        event.target.reset();
        showAlert('تم إرسال رسالتك بنجاح! سنرد عليك قريباً', 'success');
    }, 1000);
}

// تحديث واجهة المستخدم بعد تسجيل الدخول
function updateUIAfterLogin() {
    const authButtons = document.querySelector('.nav-actions');
    if (authButtons) {
        authButtons.innerHTML = `
            <button class="btn btn-outline" onclick="showDashboard()">
                <i class="fas fa-user"></i>
                ${currentUser.username}
            </button>
            <button class="btn btn-danger" onclick="logout()">
                <i class="fas fa-sign-out-alt"></i>
                تسجيل خروج
            </button>
        `;
    }
}

// تسجيل الخروج
function logout() {
    isLoggedIn = false;
    currentUser = null;
    
    // إعادة تعيين واجهة المستخدم
    const authButtons = document.querySelector('.nav-actions');
    if (authButtons) {
        authButtons.innerHTML = `
            <button class="btn btn-search" onclick="showSearchModal()">
                <i class="fas fa-search"></i>
            </button>
            <button class="btn btn-login" onclick="showLoginModal()">
                <i class="fas fa-sign-in-alt"></i>
                تسجيل الدخول
            </button>
            <button class="btn btn-language" onclick="toggleLanguage()">
                English
            </button>
        `;
    }
    
    showAlert('تم تسجيل الخروج بنجاح', 'info');
}

// عرض لوحة التحكم
function showDashboard() {
    if (!isLoggedIn) {
        showLoginModal();
        return;
    }
    
    // يمكن إضافة نافذة لوحة التحكم لاحقاً
    alert('سيتم إضافة لوحة التحكم قريباً');
}

// عرض التنبيهات
function showAlert(message, type = 'info') {
    // إزالة التنبيهات السابقة
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());
    
    // إنشاء تنبيه جديد
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `
        <div class="alert-content">
            <i class="fas fa-${getAlertIcon(type)}"></i>
            <span>${message}</span>
        </div>
        <button class="alert-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // إضافة التنبيه للصفحة
    document.body.appendChild(alert);
    
    // إظهار التنبيه
    setTimeout(() => {
        alert.classList.add('show');
    }, 10);
    
    // إخفاء التنبيه تلقائياً
    setTimeout(() => {
        alert.classList.remove('show');
        setTimeout(() => {
            alert.remove();
        }, 300);
    }, 5000);
}

// الحصول على أيقونة التنبيه
function getAlertIcon(type) {
    switch (type) {
        case 'success':
            return 'check-circle';
        case 'error':
            return 'exclamation-circle';
        case 'warning':
            return 'exclamation-triangle';
        default:
            return 'info-circle';
    }
}

// تحميل البيانات
function loadData() {
    // محاكاة تحميل البيانات
    setTimeout(() => {
        console.log('تم تحميل البيانات بنجاح');
    }, 1000);
}

// حفظ البيانات
function saveData() {
    // محاكاة حفظ البيانات
    setTimeout(() => {
        console.log('تم حفظ البيانات بنجاح');
    }, 500);
}

// تصدير البيانات
function exportData() {
    // محاكاة تصدير البيانات
    setTimeout(() => {
        showAlert('تم تصدير البيانات بنجاح', 'success');
    }, 1000);
}

// تحميل البيانات عند تحميل الصفحة
window.addEventListener('load', function() {
    loadData();
});

// حفظ البيانات عند مغادرة الصفحة
window.addEventListener('beforeunload', function() {
    saveData();
});

// إضافة تأثيرات إضافية للعناصر
document.addEventListener('DOMContentLoaded', function() {
    // تأثيرات للأزرار
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px)';
        });
        
        button.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
    
    // تأثيرات للبطاقات
    const cards = document.querySelectorAll('.service-card, .offer-card, .certificate-card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // تأثيرات للروابط
    const links = document.querySelectorAll('.nav-link, .footer-links a');
    links.forEach(link => {
        link.addEventListener('mouseenter', function() {
            this.style.color = 'var(--primary-blue)';
        });
        
        link.addEventListener('mouseleave', function() {
            this.style.color = '';
        });
    });
});

// تحسين الأداء
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// تطبيق debounce على معالجة التمرير
const debouncedHandleScroll = debounce(handleScroll, 10);
window.addEventListener('scroll', debouncedHandleScroll);

// تحسين تحميل الصور
function lazyLoadImages() {
    const images = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// تهيئة تحميل الصور الكسول
document.addEventListener('DOMContentLoaded', lazyLoadImages); 