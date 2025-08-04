const fs = require('fs');
const path = require('path');

class AnalyticsVerifier {
    constructor() {
        this.results = {
            total: 0,
            passed: 0,
            failed: 0,
            pages: []
        };
        
        this.expectedCode = {
            comment: '<!-- Google tag (gtag.js) -->',
            scriptSrc: 'https://www.googletagmanager.com/gtag/js?id=G-8CL2LCLZEP',
            trackingId: 'G-8CL2LCLZEP',
            dataLayer: 'window.dataLayer = window.dataLayer || [];',
            gtagFunction: 'function gtag(){dataLayer.push(arguments);}',
            gtagJs: "gtag('js', new Date());",
            gtagConfig: "gtag('config', 'G-8CL2LCLZEP');"
        };
    }

    verifyFile(filePath) {
        const fileName = path.basename(filePath);
        console.log(`\n🔍 检查 ${fileName}...`);
        
        if (!fs.existsSync(filePath)) {
            console.log(`❌ 文件不存在: ${fileName}`);
            return false;
        }

        const content = fs.readFileSync(filePath, 'utf8');
        const result = {
            fileName,
            passed: true,
            issues: [],
            checks: {}
        };

        // 检查各个组件
        const checks = [
            { name: 'Google tag注释', pattern: this.expectedCode.comment },
            { name: 'gtag.js脚本', pattern: this.expectedCode.scriptSrc },
            { name: '跟踪ID配置', pattern: this.expectedCode.trackingId },
            { name: 'dataLayer初始化', pattern: this.expectedCode.dataLayer },
            { name: 'gtag函数定义', pattern: this.expectedCode.gtagFunction },
            { name: 'gtag时间戳', pattern: this.expectedCode.gtagJs },
            { name: 'gtag配置', pattern: this.expectedCode.gtagConfig }
        ];

        checks.forEach(check => {
            const found = content.includes(check.pattern);
            result.checks[check.name] = found;
            
            if (found) {
                console.log(`  ✅ ${check.name}: 存在`);
            } else {
                console.log(`  ❌ ${check.name}: 缺失`);
                result.issues.push(check.name);
                result.passed = false;
            }
        });

        // 检查是否有旧的ID
        const oldIds = ['G-GYW3YX2BDD'];
        oldIds.forEach(oldId => {
            if (content.includes(oldId)) {
                console.log(`  ⚠️ 发现旧ID: ${oldId}`);
                result.issues.push(`包含旧ID: ${oldId}`);
                result.passed = false;
            }
        });

        // 检查Plausible Analytics是否也存在
        if (content.includes('click.pageview.click/js/script.js')) {
            console.log(`  ✅ Plausible Analytics: 存在`);
            result.checks['Plausible Analytics'] = true;
        } else {
            console.log(`  ⚠️ Plausible Analytics: 缺失`);
            result.checks['Plausible Analytics'] = false;
        }

        this.results.total++;
        if (result.passed) {
            this.results.passed++;
            console.log(`  🎉 ${fileName}: 验证通过`);
        } else {
            this.results.failed++;
            console.log(`  ❌ ${fileName}: 验证失败`);
        }

        this.results.pages.push(result);
        return result.passed;
    }

    generateReport() {
        const timestamp = new Date().toLocaleString('zh-CN');
        
        console.log('\n' + '='.repeat(80));
        console.log('📊 Google Analytics 代码验证报告');
        console.log('='.repeat(80));
        console.log(`📅 验证时间: ${timestamp}`);
        console.log(`🆔 目标跟踪ID: ${this.expectedCode.trackingId}`);
        console.log(`📄 总计页面: ${this.results.total}`);
        console.log(`✅ 通过验证: ${this.results.passed}`);
        console.log(`❌ 验证失败: ${this.results.failed}`);
        console.log(`📈 成功率: ${((this.results.passed / this.results.total) * 100).toFixed(1)}%`);
        console.log('='.repeat(80));

        // 详细结果
        this.results.pages.forEach(page => {
            const status = page.passed ? '✅' : '❌';
            console.log(`\n${status} ${page.fileName}`);
            
            if (page.issues.length > 0) {
                console.log(`  问题: ${page.issues.join(', ')}`);
            }
            
            // 显示检查详情
            Object.entries(page.checks).forEach(([check, passed]) => {
                const checkStatus = passed ? '✅' : '❌';
                console.log(`    ${checkStatus} ${check}`);
            });
        });

        // 保存报告
        const reportData = {
            timestamp,
            expectedTrackingId: this.expectedCode.trackingId,
            summary: this.results,
            details: this.results.pages
        };

        fs.writeFileSync('analytics-verification-report.json', JSON.stringify(reportData, null, 2));
        console.log('\n📄 详细报告已保存到: analytics-verification-report.json');

        if (this.results.failed === 0) {
            console.log('\n🎉 恭喜！所有页面的Google Analytics代码都已正确配置！');
        } else {
            console.log(`\n⚠️ 发现问题，请检查失败的 ${this.results.failed} 个页面。`);
        }
    }

    verifyAllPages() {
        console.log('📊 开始验证所有页面的 Google Analytics 代码...');
        console.log(`🎯 目标跟踪ID: ${this.expectedCode.trackingId}`);
        
        const htmlFiles = [
            'index.html',
            'privacy.html',
            'terms.html',
            'test.html',
            'link-test.html',
            'image-test.html'
        ];

        htmlFiles.forEach(file => {
            this.verifyFile(file);
        });

        this.generateReport();
    }
}

// 运行验证
const verifier = new AnalyticsVerifier();
verifier.verifyAllPages();