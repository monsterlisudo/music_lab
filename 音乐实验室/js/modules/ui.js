/**
 * MusicTheoryLab - UI 模块
 * 处理界面交互、动画效果和用户界面逻辑
 */

import { audioEngine } from './audio.js';
import StaffRenderer from './staff.js';

// 虚拟钢琴键盘类
class PianoKeyboard {
    constructor(container, options = {}) {
        this.container = container;
        this.options = {
            startOctave: 3,
            endOctave: 5,
            keyWidth: 40,
            keyHeight: 120,
            blackKeyWidth: 25,
            blackKeyHeight: 80,
            onKeyPress: null,
            onKeyRelease: null,
            ...options
        };
        
        this.keys = new Map();
        this.pressedKeys = new Set();
        this.activeNotes = new Map();
        
        this.init();
    }
    
    init() {
        this.createKeyboard();
        this.setupEventListeners();
    }
    
    createKeyboard() {
        const keyboard = document.createElement('div');
        keyboard.className = 'piano-keyboard-container';
        
        const keysContainer = document.createElement('div');
        keysContainer.className = 'piano-keys-container';
        
        // 创建白键
        const whiteKeys = this.createWhiteKeys();
        whiteKeys.forEach(key => keysContainer.appendChild(key));
        
        // 创建黑键
        const blackKeys = this.createBlackKeys();
        blackKeys.forEach(key => keysContainer.appendChild(key));
        
        keyboard.appendChild(keysContainer);
        this.container.appendChild(keyboard);
        
        this.keysContainer = keysContainer;
    }
    
    createWhiteKeys() {
        const whiteNotes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
        const keys = [];
        let position = 0;
        
        for (let octave = this.options.startOctave; octave <= this.options.endOctave; octave++) {
            whiteNotes.forEach(note => {
                const noteName = note + octave;
                const key = this.createKey(noteName, 'white', position);
                keys.push(key);
                this.keys.set(noteName, key);
                position += this.options.keyWidth;
            });
        }
        
        return keys;
    }
    
    createBlackKeys() {
        const blackNotes = ['C#', 'D#', 'F#', 'G#', 'A#'];
        const blackKeyPositions = [1, 2, 4, 5, 6]; // 相对位置
        const keys = [];
        
        for (let octave = this.options.startOctave; octave <= this.options.endOctave; octave++) {
            blackNotes.forEach((note, index) => {
                const noteName = note + octave;
                const position = (octave - this.options.startOctave) * 7 * this.options.keyWidth + 
                                blackKeyPositions[index] * this.options.keyWidth - this.options.blackKeyWidth / 2;
                
                const key = this.createKey(noteName, 'black', position);
                keys.push(key);
                this.keys.set(noteName, key);
            });
        }
        
        return keys;
    }
    
    createKey(noteName, type, position) {
        const key = document.createElement('button');
        key.className = `piano-key ${type}`;
        key.dataset.note = noteName;
        
        const keyWidth = type === 'white' ? this.options.keyWidth : this.options.blackKeyWidth;
        const keyHeight = type === 'white' ? this.options.keyHeight : this.options.blackKeyHeight;
        
        key.style.width = keyWidth + 'px';
        key.style.height = keyHeight + 'px';
        key.style.left = position + 'px';
        
        // 添加音符标签
        if (type === 'white') {
            const label = document.createElement('span');
            label.className = 'key-label';
            label.textContent = noteName;
            key.appendChild(label);
        }
        
        return key;
    }
    
    setupEventListeners() {
        this.keys.forEach((key, noteName) => {
            // 鼠标事件
            key.addEventListener('mousedown', (e) => {
                e.preventDefault();
                this.pressKey(noteName);
            });
            
            key.addEventListener('mouseup', (e) => {
                e.preventDefault();
                this.releaseKey(noteName);
            });
            
            key.addEventListener('mouseleave', (e) => {
                e.preventDefault();
                this.releaseKey(noteName);
            });
            
            // 触摸事件
            key.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.pressKey(noteName);
            });
            
            key.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.releaseKey(noteName);
            });
        });
        
        // 键盘事件
        this.setupKeyboardEvents();
    }
    
    setupKeyboardEvents() {
        const keyMap = {
            'KeyA': 'C4', 'KeyW': 'C#4', 'KeyS': 'D4', 'KeyE': 'D#4', 'KeyD': 'E4',
            'KeyF': 'F4', 'KeyT': 'F#4', 'KeyG': 'G4', 'KeyY': 'G#4', 'KeyH': 'A4',
            'KeyU': 'A#4', 'KeyJ': 'B4', 'KeyK': 'C5', 'KeyO': 'C#5', 'KeyL': 'D5'
        };
        
        document.addEventListener('keydown', (e) => {
            if (e.repeat) return;
            
            const note = keyMap[e.code];
            if (note && this.keys.has(note)) {
                this.pressKey(note);
            }
        });
        
        document.addEventListener('keyup', (e) => {
            const note = keyMap[e.code];
            if (note && this.keys.has(note)) {
                this.releaseKey(note);
            }
        });
    }
    
    pressKey(noteName) {
        if (this.pressedKeys.has(noteName)) return;
        
        this.pressedKeys.add(noteName);
        const key = this.keys.get(noteName);
        
        if (key) {
            key.classList.add('pressed');
            
            // 播放音符
            audioEngine.playNote(noteName, 0.5);
            
            if (this.options.onKeyPress) {
                this.options.onKeyPress(noteName);
            }
        }
    }
    
    releaseKey(noteName) {
        if (!this.pressedKeys.has(noteName)) return;
        
        this.pressedKeys.delete(noteName);
        const key = this.keys.get(noteName);
        
        if (key) {
            key.classList.remove('pressed');
            
            if (this.options.onKeyRelease) {
                this.options.onKeyRelease(noteName);
            }
        }
    }
    
    highlightKey(noteName, color = '#00ffc8') {
        const key = this.keys.get(noteName);
        if (key) {
            key.style.backgroundColor = color;
            key.style.boxShadow = `0 0 10px ${color}`;
        }
    }
    
    unhighlightKey(noteName) {
        const key = this.keys.get(noteName);
        if (key) {
            key.style.backgroundColor = '';
            key.style.boxShadow = '';
        }
    }
    
    highlightScale(rootNote, scaleType = 'major') {
        const scaleNotes = MusicTheory.getScaleNotes(rootNote, scaleType);
        scaleNotes.forEach(note => {
            this.highlightKey(note, '#00b894');
        });
    }
    
    clearHighlights() {
        this.keys.forEach((key, noteName) => {
            this.unhighlightKey(noteName);
        });
    }
    
    getPressedKeys() {
        return Array.from(this.pressedKeys);
    }
}

// 模态框管理器
class ModalManager {
    constructor() {
        this.overlay = document.getElementById('modal-overlay');
        this.title = document.getElementById('modal-title');
        this.body = document.getElementById('modal-body');
        this.isOpen = false;
        
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // 点击背景关闭模态框
        this.overlay.addEventListener('click', (e) => {
            if (e.target === this.overlay) {
                this.close();
            }
        });
        
        // ESC键关闭模态框
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.close();
            }
        });
    }
    
    open(title, content, options = {}) {
        this.title.textContent = title;
        this.body.innerHTML = '';
        
        if (typeof content === 'string') {
            this.body.innerHTML = content;
        } else if (content instanceof HTMLElement) {
            this.body.appendChild(content);
        }
        
        this.overlay.classList.remove('hidden');
        this.isOpen = true;
        
        // 添加动画
        if (typeof anime !== 'undefined') {
            anime({
                targets: this.overlay.querySelector('.modal-content'),
                opacity: [0, 1],
                scale: [0.8, 1],
                duration: 300,
                easing: 'easeOutBack'
            });
        }
        
        // 聚焦到模态框
        const focusableElement = this.body.querySelector('button, input, select, textarea, [tabindex]');
        if (focusableElement) {
            focusableElement.focus();
        }
    }
    
    close() {
        if (!this.isOpen) return;
        
        if (typeof anime !== 'undefined') {
            anime({
                targets: this.overlay.querySelector('.modal-content'),
                opacity: [1, 0],
                scale: [1, 0.8],
                duration: 200,
                easing: 'easeInBack',
                complete: () => {
                    this.overlay.classList.add('hidden');
                    this.isOpen = false;
                }
            });
        } else {
            this.overlay.classList.add('hidden');
            this.isOpen = false;
        }
    }
    
    showMessage(title, message, type = 'info') {
        const content = document.createElement('div');
        content.className = `message message-${type}`;
        
        const icon = document.createElement('div');
        icon.className = 'message-icon';
        icon.textContent = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
        
        const text = document.createElement('div');
        text.className = 'message-text';
        text.textContent = message;
        
        content.appendChild(icon);
        content.appendChild(text);
        
        this.open(title, content, {
            showCloseButton: true,
            showConfirmButton: false
        });
    }
}

// 通知系统
class NotificationSystem {
    constructor() {
        this.container = this.createContainer();
        this.notifications = [];
    }
    
    createContainer() {
        const container = document.createElement('div');
        container.id = 'notification-container';
        container.className = 'notification-container';
        document.body.appendChild(container);
        return container;
    }
    
    show(message, type = 'info', duration = 3000) {
        const notification = this.createNotification(message, type);
        this.container.appendChild(notification);
        this.notifications.push(notification);
        
        // 显示动画
        if (typeof anime !== 'undefined') {
            anime({
                targets: notification,
                translateX: [300, 0],
                opacity: [0, 1],
                duration: 300,
                easing: 'easeOutBack'
            });
        }
        
        // 自动消失
        setTimeout(() => {
            this.hide(notification);
        }, duration);
        
        return notification;
    }
    
    createNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        
        const icon = document.createElement('div');
        icon.className = 'notification-icon';
        icon.textContent = this.getIcon(type);
        
        const content = document.createElement('div');
        content.className = 'notification-content';
        content.textContent = message;
        
        const closeBtn = document.createElement('button');
        closeBtn.className = 'notification-close';
        closeBtn.innerHTML = '&times;';
        closeBtn.onclick = () => this.hide(notification);
        
        notification.appendChild(icon);
        notification.appendChild(content);
        notification.appendChild(closeBtn);
        
        return notification;
    }
    
    getIcon(type) {
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };
        return icons[type] || icons.info;
    }
    
    hide(notification) {
        if (typeof anime !== 'undefined') {
            anime({
                targets: notification,
                translateX: [0, 300],
                opacity: [1, 0],
                duration: 200,
                easing: 'easeInBack',
                complete: () => {
                    notification.remove();
                    this.notifications = this.notifications.filter(n => n !== notification);
                }
            });
        } else {
            notification.remove();
            this.notifications = this.notifications.filter(n => n !== notification);
        }
    }
    
    success(message, duration) {
        return this.show(message, 'success', duration);
    }
    
    error(message, duration) {
        return this.show(message, 'error', duration);
    }
    
    warning(message, duration) {
        return this.show(message, 'warning', duration);
    }
    
    info(message, duration) {
        return this.show(message, 'info', duration);
    }
}

// 进度条组件
class ProgressBar {
    constructor(container, options = {}) {
        this.container = container;
        this.options = {
            showPercentage: true,
            animated: true,
            color: '#00ffc8',
            height: 8,
            ...options
        };
        
        this.value = 0;
        this.max = 100;
        
        this.init();
    }
    
    init() {
        this.element = document.createElement('div');
        this.element.className = 'progress-bar-container';
        
        this.bar = document.createElement('div');
        this.bar.className = 'progress-bar-fill';
        
        this.label = document.createElement('div');
        this.label.className = 'progress-bar-label';
        
        this.element.appendChild(this.bar);
        this.element.appendChild(this.label);
        this.container.appendChild(this.element);
        
        this.updateStyles();
    }
    
    updateStyles() {
        this.element.style.height = this.options.height + 'px';
        this.element.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
        this.element.style.borderRadius = (this.options.height / 2) + 'px';
        this.element.style.overflow = 'hidden';
        
        this.bar.style.height = '100%';
        this.bar.style.backgroundColor = this.options.color;
        this.bar.style.borderRadius = (this.options.height / 2) + 'px';
        this.bar.style.transition = this.options.animated ? 'width 0.3s ease' : 'none';
        
        if (this.options.showPercentage) {
            this.label.style.display = 'block';
            this.label.style.textAlign = 'center';
            this.label.style.fontSize = '12px';
            this.label.style.fontWeight = 'bold';
            this.label.style.color = '#ffffff';
            this.label.style.position = 'absolute';
            this.label.style.top = '50%';
            this.label.style.left = '50%';
            this.label.style.transform = 'translate(-50%, -50%)';
        } else {
            this.label.style.display = 'none';
        }
    }
    
    setValue(value, max = null) {
        if (max !== null) {
            this.max = max;
        }
        
        this.value = Math.max(0, Math.min(value, this.max));
        
        const percentage = (this.value / this.max) * 100;
        
        this.bar.style.width = percentage + '%';
        
        if (this.options.showPercentage) {
            this.label.textContent = Math.round(percentage) + '%';
        }
        
        return this;
    }
    
    increment(amount = 1) {
        return this.setValue(this.value + amount);
    }
    
    reset() {
        return this.setValue(0);
    }
}

// 图表组件
class Chart {
    constructor(container, options = {}) {
        this.container = container;
        this.options = {
            type: 'line',
            width: 400,
            height: 200,
            data: [],
            colors: ['#00ffc8', '#6c5ce7', '#fd79a8'],
            ...options
        };
        
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.init();
    }
    
    init() {
        this.canvas.width = this.options.width;
        this.canvas.height = this.options.height;
        this.canvas.style.maxWidth = '100%';
        this.canvas.style.height = 'auto';
        
        this.container.appendChild(this.canvas);
        
        this.render();
    }
    
    setData(data) {
        this.options.data = data;
        this.render();
    }
    
    render() {
        const { width, height, data, type } = this.options;
        
        // 清空画布
        this.ctx.clearRect(0, 0, width, height);
        
        if (data.length === 0) return;
        
        switch (type) {
            case 'line':
                this.renderLineChart();
                break;
            case 'bar':
                this.renderBarChart();
                break;
            case 'radar':
                this.renderRadarChart();
                break;
        }
    }
    
    renderLineChart() {
        const { width, height, data } = this.options;
        
        if (data.length < 2) return;
        
        const padding = 40;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;
        
        // 计算数据范围
        const maxValue = Math.max(...data.map(d => d.value));
        const minValue = Math.min(...data.map(d => d.value));
        const valueRange = maxValue - minValue || 1;
        
        // 绘制网格
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;
        
        for (let i = 0; i <= 5; i++) {
            const y = padding + (i / 5) * chartHeight;
            this.ctx.beginPath();
            this.ctx.moveTo(padding, y);
            this.ctx.lineTo(width - padding, y);
            this.ctx.stroke();
        }
        
        // 绘制数据线
        this.ctx.strokeStyle = this.options.colors[0];
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        
        data.forEach((point, index) => {
            const x = padding + (index / (data.length - 1)) * chartWidth;
            const y = height - padding - ((point.value - minValue) / valueRange) * chartHeight;
            
            if (index === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        });
        
        this.ctx.stroke();
        
        // 绘制数据点
        this.ctx.fillStyle = this.options.colors[0];
        data.forEach((point, index) => {
            const x = padding + (index / (data.length - 1)) * chartWidth;
            const y = height - padding - ((point.value - minValue) / valueRange) * chartHeight;
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, 3, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }
    
    renderBarChart() {
        const { width, height, data } = this.options;
        
        if (data.length === 0) return;
        
        const padding = 40;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;
        
        const maxValue = Math.max(...data.map(d => d.value));
        const barWidth = chartWidth / data.length * 0.8;
        const barSpacing = chartWidth / data.length * 0.2;
        
        data.forEach((point, index) => {
            const barHeight = (point.value / maxValue) * chartHeight;
            const x = padding + index * (barWidth + barSpacing) + barSpacing / 2;
            const y = height - padding - barHeight;
            
            this.ctx.fillStyle = this.options.colors[index % this.options.colors.length];
            this.ctx.fillRect(x, y, barWidth, barHeight);
        });
    }
    
    renderRadarChart() {
        const { width, height, data } = this.options;
        
        if (data.length === 0) return;
        
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) / 2 - 40;
        
        const angleStep = (Math.PI * 2) / data.length;
        const maxValue = Math.max(...data.map(d => d.value));
        
        // 绘制网格
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        this.ctx.lineWidth = 1;
        
        for (let i = 1; i <= 5; i++) {
            this.ctx.beginPath();
            for (let j = 0; j < data.length; j++) {
                const angle = j * angleStep - Math.PI / 2;
                const x = centerX + Math.cos(angle) * (radius * i / 5);
                const y = centerY + Math.sin(angle) * (radius * i / 5);
                
                if (j === 0) {
                    this.ctx.moveTo(x, y);
                } else {
                    this.ctx.lineTo(x, y);
                }
            }
            this.ctx.closePath();
            this.ctx.stroke();
        }
        
        // 绘制数据区域
        this.ctx.fillStyle = this.options.colors[0] + '40';
        this.ctx.strokeStyle = this.options.colors[0];
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        
        data.forEach((point, index) => {
            const angle = index * angleStep - Math.PI / 2;
            const value = (point.value / maxValue) * radius;
            const x = centerX + Math.cos(angle) * value;
            const y = centerY + Math.sin(angle) * value;
            
            if (index === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        });
        
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.stroke();
    }
}

// 主题管理器
class ThemeManager {
    constructor() {
        this.currentTheme = this.getStoredTheme() || 'dark';
        this.init();
    }
    
    init() {
        this.applyTheme(this.currentTheme);
        this.setupThemeToggle();
    }
    
    getStoredTheme() {
        return localStorage.getItem('musictheory-theme');
    }
    
    setStoredTheme(theme) {
        localStorage.setItem('musictheory-theme', theme);
    }
    
    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        this.currentTheme = theme;
        this.setStoredTheme(theme);
        
        // 更新主题切换按钮
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.textContent = theme === 'dark' ? '🌙' : '☀️';
        }
    }
    
    setupThemeToggle() {
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                this.toggleTheme();
            });
        }
        
        // 监听系统主题变化
        if (window.matchMedia) {
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            mediaQuery.addEventListener('change', (e) => {
                if (this.getStoredTheme() === 'auto') {
                    this.applyTheme(e.matches ? 'dark' : 'light');
                }
            });
        }
    }
    
    toggleTheme() {
        const themes = ['dark', 'light'];
        const currentIndex = themes.indexOf(this.currentTheme);
        const nextTheme = themes[(currentIndex + 1) % themes.length];
        this.applyTheme(nextTheme);
    }
    
    getCurrentTheme() {
        return this.currentTheme;
    }
}

// 工具函数
export const UIUtils = {
    /**
     * 格式化时间
     */
    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    },
    
    /**
     * 格式化百分比
     */
    formatPercentage(value, decimals = 1) {
        return (value * 100).toFixed(decimals) + '%';
    },
    
    /**
     * 防抖函数
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    /**
     * 节流函数
     */
    throttle(func, limit) {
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
    },
    
    /**
     * 创建元素
     */
    createElement(tag, className, attributes = {}) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        
        Object.entries(attributes).forEach(([key, value]) => {
            element.setAttribute(key, value);
        });
        
        return element;
    },
    
    /**
     * 显示加载动画
     */
    showLoading(container) {
        const loader = this.createElement('div', 'loading-spinner');
        loader.innerHTML = `
            <div class="spinner"></div>
            <div class="loading-text">加载中...</div>
        `;
        container.appendChild(loader);
        return loader;
    },
    
    /**
     * 隐藏加载动画
     */
    hideLoading(loader) {
        if (loader && loader.parentNode) {
            loader.parentNode.removeChild(loader);
        }
    },
    
    /**
     * 复制到剪贴板
     */
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            console.error('Failed to copy text: ', err);
            return false;
        }
    },
    
    /**
     * 下载文件
     */
    downloadFile(content, filename, contentType = 'text/plain') {
        const blob = new Blob([content], { type: contentType });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
    }
};

// 导出实例
export const modalManager = new ModalManager();
export const notificationSystem = new NotificationSystem();
export const themeManager = new ThemeManager();

export {
    PianoKeyboard,
    ModalManager,
    NotificationSystem,
    ProgressBar,
    Chart,
    ThemeManager
};