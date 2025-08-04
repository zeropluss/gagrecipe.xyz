// GAG Recipe Web链接测试工具
const http = require('http');
const https = require('https');
const url = require('url');
const fs = require('fs');

class WebLinkTester {
    constructor(baseUrl = 'http://localhost:8000') {
        this.baseUrl = baseUrl;
        this.results = {
            success: 0,
            error: 0,
            warning: 0,
            total: 0,
            details: []
        };
        
        this.testUrls = [
            // 主要页面
            { name: '主页', url: '/', type: 'page', expectedStatus: 200 },
            { name: '测试页面', url: '/test.html', type: 'page', expectedStatus: 200 },
            { name: '链接测试页面', url: '/link-test.html', type: 'page', expectedStatus: 200 },
            
            // 静态资源
            { name: 'CSS样式文件', url: '/assets/css/components.css', type: 'css', expectedStatus: 200 },
            { name: 'JavaScript主文件', url: '/assets/js/main.js', type: 'js', expectedStatus: 200 },
            { name: 'Service Worker', url: '/sw.js', type: 'js', expectedStatus: 200 },
            { name: '网站图标', url: '/favicon.ico', type: 'icon', expectedStatus: 200 },
            
            // API端点
            { name: '食谱API', url: '/api/recipes.json', type: 'json', expectedStatus: 200 },
            
            // SEO文件
            { name: 'robots.txt', url: '/robots.txt', type: 'text', expectedStatus: 200 },
            { name: 'sitemap.xml', url: '/sitemap.xml', type: 'xml', expectedStatus: 200 },
            { name: 'llms.txt', url: '/llms.txt', type: 'text', expectedStatus: 200 },
            { name: 'PWA清单', url: '/manifest.json', type: 'json', expectedStatus: 200 },
            
            // 锚点链接（通过主页测试）
            { name: 'Hero区域锚点', url: '/#hero', type: 'anchor', expectedStatus: 200 },
            { name: 'Chris P计时器锚点', url: '/#chrisp-timer', type: 'anchor', expectedStatus: 200 },
            { name: '食谱查找器锚点', url: '/#recipe-finder', type: 'anchor', expectedStatus: 200 },
            { name: '所有食谱锚点', url: '/#recipes', type: 'anchor', expectedStatus: 200 },
            { name: '社区锚点', url: '/#community', type: 'anchor', expectedStatus: 200 },
            
            // 404测试
            { name: '404错误测试', url: '/nonexistent-page.html', type: 'error', expectedStatus: 404 }
        ];
        
        // 外部CDN链接测试
        this.externalUrls = [
            { name: 'Tailwind CSS CDN', url: 'https://cdn.tailwindcss.com', type: 'external' },
            { name: 'Alpine.js CDN', url: 'https://unpkg.com/alpinejs@3.x.x/dist/cdn.min.js', type: 'external' },
            { name: 'Chart.js CDN', url: 'https://cdn.jsdelivr.net/npm/chart.js', type: 'external' },
            { name: 'Fuse.js CDN', url: 'https://cdn.jsdelivr.net/npm/fuse.js@6.6.2', type: 'external' },
            { name: 'Google Fonts', url: 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap', type: 'external' }
        ];
    }

    log(message) {
        const timestamp = new Date().toLocaleTimeString();
        console.log(`[${timestamp}] ${message}`);
    }

    async makeRequest(testUrl, isExternal = false) {
        return new Promise((resolve) => {
            const fullUrl = isExternal ? testUrl : this.baseUrl + testUrl;
            const parsedUrl = url.parse(fullUrl);
            const client = parsedUrl.protocol === 'https:' ? https : http;
            
            const options = {
                hostname: parsedUrl.hostname,
                port: parsedUrl.port,
                path: parsedUrl.path,
                method: 'GET',
                timeout: 10000,
                headers: {
                    'User-Agent': 'GAG-Recipe-Link-Tester/1.0'
                }
            };

            const req = client.request(options, (res) => {
                let data = '';
                
                res.on('data', chunk => {
                    data += chunk;
                });
                
                res.on('end', () => {
                    resolve({
                        status: res.statusCode,
                        headers: res.headers,
                        data: data.substring(0, 1000), // 只保留前1000字符
                        success: res.statusCode >= 200 && res.statusCode < 400
                    });
                });
            });

            req.on('error', (error) => {
                resolve({
                    status: 0,
                    error: error.message,
                    success: false
                });
            });

            req.on('timeout', () => {
                req.destroy();
                resolve({
                    status: 0,
                    error: 'Request timeout',
                    success: false
                });
            });

            req.end();
        });
    }

    async testUrl(testItem) {
        this.results.total++;
        
        const result = await this.makeRequest(testItem.url);
        
        let status, message;
        
        if (result.success) {
            if (testItem.expectedStatus && result.status === testItem.expectedStatus) {
                status = 'success';
                message = `状态: ${result.status} | 内容类型: ${result.headers['content-type'] || '未知'}`;
                this.results.success++;
            } else if (!testItem.expectedStatus) {
                status = 'success';
                message = `状态: ${result.status} | 内容类型: ${result.headers['content-type'] || '未知'}`;
                this.results.success++;
            } else {
                status = 'warning';
                message = `状态: ${result.status} (期望: ${testItem.expectedStatus}) | 内容类型: ${result.headers['content-type'] || '未知'}`;
                this.results.warning++;
            }
        } else {
            if (testItem.type === 'error' && result.status === testItem.expectedStatus) {
                status = 'success';
                message = `正确返回404错误`;
                this.results.success++;
            } else {
                status = 'error';
                message = result.error || `HTTP错误: ${result.status}`;
                this.results.error++;
            }
        }
        
        // 特殊内容检查
        if (result.success && result.data) {
            if (testItem.type === 'page' && !result.data.includes('<!DOCTYPE html>')) {
                status = 'warning';
                message += ' | 警告: 不是有效的HTML页面';
                if (status === 'success') {
                    this.results.success--;
                    this.results.warning++;
                }
            }
            
            if (testItem.type === 'json') {
                try {
                    // 只检查完整的JSON响应，不检查截断的数据
                    if (result.data.length < 1000 || result.data.trim().endsWith('}') || result.data.trim().endsWith(']')) {
                        JSON.parse(result.data);
                        message += ' | JSON格式正确';
                    } else {
                        message += ' | JSON格式检查跳过（数据截断）';
                    }
                } catch (e) {
                    // 如果是因为数据截断导致的解析错误，不算作警告
                    if (result.data.length >= 1000) {
                        message += ' | JSON格式检查跳过（数据截断）';
                    } else {
                        status = 'warning';
                        message += ' | 警告: JSON格式有问题';
                        if (status === 'success') {
                            this.results.success--;
                            this.results.warning++;
                        }
                    }
                }
            }
        }
        
        this.results.details.push({
            name: testItem.name,
            url: testItem.url,
            type: testItem.type,
            status,
            httpStatus: result.status,
            message
        });
        
        const statusIcon = {
            'success': '✅',
            'warning': '⚠️',
            'error': '❌'
        }[status];
        
        this.log(`${statusIcon} ${testItem.name}: ${message}`);
        
        return { status, message };
    }

    async testExternalUrl(testItem) {
        this.results.total++;
        
        const result = await this.makeRequest(testItem.url, true);
        
        let status, message;
        
        if (result.success) {
            status = 'success';
            message = `状态: ${result.status} | 外部资源可访问`;
            this.results.success++;
        } else {
            status = 'warning'; // 外部链接失败不算严重错误
            message = result.error || `外部资源不可访问: ${result.status}`;
            this.results.warning++;
        }
        
        this.results.details.push({
            name: testItem.name,
            url: testItem.url,
            type: testItem.type,
            status,
            httpStatus: result.status,
            message
        });
        
        const statusIcon = {
            'success': '✅',
            'warning': '⚠️',
            'error': '❌'
        }[status];
        
        this.log(`${statusIcon} ${testItem.name}: ${message}`);
        
        return { status, message };
    }

    async checkServerStatus() {
        this.log('检查本地服务器状态...');
        
        try {
            const result = await this.makeRequest('/');
            if (result.success) {
                this.log(`✅ 本地服务器运行正常 (${this.baseUrl})`);
                return true;
            } else {
                this.log(`❌ 本地服务器无响应: ${result.error || result.status}`);
                return false;
            }
        } catch (error) {
            this.log(`❌ 无法连接到本地服务器: ${error.message}`);
            return false;
        }
    }

    async runAllTests() {
        console.log('🌐 开始 GAG Recipe Web链接全面测试...\n');
        
        // 检查服务器状态
        const serverOk = await this.checkServerStatus();
        if (!serverOk) {
            console.log('\n❌ 本地服务器未运行，请先启动服务器:');
            console.log('   python -m http.server 8000');
            console.log('   或');
            console.log('   npx serve . -p 8000');
            return;
        }
        
        console.log('\n📄 测试本地页面和资源...');
        for (const testItem of this.testUrls) {
            await this.testUrl(testItem);
            await new Promise(resolve => setTimeout(resolve, 100)); // 避免请求过快
        }
        
        console.log('\n🌍 测试外部CDN链接...');
        for (const testItem of this.externalUrls) {
            await this.testExternalUrl(testItem);
            await new Promise(resolve => setTimeout(resolve, 200)); // 外部请求间隔更长
        }
        
        this.generateReport();
    }

    generateReport() {
        const successRate = ((this.results.success / this.results.total) * 100).toFixed(1);
        
        console.log('\n' + '='.repeat(60));
        console.log('GAG Recipe Web链接测试报告');
        console.log('='.repeat(60));
        console.log(`测试时间: ${new Date().toLocaleString()}`);
        console.log(`服务器地址: ${this.baseUrl}`);
        console.log(`总计测试项目: ${this.results.total}`);
        console.log(`✅ 成功: ${this.results.success}`);
        console.log(`❌ 失败: ${this.results.error}`);
        console.log(`⚠️ 警告: ${this.results.warning}`);
        console.log(`📊 成功率: ${successRate}%`);
        console.log('='.repeat(60));
        
        // 按类型分组显示结果
        const groupedResults = {};
        this.results.details.forEach(detail => {
            if (!groupedResults[detail.type]) {
                groupedResults[detail.type] = [];
            }
            groupedResults[detail.type].push(detail);
        });
        
        Object.entries(groupedResults).forEach(([type, items]) => {
            const successCount = items.filter(item => item.status === 'success').length;
            const totalCount = items.length;
            console.log(`\n📂 ${type.toUpperCase()}: ${successCount}/${totalCount} 成功`);
            
            items.forEach(item => {
                const icon = item.status === 'success' ? '✅' : item.status === 'warning' ? '⚠️' : '❌';
                console.log(`  ${icon} ${item.name} (${item.httpStatus})`);
            });
        });
        
        if (this.results.error > 0) {
            console.log('\n❌ 严重错误项目:');
            this.results.details.filter(d => d.status === 'error').forEach(detail => {
                console.log(`  - ${detail.name}: ${detail.message}`);
            });
        }
        
        // 保存详细报告
        const reportData = {
            timestamp: new Date().toISOString(),
            baseUrl: this.baseUrl,
            summary: {
                total: this.results.total,
                success: this.results.success,
                error: this.results.error,
                warning: this.results.warning,
                successRate: successRate + '%'
            },
            details: this.results.details
        };
        
        fs.writeFileSync('web-link-test-report.json', JSON.stringify(reportData, null, 2));
        console.log('\n📄 详细报告已保存到: web-link-test-report.json');
        
        // 给出建议
        if (this.results.error === 0 && this.results.warning === 0) {
            console.log('\n🎉 恭喜！所有链接测试都通过了！');
            console.log('您的网站已经准备好部署了。');
        } else if (this.results.error === 0) {
            console.log('\n✨ 很好！没有严重错误，只有一些警告需要注意。');
        } else {
            console.log('\n⚠️ 发现一些问题需要修复后再部署。');
        }
    }
}

// 运行测试
if (require.main === module) {
    const baseUrl = process.argv[2] || 'http://localhost:8000';
    const tester = new WebLinkTester(baseUrl);
    
    tester.runAllTests().catch(error => {
        console.error('测试过程中发生错误:', error);
        process.exit(1);
    });
}

module.exports = WebLinkTester;