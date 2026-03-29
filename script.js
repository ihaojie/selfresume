document.addEventListener('DOMContentLoaded', () => {
    const resumeInput = document.getElementById('resume-input');
    const jdInput = document.getElementById('jd-input');
    const analyzeBtn = document.getElementById('analyze-btn');
    const resultsSection = document.getElementById('results-section');
    const testDataSelect = document.getElementById('test-data');
    const loadBtn = document.getElementById('load-btn');

    // 加载测试数据
    loadBtn.addEventListener('click', () => {
        const selected = testDataSelect.value;
        if (selected && window.TEST_DATA && window.TEST_DATA[selected]) {
            resumeInput.value = window.TEST_DATA[selected].resume;
            jdInput.value = window.TEST_DATA[selected].jd;
            resultsSection.classList.add('hidden');
        } else {
            alert('请选择有效的测试数据');
        }
    });

    // 分析按钮点击事件
    analyzeBtn.addEventListener('click', () => {
        const resumeText = resumeInput.value.trim();
        const jdText = jdInput.value.trim();

        if (!resumeText || !jdText) {
            alert('请同时输入简历和职位描述（JD）');
            return;
        }

        analyzeResume(resumeText, jdText);
    });

    function analyzeResume(resume, jd) {
        // 1. 提取关键词 (模拟简单的分词和关键词提取)
        const jdKeywords = extractKeywords(jd);
        const resumeKeywords = extractKeywords(resume);

        // 2. 关键词匹配
        const matched = jdKeywords.filter(kw => resumeKeywords.includes(kw));
        const missing = jdKeywords.filter(kw => !resumeKeywords.includes(kw));

        // 3. 计算评分 (0-100)
        const matchRate = jdKeywords.length > 0 ? (matched.length / jdKeywords.length) : 0;
        const score = Math.round(matchRate * 100);

        // 4. 生成优化建议
        const suggestions = generateSuggestions(missing, jdKeywords);

        // 5. 生成对比示例
        const comparisons = generateComparisons(missing, resume);

        // 6. 更新 UI
        updateUI(score, jdKeywords, matched, missing, suggestions, comparisons);
    }

    function extractKeywords(text) {
        // 简单的关键词提取逻辑：匹配常见的技术栈、技能、工具等
        // 在实际应用中，这通常需要更复杂的 NLP 处理
        const commonKeywords = [
            'HTML', 'CSS', 'JavaScript', 'React', 'Vue', 'Node.js', 'Python', 'Java', 'SQL', 'Git',
            '产品设计', '原型设计', '需求分析', '项目管理', '沟通能力', '团队协作', '市场调研',
            '数据分析', 'SEO', 'SEM', '内容运营', '用户增长', '敏捷开发', 'Scrum', 'TypeScript',
            'Webpack', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'UI/UX', 'Figma', 'Sketch'
        ];
        
        const found = [];
        const lowerText = text.toUpperCase();
        
        commonKeywords.forEach(kw => {
            if (lowerText.includes(kw.toUpperCase())) {
                found.push(kw);
            }
        });

        // 也可以通过正则匹配一些通用的词汇
        const regexKeywords = text.match(/[\u4e00-\u9fa5]{2,4}/g) || [];
        // 简单过滤一些高频词（此处仅作演示）
        const filteredRegex = regexKeywords.filter(kw => kw.length >= 2 && jdKeywordsMock.includes(kw));
        
        return [...new Set([...found, ...filteredRegex])];
    }

    // 模拟 JD 中可能出现的中文关键词库
    const jdKeywordsMock = [
        '沟通', '协作', '负责', '优化', '开发', '设计', '管理', '分析', '执行', '策划', '推广', '运营'
    ];

    function generateSuggestions(missing, allJdKeywords) {
        const suggestions = [];
        
        if (missing.length > 0) {
            suggestions.push(`你的简历中缺少以下关键技能或经验：${missing.slice(0, 5).join('、')}。建议在相关项目描述中补充这些关键词。`);
        }
        
        if (missing.includes('React') || missing.includes('Vue')) {
            suggestions.push('JD 强调了前端框架经验，建议突出你在组件化开发和状态管理方面的实践。');
        }

        if (missing.includes('项目管理') || missing.includes('沟通')) {
            suggestions.push('该职位对软技能有要求，建议在简历中增加跨部门协作或带领团队的描述。');
        }

        suggestions.push('建议使用“动词+结果”的模式改写工作内容，例如“通过优化...提升了...%的效率”。');
        suggestions.push('确保简历排版简洁，核心技能放在显眼位置。');

        return suggestions;
    }

    function generateComparisons(missing, resume) {
        const comparisons = [
            {
                before: '负责公司官网的日常维护和代码编写。',
                after: '负责公司官网的响应式开发与性能优化，利用 HTML5/CSS3 提升页面加载速度 30%。',
                reason: '增加了具体的技能关键词和量化成果，更具说服力。'
            },
            {
                before: '参与了产品的需求讨论和原型设计。',
                after: '主导产品需求分析与原型设计，产出高质量 PRD，确保项目按时交付率提升 20%。',
                reason: '使用了更具主动性的动词（主导），并强调了产出物和效率提升。'
            }
        ];

        // 如果缺失某些关键词，可以针对性提供一个
        if (missing.length > 0) {
            comparisons.push({
                before: '在项目中使用过一些前端技术。',
                after: `深入应用 ${missing[0]} 等技术解决复杂业务场景下的性能瓶颈。`,
                reason: `针对 JD 要求的 ${missing[0]} 进行了针对性补强。`
            });
        }

        return comparisons;
    }

    function updateUI(score, jdKeywords, matched, missing, suggestions, comparisons) {
        resultsSection.classList.remove('hidden');

        // 更新评分
        const scoreEl = document.getElementById('match-score');
        scoreEl.innerText = score;
        
        const scoreCircle = document.querySelector('.score-circle');
        scoreCircle.style.background = `conic-gradient(var(--primary-color) ${score}%, var(--border-color) ${score}%)`;

        const commentEl = document.getElementById('score-comment');
        if (score >= 80) {
            commentEl.innerText = '非常匹配！你的简历与该职位契合度很高，建议微调后立即投递。';
            commentEl.style.color = 'var(--success-color)';
        } else if (score >= 60) {
            commentEl.innerText = '基本匹配。简历覆盖了核心要求，但仍有优化空间以提升竞争力。';
            commentEl.style.color = 'var(--warning-color)';
        } else {
            commentEl.innerText = '匹配度较低。建议根据 JD 深度优化简历，补充缺失的关键技能描述。';
            commentEl.style.color = 'var(--danger-color)';
        }

        // 更新关键词统计
        document.getElementById('jd-keywords-count').innerText = jdKeywords.length;
        document.getElementById('matched-keywords-count').innerText = matched.length;

        // 更新关键词列表
        const matchedContainer = document.getElementById('matched-keywords');
        matchedContainer.innerHTML = matched.map(kw => `<span class="tag matched">${kw}</span>`).join('');

        const missingContainer = document.getElementById('missing-keywords');
        missingContainer.innerHTML = missing.map(kw => `<span class="tag missing">${kw}</span>`).join('');

        // 更新优化建议
        const suggestionList = document.getElementById('optimization-suggestions');
        suggestionList.innerHTML = suggestions.map(s => `<li>${s}</li>`).join('');

        // 更新对比表格
        const comparisonBody = document.getElementById('comparison-body');
        comparisonBody.innerHTML = comparisons.map(c => `
            <div class="comparison-row">
                <div class="col before">${c.before}</div>
                <div class="col after">${c.after}</div>
                <div class="col reason">${c.reason}</div>
            </div>
        `).join('');

        // 滚动到结果区域
        resultsSection.scrollIntoView({ behavior: 'smooth' });
    }
});