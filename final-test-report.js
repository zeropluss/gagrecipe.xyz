// GAG Recipe 最终综合测试报告
const fs = require('fs');
const path = require('path');

class FinalTestReport {
    constructor() {
        this.reportData = {
            timestamp: new Date().toISOString(),
            testSuite: 'GAG Recipe 网站综合测试',
            version: '1.0.0',
            summary: {
                totalTests: 0,
                passedTests: 0,
                failedTests: 0,
                warningTests: 0,
                overallStatus: 'PENDING'
            },
            categories: {
                fileSystem: { name: '文件系统测试', status: 'PENDING', details: null },
                webLinks: { name: 'Web链接测试', status: 'PENDING', details: null },
                functionality: { name: '功能测试', status: 'PENDING', details: null },
                performance: { name: '性能测试', status: 'PENDING', details: null },
                seo: { name: 'SEO优化测试', status: 'PENDING', details: null }
            },
            recommendations: [],
            deploymentReadiness: false
        };
    }

    loadTestResults() {
        // 加载文件系统测试结果
        try {
            const linkCheckReport = JSON.parse(fs.readFileSync('link-check-report.json', 'utf8'));
            this.reportData.categories.fileSystem.details = linkCheckReport;
            this.reportData.categories.fileSystem.status = 
                linkCheckReport.summary.error === 0 ? 'PASSED' : 'FAILED';
        } catch (error) {
            this.reportData.categories.fileSystem.status = 'ERROR';
            this.reportData.categories.fileSystem.details = { error: error.message };
        }

        // 加载Web链接测试结果
        try {
            const webLinkReport = JSON.parse(fs.readFileSync('web-link-test-report.json', 'utf8'));
            this.reportData.categories.webLinks.details = webLinkReport;
            this.reportData.categories.webLinks.status = 
                webLinkReport.summary.error === 0 ? 'PASSED' : 'FAILED';
        } catch (error) {
            this.reportData.categories.webLinks.status = 'ERROR';
            this.reportData.categories.webLinks.details = { error: error.message };
        }
    }

    runFunctionalityTests() {
        console.log('🔧 运行功能测试...');
        
        const functionalityTests = [];
        
        // 检查主要HTML文件的关键功能
        try {
            const indexContent = fs.readFileSync('index.html', 'utf8');
            
            // Alpine.js 功能检查
            const hasAlpineDirectives = /x-data|x-show|x-if|x-for|@click/g.test(indexContent);
            functionalityTests.push({
                name: 'Alpine.js 交互功能',
                status: hasAlpineDirectives ? 'PASSED' : 'FAILED',
                message: hasAlpineDirectives ? '检测到Alpine.js指令' : '未检测到Alpine.js指令'
            });

            // 响应式设计检查
            const hasResponsiveClasses = /md:|lg:|sm:|xl:/g.test(indexContent);
            functionalityTests.push({
                name: '响应式设计',
                status: hasResponsiveClasses ? 'PASSED' : 'FAILED',
                message: hasResponsiveClasses ? '检测到响应式CSS类' : '未检测到响应式CSS类'
            });

            // PWA功能检查
            const hasServiceWorker = /serviceWorker|sw\.js/g.test(indexContent);
            const hasManifest = /manifest\.json|rel="manifest"/g.test(indexContent);
            functionalityTests.push({
                name: 'PWA功能',
                status: (hasServiceWorker && hasManifest) ? 'PASSED' : 'WARNING',
                message: `Service Worker: ${hasServiceWorker ? '✓' : '✗'}, Manifest: ${hasManifest ? '✓' : '✗'}`
            });

            // 搜索功能检查
            const hasSearchFunctionality = /search|filter|find/gi.test(indexContent);
            functionalityTests.push({
                name: '搜索功能',
                status: hasSearchFunctionality ? 'PASSED' : 'WARNING',
                message: hasSearchFunctionality ? '检测到搜索相关功能' : '未明确检测到搜索功能'
            });

        } catch (error) {
            functionalityTests.push({
                name: '文件读取',
                status: 'ERROR',
                message: `无法读取index.html: ${error.message}`
            });
        }

        // 检查JavaScript功能
        try {
            const mainJsContent = fs.readFileSync('assets/js/main.js', 'utf8');
            
            // 食谱数据库功能
            const hasRecipeDatabase = /recipes|recipe/gi.test(mainJsContent);
            functionalityTests.push({
                name: '食谱数据库功能',
                status: hasRecipeDatabase ? 'PASSED' : 'FAILED',
                message: hasRecipeDatabase ? '检测到食谱相关代码' : '未检测到食谱相关代码'
            });

            // Chris P计时器功能
            const hasChrispTimer = /chris.*p|timer|countdown/gi.test(mainJsContent);
            functionalityTests.push({
                name: 'Chris P计时器功能',
                status: hasChrispTimer ? 'PASSED' : 'FAILED',
                message: hasChrispTimer ? '检测到计时器相关代码' : '未检测到计时器相关代码'
            });

        } catch (error) {
            functionalityTests.push({
                name: 'JavaScript检查',
                status: 'ERROR',
                message: `无法读取main.js: ${error.message}`
            });
        }

        const passedCount = functionalityTests.filter(t => t.status === 'PASSED').length;
        const totalCount = functionalityTests.length;
        
        this.reportData.categories.functionality.status = 
            passedCount === totalCount ? 'PASSED' : passedCount > totalCount / 2 ? 'WARNING' : 'FAILED';
        this.reportData.categories.functionality.details = {
            tests: functionalityTests,
            summary: { passed: passedCount, total: totalCount }
        };

        console.log(`✅ 功能测试完成: ${passedCount}/${totalCount} 通过`);
    }

    runPerformanceTests() {
        console.log('⚡ 运行性能测试...');
        
        const performanceTests = [];
        
        // 文件大小检查
        const fileSizeChecks = [
            { file: 'index.html', maxSize: 50 * 1024, name: '主页文件大小' }, // 50KB
            { file: 'assets/js/main.js', maxSize: 30 * 1024, name: 'JavaScript文件大小' }, // 30KB
            { file: 'assets/css/components.css', maxSize: 15 * 1024, name: 'CSS文件大小' }, // 15KB
            { file: 'api/recipes.json', maxSize: 20 * 1024, name: 'API数据文件大小' } // 20KB
        ];

        fileSizeChecks.forEach(check => {
            try {
                const stats = fs.statSync(check.file);
                const sizeKB = (stats.size / 1024).toFixed(1);
                const status = stats.size <= check.maxSize ? 'PASSED' : 'WARNING';
                
                performanceTests.push({
                    name: check.name,
                    status,
                    message: `${sizeKB}KB (限制: ${(check.maxSize / 1024).toFixed(0)}KB)`
                });
            } catch (error) {
                performanceTests.push({
                    name: check.name,
                    status: 'ERROR',
                    message: `文件不存在: ${error.message}`
                });
            }
        });

        // 图片优化检查
        const imageDir = 'image';
        if (fs.existsSync(imageDir)) {
            const imageFiles = fs.readdirSync(imageDir).filter(file => 
                /\.(jpg|jpeg|png|gif|webp)$/i.test(file)
            );
            
            performanceTests.push({
                name: '图片文件数量',
                status: imageFiles.length < 20 ? 'PASSED' : 'WARNING',
                message: `发现 ${imageFiles.length} 个图片文件`
            });
        }

        // 外部依赖检查
        try {
            const indexContent = fs.readFileSync('index.html', 'utf8');
            const externalScripts = (indexContent.match(/src="https?:\/\//g) || []).length;
            const externalStyles = (indexContent.match(/href="https?:\/\//g) || []).length;
            
            performanceTests.push({
                name: '外部依赖数量',
                status: (externalScripts + externalStyles) < 10 ? 'PASSED' : 'WARNING',
                message: `${externalScripts} 个外部脚本, ${externalStyles} 个外部样式`
            });
        } catch (error) {
            performanceTests.push({
                name: '外部依赖检查',
                status: 'ERROR',
                message: error.message
            });
        }

        const passedCount = performanceTests.filter(t => t.status === 'PASSED').length;
        const totalCount = performanceTests.length;
        
        this.reportData.categories.performance.status = 
            passedCount === totalCount ? 'PASSED' : passedCount > totalCount / 2 ? 'WARNING' : 'FAILED';
        this.reportData.categories.performance.details = {
            tests: performanceTests,
            summary: { passed: passedCount, total: totalCount }
        };

        console.log(`✅ 性能测试完成: ${passedCount}/${totalCount} 通过`);
    }

    runSEOTests() {
        console.log('🔍 运行SEO测试...');
        
        const seoTests = [];
        
        // 检查SEO文件存在性
        const seoFiles = ['robots.txt', 'sitemap.xml', 'llms.txt', 'manifest.json'];
        seoFiles.forEach(file => {
            const exists = fs.existsSync(file);
            seoTests.push({
                name: `${file} 文件`,
                status: exists ? 'PASSED' : 'FAILED',
                message: exists ? '文件存在' : '文件缺失'
            });
        });

        // 检查HTML SEO元素
        try {
            const indexContent = fs.readFileSync('index.html', 'utf8');
            
            // Meta标签检查
            const hasTitle = /<title>/i.test(indexContent);
            const hasDescription = /name="description"/i.test(indexContent);
            const hasKeywords = /name="keywords"/i.test(indexContent);
            const hasOG = /property="og:/i.test(indexContent);
            const hasTwitter = /name="twitter:/i.test(indexContent);
            
            seoTests.push({
                name: 'HTML Meta标签',
                status: (hasTitle && hasDescription) ? 'PASSED' : 'WARNING',
                message: `Title: ${hasTitle ? '✓' : '✗'}, Description: ${hasDescription ? '✓' : '✗'}, Keywords: ${hasKeywords ? '✓' : '✗'}, OG: ${hasOG ? '✓' : '✗'}, Twitter: ${hasTwitter ? '✓' : '✗'}`
            });

            // 结构化数据检查
            const hasStructuredData = /application\/ld\+json/i.test(indexContent);
            seoTests.push({
                name: '结构化数据',
                status: hasStructuredData ? 'PASSED' : 'WARNING',
                message: hasStructuredData ? '检测到JSON-LD结构化数据' : '未检测到结构化数据'
            });

            // 语义HTML检查
            const hasSemanticTags = /<(header|nav|main|section|article|aside|footer)/i.test(indexContent);
            seoTests.push({
                name: '语义HTML标签',
                status: hasSemanticTags ? 'PASSED' : 'WARNING',
                message: hasSemanticTags ? '使用了语义HTML5标签' : '建议使用更多语义标签'
            });

        } catch (error) {
            seoTests.push({
                name: 'HTML SEO检查',
                status: 'ERROR',
                message: error.message
            });
        }

        const passedCount = seoTests.filter(t => t.status === 'PASSED').length;
        const totalCount = seoTests.length;
        
        this.reportData.categories.seo.status = 
            passedCount === totalCount ? 'PASSED' : passedCount > totalCount / 2 ? 'WARNING' : 'FAILED';
        this.reportData.categories.seo.details = {
            tests: seoTests,
            summary: { passed: passedCount, total: totalCount }
        };

        console.log(`✅ SEO测试完成: ${passedCount}/${totalCount} 通过`);
    }

    generateRecommendations() {
        console.log('💡 生成优化建议...');
        
        // 基于测试结果生成建议
        Object.entries(this.reportData.categories).forEach(([key, category]) => {
            if (category.status === 'FAILED') {
                this.reportData.recommendations.push({
                    priority: 'HIGH',
                    category: category.name,
                    issue: `${category.name}测试失败`,
                    suggestion: `请检查${category.name}相关功能并修复发现的问题`
                });
            } else if (category.status === 'WARNING') {
                this.reportData.recommendations.push({
                    priority: 'MEDIUM',
                    category: category.name,
                    issue: `${category.name}测试有警告`,
                    suggestion: `建议优化${category.name}相关功能以提升网站质量`
                });
            }
        });

        // 性能优化建议
        if (this.reportData.categories.performance.status !== 'PASSED') {
            this.reportData.recommendations.push({
                priority: 'MEDIUM',
                category: '性能优化',
                issue: '网站性能可以进一步优化',
                suggestion: '考虑压缩图片、启用Gzip压缩、使用CDN加速等优化措施'
            });
        }

        // SEO优化建议
        if (this.reportData.categories.seo.status !== 'PASSED') {
            this.reportData.recommendations.push({
                priority: 'MEDIUM',
                category: 'SEO优化',
                issue: 'SEO配置可以完善',
                suggestion: '完善Meta标签、添加更多结构化数据、优化内容关键词密度'
            });
        }

        // 如果所有测试都通过，给出部署建议
        const allPassed = Object.values(this.reportData.categories).every(cat => cat.status === 'PASSED');
        if (allPassed) {
            this.reportData.recommendations.push({
                priority: 'INFO',
                category: '部署准备',
                issue: '网站已准备就绪',
                suggestion: '所有测试通过，可以部署到生产环境。建议选择Vercel、Netlify或GitHub Pages等静态托管服务。'
            });
            this.reportData.deploymentReadiness = true;
        }
    }

    calculateOverallSummary() {
        let totalTests = 0;
        let passedTests = 0;
        let failedTests = 0;
        let warningTests = 0;

        Object.values(this.reportData.categories).forEach(category => {
            if (category.details && category.details.summary) {
                totalTests += category.details.summary.total || 0;
                passedTests += category.details.summary.passed || 0;
            }
            
            if (category.status === 'FAILED') failedTests++;
            else if (category.status === 'WARNING') warningTests++;
            else if (category.status === 'PASSED') passedTests++;
        });

        this.reportData.summary = {
            totalTests,
            passedTests,
            failedTests,
            warningTests,
            overallStatus: failedTests > 0 ? 'FAILED' : warningTests > 0 ? 'WARNING' : 'PASSED'
        };
    }

    generateReport() {
        console.log('\n📊 生成最终测试报告...\n');
        
        // 加载之前的测试结果
        this.loadTestResults();
        
        // 运行新的测试
        this.runFunctionalityTests();
        this.runPerformanceTests();
        this.runSEOTests();
        
        // 生成建议
        this.generateRecommendations();
        
        // 计算总体摘要
        this.calculateOverallSummary();
        
        // 显示报告
        this.displayReport();
        
        // 保存报告
        fs.writeFileSync('final-test-report.json', JSON.stringify(this.reportData, null, 2));
        console.log('\n📄 完整报告已保存到: final-test-report.json');
    }

    displayReport() {
        console.log('='.repeat(80));
        console.log('🎯 GAG Recipe 网站最终测试报告');
        console.log('='.repeat(80));
        console.log(`📅 测试时间: ${new Date(this.reportData.timestamp).toLocaleString()}`);
        console.log(`📊 总体状态: ${this.getStatusIcon(this.reportData.summary.overallStatus)} ${this.reportData.summary.overallStatus}`);
        console.log('='.repeat(80));
        
        // 分类测试结果
        console.log('\n📋 测试分类结果:');
        Object.entries(this.reportData.categories).forEach(([key, category]) => {
            const icon = this.getStatusIcon(category.status);
            console.log(`  ${icon} ${category.name}: ${category.status}`);
        });
        
        // 推荐建议
        if (this.reportData.recommendations.length > 0) {
            console.log('\n💡 优化建议:');
            this.reportData.recommendations.forEach((rec, index) => {
                const priorityIcon = rec.priority === 'HIGH' ? '🔴' : rec.priority === 'MEDIUM' ? '🟡' : '🔵';
                console.log(`  ${priorityIcon} [${rec.priority}] ${rec.category}: ${rec.suggestion}`);
            });
        }
        
        // 部署状态
        console.log('\n🚀 部署准备状态:');
        if (this.reportData.deploymentReadiness) {
            console.log('  ✅ 网站已准备好部署到生产环境！');
            console.log('  📝 建议的部署平台: Vercel, Netlify, GitHub Pages');
        } else {
            console.log('  ⚠️ 建议修复发现的问题后再部署');
        }
        
        console.log('\n' + '='.repeat(80));
    }

    getStatusIcon(status) {
        const icons = {
            'PASSED': '✅',
            'WARNING': '⚠️',
            'FAILED': '❌',
            'ERROR': '💥',
            'PENDING': '⏳'
        };
        return icons[status] || '❓';
    }
}

// 运行最终测试报告
if (require.main === module) {
    const reporter = new FinalTestReport();
    reporter.generateReport();
}

module.exports = FinalTestReport;