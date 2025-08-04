const fs = require('fs');
const path = require('path');

class AdSenseVerifier {
    constructor() {
        this.results = {
            total: 0,
            passed: 0,
            failed: 0,
            pages: []
        };
        
        this.expectedCode = {
            scriptSrc: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6762879731814955',
            clientId: 'ca-pub-6762879731814955',
            crossorigin: 'crossorigin="anonymous"'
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
            { name: 'AdSense脚本URL', pattern: this.expectedCode.scriptSrc },
            { name: '发布商ID', pattern: this.expectedCode.clientId },
            { name: 'crossorigin属性', pattern: this.expectedCode.crossorigin },
            { name: 'async属性', pattern: 'async src="https://pagead2.googlesyndication.com' }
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

        // 检查Google AdSense注释
        if (content.includes('<!-- Google AdSense -->')) {
            console.log(`  ✅ Google AdSense注释: 存在`);
            result.checks['Google AdSense注释'] = true;
        } else {
            console.log(`  ⚠️ Google AdSense注释: 缺失`);
            result.checks['Google AdSense注释'] = false;
        }

        // 检查代码位置是否在head中
        const headMatch = content.match(/<head[\s\S]*?<\/head>/i);
        if (headMatch && headMatch[0].includes(this.expectedCode.scriptSrc)) {
            console.log(`  ✅ 代码位置: 在<head>中`);
            result.checks['代码位置'] = true;
        } else {
            console.log(`  ❌ 代码位置: 不在<head>中`);
            result.issues.push('代码位置不正确');
            result.passed = false;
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
        console.log('📊 Google AdSense 代码验证报告');
        console.log('='.repeat(80));
        console.log(`📅 验证时间: ${timestamp}`);
        console.log(`🆔 发布商ID: ${this.expectedCode.clientId}`);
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
            expectedClientId: this.expectedCode.clientId,
            summary: this.results,
            details: this.results.pages
        };

        fs.writeFileSync('adsense-verification-report.json', JSON.stringify(reportData, null, 2));
        console.log('\n📄 详细报告已保存到: adsense-verification-report.json');

        if (this.results.failed === 0) {
            console.log('\n🎉 恭喜！所有页面的Google AdSense代码都已正确配置！');
            console.log('💰 现在您的网站可以开始显示广告并产生收益了。');
        } else {
            console.log(`\n⚠️ 发现问题，请检查失败的 ${this.results.failed} 个页面。`);
        }
    }

    verifyAllPages() {
        console.log('📊 开始验证所有页面的 Google AdSense 代码...');
        console.log(`🎯 目标发布商ID: ${this.expectedCode.clientId}`);
        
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
const verifier = new AdSenseVerifier();
verifier.verifyAllPages();