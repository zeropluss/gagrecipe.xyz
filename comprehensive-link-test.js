const http = require('http');
const fs = require('fs');
const path = require('path');

class ComprehensiveLinkTester {
    constructor() {
        this.baseUrl = 'http://localhost:8000';
        this.results = {
            total: 0,
            passed: 0,
            failed: 0,
            warnings: 0,
            tests: []
        };
    }

    async testUrl(url, description, expectedStatus = 200) {
        return new Promise((resolve) => {
            const startTime = Date.now();
            
            http.get(url, (res) => {
                const responseTime = Date.now() - startTime;
                const success = res.statusCode === expectedStatus;
                
                const result = {
                    url,
                    description,
                    statusCode: res.statusCode,
                    expectedStatus,
                    success,
                    responseTime,
                    contentType: res.headers['content-type'] || 'unknown'
                };

                this.results.total++;
                if (success) {
                    this.results.passed++;
                    console.log(`✅ ${description}: ${res.statusCode} (${responseTime}ms)`);
                } else {
                    this.results.failed++;
                    console.log(`❌ ${description}: ${res.statusCode} (期望: ${expectedStatus})`);
                }

                this.results.tests.push(result);
                resolve(result);
            }).on('error', (err) => {
                const result = {
                    url,
                    description,
                    statusCode: 'ERROR',
                    expectedStatus,
                    success: false,
                    responseTime: Date.now() - startTime,
                    error: err.message
                };

                this.results.total++;
                this.results.failed++;
                console.log(`❌ ${description}: ERROR - ${err.message}`);
                this.results.tests.push(result);
                resolve(result);
            });
        });
    }

    async checkInternalLinks() {
        console.log('\n📄 检查内部页面链接...');
        
        const internalLinks = [
            { url: `${this.baseUrl}/`, desc: '主页' },
            { url: `${this.baseUrl}/privacy.html`, desc: '隐私政策页面' },
            { url: `${this.baseUrl}/terms.html`, desc: '服务条款页面' },
            { url: `${this.baseUrl}/test.html`, desc: '测试页面' },
            { url: `${this.baseUrl}/link-test.html`, desc: '链接测试页面' }
        ];

        for (const link of internalLinks) {
            await this.testUrl(link.url, link.desc);
        }
    }

    async checkAssetLinks() {
        console.log('\n📁 检查资源文件链接...');
        
        const assetLinks = [
            { url: `${this.baseUrl}/assets/js/main.js`, desc: 'JavaScript主文件' },
            { url: `${this.baseUrl}/assets/css/components.css`, desc: 'CSS样式文件' },
            { url: `${this.baseUrl}/favicon.ico`, desc: '网站图标' },
            { url: `${this.baseUrl}/favicon.png`, desc: 'PNG图标' },
            { url: `${this.baseUrl}/sw.js`, desc: 'Service Worker' },
            { url: `${this.baseUrl}/manifest.json`, desc: 'PWA清单' }
        ];

        for (const link of assetLinks) {
            await this.testUrl(link.url, link.desc);
        }
    }

    async checkDataFiles() {
        console.log('\n📊 检查数据文件链接...');
        
        const dataLinks = [
            { url: `${this.baseUrl}/api/recipes.json`, desc: '食谱API数据' },
            { url: `${this.baseUrl}/robots.txt`, desc: 'robots.txt' },
            { url: `${this.baseUrl}/sitemap.xml`, desc: '网站地图' },
            { url: `${this.baseUrl}/llms.txt`, desc: 'LLM指南文件' }
        ];

        for (const link of dataLinks) {
            await this.testUrl(link.url, link.desc);
        }
    }

    async checkAnchorLinks() {
        console.log('\n⚓ 检查页面锚点链接...');
        
        const anchorLinks = [
            { url: `${this.baseUrl}/#hero`, desc: 'Hero区域锚点' },
            { url: `${this.baseUrl}/#chrisp-timer`, desc: 'Chris P计时器锚点' },
            { url: `${this.baseUrl}/#top-recipes`, desc: '热门食谱锚点' },
            { url: `${this.baseUrl}/#recipe-finder`, desc: '食谱查找器锚点' },
            { url: `${this.baseUrl}/#recipes`, desc: '所有食谱锚点' },
            { url: `${this.baseUrl}/#community`, desc: '社区锚点' }
        ];

        for (const link of anchorLinks) {
            await this.testUrl(link.url, link.desc);
        }
    }

    async checkImageLinks() {
        console.log('\n🖼️ 检查图片文件链接...');
        
        const imageLinks = [
            { 
                url: `${this.baseUrl}/image/ChatGPT%20Image%20Aug%204,%202025,%2005_03_11%20PM.png`, 
                desc: '网站Logo图片' 
            },
            { 
                url: `${this.baseUrl}/image/%E4%B8%8B%E8%BD%BD.jpg`, 
                desc: '装饰图片1' 
            },
            { 
                url: `${this.baseUrl}/image/%E4%B8%8B%E8%BD%BD%20(1).jpg`, 
                desc: '装饰图片2' 
            },
            { 
                url: `${this.baseUrl}/image/%E4%B8%8B%E8%BD%BD%20(2).jpg`, 
                desc: '装饰图片3' 
            }
        ];

        for (const link of imageLinks) {
            await this.testUrl(link.url, link.desc);
        }
    }

    async checkErrorPages() {
        console.log('\n🚫 检查错误页面处理...');
        
        await this.testUrl(`${this.baseUrl}/nonexistent-page.html`, '404错误测试', 404);
    }

    async checkServerStatus() {
        console.log('🔍 检查服务器状态...');
        
        try {
            await this.testUrl(this.baseUrl, '服务器根路径');
            console.log('✅ 本地服务器运行正常');
            return true;
        } catch (error) {
            console.log('❌ 本地服务器无法访问');
            console.log('💡 请确保运行: python -m http.server 8000');
            return false;
        }
    }

    generateReport() {
        const timestamp = new Date().toLocaleString('zh-CN');
        const successRate = ((this.results.passed / this.results.total) * 100).toFixed(1);
        
        console.log('\n' + '='.repeat(80));
        console.log('🔗 GAG Recipe 网站链接全面测试报告');
        console.log('='.repeat(80));
        console.log(`📅 测试时间: ${timestamp}`);
        console.log(`🌐 服务器地址: ${this.baseUrl}`);
        console.log(`📊 总计测试: ${this.results.total}`);
        console.log(`✅ 成功: ${this.results.passed}`);
        console.log(`❌ 失败: ${this.results.failed}`);
        console.log(`⚠️ 警告: ${this.results.warnings}`);
        console.log(`📈 成功率: ${successRate}%`);
        console.log('='.repeat(80));

        // 按类型分组显示结果
        const categories = {
            '页面': this.results.tests.filter(t => t.url.includes('.html') || t.url.endsWith('/')),
            '资源文件': this.results.tests.filter(t => 
                t.url.includes('/assets/') || 
                t.url.includes('favicon') || 
                t.url.includes('sw.js') || 
                t.url.includes('manifest.json')
            ),
            '数据文件': this.results.tests.filter(t => 
                t.url.includes('.json') || 
                t.url.includes('.txt') || 
                t.url.includes('.xml')
            ),
            '锚点链接': this.results.tests.filter(t => t.url.includes('#')),
            '图片文件': this.results.tests.filter(t => t.url.includes('/image/')),
            '错误测试': this.results.tests.filter(t => t.expectedStatus === 404)
        };

        Object.entries(categories).forEach(([category, tests]) => {
            if (tests.length > 0) {
                const passed = tests.filter(t => t.success).length;
                console.log(`\n📂 ${category}: ${passed}/${tests.length} 成功`);
                tests.forEach(test => {
                    const status = test.success ? '✅' : '❌';
                    const time = test.responseTime ? ` (${test.responseTime}ms)` : '';
                    console.log(`  ${status} ${test.description} (${test.statusCode})${time}`);
                });
            }
        });

        // 保存详细报告
        const reportData = {
            timestamp,
            baseUrl: this.baseUrl,
            summary: this.results,
            categories
        };

        fs.writeFileSync('comprehensive-link-test-report.json', JSON.stringify(reportData, null, 2));
        console.log('\n📄 详细报告已保存到: comprehensive-link-test-report.json');

        // 给出建议
        if (this.results.failed > 0) {
            console.log('\n⚠️ 发现问题，建议检查:');
            this.results.tests.filter(t => !t.success).forEach(test => {
                console.log(`  • ${test.description}: ${test.error || test.statusCode}`);
            });
        } else {
            console.log('\n🎉 恭喜！所有链接测试都通过了！');
            console.log('✨ 您的网站已经准备好部署了。');
        }
    }

    async runAllTests() {
        console.log('🔗 开始 GAG Recipe 网站链接全面测试...\n');
        
        // 检查服务器状态
        const serverOk = await this.checkServerStatus();
        if (!serverOk) {
            return;
        }

        // 运行所有测试
        await this.checkInternalLinks();
        await this.checkAssetLinks();
        await this.checkDataFiles();
        await this.checkAnchorLinks();
        await this.checkImageLinks();
        await this.checkErrorPages();

        // 生成报告
        this.generateReport();
    }
}

// 运行测试
const tester = new ComprehensiveLinkTester();
tester.runAllTests().catch(console.error);