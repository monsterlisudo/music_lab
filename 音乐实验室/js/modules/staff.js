/**
 * MusicTheoryLab - 五线谱渲染模块
 * 使用 SVG 绘制五线谱、音符、谱号等音乐符号
 */

class StaffRenderer {
    constructor(svgElement) {
        this.svg = svgElement;
        this.width = 600;
        this.height = 300;
        this.margin = { top: 40, right: 40, bottom: 40, left: 60 };
        
        // 五线谱配置
        this.lineSpacing = 12;
        this.staffLines = 5;
        this.staffTop = this.margin.top;
        this.staffBottom = this.staffTop + (this.staffLines - 1) * this.lineSpacing;
        
        // 音符配置
        this.noteRadius = 6;
        this.noteColor = '#fbbf24';
        this.staffColor = '#ffffff';
        
        // 谱号配置
        this.clefSize = 40;
        
        // 音符位置映射 (C4为中间C)
        this.notePositions = this.generateNotePositions();
        
        // 初始化SVG
        this.initSVG();
    }
    
    /**
     * 初始化SVG元素
     */
    initSVG() {
        this.svg.setAttribute('width', this.width);
        this.svg.setAttribute('height', this.height);
        this.svg.setAttribute('viewBox', `0 0 ${this.width} ${this.height}`);
        this.svg.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
        
        // 创建主要的绘图组
        this.mainGroup = this.createSVGElement('g', {
            id: 'staff-main-group'
        });
        this.svg.appendChild(this.mainGroup);
        
        // 创建音符组
        this.notesGroup = this.createSVGElement('g', {
            id: 'notes-group'
        });
        this.mainGroup.appendChild(this.notesGroup);
        
        // 创建临时符号组
        this.accidentalsGroup = this.createSVGElement('g', {
            id: 'accidentals-group'
        });
        this.mainGroup.appendChild(this.accidentalsGroup);
    }
    
    /**
     * 生成音符位置映射
     */
    generateNotePositions() {
        const positions = {};
        const notes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
        
        // 生成 C2 到 C7 的音符位置
        for (let octave = 2; octave <= 7; octave++) {
            for (let i = 0; i < notes.length; i++) {
                const note = notes[i] + octave;
                const semitones = this.calculateSemitonesFromC4(note);
                const y = this.staffTop + this.staffLines * this.lineSpacing / 2 - semitones * this.lineSpacing / 2;
                positions[note] = y;
            }
        }
        
        return positions;
    }
    
    /**
     * 计算音符与C4之间的半音数
     */
    calculateSemitonesFromC4(note) {
        const noteMap = {
            'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11
        };
        
        const match = note.match(/^([A-G])(\d+)$/);
        if (!match) return 0;
        
        const [, noteName, octave] = match;
        const noteValue = noteMap[noteName];
        const octaveValue = parseInt(octave);
        
        // C4的MIDI编号为60
        const noteMidi = noteValue + (octaveValue + 1) * 12;
        const c4Midi = 60;
        
        return noteMidi - c4Midi;
    }
    
    /**
     * 创建SVG元素
     */
    createSVGElement(tag, attributes = {}) {
        const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
        
        Object.entries(attributes).forEach(([key, value]) => {
            element.setAttribute(key, value);
        });
        
        return element;
    }
    
    /**
     * 绘制五线谱
     */
    drawStaff(clef = 'treble') {
        this.clearStaff();
        
        // 绘制五线
        for (let i = 0; i < this.staffLines; i++) {
            const y = this.staffTop + i * this.lineSpacing;
            const line = this.createSVGElement('line', {
                x1: this.margin.left,
                y1: y,
                x2: this.width - this.margin.right,
                y2: y,
                stroke: this.staffColor,
                'stroke-width': 1,
                opacity: 0.8
            });
            this.mainGroup.appendChild(line);
        }
        
        // 绘制谱号
        this.drawClef(clef);
        
        // 绘制拍号 (4/4)
        this.drawTimeSignature();
    }
    
    /**
     * 绘制谱号
     */
    drawClef(clef) {
        const x = this.margin.left + 20;
        const y = this.staffTop + this.staffLines * this.lineSpacing / 2;
        
        let clefPath = '';
        
        if (clef === 'treble') {
            // 高音谱号 (G谱号)
            clefPath = `M ${x - 15} ${y - 25} Q ${x - 10} ${y - 30} ${x - 5} ${y - 25} Q ${x} ${y - 20} ${x + 5} ${y - 25} 
                        Q ${x + 10} ${y - 30} ${x + 15} ${y - 25} L ${x + 15} ${y + 25} Q ${x + 10} ${y + 30} ${x + 5} ${y + 25} 
                        Q ${x} ${y + 20} ${x - 5} ${y + 25} Q ${x - 10} ${y + 30} ${x - 15} ${y + 25} Z
                        M ${x} ${y - 10} Q ${x + 5} ${y - 15} ${x + 10} ${y - 10} L ${x + 10} ${y - 5} 
                        Q ${x + 5} ${y} ${x} ${y - 5} Z`;
        } else if (clef === 'bass') {
            // 低音谱号 (F谱号)
            clefPath = `M ${x - 10} ${y - 20} Q ${x - 5} ${y - 25} ${x} ${y - 20} L ${x} ${y + 20} 
                        Q ${x - 5} ${y + 25} ${x - 10} ${y + 20} L ${x - 10} ${y - 20} Z
                        M ${x + 5} ${y - 15} Q ${x + 10} ${y - 20} ${x + 15} ${y - 15} L ${x + 15} ${y + 15} 
                        Q ${x + 10} ${y + 20} ${x + 5} ${y + 15} Z
                        M ${x - 5} ${y - 5} L ${x + 5} ${y - 5} M ${x - 5} ${y + 5} L ${x + 5} ${y + 5}`;
        }
        
        const clefElement = this.createSVGElement('path', {
            d: clefPath,
            fill: this.staffColor,
            opacity: 0.9,
            transform: `scale(0.8)`
        });
        
        this.mainGroup.appendChild(clefElement);
    }
    
    /**
     * 绘制拍号
     */
    drawTimeSignature() {
        const x = this.margin.left + 80;
        const y = this.staffTop + this.staffLines * this.lineSpacing / 2;
        
        // 4/4拍
        const top4 = this.createSVGElement('text', {
            x: x,
            y: y - this.lineSpacing / 2,
            'font-family': 'Times New Roman, serif',
            'font-size': '24',
            'font-weight': 'bold',
            fill: this.staffColor,
            'text-anchor': 'middle'
        });
        top4.textContent = '4';
        
        const bottom4 = this.createSVGElement('text', {
            x: x,
            y: y + this.lineSpacing / 2 + 8,
            'font-family': 'Times New Roman, serif',
            'font-size': '24',
            'font-weight': 'bold',
            fill: this.staffColor,
            'text-anchor': 'middle'
        });
        bottom4.textContent = '4';
        
        this.mainGroup.appendChild(top4);
        this.mainGroup.appendChild(bottom4);
    }
    
    /**
     * 绘制音符
     */
    drawNote(note, x = 200, accidental = null, duration = 'quarter') {
        const y = this.notePositions[note];
        if (y === undefined) {
            console.warn(`Note ${note} not found in position mapping`);
            return null;
        }
        
        // 创建音符组
        const noteGroup = this.createSVGElement('g', {
            class: 'note-group',
            'data-note': note
        });
        
        // 绘制符头
        const noteHead = this.createNoteHead(x, y, duration);
        noteGroup.appendChild(noteHead);
        
        // 绘制符干
        if (duration !== 'whole') {
            const stem = this.createNoteStem(x, y, duration);
            noteGroup.appendChild(stem);
        }
        
        // 绘制升降号
        if (accidental) {
            const accidentalElement = this.drawAccidental(x - 15, y, accidental);
            noteGroup.appendChild(accidentalElement);
        }
        
        // 绘制加线
        if (y < this.staffTop || y > this.staffBottom) {
            const ledgerLines = this.drawLedgerLines(x, y);
            ledgerLines.forEach(line => noteGroup.appendChild(line));
        }
        
        // 添加动画效果
        noteGroup.style.opacity = '0';
        noteGroup.style.transform = 'scale(0)';
        
        this.notesGroup.appendChild(noteGroup);
        
        // 动画显示音符
        this.animateNoteAppearance(noteGroup);
        
        return noteGroup;
    }
    
    /**
     * 创建符头
     */
    createNoteHead(x, y, duration) {
        if (duration === 'whole') {
            // 全音符 - 空心椭圆
            return this.createSVGElement('ellipse', {
                cx: x,
                cy: y,
                rx: this.noteRadius,
                ry: this.noteRadius * 0.7,
                fill: 'none',
                stroke: this.noteColor,
                'stroke-width': 2
            });
        } else {
            // 其他音符 - 实心椭圆
            return this.createSVGElement('ellipse', {
                cx: x,
                cy: y,
                rx: this.noteRadius,
                ry: this.noteRadius * 0.7,
                fill: this.noteColor
            });
        }
    }
    
    /**
     * 创建符干
     */
    createNoteStem(x, y, duration) {
        const stemHeight = this.lineSpacing * 3.5;
        const stemX = x + this.noteRadius * 0.8;
        
        return this.createSVGElement('line', {
            x1: stemX,
            y1: y,
            x2: stemX,
            y2: y - stemHeight,
            stroke: this.noteColor,
            'stroke-width': 2,
            'stroke-linecap': 'round'
        });
    }
    
    /**
     * 绘制升降号
     */
    drawAccidental(x, y, type) {
        let symbol = '';
        
        switch (type) {
            case 'sharp':
                symbol = '♯';
                break;
            case 'flat':
                symbol = '♭';
                break;
            case 'natural':
                symbol = '♮';
                break;
            case 'doubleSharp':
                symbol = '𝄪';
                break;
            case 'doubleFlat':
                symbol = '𝄫';
                break;
        }
        
        return this.createSVGElement('text', {
            x: x,
            y: y + 4,
            'font-family': 'Times New Roman, serif',
            'font-size': '16',
            'font-weight': 'bold',
            fill: '#ef4444',
            'text-anchor': 'middle'
        });
    }
    
    /**
     * 绘制加线
     */
    drawLedgerLines(x, y) {
        const lines = [];
        const lineWidth = this.noteRadius * 3;
        
        // 上方加线
        for (let lineY = this.staffTop - this.lineSpacing; lineY >= y; lineY -= this.lineSpacing) {
            const line = this.createSVGElement('line', {
                x1: x - lineWidth / 2,
                y1: lineY,
                x2: x + lineWidth / 2,
                y2: lineY,
                stroke: this.staffColor,
                'stroke-width': 1,
                opacity: 0.8
            });
            lines.push(line);
        }
        
        // 下方加线
        for (let lineY = this.staffBottom + this.lineSpacing; lineY <= y; lineY += this.lineSpacing) {
            const line = this.createSVGElement('line', {
                x1: x - lineWidth / 2,
                y1: lineY,
                x2: x + lineWidth / 2,
                y2: lineY,
                stroke: this.staffColor,
                'stroke-width': 1,
                opacity: 0.8
            });
            lines.push(line);
        }
        
        return lines;
    }
    
    /**
     * 绘制休止符
     */
    drawRest(x, duration = 'quarter') {
        let restPath = '';
        
        switch (duration) {
            case 'whole':
                // 全休止符
                restPath = `M ${x - 8} ${this.staffTop - 5} L ${x + 8} ${this.staffTop - 5} 
                            L ${x + 8} ${this.staffTop - 1} L ${x - 8} ${this.staffTop - 1} Z`;
                break;
            case 'half':
                // 二分休止符
                restPath = `M ${x - 8} ${this.staffTop + 15} L ${x + 8} ${this.staffTop + 15} 
                            L ${x + 8} ${this.staffTop + 19} L ${x - 8} ${this.staffTop + 19} Z`;
                break;
            case 'quarter':
                // 四分休止符
                restPath = `M ${x} ${this.staffTop + 10} Q ${x + 3} ${this.staffTop + 5} ${x} ${this.staffTop} 
                            Q ${x - 3} ${this.staffTop + 5} ${x} ${this.staffTop + 10} 
                            M ${x + 2} ${this.staffTop + 8} L ${x + 2} ${this.staffTop + 20} 
                            Q ${x + 5} ${this.staffTop + 25} ${x + 8} ${this.staffTop + 20}`;
                break;
        }
        
        const restElement = this.createSVGElement('path', {
            d: restPath,
            fill: this.noteColor,
            'stroke-width': 0
        });
        
        this.notesGroup.appendChild(restElement);
        return restElement;
    }
    
    /**
     * 绘制和弦
     */
    drawChord(notes, x = 200, accidentals = []) {
        const noteElements = [];
        
        notes.forEach((note, index) => {
            const accidental = accidentals[index] || null;
            const noteElement = this.drawNote(note, x + index * 30, accidental);
            if (noteElement) {
                noteElements.push(noteElement);
            }
        });
        
        return noteElements;
    }
    
    /**
     * 绘制音阶
     */
    drawScale(notes, startX = 150, spacing = 40) {
        const noteElements = [];
        
        notes.forEach((note, index) => {
            const x = startX + index * spacing;
            const noteElement = this.drawNote(note, x);
            if (noteElement) {
                noteElements.push(noteElement);
            }
        });
        
        return noteElements;
    }
    
    /**
     * 高亮音符
     */
    highlightNote(noteElement, color = '#00ffc8') {
        const noteHead = noteElement.querySelector('ellipse, ellipse');
        if (noteHead) {
            noteHead.setAttribute('stroke', color);
            noteHead.setAttribute('stroke-width', '3');
            
            // 添加发光效果
            const filter = this.createSVGElement('filter', {
                id: 'glow',
                x: '-50%',
                y: '-50%',
                width: '200%',
                height: '200%'
            });
            
            const feGaussianBlur = this.createSVGElement('feGaussianBlur', {
                stdDeviation: '3',
                result: 'coloredBlur'
            });
            
            const feMerge = this.createSVGElement('feMerge');
            const feMergeNode1 = this.createSVGElement('feMergeNode', {
                'in': 'coloredBlur'
            });
            const feMergeNode2 = this.createSVGElement('feMergeNode', {
                'in': 'SourceGraphic'
            });
            
            feMerge.appendChild(feMergeNode1);
            feMerge.appendChild(feMergeNode2);
            filter.appendChild(feGaussianBlur);
            filter.appendChild(feMerge);
            
            this.svg.appendChild(filter);
            noteHead.setAttribute('filter', 'url(#glow)');
        }
    }
    
    /**
     * 移除音符高亮
     */
    unhighlightNote(noteElement) {
        const noteHead = noteElement.querySelector('ellipse, ellipse');
        if (noteHead) {
            noteHead.removeAttribute('stroke');
            noteHead.removeAttribute('stroke-width');
            noteHead.removeAttribute('filter');
        }
    }
    
    /**
     * 动画显示音符
     */
    animateNoteAppearance(noteElement) {
        if (typeof anime !== 'undefined') {
            anime({
                targets: noteElement,
                opacity: [0, 1],
                scale: [0, 1],
                duration: 300,
                easing: 'easeOutBack'
            });
        } else {
            noteElement.style.opacity = '1';
            noteElement.style.transform = 'scale(1)';
        }
    }
    
    /**
     * 动画移除音符
     */
    animateNoteRemoval(noteElement) {
        return new Promise(resolve => {
            if (typeof anime !== 'undefined') {
                anime({
                    targets: noteElement,
                    opacity: [1, 0],
                    scale: [1, 0],
                    duration: 200,
                    easing: 'easeInBack',
                    complete: () => {
                        noteElement.remove();
                        resolve();
                    }
                });
            } else {
                noteElement.remove();
                resolve();
            }
        });
    }
    
    /**
     * 清空五线谱
     */
    clearStaff() {
        // 移除所有音符和临时符号
        this.notesGroup.innerHTML = '';
        this.accidentalsGroup.innerHTML = '';
        
        // 移除滤镜
        const filters = this.svg.querySelectorAll('filter');
        filters.forEach(filter => filter.remove());
    }
    
    /**
     * 获取音符在Y轴的位置
     */
    getNoteYPosition(note) {
        return this.notePositions[note];
    }
    
    /**
     * 获取指定位置的音符
     */
    getNoteAtPosition(y) {
        let closestNote = null;
        let minDistance = Infinity;
        
        Object.entries(this.notePositions).forEach(([note, position]) => {
            const distance = Math.abs(y - position);
            if (distance < minDistance) {
                minDistance = distance;
                closestNote = note;
            }
        });
        
        return closestNote;
    }
    
    /**
     * 绘制调号
     */
    drawKeySignature(key, clef = 'treble') {
        const accidentals = this.getKeySignatureAccidentals(key);
        let x = this.margin.left + 50;
        
        accidentals.forEach(accidental => {
            const accidentalElement = this.drawAccidental(x, accidental.y, accidental.type);
            this.accidentalsGroup.appendChild(accidentalElement);
            x += 15;
        });
    }
    
    /**
     * 获取调号的升降号配置
     */
    getKeySignatureAccidentals(key) {
        const keySignatures = {
            'C': [], 'Am': [],
            'G': [{ type: 'sharp', y: this.notePositions['F4'] }], 
            'Em': [{ type: 'sharp', y: this.notePositions['F4'] }],
            'D': [
                { type: 'sharp', y: this.notePositions['F4'] },
                { type: 'sharp', y: this.notePositions['C4'] }
            ],
            'Bm': [
                { type: 'sharp', y: this.notePositions['F4'] },
                { type: 'sharp', y: this.notePositions['C4'] }
            ],
            'F': [{ type: 'flat', y: this.notePositions['B4'] }],
            'Dm': [{ type: 'flat', y: this.notePositions['B4'] }]
        };
        
        return keySignatures[key] || [];
    }
    
    /**
     * 设置五线谱颜色
     */
    setStaffColor(color) {
        this.staffColor = color;
    }
    
    /**
     * 设置音符颜色
     */
    setNoteColor(color) {
        this.noteColor = color;
    }
    
    /**
     * 设置音符大小
     */
    setNoteSize(size) {
        this.noteRadius = size;
    }
    
    /**
     * 导出SVG为字符串
     */
    exportSVG() {
        return new XMLSerializer().serializeToString(this.svg);
    }
    
    /**
     * 从字符串导入SVG
     */
    importSVG(svgString) {
        const parser = new DOMParser();
        const svgDoc = parser.parseFromString(svgString, 'image/svg+xml');
        const newSvg = svgDoc.documentElement;
        
        // 替换当前SVG
        this.svg.parentNode.replaceChild(newSvg, this.svg);
        this.svg = newSvg;
        
        // 重新初始化组引用
        this.mainGroup = this.svg.querySelector('#staff-main-group');
        this.notesGroup = this.svg.querySelector('#notes-group');
        this.accidentalsGroup = this.svg.querySelector('#accidentals-group');
    }
}

// 音乐符号工具类
export class MusicSymbols {
    /**
     * 创建SVG路径数据
     */
    static createNotePath(x, y, radius, duration = 'quarter') {
        let path = '';
        
        switch (duration) {
            case 'whole':
                path = `M ${x - radius} ${y} A ${radius} ${radius * 0.7} 0 1 0 ${x + radius} ${y} 
                        A ${radius} ${radius * 0.7} 0 1 0 ${x - radius} ${y}`;
                break;
            case 'half':
                path = `M ${x - radius} ${y} A ${radius} ${radius * 0.7} 0 1 0 ${x + radius} ${y} 
                        A ${radius} ${radius * 0.7} 0 1 0 ${x - radius} ${y} M ${x + radius * 0.8} ${y} L ${x + radius * 0.8} ${y - 35}`;
                break;
            default:
                path = `M ${x - radius} ${y} A ${radius} ${radius * 0.7} 0 1 0 ${x + radius} ${y} 
                        A ${radius} ${radius * 0.7} 0 1 0 ${x - radius} ${y} M ${x + radius * 0.8} ${y} L ${x + radius * 0.8} ${y - 35}`;
        }
        
        return path;
    }
    
    /**
     * 创建升降号路径
     */
    static createAccidentalPath(x, y, type) {
        let path = '';
        
        switch (type) {
            case 'sharp':
                path = `M ${x - 6} ${y - 8} L ${x - 6} ${y + 8} M ${x + 6} ${y - 8} L ${x + 6} ${y + 8} 
                        M ${x - 10} ${y - 3} L ${x + 10} ${y - 3} M ${x - 10} ${y + 3} L ${x + 10} ${y + 3}`;
                break;
            case 'flat':
                path = `M ${x - 8} ${y - 10} Q ${x - 8} ${y - 15} ${x - 4} ${y - 15} Q ${x} ${y - 15} ${x} ${y - 10} 
                        L ${x} ${y + 10} M ${x - 8} ${y + 5} Q ${x + 4} ${y + 5} ${x + 8} ${y}`;
                break;
            case 'natural':
                path = `M ${x - 8} ${y - 10} L ${x + 8} ${y - 10} L ${x + 8} ${y + 10} L ${x - 8} ${y + 10} Z 
                        M ${x - 6} ${y - 6} L ${x + 6} ${y - 6} L ${x + 6} ${y + 6} L ${x - 6} ${y + 6} Z`;
                break;
        }
        
        return path;
    }
    
    /**
     * 创建休止符路径
     */
    static createRestPath(x, y, duration) {
        let path = '';
        
        switch (duration) {
            case 'whole':
                path = `M ${x - 8} ${y - 5} L ${x + 8} ${y - 5} L ${x + 8} ${y - 1} L ${x - 8} ${y - 1} Z`;
                break;
            case 'half':
                path = `M ${x - 8} ${y + 15} L ${x + 8} ${y + 15} L ${x + 8} ${y + 19} L ${x - 8} ${y + 19} Z`;
                break;
            case 'quarter':
                path = `M ${x} ${y + 10} Q ${x + 3} ${y + 5} ${x} ${y} Q ${x - 3} ${y + 5} ${x} ${y + 10} 
                        M ${x + 2} ${y + 8} L ${x + 2} ${y + 20} Q ${x + 5} ${y + 25} ${x + 8} ${y + 20}`;
                break;
        }
        
        return path;
    }
}

export default StaffRenderer;