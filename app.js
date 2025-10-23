// 主页 JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // 核心功能优先加载
    loadPlayers();
    loadSettings();
    initNavigation();
    
    // 动画和交互功能延迟加载
    requestAnimationFrame(() => {
        initScrollAnimations();
        initParticles();
        initHeroAnimations();
        initScrollProgress();
        initBackToTop();
        initKeyboardNavigation();
    });
});

// 性能优化：防抖函数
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

// 性能优化：节流函数
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}


// 初始化滚动进度条
function initScrollProgress() {
    const progressBar = document.getElementById('scroll-progress');
    
    // 使用节流优化滚动事件
    const updateProgress = throttle(function() {
        const scrollTop = window.pageYOffset;
        const docHeight = document.body.scrollHeight - window.innerHeight;
        const scrollPercent = (scrollTop / docHeight) * 100;
        
        if (progressBar) {
            progressBar.style.width = scrollPercent + '%';
        }
    }, 16); // 约60fps
    
    window.addEventListener('scroll', updateProgress);
}

// 初始化回到顶部按钮
function initBackToTop() {
    const backToTopBtn = document.getElementById('back-to-top');
    
    if (backToTopBtn) {
        // 监听滚动事件
        window.addEventListener('scroll', function() {
            if (window.pageYOffset > 300) {
                backToTopBtn.classList.add('visible');
            } else {
                backToTopBtn.classList.remove('visible');
            }
        });
        
        // 点击回到顶部
        backToTopBtn.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
}

// 初始化键盘导航
function initKeyboardNavigation() {
    document.addEventListener('keydown', function(e) {
        // ESC键回到顶部
        if (e.key === 'Escape') {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        }
        
        // 数字键快速导航
        if (e.key >= '1' && e.key <= '3') {
            const sections = ['#home', '#players', '#contact'];
            const targetSection = sections[parseInt(e.key) - 1];
            const targetElement = document.querySelector(targetSection);
            
            if (targetElement) {
                const offset = 80;
                const targetPosition = targetElement.offsetTop - offset;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        }
        
        // 空格键暂停/恢复动画
        if (e.key === ' ') {
            e.preventDefault();
            toggleAnimations();
        }
    });
}

// 切换动画播放/暂停
function toggleAnimations() {
    const style = document.createElement('style');
    style.id = 'animation-toggle';
    
    if (document.getElementById('animation-toggle')) {
        document.getElementById('animation-toggle').remove();
    } else {
        style.textContent = `
            *, *::before, *::after {
                animation-play-state: paused !important;
            }
        `;
        document.head.appendChild(style);
    }
}



// 初始化导航栏
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item:not(.nav-admin)');
    const navbar = document.querySelector('.navbar');
    
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const targetId = href.substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    // 移除所有 active 类
                    navItems.forEach(nav => nav.classList.remove('active'));
                    // 添加 active 到当前项
                    this.classList.add('active');
                    
                    // 平滑滚动
                    const offset = 80; // 导航栏高度
                    const targetPosition = targetElement.offsetTop - offset;
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
    
    // 滚动时更新导航栏激活状态和样式（使用节流优化）
    const updateNavbar = throttle(function() {
        let current = '';
        const sections = document.querySelectorAll('section[id]');
        
        // 添加滚动后的样式
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= (sectionTop - 150)) {
                current = section.getAttribute('id');
            }
        });
        
        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href') === '#' + current) {
                item.classList.add('active');
            }
        });
    }, 16);
    
    window.addEventListener('scroll', updateNavbar);
}

// 初始化滚动动画
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // 观察所有玩家卡片
    setTimeout(() => {
        const cards = document.querySelectorAll('.player-card');
        cards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            card.style.transition = `all 0.5s ease ${index * 0.1}s`;
            observer.observe(card);
        });
    }, 100);
}

// 加载陪玩师数据
function loadPlayers() {
    const players = getPlayers();
    const playersGrid = document.getElementById('playersGrid');
    
    if (!playersGrid) return;
    
    if (players.length === 0) {
        playersGrid.innerHTML = `
            <div class="empty-state">
                <p>✨ 暂无陪玩师信息</p>
                <p style="margin-top: 20px; font-size: 0.9em;">请前往管理后台添加陪玩师</p>
            </div>
        `;
        return;
    }
    
    playersGrid.innerHTML = players.map(player => `
        <div class="player-card" data-player-id="${player.id}">
            <!-- 照片轮播区域 -->
            <div class="player-photos">
                <div class="photo-main">
                    <img src="${player.image || 'https://via.placeholder.com/350x320?text=陪玩师'}" 
                         alt="${player.name}" 
                         class="player-image"
                         onerror="this.src='https://via.placeholder.com/350x320?text=陪玩师'">
                    <div class="photo-overlay">
                        <div class="photo-count">${(player.photos || []).length + 1} 张照片</div>
                        <button class="photo-gallery-btn" onclick="openPhotoGallery('${player.id}')">
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                <path d="M2 6C2 4.89543 2.89543 4 4 4H16C17.1046 4 18 4.89543 18 6V14C18 15.1046 17.1046 16 16 16H4C2.89543 16 2 15.1046 2 14V6Z" stroke="currentColor" stroke-width="2"/>
                                <path d="M6 8C6.55228 8 7 7.55228 7 7C7 6.44772 6.55228 6 6 6C5.44772 6 5 6.44772 5 7C5 7.55228 5.44772 8 6 8Z" stroke="currentColor" stroke-width="2"/>
                                <path d="M2 12L6 8L10 12L14 8L18 12" stroke="currentColor" stroke-width="2"/>
                            </svg>
                            查看照片
                        </button>
                    </div>
                </div>
                
                <!-- 评分和价格标签 -->
                <div class="player-badges">
                    ${player.rating ? `<div class="rating-badge">⭐ ${player.rating}</div>` : ''}
                    ${player.price ? `<div class="price-badge">${player.price}</div>` : ''}
                    ${player.orders ? `<div class="orders-badge">${player.orders}单</div>` : ''}
                </div>
            </div>
            
            <div class="player-info">
                <div class="player-header">
                    <h3 class="player-name">${player.name}</h3>
                    <div class="player-status online">在线</div>
                </div>
                
                <!-- 专长标签 -->
                ${player.specialty && player.specialty.length > 0 ? `
                <div class="specialty-tags">
                    ${player.specialty.map(specialty => `<span class="specialty-tag">${specialty}</span>`).join('')}
                </div>
                ` : ''}
                
                <div class="info-item">
                    <span class="info-label">🎮 可接端游</span>
                    <div class="games-list">
                        ${player.games.map(game => `<span class="tag">${game}</span>`).join('')}
                    </div>
                </div>
                
                <div class="info-item">
                    <span class="info-label">⏰ 可接时间</span>
                    <div class="info-content">${player.time}</div>
                </div>
                
                <div class="info-item">
                    <span class="info-label">💬 自我介绍</span>
                    <div class="info-content">${player.intro}</div>
                </div>
                
                <div class="info-item">
                    <span class="info-label">✨ 偶遇可接业务</span>
                    <div class="services-list">
                        ${player.services.map(service => `<span class="tag">${service}</span>`).join('')}
                    </div>
                </div>
                
                <!-- 行动按钮 -->
                <div class="player-actions">
                    <button class="action-btn primary" onclick="contactPlayer('${player.id}')">
                        <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                            <path d="M2 3H6C7.10457 3 8 3.89543 8 5V15C8 16.1046 7.10457 17 6 17H2C0.895431 17 0 16.1046 0 15V5C0 3.89543 0.895431 3 2 3Z" stroke="currentColor" stroke-width="2"/>
                            <path d="M8 7H18C19.1046 7 20 7.89543 20 9V19C20 20.1046 19.1046 21 18 21H8V7Z" stroke="currentColor" stroke-width="2"/>
                        </svg>
                        立即预约
                    </button>
                    <button class="action-btn secondary" onclick="openPhotoGallery('${player.id}')">
                        <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                            <path d="M2 6C2 4.89543 2.89543 4 4 4H16C17.1046 4 18 4.89543 18 6V14C18 15.1046 17.1046 16 16 16H4C2.89543 16 2 15.1046 2 14V6Z" stroke="currentColor" stroke-width="2"/>
                            <path d="M6 8C6.55228 8 7 7.55228 7 7C7 6.44772 6.55228 6 6 6C5.44772 6 5 6.44772 5 7C5 7.55228 5.44772 8 6 8Z" stroke="currentColor" stroke-width="2"/>
                        </svg>
                        查看照片
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    
    // 重新初始化滚动动画
    initScrollAnimations();
}

// 加载设置（二维码）
function loadSettings() {
    const settings = getSettings();
    const qrCodeImg = document.querySelector('.qr-code');
    
    if (qrCodeImg && settings.qrCodeUrl) {
        qrCodeImg.src = settings.qrCodeUrl;
        qrCodeImg.onerror = function() {
            this.src = 'https://via.placeholder.com/220x220?text=QR+Code';
        };
    }
}

// 从本地存储获取陪玩师数据
function getPlayers() {
    const players = localStorage.getItem('players');
    return players ? JSON.parse(players) : [];
}

// 从本地存储获取设置
function getSettings() {
    const settings = localStorage.getItem('settings');
    return settings ? JSON.parse(settings) : { qrCodeUrl: '' };
}

// 打开照片画廊
function openPhotoGallery(playerId) {
    const players = getPlayers();
    const player = players.find(p => p.id === playerId);
    
    if (!player) return;
    
    const photos = [player.image, ...(player.photos || [])].filter(url => url);
    
    if (photos.length === 0) {
        alert('暂无照片');
        return;
    }
    
    // 创建画廊模态框
    const gallery = document.createElement('div');
    gallery.className = 'photo-gallery-modal';
    gallery.innerHTML = `
        <div class="gallery-overlay" onclick="closePhotoGallery()"></div>
        <div class="gallery-content">
            <div class="gallery-header">
                <h3>${player.name} 的照片</h3>
                <button class="gallery-close" onclick="closePhotoGallery()">×</button>
            </div>
            <div class="gallery-main">
                <img id="gallery-main-image" src="${photos[0]}" alt="${player.name}">
                <button class="gallery-nav prev" onclick="prevPhoto()">‹</button>
                <button class="gallery-nav next" onclick="nextPhoto()">›</button>
            </div>
            <div class="gallery-thumbnails">
                ${photos.map((photo, index) => `
                    <img src="${photo}" alt="照片 ${index + 1}" 
                         class="thumbnail ${index === 0 ? 'active' : ''}" 
                         onclick="showPhoto(${index})">
                `).join('')}
            </div>
        </div>
    `;
    
    document.body.appendChild(gallery);
    document.body.style.overflow = 'hidden';
    
    // 存储当前画廊状态
    window.currentGallery = {
        photos: photos,
        currentIndex: 0,
        playerName: player.name
    };
}

// 关闭照片画廊
function closePhotoGallery() {
    const gallery = document.querySelector('.photo-gallery-modal');
    if (gallery) {
        gallery.remove();
        document.body.style.overflow = '';
        window.currentGallery = null;
    }
}

// 显示指定照片
function showPhoto(index) {
    if (!window.currentGallery) return;
    
    const mainImage = document.getElementById('gallery-main-image');
    const thumbnails = document.querySelectorAll('.thumbnail');
    
    if (mainImage && window.currentGallery.photos[index]) {
        mainImage.src = window.currentGallery.photos[index];
        window.currentGallery.currentIndex = index;
        
        // 更新缩略图状态
        thumbnails.forEach((thumb, i) => {
            thumb.classList.toggle('active', i === index);
        });
    }
}

// 上一张照片
function prevPhoto() {
    if (!window.currentGallery) return;
    
    const prevIndex = window.currentGallery.currentIndex > 0 
        ? window.currentGallery.currentIndex - 1 
        : window.currentGallery.photos.length - 1;
    
    showPhoto(prevIndex);
}

// 下一张照片
function nextPhoto() {
    if (!window.currentGallery) return;
    
    const nextIndex = window.currentGallery.currentIndex < window.currentGallery.photos.length - 1 
        ? window.currentGallery.currentIndex + 1 
        : 0;
    
    showPhoto(nextIndex);
}

// 联系陪玩师
function contactPlayer(playerId) {
    const players = getPlayers();
    const player = players.find(p => p.id === playerId);
    
    if (!player) return;
    
    // 创建联系模态框
    const contactModal = document.createElement('div');
    contactModal.className = 'contact-modal';
    contactModal.innerHTML = `
        <div class="modal-overlay" onclick="closeContactModal()"></div>
        <div class="modal-content">
            <div class="modal-header">
                <h3>联系 ${player.name}</h3>
                <button class="modal-close" onclick="closeContactModal()">×</button>
            </div>
            <div class="modal-body">
                <div class="player-summary">
                    <img src="${player.image}" alt="${player.name}" class="player-avatar">
                    <div class="summary-info">
                        <h4>${player.name}</h4>
                        <p>${player.price || '价格面议'}</p>
                        <p>⭐ ${player.rating || '暂无评分'}</p>
                    </div>
                </div>
                <div class="contact-methods">
                    <h4>联系方式</h4>
                    <p>请扫描下方二维码添加好友，备注"${player.name}陪玩"</p>
                    <div class="qr-code-container">
                        <img src="${getSettings().qrCodeUrl || 'https://via.placeholder.com/200x200?text=QR+Code'}" 
                             alt="联系二维码" class="contact-qr">
                    </div>
                    <div class="contact-tips">
                        <h5>💡 预约小贴士</h5>
                        <ul>
                            <li>添加好友时请备注"${player.name}陪玩"</li>
                            <li>说明您想玩的游戏和时间</li>
                            <li>确认价格和服务内容</li>
                            <li>提前预约，确保时间安排</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(contactModal);
    document.body.style.overflow = 'hidden';
}

// 关闭联系模态框
function closeContactModal() {
    const modal = document.querySelector('.contact-modal');
    if (modal) {
        modal.remove();
        document.body.style.overflow = '';
    }
}

// 键盘事件处理
document.addEventListener('keydown', function(e) {
    if (window.currentGallery) {
        if (e.key === 'Escape') {
            closePhotoGallery();
        } else if (e.key === 'ArrowLeft') {
            prevPhoto();
        } else if (e.key === 'ArrowRight') {
            nextPhoto();
        }
    }
});

// 初始化粒子效果
function initParticles() {
    const container = document.getElementById('particles-container');
    if (!container) return;
    
    // 创建20个粒子
    for (let i = 0; i < 20; i++) {
        createParticle(container, i);
    }
}

function createParticle(container, index) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    
    // 随机位置
    const startX = Math.random() * 100;
    particle.style.left = startX + '%';
    particle.style.bottom = '0';
    
    // 随机延迟
    const delay = Math.random() * 6;
    particle.style.animationDelay = delay + 's';
    
    // 随机颜色（更多色彩）
    const colors = ['#00ffff', '#ff00ff', '#ffff00', '#00ff00', '#ff6600'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    particle.style.background = color;
    particle.style.boxShadow = `0 0 20px ${color}, 0 0 40px ${color}`;
    
    // 随机大小
    const size = 3 + Math.random() * 5;
    particle.style.width = size + 'px';
    particle.style.height = size + 'px';
    
    container.appendChild(particle);
    
    // 粒子完成动画后重新创建
    particle.addEventListener('animationiteration', function() {
        particle.style.left = Math.random() * 100 + '%';
        const newColor = colors[Math.floor(Math.random() * colors.length)];
        particle.style.background = newColor;
        particle.style.boxShadow = `0 0 20px ${newColor}, 0 0 40px ${newColor}`;
    });
}

// 初始化Hero区域动画
function initHeroAnimations() {
    const heroSection = document.querySelector('.hero-section');
    if (!heroSection) return;
    
    // 鼠标移动视差效果（使用节流优化）
    const handleMouseMove = throttle(function(e) {
        const cards = document.querySelectorAll('.floating-card');
        const circles = document.querySelectorAll('.light-circle');
        
        const mouseX = e.clientX / window.innerWidth;
        const mouseY = e.clientY / window.innerHeight;
        
        cards.forEach((card, index) => {
            const speed = (index + 1) * 20;
            const x = (mouseX - 0.5) * speed;
            const y = (mouseY - 0.5) * speed;
            
            card.style.transform = `translate(${x}px, ${y}px)`;
        });
        
        circles.forEach((circle, index) => {
            const speed = (index + 1) * 10;
            const x = (mouseX - 0.5) * speed;
            const y = (mouseY - 0.5) * speed;
            
            circle.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
        });
    }, 16);
    
    heroSection.addEventListener('mousemove', handleMouseMove);
    
    // 滚动时按钮跳动提示
    const heroBtn = document.querySelector('.hero-btn');
    if (heroBtn) {
        let scrollTimeout;
        // 使用节流优化滚动事件
        const handleScroll = throttle(function() {
            clearTimeout(scrollTimeout);
            if (window.scrollY < 100) {
                scrollTimeout = setTimeout(() => {
                    heroBtn.style.animation = 'bounce 0.5s ease';
                    setTimeout(() => {
                        heroBtn.style.animation = '';
                    }, 500);
                }, 3000);
            }
        }, 100);
        
        window.addEventListener('scroll', handleScroll);
    }
}

// 按钮跳动动画
const style = document.createElement('style');
style.textContent = `
    @keyframes bounce {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-10px); }
    }
`;
document.head.appendChild(style);

