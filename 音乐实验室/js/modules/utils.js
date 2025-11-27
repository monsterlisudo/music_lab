/**
 * MusicTheoryLab - 工具模块
 * 包含通用函数、常量和辅助工具
 */

// 音乐理论常量
export const MusicConstants = {
    // 音符频率 (A4 = 440Hz)
    NOTE_FREQUENCIES: {
        'C0': 16.35, 'C#0': 17.32, 'Db0': 17.32, 'D0': 18.35, 'D#0': 19.45, 'Eb0': 19.45,
        'E0': 20.60, 'F0': 21.83, 'F#0': 23.12, 'Gb0': 23.12, 'G0': 24.50, 'G#0': 25.96,
        'Ab0': 25.96, 'A0': 27.50, 'A#0': 29.14, 'Bb0': 29.14, 'B0': 30.87,
        'C1': 32.70, 'C#1': 34.65, 'Db1': 34.65, 'D1': 36.71, 'D#1': 38.89, 'Eb1': 38.89,
        'E1': 41.20, 'F1': 43.65, 'F#1': 46.25, 'Gb1': 46.25, 'G1': 49.00, 'G#1': 51.91,
        'Ab1': 51.91, 'A1': 55.00, 'A#1': 58.27, 'Bb1': 58.27, 'B1': 61.74,
        'C2': 65.41, 'C#2': 69.30, 'Db2': 69.30, 'D2': 73.42, 'D#2': 77.78, 'Eb2': 77.78,
        'E2': 82.41, 'F2': 87.31, 'F#2': 92.50, 'Gb2': 92.50, 'G2': 98.00, 'G#2': 103.83,
        'Ab2': 103.83, 'A2': 110.00, 'A#2': 116.54, 'Bb2': 116.54, 'B2': 123.47,
        'C3': 130.81, 'C#3': 138.59, 'Db3': 138.59, 'D3': 146.83, 'D#3': 155.56, 'Eb3': 155.56,
        'E3': 164.81, 'F3': 174.61, 'F#3': 185.00, 'Gb3': 185.00, 'G3': 196.00, 'G#3': 207.65,
        'Ab3': 207.65, 'A3': 220.00, 'A#3': 233.08, 'Bb3': 233.08, 'B3': 246.94,
        'C4': 261.63, 'C#4': 277.18, 'Db4': 277.18, 'D4': 293.66, 'D#4': 311.13, 'Eb4': 311.13,
        'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'Gb4': 369.99, 'G4': 392.00, 'G#4': 415.30,
        'Ab4': 415.30, 'A4': 440.00, 'A#4': 466.16, 'Bb4': 466.16, 'B4': 493.88,
        'C5': 523.25, 'C#5': 554.37, 'Db5': 554.37, 'D5': 587.33, 'D#5': 622.25, 'Eb5': 622.25,
        'E5': 659.25, 'F5': 698.46, 'F#5': 739.99, 'Gb5': 739.99, 'G5': 783.99, 'G#5': 830.61,
        'Ab5': 830.61, 'A5': 880.00, 'A#5': 932.33, 'Bb5': 932.33, 'B5': 987.77,
        'C6': 1046.50, 'C#6': 1108.73, 'Db6': 1108.73, 'D6': 1174.66, 'D#6': 1244.51, 'Eb6': 1244.51,
        'E6': 1318.51, 'F6': 1396.91, 'F#6': 1479.98, 'Gb6': 1479.98, 'G6': 1567.98, 'G#6': 1661.22,
        'Ab6': 1661.22, 'A6': 1760.00, 'A#6': 1864.66, 'Bb6': 1864.66, 'B6': 1975.53,
        'C7': 2093.00, 'C#7': 2217.46, 'Db7': 2217.46, 'D7': 2349.32, 'D#7': 2489.02, 'Eb7': 2489.02,
        'E7': 2637.02, 'F7': 2793.83, 'F#7': 2959.96, 'Gb7': 2959.96, 'G7': 3135.96, 'G#7': 3322.44,
        'Ab7': 3322.44, 'A7': 3520.00, 'A#7': 3729.31, 'Bb7': 3729.31, 'B7': 3951.07,
        'C8': 4186.01
    },
    
    // 音程名称映射
    INTERVAL_NAMES: {
        0: '完全一度',
        1: '小二度',
        2: '大二度',
        3: '小三度',
        4: '大三度',
        5: '完全四度',
        6: '增四度/减五度',
        7: '完全五度',
        8: '小六度',
        9: '大六度',
        10: '小七度',
        11: '大七度',
        12: '完全八度'
    },
    
    // 和弦结构
    CHORD_STRUCTURES: {
        'major': [0, 4, 7],           // 大三和弦
        'minor': [0, 3, 7],           // 小三和弦
        'diminished': [0, 3, 6],      // 减三和弦
        'augmented': [0, 4, 8],       // 增三和弦
        'major7': [0, 4, 7, 11],      // 大七和弦
        'minor7': [0, 3, 7, 10],      // 小七和弦
        'dominant7': [0, 4, 7, 10],   // 属七和弦
        'halfDiminished7': [0, 3, 6, 10] // 半减七和弦
    },
    
    // 和弦名称
    CHORD_NAMES: {
        'major': '大三和弦',
        'minor': '小三和弦',
        'diminished': '减三和弦',
        'augmented': '增三和弦',
        'major7': '大七和弦',
        'minor7': '小七和弦',
        'dominant7': '属七和弦'
    },
    
    // 调号映射
    KEY_SIGNATURES: {
        'C': 0, 'Am': 0,
        'G': 1, 'Em': 1,
        'D': 2, 'Bm': 2,
        'A': 3, 'F#m': 3,
        'E': 4, 'C#m': 4,
        'B': 5, 'G#m': 5,
        'F#': 6, 'D#m': 6,
        'F': -1, 'Dm': -1,
        'Bb': -2, 'Gm': -2,
        'Eb': -3, 'Cm': -3,
        'Ab': -4, 'Fm': -4,
        'Db': -5, 'Bbm': -5,
        'Gb': -6, 'Ebm': -6
    },
    
    // 音阶间隔
    SCALE_INTERVALS: {
        'major': [0, 2, 4, 5, 7, 9, 11, 12],        // 大调音阶
        'minor': [0, 2, 3, 5, 7, 8, 10, 12],         // 自然小调
        'harmonic-minor': [0, 2, 3, 5, 7, 8, 11, 12], // 和声小调
        'melodic-minor': [0, 2, 3, 5, 7, 9, 11, 12]   // 旋律小调
    },
    
    // 音符名称映射 (用于MIDI转换)
    NOTE_NAMES: ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'],
    
    // 难度等级配置
    DIFFICULTY_LEVELS: {
        'easy': {
            intervals: [0, 2, 4, 5, 7, 9, 12],
            chords: ['major', 'minor'],
            keys: ['C', 'G', 'F', 'Am', 'Em', 'Dm'],
            noteRange: ['C4', 'D4', 'E4', 'F4', 'G4']
        },
        'medium': {
            intervals: [0, 1, 2, 3, 4, 5, 7, 8, 9, 12],
            chords: ['major', 'minor', 'diminished', 'augmented'],
            keys: ['C', 'G', 'D', 'A', 'F', 'Bb', 'Am', 'Em', 'Bm', 'Fm'],
            noteRange: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4']
        },
        'hard': {
            intervals: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
            chords: ['major', 'minor', 'diminished', 'augmented', 'major7', 'minor7', 'dominant7'],
            keys: ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb'],
            noteRange: ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5']
        }
    }
};

// 工具函数类
export class Utils {
    /**
     * 生成唯一ID
     */
    static generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
    
    /**
     * 随机选择数组元素
     */
    static randomChoice(array) {
        return array[Math.floor(Math.random() * array.length)];
    }
    
    /**
     * 打乱数组
     */
    static shuffle(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
    
    /**
     * 限制数值范围
     */
    static clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }
    
    /**
     * 线性插值
     */
    static lerp(start, end, factor) {
        return start + (end - start) * factor;
    }
    
    /**
     * 格式化时间
     */
    static formatTime(milliseconds) {
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        
        if (hours > 0) {
            return `${hours}h ${minutes % 60}m`;
        } else if (minutes > 0) {
            return `${minutes}m ${seconds % 60}s`;
        } else {
            return `${seconds}s`;
        }
    }
    
    /**
     * 格式化日期
     */
    static formatDate(date) {
        return new Intl.DateTimeFormat('zh-CN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    }
    
    /**
     * 深拷贝对象
     */
    static deepClone(obj) {
        if (obj === null || typeof obj !== 'object') return obj;
        if (obj instanceof Date) return new Date(obj.getTime());
        if (obj instanceof Array) return obj.map(item => this.deepClone(item));
        if (typeof obj === 'object') {
            const clonedObj = {};
            for (const key in obj) {
                if (obj.hasOwnProperty(key)) {
                    clonedObj[key] = this.deepClone(obj[key]);
                }
            }
            return clonedObj;
        }
    }
    
    /**
     * 对象合并
     */
    static merge(target, source) {
        const result = this.deepClone(target);
        for (const key in source) {
            if (source.hasOwnProperty(key)) {
                if (typeof source[key] === 'object' && source[key] !== null && !Array.isArray(source[key])) {
                    result[key] = this.merge(result[key] || {}, source[key]);
                } else {
                    result[key] = source[key];
                }
            }
        }
        return result;
    }
    
    /**
     * 计算平均值
     */
    static average(array) {
        if (array.length === 0) return 0;
        return array.reduce((sum, value) => sum + value, 0) / array.length;
    }
    
    /**
     * 计算标准差
     */
    static standardDeviation(array) {
        if (array.length === 0) return 0;
        const avg = this.average(array);
        const variance = array.reduce((sum, value) => sum + Math.pow(value - avg, 2), 0) / array.length;
        return Math.sqrt(variance);
    }
    
    /**
     * 防抖函数
     */
    static debounce(func, wait, immediate = false) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                timeout = null;
                if (!immediate) func.apply(this, args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func.apply(this, args);
        };
    }
    
    /**
     * 节流函数
     */
    static throttle(func, limit) {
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
    
    /**
     * 事件发射器
     */
    static createEventEmitter() {
        const events = {};
        
        return {
            on(event, callback) {
                if (!events[event]) events[event] = [];
                events[event].push(callback);
            },
            
            off(event, callback) {
                if (!events[event]) return;
                events[event] = events[event].filter(cb => cb !== callback);
            },
            
            emit(event, ...args) {
                if (!events[event]) return;
                events[event].forEach(callback => callback(...args));
            }
        };
    }
    
    /**
     * 本地存储封装
     */
    static createStorage(keyPrefix = 'musictheory_') {
        return {
            set(key, value) {
                try {
                    localStorage.setItem(keyPrefix + key, JSON.stringify(value));
                    return true;
                } catch (error) {
                    console.error('Storage set error:', error);
                    return false;
                }
            },
            
            get(key, defaultValue = null) {
                try {
                    const item = localStorage.getItem(keyPrefix + key);
                    return item ? JSON.parse(item) : defaultValue;
                } catch (error) {
                    console.error('Storage get error:', error);
                    return defaultValue;
                }
            },
            
            remove(key) {
                try {
                    localStorage.removeItem(keyPrefix + key);
                    return true;
                } catch (error) {
                    console.error('Storage remove error:', error);
                    return false;
                }
            },
            
            clear() {
                try {
                    Object.keys(localStorage).forEach(key => {
                        if (key.startsWith(keyPrefix)) {
                            localStorage.removeItem(key);
                        }
                    });
                    return true;
                } catch (error) {
                    console.error('Storage clear error:', error);
                    return false;
                }
            }
        };
    }
    
    /**
     * 性能监控
     */
    static createPerformanceMonitor() {
        const marks = new Map();
        
        return {
            mark(name) {
                marks.set(name, performance.now());
            },
            
            measure(name, startMark, endMark) {
                const start = marks.get(startMark);
                const end = marks.get(endMark);
                
                if (start !== undefined && end !== undefined) {
                    console.log(`${name}: ${(end - start).toFixed(2)}ms`);
                    return end - start;
                }
                
                return null;
            },
            
            clear() {
                marks.clear();
            }
        };
    }
}

// 数学工具函数
export class MathUtils {
    /**
     * 计算两点之间的距离
     */
    static distance(x1, y1, x2, y2) {
        return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    }
    
    /**
     * 角度转弧度
     */
    static degToRad(degrees) {
        return degrees * (Math.PI / 180);
    }
    
    /**
     * 弧度转角度
     */
    static radToDeg(radians) {
        return radians * (180 / Math.PI);
    }
    
    /**
     * 随机数生成
     */
    static random(min, max) {
        return Math.random() * (max - min) + min;
    }
    
    /**
     * 随机整数生成
     */
    static randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
    
    /**
     * 高斯分布随机数
     */
    static gaussianRandom(mean = 0, stdev = 1) {
        let u = 0, v = 0;
        while(u === 0) u = Math.random();
        while(v === 0) v = Math.random();
        
        const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
        return z * stdev + mean;
    }
    
    /**
     * 线性映射
     */
    static map(value, start1, stop1, start2, stop2) {
        return start2 + (stop2 - start2) * ((value - start1) / (stop1 - start1));
    }
    
    /**
     * 约束数值到指定范围
     */
    static constrain(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }
}

// 颜色工具函数
export class ColorUtils {
    /**
     * 生成随机颜色
     */
    static randomColor() {
        const hue = Utils.randomInt(0, 360);
        const saturation = Utils.randomInt(40, 80);
        const lightness = Utils.randomInt(40, 60);
        
        return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    }
    
    /**
     * 颜色亮度计算
     */
    static getBrightness(color) {
        const rgb = this.hexToRgb(color);
        return (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
    }
    
    /**
     * HEX转RGB
     */
    static hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }
    
    /**
     * RGB转HEX
     */
    static rgbToHex(r, g, b) {
        return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    }
    
    /**
     * 颜色插值
     */
    static interpolateColor(color1, color2, factor) {
        const rgb1 = this.hexToRgb(color1);
        const rgb2 = this.hexToRgb(color2);
        
        const r = Math.round(Utils.lerp(rgb1.r, rgb2.r, factor));
        const g = Math.round(Utils.lerp(rgb1.g, rgb2.g, factor));
        const b = Math.round(Utils.lerp(rgb1.b, rgb2.b, factor));
        
        return this.rgbToHex(r, g, b);
    }
}

// 验证工具
export class ValidationUtils {
    /**
     * 验证音符名称
     */
    static isValidNote(note) {
        const notePattern = /^[A-G][#b]?\d+$/;
        return notePattern.test(note);
    }
    
    /**
     * 验证MIDI编号
     */
    static isValidMidiNumber(midi) {
        return Number.isInteger(midi) && midi >= 0 && midi <= 127;
    }
    
    /**
     * 验证频率
     */
    static isValidFrequency(frequency) {
        return typeof frequency === 'number' && frequency > 0 && frequency < 20000;
    }
    
    /**
     * 验证BPM
     */
    static isValidBPM(bpm) {
        return Number.isInteger(bpm) && bpm >= 40 && bpm <= 200;
    }
    
    /**
     * 验证电子邮件
     */
    static isValidEmail(email) {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailPattern.test(email);
    }
    
    /**
     * 验证URL
     */
    static isValidURL(url) {
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    }
}

// 导出默认对象
export default {
    MusicConstants,
    Utils,
    MathUtils,
    ColorUtils,
    ValidationUtils
};