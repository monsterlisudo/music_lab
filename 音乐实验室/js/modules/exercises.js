/**
 * MusicTheoryLab - 互动练习模块
 * 包含各种乐理练习的逻辑和交互
 */

import { audioEngine, MusicTheory, Metronome } from './audio.js';
import StaffRenderer from './staff.js';

// 练习基类
class Exercise {
    constructor(name, type, difficulty = 'medium') {
        this.name = name;
        this.type = type;
        this.difficulty = difficulty;
        this.isActive = false;
        this.currentQuestion = null;
        this.score = 0;
        this.totalQuestions = 0;
        this.correctAnswers = 0;
        this.startTime = null;
        this.responseTimes = [];
        
        // 事件回调
        this.onQuestionGenerated = null;
        this.onAnswerSubmitted = null;
        this.onExerciseCompleted = null;
        this.onScoreUpdated = null;
    }
    
    /**
     * 开始练习
     */
    start() {
        this.isActive = true;
        this.score = 0;
        this.totalQuestions = 0;
        this.correctAnswers = 0;
        this.responseTimes = [];
        this.generateQuestion();
    }
    
    /**
     * 停止练习
     */
    stop() {
        this.isActive = false;
        if (this.onExerciseCompleted) {
            this.onExerciseCompleted(this.getResults());
        }
    }
    
    /**
     * 生成问题 (子类实现)
     */
    generateQuestion() {
        throw new Error('generateQuestion must be implemented by subclass');
    }
    
    /**
     * 检查答案 (子类实现)
     */
    checkAnswer(answer) {
        throw new Error('checkAnswer must be implemented by subclass');
    }
    
    /**
     * 提交答案
     */
    submitAnswer(answer) {
        if (!this.isActive || !this.currentQuestion) return;
        
        const endTime = Date.now();
        const responseTime = this.startTime ? (endTime - this.startTime) / 1000 : 0;
        this.responseTimes.push(responseTime);
        
        const isCorrect = this.checkAnswer(answer);
        this.totalQuestions++;
        
        if (isCorrect) {
            this.correctAnswers++;
            this.score += 10;
            audioEngine.playSoundEffect('correct');
        } else {
            audioEngine.playSoundEffect('error');
        }
        
        if (this.onAnswerSubmitted) {
            this.onAnswerSubmitted({
                question: this.currentQuestion,
                answer: answer,
                isCorrect: isCorrect,
                responseTime: responseTime,
                correctAnswer: this.getCorrectAnswer()
            });
        }
        
        if (this.onScoreUpdated) {
            this.onScoreUpdated(this.getScoreData());
        }
        
        // 生成下一个问题
        setTimeout(() => {
            if (this.isActive) {
                this.generateQuestion();
            }
        }, 1500);
    }
    
    /**
     * 获取正确答案 (子类实现)
     */
    getCorrectAnswer() {
        throw new Error('getCorrectAnswer must be implemented by subclass');
    }
    
    /**
     * 获取分数数据
     */
    getScoreData() {
        return {
            score: this.score,
            totalQuestions: this.totalQuestions,
            correctAnswers: this.correctAnswers,
            accuracy: this.totalQuestions > 0 ? (this.correctAnswers / this.totalQuestions * 100) : 0,
            averageResponseTime: this.responseTimes.length > 0 ? 
                this.responseTimes.reduce((a, b) => a + b, 0) / this.responseTimes.length : 0
        };
    }
    
    /**
     * 获取练习结果
     */
    getResults() {
        return {
            name: this.name,
            type: this.type,
            difficulty: this.difficulty,
            ...this.getScoreData(),
            responseTimes: this.responseTimes
        };
    }
}

// 音程识别练习
class IntervalExercise extends Exercise {
    constructor(difficulty = 'medium') {
        super('音程识别', 'intervals', difficulty);
        this.possibleIntervals = this.getIntervalsByDifficulty();
        this.rootNotes = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4'];
    }
    
    getIntervalsByDifficulty() {
        switch (this.difficulty) {
            case 'easy':
                return [0, 2, 4, 5, 7, 9, 12]; // 完全一度、大二度、大三度、完全四度、完全五度、大六度、完全八度
            case 'medium':
                return [0, 1, 2, 3, 4, 5, 7, 8, 9, 12]; // 加上小二度、小三度、小六度
            case 'hard':
                return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; // 所有音程
            default:
                return [0, 2, 4, 5, 7, 9, 12];
        }
    }
    
    async generateQuestion() {
        const rootNote = this.rootNotes[Math.floor(Math.random() * this.rootNotes.length)];
        const interval = this.possibleIntervals[Math.floor(Math.random() * this.possibleIntervals.length)];
        
        this.currentQuestion = {
            rootNote: rootNote,
            interval: interval,
            intervalName: audioEngine.getIntervalName(interval)
        };
        
        this.startTime = Date.now();
        
        // 播放音程
        await audioEngine.playInterval(rootNote, interval);
        
        if (this.onQuestionGenerated) {
            this.onQuestionGenerated(this.currentQuestion);
        }
    }
    
    checkAnswer(answer) {
        return answer === this.currentQuestion.interval;
    }
    
    getCorrectAnswer() {
        return this.currentQuestion.interval;
    }
    
    async playQuestion() {
        if (this.currentQuestion) {
            await audioEngine.playInterval(this.currentQuestion.rootNote, this.currentQuestion.interval);
        }
    }
}

// 和弦识别练习
class ChordExercise extends Exercise {
    constructor(difficulty = 'medium') {
        super('和弦识别', 'chords', difficulty);
        this.possibleChords = this.getChordsByDifficulty();
        this.rootNotes = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4'];
    }
    
    getChordsByDifficulty() {
        const baseChords = ['major', 'minor'];
        const mediumChords = ['major', 'minor', 'diminished', 'augmented'];
        const hardChords = ['major', 'minor', 'diminished', 'augmented', 'major7', 'minor7', 'dominant7'];
        
        switch (this.difficulty) {
            case 'easy':
                return baseChords;
            case 'medium':
                return mediumChords;
            case 'hard':
                return hardChords;
            default:
                return mediumChords;
        }
    }
    
    async generateQuestion() {
        const rootNote = this.rootNotes[Math.floor(Math.random() * this.rootNotes.length)];
        const chordType = this.possibleChords[Math.floor(Math.random() * this.possibleChords.length)];
        
        this.currentQuestion = {
            rootNote: rootNote,
            chordType: chordType,
            chordName: this.getChordName(chordType)
        };
        
        this.startTime = Date.now();
        
        // 播放和弦
        await audioEngine.playChord(rootNote, chordType);
        
        if (this.onQuestionGenerated) {
            this.onQuestionGenerated(this.currentQuestion);
        }
    }
    
    getChordName(chordType) {
        const names = {
            'major': '大三和弦',
            'minor': '小三和弦',
            'diminished': '减三和弦',
            'augmented': '增三和弦',
            'major7': '大七和弦',
            'minor7': '小七和弦',
            'dominant7': '属七和弦'
        };
        return names[chordType] || chordType;
    }
    
    checkAnswer(answer) {
        return answer === this.currentQuestion.chordType;
    }
    
    getCorrectAnswer() {
        return this.currentQuestion.chordType;
    }
    
    async playQuestion() {
        if (this.currentQuestion) {
            await audioEngine.playChord(this.currentQuestion.rootNote, this.currentQuestion.chordType);
        }
    }
}

// 调号识别练习
class KeySignatureExercise extends Exercise {
    constructor(difficulty = 'medium') {
        super('调号识别', 'keys', difficulty);
        this.possibleKeys = this.getKeysByDifficulty();
    }
    
    getKeysByDifficulty() {
        const easyKeys = ['C', 'G', 'F', 'Am', 'Em', 'Dm'];
        const mediumKeys = ['C', 'G', 'D', 'A', 'F', 'Bb', 'Am', 'Em', 'Bm', 'Fm'];
        const hardKeys = [
            'C', 'G', 'D', 'A', 'E', 'B', 'F#', 'F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb',
            'Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'Dm', 'Gm', 'Cm', 'Fm', 'Bbm', 'Ebm'
        ];
        
        switch (this.difficulty) {
            case 'easy':
                return easyKeys;
            case 'medium':
                return mediumKeys;
            case 'hard':
                return hardKeys;
            default:
                return mediumKeys;
        }
    }
    
    generateQuestion() {
        const key = this.possibleKeys[Math.floor(Math.random() * this.possibleKeys.length)];
        
        this.currentQuestion = {
            key: key,
            accidentals: audioEngine.getKeySignatureAccidentals(key)
        };
        
        this.startTime = Date.now();
        
        if (this.onQuestionGenerated) {
            this.onQuestionGenerated(this.currentQuestion);
        }
    }
    
    checkAnswer(answer) {
        return answer === this.currentQuestion.key;
    }
    
    getCorrectAnswer() {
        return this.currentQuestion.key;
    }
}

// 节奏模仿练习
class RhythmExercise extends Exercise {
    constructor(difficulty = 'medium') {
        super('节奏模仿', 'rhythm', difficulty);
        this.possiblePatterns = this.getPatternsByDifficulty();
        this.metronome = new Metronome();
        this.userPattern = [];
        this.isRecording = false;
        this.recordingStartTime = null;
    }
    
    getPatternsByDifficulty() {
        // 节奏模式 (1 = 四分音符, 0.5 = 八分音符, 0.25 = 十六分音符)
        const easyPatterns = [
            [1, 1, 1, 1], // 4/4拍
            [1, 0.5, 0.5, 1, 1], // 包含八分音符
            [0.5, 0.5, 1, 0.5, 0.5, 1] // 更多八分音符
        ];
        
        const mediumPatterns = [
            [1, 0.5, 0.25, 0.25, 0.5, 1],
            [0.25, 0.25, 0.5, 0.5, 0.25, 0.25, 1],
            [1, 0.25, 0.25, 0.25, 0.25, 0.5, 0.5]
        ];
        
        const hardPatterns = [
            [0.25, 0.25, 0.25, 0.25, 0.5, 0.25, 0.25, 0.5],
            [1, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25],
            [0.5, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.5, 0.5]
        ];
        
        switch (this.difficulty) {
            case 'easy':
                return easyPatterns;
            case 'medium':
                return mediumPatterns;
            case 'hard':
                return hardPatterns;
            default:
                return mediumPatterns;
        }
    }
    
    async generateQuestion() {
        const pattern = this.possiblePatterns[Math.floor(Math.random() * this.possiblePatterns.length)];
        
        this.currentQuestion = {
            pattern: pattern,
            bpm: 120
        };
        
        this.startTime = Date.now();
        
        if (this.onQuestionGenerated) {
            this.onQuestionGenerated(this.currentQuestion);
        }
    }
    
    async playPattern() {
        if (!this.currentQuestion) return;
        
        const { pattern, bpm } = this.currentQuestion;
        const beatDuration = 60000 / bpm; // 四分音符的时长（毫秒）
        
        // 播放节拍器两小节准备
        this.metronome.setBPM(bpm);
        this.metronome.start();
        
        await new Promise(resolve => setTimeout(resolve, beatDuration * 8)); // 两小节
        
        this.metronome.stop();
        
        // 播放节奏模式
        for (const noteValue of pattern) {
            const duration = beatDuration * noteValue;
            audioEngine.playSoundEffect('metronome', 800, 0.1);
            await new Promise(resolve => setTimeout(resolve, duration));
        }
    }
    
    startRecording() {
        this.userPattern = [];
        this.isRecording = true;
        this.recordingStartTime = Date.now();
        
        this.metronome.setBPM(this.currentQuestion.bpm);
        this.metronome.start();
        
        // 4拍后停止录音
        setTimeout(() => {
            this.stopRecording();
        }, (60000 / this.currentQuestion.bpm) * 4);
    }
    
    recordBeat() {
        if (!this.isRecording) return;
        
        const currentTime = Date.now();
        const timeOffset = (currentTime - this.recordingStartTime) / 1000;
        this.userPattern.push(timeOffset);
        
        audioEngine.playSoundEffect('metronome', 600, 0.1);
    }
    
    stopRecording() {
        this.isRecording = false;
        this.metronome.stop();
        
        // 分析用户输入的节奏
        const accuracy = this.analyzeRhythm();
        this.submitAnswer(accuracy);
    }
    
    analyzeRhythm() {
        const { pattern, bpm } = this.currentQuestion;
        const beatDuration = 60 / bpm; // 秒
        
        // 将模式转换为时间点
        const expectedPattern = [];
        let currentTime = 0;
        
        for (const noteValue of pattern) {
            expectedPattern.push(currentTime);
            currentTime += beatDuration * noteValue;
        }
        
        // 计算准确度
        let correctBeats = 0;
        const tolerance = 0.1; // 100ms容差
        
        for (const expectedTime of expectedPattern) {
            const hasMatchingBeat = this.userPattern.some(userTime => 
                Math.abs(userTime - expectedTime) <= tolerance
            );
            
            if (hasMatchingBeat) {
                correctBeats++;
            }
        }
        
        return correctBeats / expectedPattern.length;
    }
    
    checkAnswer(accuracy) {
        return accuracy >= 0.7; // 70%准确度算正确
    }
    
    getCorrectAnswer() {
        return this.currentQuestion.pattern;
    }
}

// 五线谱训练器
class StaffTrainer extends Exercise {
    constructor(difficulty = 'medium') {
        super('五线谱训练', 'staff', difficulty);
        this.staffRenderer = null;
        this.clef = 'treble';
        this.noteRange = this.getNoteRangeByDifficulty();
        this.currentNote = null;
        this.isPlaying = false;
    }
    
    getNoteRangeByDifficulty() {
        switch (this.difficulty) {
            case 'easy':
                return ['C4', 'D4', 'E4', 'F4', 'G4'];
            case 'medium':
                return ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4'];
            case 'hard':
                return ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];
            default:
                return ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4'];
        }
    }
    
    setStaffRenderer(renderer) {
        this.staffRenderer = renderer;
    }
    
    setClef(clef) {
        this.clef = clef;
        if (this.staffRenderer) {
            this.staffRenderer.drawStaff(clef);
        }
    }
    
    setNoteRange(range) {
        // 根据范围字符串解析音符范围
        const [startNote, endNote] = range.split('-');
        const startMidi = MusicTheory.getMidiNumber(startNote);
        const endMidi = MusicTheory.getMidiNumber(endNote);
        
        this.noteRange = [];
        for (let midi = startMidi; midi <= endMidi; midi++) {
            this.noteRange.push(MusicTheory.getNoteFromMidi(midi));
        }
    }
    
    generateQuestion() {
        // 清除之前的音符
        if (this.staffRenderer) {
            this.staffRenderer.clearStaff();
            this.staffRenderer.drawStaff(this.clef);
        }
        
        // 选择随机音符
        this.currentNote = this.noteRange[Math.floor(Math.random() * this.noteRange.length)];
        
        this.currentQuestion = {
            note: this.currentNote,
            clef: this.clef
        };
        
        this.startTime = Date.now();
        
        // 在五线谱上显示音符
        if (this.staffRenderer) {
            this.staffRenderer.drawNote(this.currentNote, 200);
        }
        
        if (this.onQuestionGenerated) {
            this.onQuestionGenerated(this.currentQuestion);
        }
    }
    
    checkAnswer(answer) {
        return answer.toUpperCase() === this.currentNote.toUpperCase();
    }
    
    getCorrectAnswer() {
        return this.currentNote;
    }
    
    async playCurrentNote() {
        if (this.currentNote) {
            await audioEngine.playNote(this.currentNote, 1.0);
        }
    }
    
    showHint() {
        // 在钢琴键盘上高亮正确答案
        if (window.pianoKeyboard) {
            window.pianoKeyboard.highlightKey(this.currentNote);
        }
    }
}

// 练习管理器
export class ExerciseManager {
    constructor() {
        this.exercises = new Map();
        this.currentExercise = null;
        this.exerciseData = new Map();
        
        this.initExercises();
    }
    
    initExercises() {
        this.exercises.set('intervals', new IntervalExercise());
        this.exercises.set('chords', new ChordExercise());
        this.exercises.set('keys', new KeySignatureExercise());
        this.exercises.set('rhythm', new RhythmExercise());
        this.exercises.set('staff', new StaffTrainer());
    }
    
    startExercise(type, difficulty = 'medium') {
        const exercise = this.exercises.get(type);
        if (!exercise) {
            console.error(`Exercise type ${type} not found`);
            return;
        }
        
        this.currentExercise = exercise;
        exercise.difficulty = difficulty;
        
        // 设置事件回调
        exercise.onQuestionGenerated = (question) => {
            this.onQuestionGenerated(question);
        };
        
        exercise.onAnswerSubmitted = (result) => {
            this.onAnswerSubmitted(result);
        };
        
        exercise.onScoreUpdated = (scoreData) => {
            this.onScoreUpdated(scoreData);
        };
        
        exercise.start();
    }
    
    stopExercise() {
        if (this.currentExercise) {
            this.currentExercise.stop();
            this.currentExercise = null;
        }
    }
    
    submitAnswer(answer) {
        if (this.currentExercise) {
            this.currentExercise.submitAnswer(answer);
        }
    }
    
    // 事件处理函数 (子类可重写)
    onQuestionGenerated(question) {
        console.log('Question generated:', question);
    }
    
    onAnswerSubmitted(result) {
        console.log('Answer submitted:', result);
    }
    
    onScoreUpdated(scoreData) {
        console.log('Score updated:', scoreData);
    }
    
    // 特定练习的方法
    async playCurrentQuestion() {
        if (this.currentExercise && this.currentExercise.playQuestion) {
            await this.currentExercise.playQuestion();
        }
    }
    
    showHint() {
        if (this.currentExercise && this.currentExercise.showHint) {
            this.currentExercise.showHint();
        }
    }
    
    getCurrentExercise() {
        return this.currentExercise;
    }
    
    getExerciseData(type) {
        return this.exerciseData.get(type);
    }
    
    updateExerciseData(type, data) {
        this.exerciseData.set(type, data);
    }
}

export {
    Exercise,
    IntervalExercise,
    ChordExercise,
    KeySignatureExercise,
    RhythmExercise,
    StaffTrainer,
    ExerciseManager
};