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
                    console.log(`❌ ${description}: ${res.statusCode} (Expectations: ${expectedStatus})`);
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
        console.log('\n📄 Check internal page links...');
        
        const internalLinks = [
            { url: `${this.baseUrl}/`, desc: 'Home Page' },
            { url: `${this.baseUrl}/privacy.html`, desc: 'Privacy policy page' },
            { url: `${this.baseUrl}/terms.html`, desc: 'Service Terms Page' },
            { url: `${this.baseUrl}/test.html`, desc: 'Test Page' },
            { url: `${this.baseUrl}/link-test.html`, desc: 'Link Test Page' }
        ];

        for (const link of internalLinks) {
            await this.testUrl(link.url, link.desc);
        }
    }

    async checkAssetLinks() {
        console.log('\n📁 Check resource file links...');
        
        const assetLinks = [
            { url: `${this.baseUrl}/assets/js/main.js`, desc: 'JavaScriptMain File' },
            { url: `${this.baseUrl}/assets/css/components.css`, desc: 'CSSStyle File' },
            { url: `${this.baseUrl}/favicon.ico`, desc: 'Website Icon' },
            { url: `${this.baseUrl}/favicon.png`, desc: 'PNGIcon' },
            { url: `${this.baseUrl}/sw.js`, desc: 'Service Worker' },
            { url: `${this.baseUrl}/manifest.json`, desc: 'PWAList' }
        ];

        for (const link of assetLinks) {
            await this.testUrl(link.url, link.desc);
        }
    }

    async checkDataFiles() {
        console.log('\n📊 Check data file links...');
        
        const dataLinks = [
            { url: `${this.baseUrl}/api/recipes.json`, desc: 'The recipe.APIData' },
            { url: `${this.baseUrl}/robots.txt`, desc: 'robots.txt' },
            { url: `${this.baseUrl}/sitemap.xml`, desc: 'Map of the website' },
            { url: `${this.baseUrl}/llms.txt`, desc: 'LLMGuidance document' }
        ];

        for (const link of dataLinks) {
            await this.testUrl(link.url, link.desc);
        }
    }

    async checkAnchorLinks() {
        console.log('\n⚓ Check for anchor link...');
        
        const anchorLinks = [
            { url: `${this.baseUrl}/#hero`, desc: 'HeroRegional anchors' },
            { url: `${this.baseUrl}/#chrisp-timer`, desc: 'Chris PTimer anchor' },
            { url: `${this.baseUrl}/#top-recipes`, desc: 'Hot food recipe anchor' },
            { url: `${this.baseUrl}/#recipe-finder`, desc: 'Spectrum Finder anchor' },
            { url: `${this.baseUrl}/#recipes`, desc: 'All recipe anchors' },
            { url: `${this.baseUrl}/#community`, desc: 'Community anchors' }
        ];

        for (const link of anchorLinks) {
            await this.testUrl(link.url, link.desc);
        }
    }

    async checkImageLinks() {
        console.log('\n🖼️ Check image file links...');
        
        const imageLinks = [
            { 
                url: `${this.baseUrl}/image/ChatGPT%20Image%20Aug%204,%202025,%2005_03_11%20PM.png`, 
                desc: 'WebsiteLogoPicture' 
            },
            { 
                url: `${this.baseUrl}/image/%E4%B8%8B%E8%BD%BD.jpg`, 
                desc: 'Decorative Pictures1' 
            },
            { 
                url: `${this.baseUrl}/image/%E4%B8%8B%E8%BD%BD%20(1).jpg`, 
                desc: 'Decorative Pictures2' 
            },
            { 
                url: `${this.baseUrl}/image/%E4%B8%8B%E8%BD%BD%20(2).jpg`, 
                desc: 'Decorative Pictures3' 
            }
        ];

        for (const link of imageLinks) {
            await this.testUrl(link.url, link.desc);
        }
    }

    async checkErrorPages() {
        console.log('\n🚫 Check for error page processing...');
        
        await this.testUrl(`${this.baseUrl}/nonexistent-page.html`, '404Error Test', 404);
    }

    async checkServerStatus() {
        console.log('🔍 Check server status...');
        
        try {
            await this.testUrl(this.baseUrl, 'Server Root Path');
            console.log('✅ Local server running normal');
            return true;
        } catch (error) {
            console.log('❌ Local server cannot access');
            console.log('💡 Make sure you run.: python -m http.server 8000');
            return false;
        }
    }

    generateReport() {
        const timestamp = new Date().toLocaleString('zh-CN');
        const successRate = ((this.results.passed / this.results.total) * 100).toFixed(1);
        
        console.log('\n' + '='.repeat(80));
        console.log('🔗 GAG Recipe Comprehensive web link testing report');
        console.log('='.repeat(80));
        console.log(`📅 Test Time: ${timestamp}`);
        console.log(`🌐 Chile: ${this.baseUrl}`);
        console.log(`📊 Total tests: ${this.results.total}`);
        console.log(`✅ Success: ${this.results.passed}`);
        console.log(`❌ Failed: ${this.results.failed}`);
        console.log(`⚠️ Warning: ${this.results.warnings}`);
        console.log(`📈 Success rate: ${successRate}%`);
        console.log('='.repeat(80));

        // Show results by type
        const categories = {
            'Page': this.results.tests.filter(t => t.url.includes('.html') || t.url.endsWith('/')),
            'Resource file': this.results.tests.filter(t => 
                t.url.includes('/assets/') || 
                t.url.includes('favicon') || 
                t.url.includes('sw.js') || 
                t.url.includes('manifest.json')
            ),
            'Data Files': this.results.tests.filter(t => 
                t.url.includes('.json') || 
                t.url.includes('.txt') || 
                t.url.includes('.xml')
            ),
            'anchor link': this.results.tests.filter(t => t.url.includes('#')),
            'Photo Files': this.results.tests.filter(t => t.url.includes('/image/')),
            'Error Test': this.results.tests.filter(t => t.expectedStatus === 404)
        };

        Object.entries(categories).forEach(([category, tests]) => {
            if (tests.length > 0) {
                const passed = tests.filter(t => t.success).length;
                console.log(`\n📂 ${category}: ${passed}/${tests.length} Success`);
                tests.forEach(test => {
                    const status = test.success ? '✅' : '❌';
                    const time = test.responseTime ? ` (${test.responseTime}ms)` : '';
                    console.log(`  ${status} ${test.description} (${test.statusCode})${time}`);
                });
            }
        });

        // Save detailed report
        const reportData = {
            timestamp,
            baseUrl: this.baseUrl,
            summary: this.results,
            categories
        };

        fs.writeFileSync('comprehensive-link-test-report.json', JSON.stringify(reportData, null, 2));
        console.log('\n📄 Detailed report saved to: comprehensive-link-test-report.json');

        // Advice
        if (this.results.failed > 0) {
            console.log('\n⚠️ We have a problem.:');
            this.results.tests.filter(t => !t.success).forEach(test => {
                console.log(`  • ${test.description}: ${test.error || test.statusCode}`);
            });
        } else {
            console.log('\n🎉 Congratulations! All link tests passed!');
            console.log('✨ Your website is ready for deployment.');
        }
    }

    async runAllTests() {
        console.log('🔗 Start GAG Recipe Site Link Comprehensive Test...\n');
        
        // Check server status
        const serverOk = await this.checkServerStatus();
        if (!serverOk) {
            return;
        }

        // Run all tests
        await this.checkInternalLinks();
        await this.checkAssetLinks();
        await this.checkDataFiles();
        await this.checkAnchorLinks();
        await this.checkImageLinks();
        await this.checkErrorPages();

        // Generate Report
        this.generateReport();
    }
}

// Run Test
const tester = new ComprehensiveLinkTester();
tester.runAllTests().catch(console.error);