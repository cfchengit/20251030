let quizData; // 用於儲存載入的 CSV 表格
let questions = []; // 儲存處理過的題目物件
let currentQuestionIndex = 0;
let currentOptions = []; // 用於儲存當前題目隨機排序後的選項
let score = 0;
let gameState = 'start'; // 遊戲狀態: 'start', 'quiz', 'results'

// --- 特效相關變數 ---
let cursorParticles = []; // 游標粒子效果
let selectionEffects = []; // 選項點擊效果

// --- 畫面配置變數 ---
let optionBoxes = []; // 選項按鈕的邊界
const optionHeight = 60;
const optionMargin = 20;

// ----------------------------------------
// 1. 預載入 (Preload)
// ----------------------------------------
function preload() {
    // 載入 CSV 檔案，指定 'csv' 格式和 'header' (第一行為標頭)
    quizData = loadTable('questions.csv', 'csv', 'header');
}

// ----------------------------------------
// 2. 設定 (Setup)
// ----------------------------------------
function setup() {
    createCanvas(windowWidth, windowHeight);
    textFont('Arial'); // 設置一個通用的字體
    processQuizData(); // 處理載入的 CSV 資料
    noCursor(); // 隱藏預設游標，我們將自繪特效
}

// ----------------------------------------
// 3. 繪圖 (Draw) - 主迴圈
// ----------------------------------------
function draw() {
    background(240, 245, 250); // 淺藍色背景

    // 根據不同的遊戲狀態繪製不同畫面
    switch (gameState) {
        case 'start':
            drawStartScreen();
            break;
        case 'quiz':
            drawQuizScreen();
            break;
        case 'results':
            drawResultsScreen();
            break;
    }

    // 繪製所有特效 (保持在最上層)
    drawCursorEffect();
    drawSelectionEffects();
}

// ----------------------------------------
// 視窗大小改變時的處理
// ----------------------------------------
function windowResized() {
    // 當視窗大小改變時，重新設定畫布大小
    resizeCanvas(windowWidth, windowHeight);
}


// ----------------------------------------
// 4. 資料處理
// ----------------------------------------
function processQuizData() {
    // 遍歷 CSV 中的每一行
    for (let row of quizData.rows) {
        let q = {
            question: row.get('Question'),
            options: [
                row.get('OptionA'),
                row.get('OptionB'),
                row.get('OptionC'),
                row.get('OptionD')
            ],
            answer: row.get('Answer')
        };
        questions.push(q);
    }
    // console.log(questions); // (除錯用) 檢查題目是否正確載入
}

// ----------------------------------------
// 5. 畫面繪製函式
// ----------------------------------------

// 繪製開始畫面
function drawStartScreen() {
    textAlign(CENTER, CENTER);
    fill(50);
    textSize(48);
    text('歡迎來到 p5.js 測驗系統', width / 2, height / 2 - 100);

    // 繪製開始按鈕
    let btnX = width / 2 - 150;
    let btnY = height / 2 + 50;
    let btnW = 300;
    let btnH = 80;

    // 按鈕互動效果
    if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
        fill(100, 200, 255); // 滑鼠懸停時變亮
        stroke(50, 150, 255);
        strokeWeight(4);
    } else {
        fill(150, 220, 255); // 預設顏色
        stroke(100, 180, 255);
        strokeWeight(2);
    }

    rect(btnX, btnY, btnW, btnH, 20); // 圓角矩形
    fill(0);
    noStroke();
    textSize(32);
    text('點擊開始', width / 2, height / 2 + 90);
}

// 繪製測驗畫面
function drawQuizScreen() {
    if (currentQuestionIndex >= questions.length) {
        // 如果題目答完了
        gameState = 'results';
        return;
    }

    let q = questions[currentQuestionIndex];
    optionBoxes = []; // 清空上一題的按鈕位置

    // 如果是新題目，就隨機排列選項
    if (currentOptions.length === 0) {
        currentOptions = shuffle(q.options);
    }

    // 繪製題號
    textAlign(LEFT, TOP);
    fill(100);
    let progressTextSize = constrain(width / 50, 12, 24);
    textSize(progressTextSize);
    text(`第 ${currentQuestionIndex + 1} / ${questions.length} 題`, 50, 30);

    // 繪製問題
    textAlign(CENTER, TOP); // 將文字對齊設定為上方置中
    fill(0);
    let questionTextSize = constrain(width / 25, 18, 48);
    textSize(questionTextSize);
    // 讓文字框從畫布寬度的 10% 開始，寬度為 80%，使其水平置中
    text(q.question, width * 0.1, height / 5, width * 0.8);

    // 繪製選項
    let startY = height / 2 - 40; // 稍微向上移動選項區塊
    let optionW = width * 0.4; // 每個選項的寬度
    let gap = width * 0.05; // 選項之間的間距
    let totalWidth = optionW * 2 + gap; // 兩個選項加上間距的總寬度
    let startX = (width - totalWidth) / 2; // 計算起始 X 座標以使其置中

    for (let i = 0; i < currentOptions.length; i++) {
        let row = floor(i / 2); // 計算在第幾排 (0 或 1)
        let col = i % 2;       // 計算在第幾欄 (0 或 1)

        let x = startX + col * (optionW + gap);
        let y = startY + row * (optionHeight + optionMargin * (height/800)); // 讓垂直間距也自適應
        let box = { x: x, y: y, w: optionW, h: optionHeight, index: i };
        optionBoxes.push(box); // 儲存按鈕邊界

        // 檢查滑鼠是否懸停
        if (mouseX > box.x && mouseX < box.x + box.w && mouseY > box.y && mouseY < box.y + box.h) {
            fill(220, 255, 220); // 懸停時的淺綠色
            stroke(100, 200, 100);
            strokeWeight(3);
        } else {
            fill(255); // 預設白色
            stroke(150);
            strokeWeight(1);
        }
        rect(box.x, box.y, box.w, box.h, 10); // 繪製選項按鈕

        // 繪製選項文字
        fill(0);
        noStroke();
        textAlign(LEFT, CENTER);
        let optionTextSize = constrain(width / 35, 14, 32);
        textSize(optionTextSize);
        text(currentOptions[i], box.x + 20, box.y + box.h / 2);
    }
}

// 繪製結果畫面 (包含動畫)
function drawResultsScreen() {
    let finalScore = (score / questions.length) * 100;

    // 根據分數決定要顯示哪個動畫
    if (finalScore >= 80) {
        drawPraiseAnimation(); // 稱讚的動畫
        fill(0, 150, 50); // 綠色
        textSize(48);
        textAlign(CENTER, CENTER);
        text(`太棒了！你的得分是 ${finalScore.toFixed(0)} 分`, width / 2, height / 2 - 50);
    } else if (finalScore >= 50) {
        drawEncouragementAnimation(color(50, 150, 255)); // 鼓勵的動畫 (藍色)
        fill(0, 100, 150); // 藍色
        textSize(48);
        textAlign(CENTER, CENTER);
        text(`不錯喔！你的得分是 ${finalScore.toFixed(0)} 分`, width / 2, height / 2 - 50);
    } else {
        drawEncouragementAnimation(color(255, 150, 50)); // 加油的動畫 (橘色)
        fill(150, 50, 0); // 棕紅色
        textSize(48);
        textAlign(CENTER, CENTER);
        text(`再接再厲！你的得分是 ${finalScore.toFixed(0)} 分`, width / 2, height / 2 - 50);
    }

    // 繪製重玩按鈕
    let btnX = width / 2 - 150;
    let btnY = height / 2 + 100;
    let btnW = 300;
    let btnH = 80;

    // 按鈕互動效果
    if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
        fill(255, 200, 100);
        stroke(255, 150, 0);
        strokeWeight(4);
    } else {
        fill(255, 220, 150);
        stroke(255, 180, 50);
        strokeWeight(2);
    }
    rect(btnX, btnY, btnW, btnH, 20);
    fill(0);
    noStroke();
    textSize(32);
    text('重新測驗', width / 2, height / 2 + 140);
}


// ----------------------------------------
// 6. 動畫與特效函式
// ----------------------------------------

// --- 稱讚動畫 (煙火) ---
function drawPraiseAnimation() {
    // 每 5 幀隨機在畫面上產生一個 "煙火"
    if (frameCount % 5 === 0) {
        let x = random(width);
        let y = random(height * 0.7); // 集中在畫面上半部
        let baseHue = random(360); // 隨機色相
        // 產生 20 個粒子
        for (let i = 0; i < 20; i++) {
            selectionEffects.push(new Particle(x, y, baseHue));
        }
    }
}

// --- 鼓勵動畫 (上升氣泡) ---
function drawEncouragementAnimation(baseColor) {
    // 每 3 幀隨機在畫面底部產生一個 "氣泡"
    if (frameCount % 3 === 0) {
        let x = random(width);
        let y = height + 20; // 從底部開始
        selectionEffects.push(new Bubble(x, y, baseColor));
    }
}

// --- 游標特效 ---
function drawCursorEffect() {
    // 在滑鼠位置產生新粒子
    cursorParticles.push(new CursorParticle(mouseX, mouseY));

    // 繪製並更新所有粒子
    for (let i = cursorParticles.length - 1; i >= 0; i--) {
        let p = cursorParticles[i];
        p.update();
        p.display();
        if (p.isFinished()) {
            cursorParticles.splice(i, 1); // 移除生命結束的粒子
        }
    }
    
    // 繪製一個主要游標
    fill(0, 150, 255, 150);
    noStroke();
    circle(mouseX, mouseY, 15);
}

// --- 點擊選項特效 ---
function drawSelectionEffects() {
    for (let i = selectionEffects.length - 1; i >= 0; i--) {
        let e = selectionEffects[i];
        e.update();
        e.display();
        if (e.isFinished()) {
            selectionEffects.splice(i, 1); // 移除結束的特效
        }
    }
}

// ----------------------------------------
// 7. 使用者互動
// ----------------------------------------
function mousePressed() {
    if (gameState === 'start') {
        // 檢查是否點擊開始按鈕
        let btnX = width / 2 - 150;
        let btnY = height / 2 + 50;
        let btnW = 300;
        let btnH = 80;
        if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
            gameState = 'quiz'; // 開始測驗
        }
    } else if (gameState === 'quiz') {
        // 檢查是否點擊了某個選項
        for (let box of optionBoxes) {
            if (mouseX > box.x && mouseX < box.x + box.w && mouseY > box.y && mouseY < box.y + box.h) {
                checkAnswer(box.index, box.x + box.w / 2, box.y + box.h / 2); // 檢查答案並傳入點擊位置
                break; // 點擊後跳出迴圈
            }
        }
    } else if (gameState === 'results') {
        // 檢查是否點擊重玩按鈕
        let btnX = width / 2 - 150;
        let btnY = height / 2 + 100;
        let btnW = 300;
        let btnH = 80;
        if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
            resetQuiz(); // 重置遊戲
        }
    }
}

// ----------------------------------------
// 8. 輔助函式
// ----------------------------------------

// 檢查答案
function checkAnswer(selectedIndex, clickX, clickY) {
    let q = questions[currentQuestionIndex];
    let selectedOption = currentOptions[selectedIndex];
    let isCorrect = (selectedOption === q.answer);

    if (isCorrect) {
        score++;
        // 產生 "正確" 的特效 (綠色)
        selectionEffects.push(new SelectionRing(clickX, clickY, color(0, 255, 0)));
    } else {
        // 產生 "錯誤" 的特效 (紅色)
        selectionEffects.push(new SelectionRing(clickX, clickY, color(255, 0, 0)));
    }

    // 移至下一題
    currentQuestionIndex++;
    currentOptions = []; // 清空當前選項，以便下一題重新隨機排列
}

// 重置測驗
function resetQuiz() {
    score = 0;
    currentQuestionIndex = 0;
    gameState = 'start';
    selectionEffects = []; // 清空結果畫面上的動畫粒子
}

// ----------------------------------------
// 9. 特效的 "類別 (Class)"
// ----------------------------------------

// --- 游標拖尾粒子 ---
class CursorParticle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = random(-1, 1); // 隨機x速度
        this.vy = random(-1, 1); // 隨機y速度
        this.size = random(3, 7);
        this.life = 50; // 生命值
        this.color = color(0, random(150, 255), 255, this.life * 5);
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life--;
        this.color.setAlpha(this.life * 5); // 隨生命值降低透明度
    }
    display() {
        noStroke();
        fill(this.color);
        circle(this.x, this.y, this.size);
    }
    isFinished() {
        return this.life <= 0;
    }
}

// --- 選項點擊特效 (擴散的圓環) ---
class SelectionRing {
    constructor(x, y, c) {
        this.x = x;
        this.y = y;
        this.color = c;
        this.size = 0; // 從 0 開始
        this.maxSize = 100;
        this.life = 30; // 生命值 (持續時間)
    }
    update() {
        this.size = lerp(this.size, this.maxSize, 0.2); // 緩動放大
        this.life--;
        this.color.setAlpha(this.life * (255 / 30)); // 逐漸變透明
    }
    display() {
        noFill();
        stroke(this.color);
        strokeWeight(4);
        circle(this.x, this.y, this.size);
    }
    isFinished() {
        return this.life <= 0;
    }
}

// --- 稱讚動畫粒子 (煙火) ---
class Particle {
    constructor(x, y, baseHue) {
        this.x = x;
        this.y = y;
        this.angle = random(TWO_PI); // 隨機角度
        this.speed = random(2, 8);
        this.vx = cos(this.angle) * this.speed;
        this.vy = sin(this.angle) * this.speed;
        this.gravity = 0.1;
        this.life = 100;
        colorMode(HSB, 360, 100, 100, 1);
        this.color = color(baseHue + random(-20, 20), 90, 90, 1);
        colorMode(RGB, 255); // 記得切換回來
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity; // 加上重力
        this.life -= 1.5;
    }
    display() {
        noStroke();
        this.color.setAlpha(this.life / 100);
        fill(this.color);
        circle(this.x, this.y, 8);
        this.color.setAlpha(1); // (p5.js HSB 模式 bug, 重設 alpha)
    }
    isFinished() {
        return this.life <= 0;
    }
}

// --- 鼓勵動畫粒子 (氣泡) ---
class Bubble {
    constructor(x, y, c) {
        this.x = x + random(-20, 20);
        this.y = y;
        this.vx = random(-1, 1);
        this.vy = random(-1, -4); // 往上飄
        this.size = random(10, 30);
        this.life = 120; // 飄得比較久
        this.color = c;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life--;
    }
    display() {
        noFill();
        this.color.setAlpha(this.life * 2);
        stroke(this.color);
        strokeWeight(2);
        circle(this.x, this.y, this.size);
    }
    isFinished() {
        return this.life <= 0;
    }
}
