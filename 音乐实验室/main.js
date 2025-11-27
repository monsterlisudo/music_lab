/**
 * MusicTheoryLab - 主JavaScript文件
 * 整合所有模块，处理应用逻辑和用户交互
 */

import { audioEngine, MusicTheory, Metronome } from './js/modules/audio.js';
import StaffRenderer from './js/modules/staff.js';
import { ExerciseManager, StaffTrainer } from './js/modules/exercises.js';
import { progressTracker, achievementSystem } from './js/modules/progress.js';
import { 
    PianoKeyboard, 
    ModalManager, 
    NotificationSystem, 
    ProgressBar, 
    Chart, 
    ThemeManager,
    modalManager,
    notificationSystem,
    themeManager,
    UIUtils 
} from './js/modules/ui.js';

// 全局应用状态
class MusicTheoryApp {
    constructor() {
        this.currentSection = 'home';
        this.staffRenderer = null;
        this.pianoKeyboard = null;
        this.exerciseManager = new ExerciseManager();
        this.isInitialized = false;
        
        this.init();
    }
    
    async init() {
        try {
            // 等待音频引擎初始化
            await audioEngine.init();
            
            // 初始化UI组件
            this.initUI();
            
            // 初始化事件监听器
            this.initEventListeners();
            
            // 初始化五线谱渲染器
            this.initStaffRenderer();
            
            // 初始化钢琴键盘
            this.initPianoKeyboard();
            
            // 初始化练习管理器
            this.initExerciseManager();
            
            // 初始化进度追踪
            this.initProgressTracking();
            
            // 初始化设置
            this.initSettings();
            
            this.isInitialized = true;
            console.log('MusicTheoryLab initialized successfully');
            
        } catch (error) {
            console.error('Failed to initialize MusicTheoryLab:', error);
            notificationSystem.error('应用初始化失败，请刷新页面重试');
        }
    }
    
    initUI() {
        // 初始化导航
        this.initNavigation();
        
        // 初始化课程进度条
        this.initCourseProgress();
        
        // 初始化统计图表
        this.initCharts();
    }
    
    initNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        const navToggle = document.querySelector('.nav-toggle');
        const navMenu = document.querySelector('.nav-menu');
        
        // 导航链接点击事件
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                this.navigateToSection(section);
            });
        });
        
        // 移动端菜单切换
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                navMenu.classList.toggle('active');
            });
        }
        
        // 滚动时隐藏导航菜单
        let scrollTimeout;
        window.addEventListener('scroll', () => {
            if (navMenu && navMenu.classList.contains('active')) {
                clearTimeout(scrollTimeout);
                scrollTimeout = setTimeout(() => {
                    navMenu.classList.remove('active');
                }, 100);
            }
        });
    }
    
    initCourseProgress() {
        const courseCards = document.querySelectorAll('.course-card');
        
        courseCards.forEach(card => {
            const courseType = card.dataset.course;
            const progress = this.getCourseProgress(courseType);
            
            const progressFill = card.querySelector('.progress-fill');
            const progressText = card.querySelector('.progress-text');
            
            if (progressFill && progressText) {
                progressFill.style.width = progress.percentage + '%';
                progressText.textContent = `${progress.completed}/${progress.total} 完成`;
            }
        });
    }
    
    getCourseProgress(courseType) {
        // 模拟课程进度数据
        const courseData = {
            basics: { total: 12, completed: 3 },
            staff: { total: 8, completed: 2 },
            intervals: { total: 10, completed: 5 },
            chords: { total: 15, completed: 4 },
            scales: { total: 12, completed: 1 },
            rhythm: { total: 10, completed: 6 }
        };
        
        const course = courseData[courseType] || { total: 10, completed: 0 };
        return {
            ...course,
            percentage: (course.completed / course.total) * 100
        };
    }
    
    initCharts() {
        // 技能雷达图
        const skillsChart = document.getElementById('skills-chart');
        if (skillsChart) {
            const radarData = progressTracker.getSkillRadarData();
            const chart = new Chart(skillsChart.parentElement, {
                type: 'radar',
                width: 300,
                height: 300,
                data: radarData.map(item => ({
                    label: item.skill,
                    value: item.value
                }))
            });
        }
        
        // 学习趋势图
        const progressChart = document.getElementById('progress-chart');
        if (progressChart) {
            const trendData = progressTracker.getLearningTrend(30);
            const chart = new Chart(progressChart.parentElement, {
                type: 'line',
                width: 400,
                height: 200,
                data: trendData.map(item => ({
                    label: item.date,
                    value: item.accuracy * 100
                }))
            });
        }
    }
    
    initEventListeners() {
        // 练习按钮事件
        const exerciseBtns = document.querySelectorAll('.exercise-btn');
        exerciseBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const exerciseType = e.target.closest('.exercise-card').dataset.exercise;
                this.startExercise(exerciseType);
            });
        });
        
        // 课程卡片点击事件
        const courseCards = document.querySelectorAll('.course-card');
        courseCards.forEach(card => {
            card.addEventListener('click', (e) => {
                if (e.target.classList.contains('btn')) return;
                const courseType = card.dataset.course;
                this.openCourseModal(courseType);
            });
        });
        
        // 设置相关事件
        this.initSettingsEvents();
        
        // 键盘快捷键
        this.initKeyboardShortcuts();
    }
    
    initSettingsEvents() {
        // 音量控制
        const volumeSlider = document.getElementById('volume');
        if (volumeSlider) {
            volumeSlider.addEventListener('input', (e) => {
                const volume = e.target.value / 100;
                audioEngine.setVolume(volume);
                e.target.nextElementSibling.textContent = volume * 100 + '%';
            });
        }
        
        // 乐器音色选择
        const instrumentSelect = document.getElementById('instrument');
        if (instrumentSelect) {
            instrumentSelect.addEventListener('change', (e) => {
                audioEngine.setInstrument(e.target.value);
            });
        }
        
        // 主题切换
        const themeSelect = document.getElementById('theme');
        if (themeSelect) {
            themeSelect.addEventListener('change', (e) => {
                themeManager.applyTheme(e.target.value);
            });
        }
        
        // 保存设置按钮
        const saveSettingsBtn = document.querySelector('[onclick="saveSettings()"]');
        if (saveSettingsBtn) {
            saveSettingsBtn.onclick = () => this.saveSettings();
        }
        
        // 重置设置按钮
        const resetSettingsBtn = document.querySelector('[onclick="resetSettings()"]');
        if (resetSettingsBtn) {
            resetSettingsBtn.onclick = () => this.resetSettings();
        }
        
        // 清除进度按钮
        const clearProgressBtn = document.querySelector('[onclick="clearProgress()"]');
        if (clearProgressBtn) {
            clearProgressBtn.onclick = () => this.clearProgress();
        }
    }
    
    initKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // 空格键播放当前问题
            if (e.code === 'Space' && !e.target.matches('input, textarea')) {
                e.preventDefault();
                this.exerciseManager.playCurrentQuestion();
            }
            
            // Enter键提交答案
            if (e.code === 'Enter' && e.target.matches('.answer-input')) {
                e.preventDefault();
                this.submitAnswer();
            }
            
            // H键显示提示
            if (e.code === 'KeyH' && !e.target.matches('input, textarea')) {
                e.preventDefault();
                this.exerciseManager.showHint();
            }
            
            // ESC键关闭模态框
            if (e.code === 'Escape') {
                modalManager.close();
            }
        });
    }
    
    initStaffRenderer() {
        const staffSvg = document.getElementById('staff-svg');
        if (staffSvg) {
            this.staffRenderer = new StaffRenderer(staffSvg);
            this.staffRenderer.drawStaff('treble');
        }
    }
    
    initPianoKeyboard() {
        const pianoContainer = document.querySelector('.piano-keys');
        if (pianoContainer) {
            this.pianoKeyboard = new PianoKeyboard(pianoContainer, {
                startOctave: 3,
                endOctave: 5,
                onKeyPress: (note) => {
                    // 处理钢琴键按下事件
                    this.onPianoKeyPress(note);
                }
            });
        }
    }
    
    onPianoKeyPress(note) {
        // 如果在五线谱训练模式中，检查答案
        if (this.currentSection === 'trainer' && this.exerciseManager.currentExercise instanceof StaffTrainer) {
            this.exerciseManager.submitAnswer(note);
        }
    }
    
    initExerciseManager() {
        // 设置练习管理器的事件回调
        this.exerciseManager.onQuestionGenerated = (question) => {
            this.onQuestionGenerated(question);
        };
        
        this.exerciseManager.onAnswerSubmitted = (result) => {
            this.onAnswerSubmitted(result);
        };
        
        this.exerciseManager.onScoreUpdated = (scoreData) => {
            this.onScoreUpdated(scoreData);
        };
    }
    
    initProgressTracking() {
        // 更新进度显示
        this.updateProgressDisplay();
        
        // 更新成就显示
        this.updateAchievementsDisplay();
    }
    
    initSettings() {
        // 加载保存的设置
        this.loadSettings();
    }
    
    navigateToSection(section) {
        // 更新导航状态
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        document.querySelector(`[data-section="${section}"]`).classList.add('active');
        
        // 切换内容区域
        document.querySelectorAll('.content-section').forEach(sectionEl => {
            sectionEl.classList.remove('active');
        });
        
        document.getElementById(section).classList.add('active');
        
        this.currentSection = section;
        
        // 特殊处理某些区域
        if (section === 'trainer') {
            this.initTrainerSection();
        } else if (section === 'progress') {
            this.updateProgressCharts();
        }
    }
    
    initTrainerSection() {
        // 初始化五线谱训练器
        const staffTrainer = new StaffTrainer();
        staffTrainer.setStaffRenderer(this.staffRenderer);
        
        // 设置训练器控件事件
        const clefSelect = document.getElementById('clef-select');
        const rangeSelect = document.getElementById('range-select');
        const generateBtn = document.getElementById('generate-note');
        const playBtn = document.getElementById('play-note');
        
        if (clefSelect) {
            clefSelect.addEventListener('change', (e) => {
                staffTrainer.setClef(e.target.value);
            });
        }
        
        if (rangeSelect) {
            rangeSelect.addEventListener('change', (e) => {
                staffTrainer.setNoteRange(e.target.value);
            });
        }
        
        if (generateBtn) {
            generateBtn.addEventListener('click', () => {
                this.exerciseManager.startExercise('staff');
            });
        }
        
        if (playBtn) {
            playBtn.addEventListener('click', () => {
                staffTrainer.playCurrentNote();
            });
        }
        
        // 开始训练
        this.exerciseManager.startExercise('staff');
    }
    
    startExercise(exerciseType) {
        this.exerciseManager.startExercise(exerciseType);
        
        // 显示练习模态框
        this.showExerciseModal(exerciseType);
    }
    
    showExerciseModal(exerciseType) {
        const exerciseNames = {
            intervals: '音程识别练习',
            chords: '和弦识别练习',
            keys: '调号识别练习',
            rhythm: '节奏模仿练习'
        };
        
        const modalContent = this.createExerciseModalContent(exerciseType);
        modalManager.open(exerciseNames[exerciseType], modalContent);
    }
    
    createExerciseModalContent(exerciseType) {
        const container = document.createElement('div');
        container.className = 'exercise-modal-content';
        
        // 问题显示区域
        const questionArea = document.createElement('div');
        questionArea.className = 'exercise-question-area';
        questionArea.innerHTML = '<p>准备开始练习...</p>';
        
        // 答案选择区域
        const answerArea = document.createElement('div');
        answerArea.className = 'exercise-answer-area';
        
        // 控制按钮区域
        const controlArea = document.createElement('div');
        controlArea.className = 'exercise-control-area';
        
        const playBtn = document.createElement('button');
        playBtn.className = 'btn btn-secondary';
        playBtn.textContent = '🔊 播放';
        playBtn.onclick = () => this.exerciseManager.playCurrentQuestion();
        
        const hintBtn = document.createElement('button');
        hintBtn.className = 'btn btn-secondary';
        hintBtn.textContent = '💡 提示';
        hintBtn.onclick = () => this.exerciseManager.showHint();
        
        controlArea.appendChild(playBtn);
        controlArea.appendChild(hintBtn);
        
        // 统计信息显示
        const statsArea = document.createElement('div');
        statsArea.className = 'exercise-stats-area';
        statsArea.innerHTML = `
            <div class="stat-item">
                <span>正确率: </span>
                <span id="exercise-accuracy">0%</span>
            </div>
            <div class="stat-item">
                <span>连续正确: </span>
                <span id="exercise-streak">0</span>
            </div>
        `;
        
        container.appendChild(questionArea);
        container.appendChild(answerArea);
        container.appendChild(controlArea);
        container.appendChild(statsArea);
        
        return container;
    }
    
    onQuestionGenerated(question) {
        const questionArea = document.querySelector('.exercise-question-area');
        const answerArea = document.querySelector('.exercise-answer-area');
        
        if (questionArea && answerArea) {
            // 更新问题显示
            questionArea.innerHTML = `<p>请听音频，选择正确的${this.getQuestionTypeText(question)}</p>`;
            
            // 生成答案选项
            this.generateAnswerOptions(question, answerArea);
        }
    }
    
    generateAnswerOptions(question, container) {
        container.innerHTML = '';
        
        const options = this.getAnswerOptions(question);
        
        options.forEach(option => {
            const button = document.createElement('button');
            button.className = 'btn btn-secondary answer-option';
            button.textContent = option.text;
            button.dataset.value = option.value;
            
            button.addEventListener('click', () => {
                this.selectAnswer(option.value);
            });
            
            container.appendChild(button);
        });
    }
    
    getAnswerOptions(question) {
        if (question.interval !== undefined) {
            return [
                { text: '完全一度', value: 0 },
                { text: '小二度', value: 1 },
                { text: '大二度', value: 2 },
                { text: '小三度', value: 3 },
                { text: '大三度', value: 4 },
                { text: '完全四度', value: 5 },
                { text: '增四度', value: 6 },
                { text: '完全五度', value: 7 },
                { text: '小六度', value: 8 },
                { text: '大六度', value: 9 },
                { text: '小七度', value: 10 },
                { text: '大七度', value: 11 },
                { text: '完全八度', value: 12 }
            ];
        } else if (question.chordType) {
            return [
                { text: '大三和弦', value: 'major' },
                { text: '小三和弦', value: 'minor' },
                { text: '减三和弦', value: 'diminished' },
                { text: '增三和弦', value: 'augmented' },
                { text: '大七和弦', value: 'major7' },
                { text: '小七和弦', value: 'minor7' },
                { text: '属七和弦', value: 'dominant7' }
            ];
        } else if (question.key) {
            return [
                { text: 'C大调', value: 'C' },
                { text: 'G大调', value: 'G' },
                { text: 'D大调', value: 'D' },
                { text: 'A大调', value: 'A' },
                { text: 'E大调', value: 'E' },
                { text: 'B大调', value: 'B' },
                { text: 'F#大调', value: 'F#' },
                { text: 'F大调', value: 'F' },
                { text: 'Bb大调', value: 'Bb' },
                { text: 'Eb大调', value: 'Eb' }
            ];
        }
        
        return [];
    }
    
    getQuestionTypeText(question) {
        if (question.interval !== undefined) return '音程';
        if (question.chordType) return '和弦';
        if (question.key) return '调号';
        return '答案';
    }
    
    selectAnswer(answer) {
        // 高亮选中的答案
        document.querySelectorAll('.answer-option').forEach(btn => {
            btn.classList.remove('selected');
        });
        
        event.target.classList.add('selected');
        
        // 提交答案
        setTimeout(() => {
            this.exerciseManager.submitAnswer(answer);
        }, 500);
    }
    
    onAnswerSubmitted(result) {
        // 显示答案反馈
        const answerOptions = document.querySelectorAll('.answer-option');
        
        answerOptions.forEach(option => {
            if (option.dataset.value == result.answer) {
                option.classList.add(result.isCorrect ? 'correct' : 'incorrect');
            }
            if (option.dataset.value == result.correctAnswer) {
                option.classList.add('correct-answer');
            }
        });
        
        // 显示结果消息
        const message = result.isCorrect ? 
            `✅ 正确！答案是 ${this.getAnswerText(result.correctAnswer)}` :
            `❌ 错误。正确答案是 ${this.getAnswerText(result.correctAnswer)}`;
        
        notificationSystem.show(message, result.isCorrect ? 'success' : 'error', 2000);
        
        // 记录到进度追踪
        progressTracker.recordQuestion({
            question: result.question,
            answer: result.answer,
            correctAnswer: result.correctAnswer,
            isCorrect: result.isCorrect,
            responseTime: result.responseTime,
            exerciseType: this.exerciseManager.currentExercise.type
        });
    }
    
    getAnswerText(value) {
        const answerMap = {
            0: '完全一度', 1: '小二度', 2: '大二度', 3: '小三度', 4: '大三度',
            5: '完全四度', 6: '增四度', 7: '完全五度', 8: '小六度', 9: '大六度',
            10: '小七度', 11: '大七度', 12: '完全八度',
            'major': '大三和弦', 'minor': '小三和弦', 'diminished': '减三和弦',
            'augmented': '增三和弦', 'major7': '大七和弦', 'minor7': '小七和弦',
            'dominant7': '属七和弦'
        };
        
        return answerMap[value] || value;
    }
    
    onScoreUpdated(scoreData) {
        // 更新练习统计
        const accuracyEl = document.getElementById('exercise-accuracy');
        const streakEl = document.getElementById('exercise-streak');
        
        if (accuracyEl) accuracyEl.textContent = Math.round(scoreData.accuracy) + '%';
        if (streakEl) streakEl.textContent = scoreData.streak;
        
        // 更新全局统计
        this.updateProgressDisplay();
    }
    
    updateProgressDisplay() {
        const stats = progressTracker.getStatistics();
        
        // 更新总体统计
        const elements = {
            'total-sessions': stats.global.totalSessions,
            'total-time': Math.round(stats.global.totalTime / 3600000) + 'h',
            'overall-accuracy': Math.round(stats.global.averageAccuracy * 100) + '%',
            'achievements': stats.achievements.length
        };
        
        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) element.textContent = value;
        });
        
        // 更新训练器统计
        const trainerAccuracy = document.getElementById('accuracy');
        const trainerStreak = document.getElementById('streak');
        const trainerAvgTime = document.getElementById('avg-time');
        const trainerTotal = document.getElementById('total-attempts');
        
        if (trainerAccuracy) trainerAccuracy.textContent = Math.round(stats.global.averageAccuracy * 100) + '%';
        if (trainerStreak) trainerStreak.textContent = stats.global.streaks.best;
        if (trainerAvgTime) trainerAvgTime.textContent = '0.8s'; // 模拟数据
        if (trainerTotal) trainerTotal.textContent = stats.global.totalQuestions;
    }
    
    updateAchievementsDisplay() {
        const achievements = achievementSystem.getAllAchievements();
        const achievementItems = document.querySelectorAll('.achievement-item');
        
        achievementItems.forEach((item, index) => {
            if (achievements[index]) {
                const achievement = achievements[index];
                item.classList.toggle('locked', !achievement.unlocked);
                item.classList.toggle('unlocked', achievement.unlocked);
                
                const icon = item.querySelector('.achievement-icon');
                const title = item.querySelector('h4');
                const desc = item.querySelector('p');
                
                if (icon) icon.textContent = achievement.icon;
                if (title) title.textContent = achievement.name;
                if (desc) desc.textContent = achievement.description;
            }
        });
    }
    
    updateProgressCharts() {
        // 重新初始化图表以显示最新数据
        this.initCharts();
    }
    
    openCourseModal(courseType) {
        const courseNames = {
            basics: '基础概念',
            staff: '五线谱',
            intervals: '音程',
            chords: '和弦',
            scales: '调式与调号',
            rhythm: '节奏训练'
        };
        
        const modalContent = this.createCourseModalContent(courseType);
        modalManager.open(courseNames[courseType] + ' 课程', modalContent);
    }
    
    createCourseModalContent(courseType) {
        const container = document.createElement('div');
        container.className = 'course-modal-content';
        
        const progress = this.getCourseProgress(courseType);
        
        container.innerHTML = `
            <div class="course-progress-summary">
                <div class="progress-bar-container">
                    <div class="progress-bar-fill" style="width: ${progress.percentage}%"></div>
                    <div class="progress-bar-label">${progress.percentage.toFixed(1)}%</div>
                </div>
                <p>已完成 ${progress.completed} / ${progress.total} 个章节</p>
            </div>
            <div class="course-chapters">
                ${this.generateCourseChapters(courseType, progress)}
            </div>
            <div class="course-actions">
                <button class="btn btn-primary" onclick="app.startCourse('${courseType}')">
                    开始学习
                </button>
            </div>
        `;
        
        return container;
    }
    
    generateCourseChapters(courseType, progress) {
        const chapters = this.getCourseChapters(courseType);
        
        return chapters.map((chapter, index) => `
            <div class="course-chapter ${index < progress.completed ? 'completed' : ''}">
                <div class="chapter-icon">${chapter.icon}</div>
                <div class="chapter-info">
                    <h4>${chapter.title}</h4>
                    <p>${chapter.description}</p>
                </div>
                <div class="chapter-status">
                    ${index < progress.completed ? '✅' : '⏳'}
                </div>
            </div>
        `).join('');
    }
    
    getCourseChapters(courseType) {
        const chapters = {
            basics: [
                { icon: '📝', title: '音符与节奏', description: '学习全音符到三十二分音符' },
                { icon: '🎵', title: '拍号', description: '了解2/4, 3/4, 4/4, 6/8等拍号' },
                { icon: '🎼', title: '音高与八度', description: '理解音高和八度的概念' },
                { icon: '🔢', title: '半音与全音', description: '掌握半音和全音的关系' },
                { icon: '♯♭', title: '升降号', description: '学习升号、降号和还原号' }
            ],
            staff: [
                { icon: '📐', title: '五线四间', description: '认识五线谱的基本结构' },
                { icon: '🎼', title: '高音谱号', description: '学习G谱号和音符位置' },
                { icon: '🎵', title: '低音谱号', description: '学习F谱号和音符位置' },
                { icon: '📏', title: '加线', description: '理解加线的使用方法' }
            ]
        };
        
        return chapters[courseType] || [];
    }
    
    startCourse(courseType) {
        modalManager.close();
        notificationSystem.info('课程功能开发中，敬请期待！');
    }
    
    saveSettings() {
        const settings = {
            volume: document.getElementById('volume')?.value || 70,
            instrument: document.getElementById('instrument')?.value || 'triangle',
            theme: document.getElementById('theme')?.value || 'dark',
            difficulty: document.getElementById('difficulty')?.value || 'medium'
        };
        
        localStorage.setItem('musictheory-settings', JSON.stringify(settings));
        notificationSystem.success('设置已保存');
    }
    
    loadSettings() {
        try {
            const settings = JSON.parse(localStorage.getItem('musictheory-settings') || '{}');
            
            // 应用设置
            if (settings.volume) {
                const volumeSlider = document.getElementById('volume');
                if (volumeSlider) {
                    volumeSlider.value = settings.volume;
                    audioEngine.setVolume(settings.volume / 100);
                }
            }
            
            if (settings.instrument) {
                const instrumentSelect = document.getElementById('instrument');
                if (instrumentSelect) {
                    instrumentSelect.value = settings.instrument;
                    audioEngine.setInstrument(settings.instrument);
                }
            }
            
            if (settings.theme) {
                themeManager.applyTheme(settings.theme);
                const themeSelect = document.getElementById('theme');
                if (themeSelect) {
                    themeSelect.value = settings.theme;
                }
            }
            
        } catch (error) {
            console.error('Failed to load settings:', error);
        }
    }
    
    resetSettings() {
        const defaultSettings = {
            volume: 70,
            instrument: 'triangle',
            theme: 'dark',
            difficulty: 'medium'
        };
        
        // 重置UI控件
        document.getElementById('volume').value = 70;
        document.getElementById('instrument').value = 'triangle';
        document.getElementById('theme').value = 'dark';
        document.getElementById('difficulty').value = 'medium';
        
        // 应用默认设置
        audioEngine.setVolume(0.7);
        audioEngine.setInstrument('triangle');
        themeManager.applyTheme('dark');
        
        // 保存默认设置
        localStorage.setItem('musictheory-settings', JSON.stringify(defaultSettings));
        notificationSystem.success('设置已重置为默认值');
    }
    
    clearProgress() {
        if (confirm('确定要清除所有学习进度吗？此操作不可撤销。')) {
            progressTracker.clearAllData();
            localStorage.removeItem('musictheory-progress');
            notificationSystem.success('进度已清除');
            this.updateProgressDisplay();
            this.updateAchievementsDisplay();
        }
    }
    
    // 全局函数（供HTML调用）
    scrollToSection(section) {
        this.navigateToSection(section);
    }
    
    startExercise(exerciseType) {
        this.startExercise(exerciseType);
    }
    
    closeModal() {
        modalManager.close();
    }
    
    saveSettings() {
        this.saveSettings();
    }
    
    resetSettings() {
        this.resetSettings();
    }
    
    clearProgress() {
        this.clearProgress();
    }
}

// 应用实例
const app = new MusicTheoryApp();

// 全局错误处理
window.addEventListener('error', (e) => {
    console.error('Global error:', e.error);
    notificationSystem.error('应用出现错误，请刷新页面重试');
});

// 页面卸载时保存进度
window.addEventListener('beforeunload', () => {
    if (app.exerciseManager.currentExercise) {
        app.exerciseManager.stopExercise();
    }
    progressTracker.saveToStorage();
});

// 导出到全局作用域（供HTML调用）
window.app = app;
window.scrollToSection = (section) => app.scrollToSection(section);
window.startExercise = (type) => app.startExercise(type);
window.closeModal = () => app.closeModal();
window.saveSettings = () => app.saveSettings();
window.resetSettings = () => app.resetSettings();
window.clearProgress = () => app.clearProgress();

export default app;