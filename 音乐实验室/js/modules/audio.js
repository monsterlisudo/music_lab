/**
 * MusicTheoryLab - 音频处理模块
 * 使用 Web Audio API 生成和处理所有音频内容
 */

class AudioEngine {
    constructor() {
        this.audioContext = null;
        this.masterGain = null;
        this.metronomeGain = null;
        this.isInitialized = false;
        this.currentInstrument = 'triangle';
        this.volume = 0.7;
        this.metronomeVolume = 0.5;
        this.metronomeInterval = null;
        this.isPlaying = false;
        
        // 音符频率映射表 (A4 = 440Hz)
        this.noteFrequencies = {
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
            'Ab6': 1661.22, 'A6': 1760.00, 'A#6': 1864.66, 'Bb6': 1864.66, 'B6': 1975.53
        };
        
        // 音程映射 (半音数 -> 音程名称)
        this.intervalNames = {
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
        };
        
        // 和弦映射
        this.chordStructures = {
            'major': [0, 4, 7],           // 大三和弦
            'minor': [0, 3, 7],           // 小三和弦
            'diminished': [0, 3, 6],      // 减三和弦
            'augmented': [0, 4, 8],       // 增三和弦
            'major7': [0, 4, 7, 11],      // 大七和弦
            'minor7': [0, 3, 7, 10],      // 小七和弦
            'dominant7': [0, 4, 7, 10],   // 属七和弦
            'halfDiminished7': [0, 3, 6, 10] // 半减七和弦
        };
        
        this.init();
    }
    
    /**
     * 初始化音频上下文
     */
    async init() {
        try {
            // 创建音频上下文
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // 创建主音量控制
            this.masterGain = this.audioContext.createGain();
            this.masterGain.gain.value = this.volume;
            this.masterGain.connect(this.audioContext.destination);
            
            // 创建节拍器音量控制
            this.metronomeGain = this.audioContext.createGain();
            this.metronomeGain.gain.value = this.metronomeVolume;
            this.metronomeGain.connect(this.masterGain);
            
            this.isInitialized = true;
            console.log('Audio engine initialized successfully');
        } catch (error) {
            console.error('Failed to initialize audio engine:', error);
        }
    }
    
    /**
     * 确保音频上下文处于运行状态
     */
    async ensureAudioContext() {
        if (!this.isInitialized) {
            await this.init();
        }
        
        if (this.audioContext.state === 'suspended') {
            await this.audioContext.resume();
        }
    }
    
    /**
     * 设置音量
     */
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        if (this.masterGain) {
            this.masterGain.gain.setValueAtTime(this.volume, this.audioContext.currentTime);
        }
    }
    
    /**
     * 设置节拍器音量
     */
    setMetronomeVolume(volume) {
        this.metronomeVolume = Math.max(0, Math.min(1, volume));
        if (this.metronomeGain) {
            this.metronomeGain.gain.setValueAtTime(this.metronomeVolume, this.audioContext.currentTime);
        }
    }
    
    /**
     * 设置乐器音色
     */
    setInstrument(instrument) {
        this.currentInstrument = instrument;
    }
    
    /**
     * 生成音频波形
     */
    createOscillator(frequency, duration = 1.0, type = null) {
        if (!this.isInitialized) return null;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        // 设置波形类型
        oscillator.type = type || this.currentInstrument;
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
        
        // 设置音量包络 (ADSR)
        const attackTime = 0.01;
        const decayTime = 0.1;
        const sustainLevel = 0.7;
        const releaseTime = 0.3;
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(1, this.audioContext.currentTime + attackTime);
        gainNode.gain.linearRampToValueAtTime(sustainLevel, this.audioContext.currentTime + attackTime + decayTime);
        gainNode.gain.setValueAtTime(sustainLevel, this.audioContext.currentTime + duration - releaseTime);
        gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + duration);
        
        // 连接音频节点
        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        return { oscillator, gainNode, duration };
    }
    
    /**
     * 播放单个音符
     */
    async playNote(note, duration = 1.0, instrument = null) {
        await this.ensureAudioContext();
        
        const frequency = this.noteFrequencies[note];
        if (!frequency) {
            console.warn(`Note ${note} not found in frequency table`);
            return;
        }
        
        const audioData = this.createOscillator(frequency, duration, instrument);
        if (!audioData) return;
        
        const { oscillator, duration: playDuration } = audioData;
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + playDuration);
        
        return new Promise(resolve => {
            setTimeout(resolve, playDuration * 1000);
        });
    }
    
    /**
     * 播放和弦
     */
    async playChord(rootNote, chordType, duration = 1.5) {
        await this.ensureAudioContext();
        
        const structure = this.chordStructures[chordType];
        if (!structure) {
            console.warn(`Chord type ${chordType} not found`);
            return;
        }
        
        const rootFreq = this.noteFrequencies[rootNote];
        if (!rootFreq) {
            console.warn(`Root note ${rootNote} not found`);
            return;
        }
        
        // 播放和弦的所有音符
        const promises = structure.map(interval => {
            const freq = rootFreq * Math.pow(2, interval / 12);
            return this.playFrequency(freq, duration);
        });
        
        await Promise.all(promises);
    }
    
    /**
     * 播放指定频率
     */
    async playFrequency(frequency, duration = 1.0) {
        if (!this.isInitialized) return;
        
        const audioData = this.createOscillator(frequency, duration);
        if (!audioData) return;
        
        const { oscillator, duration: playDuration } = audioData;
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + playDuration);
        
        return new Promise(resolve => {
            setTimeout(resolve, playDuration * 1000);
        });
    }
    
    /**
     * 播放音程
     */
    async playInterval(rootNote, interval, duration = 1.5) {
        await this.ensureAudioContext();
        
        const rootFreq = this.noteFrequencies[rootNote];
        if (!rootFreq) {
            console.warn(`Root note ${rootNote} not found`);
            return;
        }
        
        // 计算第二个音符的频率
        const secondFreq = rootFreq * Math.pow(2, interval / 12);
        
        // 依次播放两个音符
        await this.playFrequency(rootFreq, duration * 0.6);
        await new Promise(resolve => setTimeout(resolve, 100));
        await this.playFrequency(secondFreq, duration * 0.6);
    }
    
    /**
     * 播放音阶
     */
    async playScale(rootNote, scaleType = 'major', duration = 0.3) {
        await this.ensureAudioContext();
        
        let intervals;
        switch (scaleType) {
            case 'major':
                intervals = [0, 2, 4, 5, 7, 9, 11, 12];
                break;
            case 'minor':
                intervals = [0, 2, 3, 5, 7, 8, 10, 12];
                break;
            case 'harmonic-minor':
                intervals = [0, 2, 3, 5, 7, 8, 11, 12];
                break;
            case 'melodic-minor':
                intervals = [0, 2, 3, 5, 7, 9, 11, 12];
                break;
            default:
                intervals = [0, 2, 4, 5, 7, 9, 11, 12];
        }
        
        const rootFreq = this.noteFrequencies[rootNote];
        if (!rootFreq) {
            console.warn(`Root note ${rootNote} not found`);
            return;
        }
        
        // 依次播放音阶的每个音符
        for (const interval of intervals) {
            const freq = rootFreq * Math.pow(2, interval / 12);
            await this.playFrequency(freq, duration);
            await new Promise(resolve => setTimeout(resolve, duration * 200));
        }
    }
    
    /**
     * 播放音效
     */
    async playSoundEffect(type = 'correct', frequency = 800, duration = 0.3) {
        await this.ensureAudioContext();
        
        let freq1, freq2;
        
        switch (type) {
            case 'correct':
                freq1 = 800;
                freq2 = 1000;
                break;
            case 'error':
                freq1 = 300;
                freq2 = 200;
                break;
            case 'success':
                freq1 = 600;
                freq2 = 900;
                break;
            default:
                freq1 = frequency;
                freq2 = frequency * 1.2;
        }
        
        // 播放音效序列
        await this.playFrequency(freq1, duration * 0.3);
        await new Promise(resolve => setTimeout(resolve, 50));
        await this.playFrequency(freq2, duration * 0.3);
        
        if (type === 'success') {
            await new Promise(resolve => setTimeout(resolve, 50));
            await this.playFrequency(freq1 * 1.5, duration * 0.4);
        }
    }
    
    /**
     * 启动节拍器
     */
    startMetronome(bpm = 120, timeSignature = 4) {
        if (this.metronomeInterval) {
            this.stopMetronome();
        }
        
        const intervalMs = 60000 / bpm;
        let beatCount = 0;
        
        this.metronomeInterval = setInterval(() => {
            const isStrongBeat = beatCount % timeSignature === 0;
            this.playMetronomeClick(isStrongBeat);
            beatCount++;
        }, intervalMs);
        
        this.isPlaying = true;
    }
    
    /**
     * 停止节拍器
     */
    stopMetronome() {
        if (this.metronomeInterval) {
            clearInterval(this.metronomeInterval);
            this.metronomeInterval = null;
        }
        this.isPlaying = false;
    }
    
    /**
     * 播放节拍器点击声
     */
    async playMetronomeClick(isStrongBeat = false) {
        if (!this.isInitialized) return;
        
        const frequency = isStrongBeat ? 800 : 600;
        const duration = 0.1;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.5, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
        
        oscillator.connect(gainNode);
        gainNode.connect(this.metronomeGain);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }
    
    /**
     * 获取音符频率
     */
    getNoteFrequency(note) {
        return this.noteFrequencies[note] || null;
    }
    
    /**
     * 获取音程名称
     */
    getIntervalName(semitones) {
        return this.intervalNames[semitones] || '未知音程';
    }
    
    /**
     * 获取和弦结构
     */
    getChordStructure(chordType) {
        return this.chordStructures[chordType] || null;
    }
    
    /**
     * 分析音频频率（用于可视化）
     */
    createAnalyzer() {
        if (!this.isInitialized) return null;
        
        const analyzer = this.audioContext.createAnalyser();
        analyzer.fftSize = 256;
        analyzer.connect(this.masterGain);
        
        return analyzer;
    }
    
    /**
     * 获取音频上下文时间
     */
    getCurrentTime() {
        return this.audioContext ? this.audioContext.currentTime : 0;
    }
    
    /**
     * 销毁音频引擎
     */
    destroy() {
        this.stopMetronome();
        
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
        
        this.isInitialized = false;
    }
}

// 导出音频引擎实例
export const audioEngine = new AudioEngine();

// 音乐理论工具函数
export const MusicTheory = {
    /**
     * 获取音符的 MIDI 编号
     */
    getMidiNumber(note) {
        const noteMap = {
            'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3,
            'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8,
            'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11
        };
        
        const match = note.match(/^([A-G][#b]?)(\d+)$/);
        if (!match) return null;
        
        const [, noteName, octave] = match;
        const noteValue = noteMap[noteName];
        const octaveValue = parseInt(octave);
        
        return noteValue + (octaveValue + 1) * 12;
    },
    
    /**
     * 从 MIDI 编号获取音符
     */
    getNoteFromMidi(midiNumber) {
        const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        const octave = Math.floor(midiNumber / 12) - 1;
        const noteIndex = midiNumber % 12;
        return noteNames[noteIndex] + octave;
    },
    
    /**
     * 计算两个音符之间的音程
     */
    calculateInterval(note1, note2) {
        const midi1 = this.getMidiNumber(note1);
        const midi2 = this.getMidiNumber(note2);
        
        if (midi1 === null || midi2 === null) return null;
        
        return Math.abs(midi2 - midi1);
    },
    
    /**
     * 获取调号的升降号数量
     */
    getKeySignatureAccidentals(key) {
        const keySignatures = {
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
        };
        
        return keySignatures[key] || 0;
    },
    
    /**
     * 获取调性的音阶
     */
    getScaleNotes(root, scaleType = 'major') {
        const intervals = {
            'major': [0, 2, 4, 5, 7, 9, 11],
            'minor': [0, 2, 3, 5, 7, 8, 10],
            'harmonic-minor': [0, 2, 3, 5, 7, 8, 11],
            'melodic-minor': [0, 2, 3, 5, 7, 9, 11]
        };
        
        const intervalList = intervals[scaleType] || intervals.major;
        const rootMidi = this.getMidiNumber(root);
        
        if (rootMidi === null) return [];
        
        return intervalList.map(interval => this.getNoteFromMidi(rootMidi + interval));
    }
};

// 节拍器类
export class Metronome {
    constructor(bpm = 120, timeSignature = 4) {
        this.bpm = bpm;
        this.timeSignature = timeSignature;
        this.isPlaying = false;
        this.currentBeat = 0;
        this.callback = null;
    }
    
    setBPM(bpm) {
        this.bpm = Math.max(40, Math.min(200, bpm));
        if (this.isPlaying) {
            this.stop();
            this.start();
        }
    }
    
    setTimeSignature(timeSignature) {
        this.timeSignature = timeSignature;
        this.currentBeat = 0;
    }
    
    setCallback(callback) {
        this.callback = callback;
    }
    
    start() {
        if (this.isPlaying) return;
        
        this.isPlaying = true;
        this.currentBeat = 0;
        const intervalMs = 60000 / this.bpm;
        
        this.intervalId = setInterval(() => {
            const isStrongBeat = this.currentBeat % this.timeSignature === 0;
            
            // 播放节拍器声音
            audioEngine.playMetronomeClick(isStrongBeat);
            
            // 执行回调函数
            if (this.callback) {
                this.callback(this.currentBeat, isStrongBeat);
            }
            
            this.currentBeat++;
        }, intervalMs);
    }
    
    stop() {
        if (!this.isPlaying) return;
        
        this.isPlaying = false;
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        this.currentBeat = 0;
    }
    
    toggle() {
        if (this.isPlaying) {
            this.stop();
        } else {
            this.start();
        }
    }
}

export default AudioEngine;