// GAG Recipe 网站链接检测脚本
const fs = require('fs');
const path = require('path');
const http = require('http');

class LinkChecker {
    constructor() {
        this.results = {
            success: 0,
            error: 0,
            warning: 0,
            total: 0,
            details: []
        };
        
        this.testConfig = {
            // 本地文件检测
            files: [
                'index.html',
                'test.html',
                'link-test.html',
                'README.md',
                'robots.txt',
                'sitemap.xml',
                'llms.txt',
                'manifest.json',
                'sw.js',
                'favicon.ico',
                'assets/js/main.js',
                'assets/css/components.css',
                'api/recipes.json'
            ],
            
            // HTML文件中的锚点检测
            anchors: {
                'index.html': ['#hero', '#chrisp-timer', '#top-recipes', '#recipe-finder', '#recipes', '#community']
            }
        };
    }

    log(message) {
        const timestamp = new Date().toLocaleTimeString();
        console.log(`[${timestamp}] ${message}`);
    }

    async checkFileExists(filePath) {
        try {
            await fs.promises.access(filePath, fs.constants.F_OK);
            const stats = await fs.promises.stat(filePath);
            return {
                exists: true,
                size: stats.size,
                modified: stats.mtime
            };
        } catch (error) {
            return {
                exists: false,
                error: error.message
            };
        }
    }

    async checkHTMLAnchors(htmlFile, anchors) {
        try {
            const content = await fs.promises.readFile(htmlFile, 'utf8');
            const results = [];
            
            for (const anchor of anchors) {
                const elementId = anchor.substring(1); // 移除 #
                const hasElement = content.includes(`id="${elementId}"`) || 
                                 content.includes(`id='${elementId}'`) ||
                                 content.includes(`id=${elementId}`);
                
                results.push({
                    anchor,
                    exists: hasElement,
                    message: hasElement ? '锚点元素存在' : '锚点元素未找到'
                });
            }
            
            return results;
        } catch (error) {
            return [{
                anchor: 'file-error',
                exists: false,
                message: `无法读取文件: ${error.message}`
            }];
        }
    }

    async checkJSONValidity(jsonFile) {
        try {
            const content = await fs.promises.readFile(jsonFile, 'utf8');
            JSON.parse(content);
            return { valid: true, message: 'JSON格式正确' };
        } catch (error) {
            return { valid: false, message: `JSON格式错误: ${error.message}` };
        }
    }

    async checkCSSValidity(cssFile) {
        try {
            const content = await fs.promises.readFile(cssFile, 'utf8');
            // 简单的CSS语法检查
            const braceCount = (content.match(/\{/g) || []).length - (content.match(/\}/g) || []).length;
            if (braceCount !== 0) {
                return { valid: false, message: 'CSS括号不匹配' };
            }
            return { valid: true, message: 'CSS语法检查通过' };
        } catch (error) {
            return { valid: false, message: `CSS检查错误: ${error.message}` };
        }
    }

    async runFileTests() {
        this.log('开始检测文件存在性...');
        
        for (const file of this.testConfig.files) {
            this.results.total++;
            
            const result = await this.checkFileExists(file);
            
            if (result.exists) {
                let status = 'success';
                let message = `文件存在 (${result.size} bytes, 修改时间: ${result.modified.toLocaleString()})`;
                
                // 特殊文件类型的额外检查
                if (file.endsWith('.json')) {
                    const jsonCheck = await this.checkJSONValidity(file);
                    if (!jsonCheck.valid) {
                        status = 'warning';
                        message += ` | ${jsonCheck.message}`;
                    } else {
                        message += ` | ${jsonCheck.message}`;
                    }
                } else if (file.endsWith('.css')) {
                    const cssCheck = await this.checkCSSValidity(file);
                    if (!cssCheck.valid) {
                        status = 'warning';
                        message += ` | ${cssCheck.message}`;
                    } else {
                        message += ` | ${cssCheck.message}`;
                    }
                }
                
                if (status === 'success') {
                    this.results.success++;
                } else {
                    this.results.warning++;
                }
                
                this.log(`✅ ${file}: ${message}`);
            } else {
                this.results.error++;
                this.log(`❌ ${file}: 文件不存在 - ${result.error}`);
            }
            
            this.results.details.push({
                type: 'file',
                name: file,
                status: result.exists ? 'success' : 'error',
                message: result.exists ? `文件存在 (${result.size} bytes)` : `文件不存在 - ${result.error}`
            });
        }
    }

    async runAnchorTests() {
        this.log('开始检测HTML锚点...');
        
        for (const [htmlFile, anchors] of Object.entries(this.testConfig.anchors)) {
            const fileExists = await this.checkFileExists(htmlFile);
            
            if (!fileExists.exists) {
                this.log(`⚠️ ${htmlFile}: 文件不存在，跳过锚点检测`);
                continue;
            }
            
            const anchorResults = await this.checkHTMLAnchors(htmlFile, anchors);
            
            for (const result of anchorResults) {
                this.results.total++;
                
                if (result.exists) {
                    this.results.success++;
                    this.log(`✅ ${htmlFile}${result.anchor}: ${result.message}`);
                } else {
                    this.results.warning++;
                    this.log(`⚠️ ${htmlFile}${result.anchor}: ${result.message}`);
                }
                
                this.results.details.push({
                    type: 'anchor',
                    name: `${htmlFile}${result.anchor}`,
                    status: result.exists ? 'success' : 'warning',
                    message: result.message
                });
            }
        }
    }

    async checkDirectoryStructure() {
        this.log('检查目录结构...');
        
        const expectedDirs = ['assets', 'assets/js', 'assets/css', 'api'];
        
        for (const dir of expectedDirs) {
            this.results.total++;
            
            try {
                const stats = await fs.promises.stat(dir);
                if (stats.isDirectory()) {
                    this.results.success++;
                    this.log(`✅ 目录存在: ${dir}`);
                } else {
                    this.results.error++;
                    this.log(`❌ ${dir} 不是目录`);
                }
            } catch (error) {
                this.results.error++;
                this.log(`❌ 目录不存在: ${dir}`);
            }
            
            this.results.details.push({
                type: 'directory',
                name: dir,
                status: 'checked',
                message: '目录结构检查'
            });
        }
    }

    async checkCriticalContent() {
        this.log('检查关键内容...');
        
        // 检查index.html中的关键元素
        try {
            const indexContent = await fs.promises.readFile('index.html', 'utf8');
            
            const criticalElements = [
                { name: 'DOCTYPE声明', pattern: /<!DOCTYPE html>/i },
                { name: 'Alpine.js', pattern: /alpinejs/i },
                { name: 'Tailwind CSS', pattern: /tailwindcss/i },
                { name: 'GAG Recipe标题', pattern: /GAG Recipe/i },
                { name: 'Chris P计时器', pattern: /chris.*p.*timer/i },
                { name: '食谱查找器', pattern: /recipe.*finder/i },
                { name: 'Service Worker注册', pattern: /serviceWorker|sw\.js/i }
            ];
            
            for (const element of criticalElements) {
                this.results.total++;
                
                if (element.pattern.test(indexContent)) {
                    this.results.success++;
                    this.log(`✅ 关键内容存在: ${element.name}`);
                } else {
                    this.results.warning++;
                    this.log(`⚠️ 关键内容缺失: ${element.name}`);
                }
                
                this.results.details.push({
                    type: 'content',
                    name: element.name,
                    status: element.pattern.test(indexContent) ? 'success' : 'warning',
                    message: '关键内容检查'
                });
            }
        } catch (error) {
            this.log(`❌ 无法检查index.html内容: ${error.message}`);
        }
    }

    generateReport() {
        const successRate = ((this.results.success / this.results.total) * 100).toFixed(1);
        
        console.log('\n' + '='.repeat(60));
        console.log('GAG Recipe 网站链接检测报告');
        console.log('='.repeat(60));
        console.log(`检测时间: ${new Date().toLocaleString()}`);
        console.log(`总计检测项目: ${this.results.total}`);
        console.log(`✅ 成功: ${this.results.success}`);
        console.log(`❌ 失败: ${this.results.error}`);
        console.log(`⚠️ 警告: ${this.results.warning}`);
        console.log(`📊 成功率: ${successRate}%`);
        console.log('='.repeat(60));
        
        if (this.results.error > 0) {
            console.log('\n❌ 失败项目:');
            this.results.details.filter(d => d.status === 'error').forEach(detail => {
                console.log(`  - ${detail.name}: ${detail.message}`);
            });
        }
        
        if (this.results.warning > 0) {
            console.log('\n⚠️ 警告项目:');
            this.results.details.filter(d => d.status === 'warning').forEach(detail => {
                console.log(`  - ${detail.name}: ${detail.message}`);
            });
        }
        
        // 保存详细报告
        const reportData = {
            timestamp: new Date().toISOString(),
            summary: {
                total: this.results.total,
                success: this.results.success,
                error: this.results.error,
                warning: this.results.warning,
                successRate: successRate + '%'
            },
            details: this.results.details
        };
        
        fs.writeFileSync('link-check-report.json', JSON.stringify(reportData, null, 2));
        console.log('\n📄 详细报告已保存到: link-check-report.json');
    }

    async runAllTests() {
        console.log('🔍 开始 GAG Recipe 网站链接全面检测...\n');
        
        await this.checkDirectoryStructure();
        await this.runFileTests();
        await this.runAnchorTests();
        await this.checkCriticalContent();
        
        this.generateReport();
    }
}

// 运行检测
if (require.main === module) {
    const checker = new LinkChecker();
    checker.runAllTests().catch(error => {
        console.error('检测过程中发生错误:', error);
        process.exit(1);
    });
}

module.exports = LinkChecker;