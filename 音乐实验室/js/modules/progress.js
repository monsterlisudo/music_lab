/**
 * MusicTheoryLab - 进度追踪模块
 * 处理学习进度统计、成就系统和数据持久化
 */

// 进度追踪器类
class ProgressTracker {
    constructor() {
        this.data = this.loadFromStorage();
        this.achievements = new AchievementSystem();
        this.init();
    }
    
    init() {
        // 初始化数据结构
        if (!this.data.sessions) this.data.sessions = [];
        if (!this.data.exercises) this.data.exercises = {};
        if (!this.data.achievements) this.data.achievements = [];
        if (!this.data.settings) this.data.settings = {};
        if (!this.data.statistics) this.data.statistics = {
            totalSessions: 0,
            totalTime: 0,
            totalQuestions: 0,
            correctAnswers: 0,
            averageAccuracy: 0,
            streaks: {
                current: 0,
                best: 0
            }
        };
        
        this.updateGlobalStatistics();
    }
    
    /**
     * 开始新的学习会话
     */
    startSession(exerciseType, difficulty = 'medium') {
        const session = {
            id: this.generateId(),
            startTime: Date.now(),
            exerciseType: exerciseType,
            difficulty: difficulty,
            questions: [],
            endTime: null,
            duration: 0,
            accuracy: 0
        };
        
        this.currentSession = session;
        return session;
    }
    
    /**
     * 结束当前会话
     */
    endSession() {
        if (!this.currentSession) return null;
        
        this.currentSession.endTime = Date.now();
        this.currentSession.duration = this.currentSession.endTime - this.currentSession.startTime;
        
        // 计算准确率
        const correctCount = this.currentSession.questions.filter(q => q.isCorrect).length;
        this.currentSession.accuracy = this.currentSession.questions.length > 0 ? 
            correctCount / this.currentSession.questions.length : 0;
        
        // 保存会话
        this.data.sessions.push(this.currentSession);
        
        // 更新练习数据
        this.updateExerciseData(this.currentSession);
        
        // 更新全局统计
        this.updateGlobalStatistics();
        
        // 检查成就
        this.achievements.checkAchievements(this.data);
        
        // 保存到存储
        this.saveToStorage();
        
        const completedSession = this.currentSession;
        this.currentSession = null;
        
        return completedSession;
    }
    
    /**
     * 记录问题答案
     */
    recordQuestion(questionData) {
        if (!this.currentSession) return;
        
        const question = {
            id: this.generateId(),
            timestamp: Date.now(),
            question: questionData.question,
            answer: questionData.answer,
            correctAnswer: questionData.correctAnswer,
            isCorrect: questionData.isCorrect,
            responseTime: questionData.responseTime,
            exerciseType: this.currentSession.exerciseType
        };
        
        this.currentSession.questions.push(question);
        
        // 更新连续正确次数
        if (question.isCorrect) {
            this.data.statistics.streaks.current++;
            if (this.data.statistics.streaks.current > this.data.statistics.streaks.best) {
                this.data.statistics.streaks.best = this.data.statistics.streaks.current;
            }
        } else {
            this.data.statistics.streaks.current = 0;
        }
    }
    
    /**
     * 更新练习数据
     */
    updateExerciseData(session) {
        const exerciseType = session.exerciseType;
        
        if (!this.data.exercises[exerciseType]) {
            this.data.exercises[exerciseType] = {
                totalSessions: 0,
                totalQuestions: 0,
                correctAnswers: 0,
                totalTime: 0,
                averageAccuracy: 0,
                bestStreak: 0,
                difficultyProgress: {}
            };
        }
        
        const exerciseData = this.data.exercises[exerciseType];
        exerciseData.totalSessions++;
        exerciseData.totalQuestions += session.questions.length;
        exerciseData.correctAnswers += session.questions.filter(q => q.isCorrect).length;
        exerciseData.totalTime += session.duration;
        exerciseData.averageAccuracy = exerciseData.totalQuestions > 0 ? 
            exerciseData.correctAnswers / exerciseData.totalQuestions : 0;
        
        // 更新难度进度
        if (!exerciseData.difficultyProgress[session.difficulty]) {
            exerciseData.difficultyProgress[session.difficulty] = {
                sessions: 0,
                questions: 0,
                correctAnswers: 0,
                averageAccuracy: 0
            };
        }
        
        const difficultyData = exerciseData.difficultyProgress[session.difficulty];
        difficultyData.sessions++;
        difficultyData.questions += session.questions.length;
        difficultyData.correctAnswers += session.questions.filter(q => q.isCorrect).length;
        difficultyData.averageAccuracy = difficultyData.questions > 0 ? 
            difficultyData.correctAnswers / difficultyData.questions : 0;
    }
    
    /**
     * 更新全局统计
     */
    updateGlobalStatistics() {
        const stats = this.data.statistics;
        
        stats.totalSessions = this.data.sessions.length;
        stats.totalTime = this.data.sessions.reduce((total, session) => total + session.duration, 0);
        stats.totalQuestions = this.data.sessions.reduce((total, session) => total + session.questions.length, 0);
        stats.correctAnswers = this.data.sessions.reduce((total, session) => 
            total + session.questions.filter(q => q.isCorrect).length, 0);
        
        stats.averageAccuracy = stats.totalQuestions > 0 ? 
            stats.correctAnswers / stats.totalQuestions : 0;
    }
    
    /**
     * 获取进度统计
     */
    getStatistics() {
        return {
            global: this.data.statistics,
            exercises: this.data.exercises,
            recentSessions: this.getRecentSessions(10),
            achievements: this.achievements.getUnlockedAchievements()
        };
    }
    
    /**
     * 获取最近会话
     */
    getRecentSessions(count = 10) {
        return this.data.sessions
            .sort((a, b) => b.endTime - a.endTime)
            .slice(0, count);
    }
    
    /**
     * 获取练习进度
     */
    getExerciseProgress(exerciseType) {
        return this.data.exercises[exerciseType] || {
            totalSessions: 0,
            totalQuestions: 0,
            correctAnswers: 0,
            averageAccuracy: 0
        };
    }
    
    /**
     * 获取学习趋势数据
     */
    getLearningTrend(days = 30) {
        const endDate = new Date();
        const startDate = new Date(endDate.getTime() - days * 24 * 60 * 60 * 1000);
        
        const trendData = [];
        const dateMap = new Map();
        
        // 初始化日期映射
        for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
            const dateStr = d.toISOString().split('T')[0];
            dateMap.set(dateStr, {
                date: dateStr,
                sessions: 0,
                questions: 0,
                correctAnswers: 0,
                accuracy: 0,
                timeSpent: 0
            });
        }
        
        // 统计每日数据
        this.data.sessions.forEach(session => {
            const sessionDate = new Date(session.startTime);
            const dateStr = sessionDate.toISOString().split('T')[0];
            
            if (dateMap.has(dateStr)) {
                const dayData = dateMap.get(dateStr);
                dayData.sessions++;
                dayData.questions += session.questions.length;
                dayData.correctAnswers += session.questions.filter(q => q.isCorrect).length;
                dayData.timeSpent += session.duration;
            }
        });
        
        // 计算准确率
        dateMap.forEach(dayData => {
            if (dayData.questions > 0) {
                dayData.accuracy = dayData.correctAnswers / dayData.questions;
            }
            trendData.push(dayData);
        });
        
        return trendData.sort((a, b) => a.date.localeCompare(b.date));
    }
    
    /**
     * 获取技能雷达图数据
     */
    getSkillRadarData() {
        const exercises = ['intervals', 'chords', 'keys', 'rhythm', 'staff'];
        const skillNames = {
            intervals: '音程识别',
            chords: '和弦识别',
            keys: '调号识别',
            rhythm: '节奏模仿',
            staff: '五线谱读写'
        };
        
        const radarData = exercises.map(exercise => {
            const exerciseData = this.getExerciseProgress(exercise);
            const accuracy = exerciseData.averageAccuracy;
            const sessions = exerciseData.totalSessions;
            
            // 综合评分 (准确率 * 练习次数权重)
            const score = accuracy * Math.min(sessions / 10, 1) * 100;
            
            return {
                skill: skillNames[exercise],
                value: Math.round(score),
                accuracy: Math.round(accuracy * 100),
                sessions: sessions
            };
        });
        
        return radarData;
    }
    
    /**
     * 清除所有进度数据
     */
    clearAllData() {
        this.data = {
            sessions: [],
            exercises: {},
            achievements: [],
            settings: {},
            statistics: {
                totalSessions: 0,
                totalTime: 0,
                totalQuestions: 0,
                correctAnswers: 0,
                averageAccuracy: 0,
                streaks: {
                    current: 0,
                    best: 0
                }
            }
        };
        
        this.currentSession = null;
        this.saveToStorage();
    }
    
    /**
     * 导出进度数据
     */
    exportData() {
        const exportData = {
            version: '1.0',
            exportDate: new Date().toISOString(),
            data: this.data
        };
        
        return JSON.stringify(exportData, null, 2);
    }
    
    /**
     * 导入进度数据
     */
    importData(jsonData) {
        try {
            const importData = JSON.parse(jsonData);
            
            if (importData.version && importData.data) {
                this.data = importData.data;
                this.saveToStorage();
                return true;
            }
            
            return false;
        } catch (error) {
            console.error('Failed to import data:', error);
            return false;
        }
    }
    
    /**
     * 保存到本地存储
     */
    saveToStorage() {
        try {
            localStorage.setItem('musictheory-progress', JSON.stringify(this.data));
        } catch (error) {
            console.error('Failed to save progress to storage:', error);
        }
    }
    
    /**
     * 从本地存储加载
     */
    loadFromStorage() {
        try {
            const stored = localStorage.getItem('musictheory-progress');
            return stored ? JSON.parse(stored) : {};
        } catch (error) {
            console.error('Failed to load progress from storage:', error);
            return {};
        }
    }
    
    /**
     * 生成唯一ID
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
}

// 成就系统
class AchievementSystem {
    constructor() {
        this.achievements = this.initAchievements();
        this.unlockedAchievements = new Set();
    }
    
    initAchievements() {
        return [
            {
                id: 'first_session',
                name: '初出茅庐',
                description: '完成第一次练习会话',
                icon: '🎵',
                condition: (data) => data.sessions.length >= 1,
                points: 10
            },
            {
                id: 'streak_5',
                name: '连续答对5题',
                description: '连续答对5个问题',
                icon: '🔥',
                condition: (data) => data.statistics.streaks.best >= 5,
                points: 20
            },
            {
                id: 'streak_10',
                name: '连续答对10题',
                description: '连续答对10个问题',
                icon: '⚡',
                condition: (data) => data.statistics.streaks.best >= 10,
                points: 30
            },
            {
                id: 'streak_20',
                name: '音符大师',
                description: '连续答对20个音符',
                icon: '🎼',
                condition: (data) => data.statistics.streaks.best >= 20,
                points: 50
            },
            {
                id: 'interval_master',
                name: '音程专家',
                description: '完成100个音程识别练习',
                icon: '🎵',
                condition: (data) => {
                    const intervalData = data.exercises.intervals;
                    return intervalData && intervalData.totalQuestions >= 100;
                },
                points: 40
            },
            {
                id: 'chord_master',
                name: '和弦专家',
                description: '识别100个和弦',
                icon: '🎹',
                condition: (data) => {
                    const chordData = data.exercises.chords;
                    return chordData && chordData.totalQuestions >= 100;
                },
                points: 40
            },
            {
                id: 'rhythm_master',
                name: '节奏大师',
                description: '完成50个节奏模仿练习',
                icon: '🥁',
                condition: (data) => {
                    const rhythmData = data.exercises.rhythm;
                    return rhythmData && rhythmData.totalQuestions >= 50;
                },
                points: 40
            },
            {
                id: 'staff_master',
                name: '五线谱专家',
                description: '完成200个五线谱练习',
                icon: '🎼',
                condition: (data) => {
                    const staffData = data.exercises.staff;
                    return staffData && staffData.totalQuestions >= 200;
                },
                points: 50
            },
            {
                id: 'time_spent_1h',
                name: '学习1小时',
                description: '累计学习时间达到1小时',
                icon: '⏰',
                condition: (data) => data.statistics.totalTime >= 3600000, // 1小时
                points: 30
            },
            {
                id: 'time_spent_10h',
                name: '学习10小时',
                description: '累计学习时间达到10小时',
                icon: '🕐',
                condition: (data) => data.statistics.totalTime >= 36000000, // 10小时
                points: 100
            },
            {
                id: 'accuracy_90',
                name: '精准打击',
                description: '单次练习准确率达到90%',
                icon: '🎯',
                condition: (data) => {
                    return data.sessions.some(session => 
                        session.accuracy >= 0.9 && session.questions.length >= 10
                    );
                },
                points: 60
            },
            {
                id: 'all_exercises',
                name: '乐理达人',
                description: '完成所有类型的练习',
                icon: '🏆',
                condition: (data) => {
                    const exerciseTypes = ['intervals', 'chords', 'keys', 'rhythm', 'staff'];
                    return exerciseTypes.every(type => 
                        data.exercises[type] && data.exercises[type].totalQuestions > 0
                    );
                },
                points: 100
            }
        ];
    }
    
    /**
     * 检查并解锁成就
     */
    checkAchievements(data) {
        this.achievements.forEach(achievement => {
            if (!this.unlockedAchievements.has(achievement.id) && 
                achievement.condition(data)) {
                this.unlockAchievement(achievement);
            }
        });
    }
    
    /**
     * 解锁成就
     */
    unlockAchievement(achievement) {
        this.unlockedAchievements.add(achievement.id);
        
        // 触发成就解锁事件
        this.onAchievementUnlocked(achievement);
    }
    
    /**
     * 成就解锁事件处理
     */
    onAchievementUnlocked(achievement) {
        // 这里可以触发通知、动画等
        console.log('Achievement unlocked:', achievement.name);
        
        // 如果通知系统可用，显示成就通知
        if (window.notificationSystem) {
            window.notificationSystem.success(
                `🏆 成就解锁: ${achievement.name}\n${achievement.description}`,
                5000
            );
        }
    }
    
    /**
     * 获取已解锁的成就
     */
    getUnlockedAchievements() {
        return this.achievements.filter(achievement => 
            this.unlockedAchievements.has(achievement.id)
        );
    }
    
    /**
     * 获取所有成就
     */
    getAllAchievements() {
        return this.achievements.map(achievement => ({
            ...achievement,
            unlocked: this.unlockedAchievements.has(achievement.id)
        }));
    }
    
    /**
     * 获取总积分
     */
    getTotalPoints() {
        return this.getUnlockedAchievements()
            .reduce((total, achievement) => total + achievement.points, 0);
    }
}

// 导出实例
export const progressTracker = new ProgressTracker();
export const achievementSystem = new AchievementSystem();

export { ProgressTracker, AchievementSystem };