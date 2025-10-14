// GAG Recipe WebLink Test Tool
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
            // Main Page
            { name: 'Home Page', url: '/', type: 'page', expectedStatus: 200 },
            { name: 'Test Page', url: '/test.html', type: 'page', expectedStatus: 200 },
            { name: 'Link Test Page', url: '/link-test.html', type: 'page', expectedStatus: 200 },
            
            // Static resources
            { name: 'CSSStyle File', url: '/assets/css/components.css', type: 'css', expectedStatus: 200 },
            { name: 'JavaScriptMain File', url: '/assets/js/main.js', type: 'js', expectedStatus: 200 },
            { name: 'Service Worker', url: '/sw.js', type: 'js', expectedStatus: 200 },
            { name: 'Website Icon', url: '/favicon.ico', type: 'icon', expectedStatus: 200 },
            
            // APIPeer
            { name: 'The recipe.API', url: '/api/recipes.json', type: 'json', expectedStatus: 200 },
            
            // SEODocumentation
            { name: 'robots.txt', url: '/robots.txt', type: 'text', expectedStatus: 200 },
            { name: 'sitemap.xml', url: '/sitemap.xml', type: 'xml', expectedStatus: 200 },
            { name: 'llms.txt', url: '/llms.txt', type: 'text', expectedStatus: 200 },
            { name: 'PWAList', url: '/manifest.json', type: 'json', expectedStatus: 200 },
            
            // anchor link (tested via home page)
            { name: 'HeroRegional anchors', url: '/#hero', type: 'anchor', expectedStatus: 200 },
            { name: 'Chris PTimer anchor', url: '/#chrisp-timer', type: 'anchor', expectedStatus: 200 },
            { name: 'Spectrum Finder anchor', url: '/#recipe-finder', type: 'anchor', expectedStatus: 200 },
            { name: 'All recipe anchors', url: '/#recipes', type: 'anchor', expectedStatus: 200 },
            { name: 'Community anchors', url: '/#community', type: 'anchor', expectedStatus: 200 },
            
            // 404Test
            { name: '404Error Test', url: '/nonexistent-page.html', type: 'error', expectedStatus: 404 }
        ];
        
        // ExternalCDNLink Test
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
                        data: data.substring(0, 1000), // Save only before1000Character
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
                message = `Status: ${result.status} | Content Type: ${result.headers['content-type'] || 'Unknown'}`;
                this.results.success++;
            } else if (!testItem.expectedStatus) {
                status = 'success';
                message = `Status: ${result.status} | Content Type: ${result.headers['content-type'] || 'Unknown'}`;
                this.results.success++;
            } else {
                status = 'warning';
                message = `Status: ${result.status} (Expectations: ${testItem.expectedStatus}) | Content Type: ${result.headers['content-type'] || 'Unknown'}`;
                this.results.warning++;
            }
        } else {
            if (testItem.type === 'error' && result.status === testItem.expectedStatus) {
                status = 'success';
                message = `Return correctly404Error`;
                this.results.success++;
            } else {
                status = 'error';
                message = result.error || `HTTPError: ${result.status}`;
                this.results.error++;
            }
        }
        
        // Special content check
        if (result.success && result.data) {
            if (testItem.type === 'page' && !result.data.includes('<!DOCTYPE html>')) {
                status = 'warning';
                message += ' | Warning: It's not working.HTMLPage';
                if (status === 'success') {
                    this.results.success--;
                    this.results.warning++;
                }
            }
            
            if (testItem.type === 'json') {
                try {
                    // Only check completeJSONRespond, do not check cut data
                    if (result.data.length < 1000 || result.data.trim().endsWith('}') || result.data.trim().endsWith(']')) {
                        JSON.parse(result.data);
                        message += ' | JSONCorrect format';
                    } else {
                        message += ' | JSONFormat check skip (data cut)';
                    }
                } catch (e) {
                    // Not a warning if it's a resolution error due to a data cut.
                    if (result.data.length >= 1000) {
                        message += ' | JSONFormat check skip (data cut)';
                    } else {
                        status = 'warning';
                        message += ' | Warning: JSONThere's a problem with the format.';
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
            message = `Status: ${result.status} | External resources are accessible`;
            this.results.success++;
        } else {
            status = 'warning'; // Failed external link is not a serious error
            message = result.error || `External resources are not accessible: ${result.status}`;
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
        this.log('Check local server status...');
        
        try {
            const result = await this.makeRequest('/');
            if (result.success) {
                this.log(`✅ Local server running normal (${this.baseUrl})`);
                return true;
            } else {
                this.log(`❌ No response from local server: ${result.error || result.status}`);
                return false;
            }
        } catch (error) {
            this.log(`❌ Could not connect to local server: ${error.message}`);
            return false;
        }
    }

    async runAllTests() {
        console.log('🌐 Start GAG Recipe WebFull Link Test...\n');
        
        // Check server status
        const serverOk = await this.checkServerStatus();
        if (!serverOk) {
            console.log('\n❌ Local server is not running, please start the server first:');
            console.log('   python -m http.server 8000');
            console.log('   or');
            console.log('   npx serve . -p 8000');
            return;
        }
        
        console.log('\n📄 Test local pages and resources...');
        for (const testItem of this.testUrls) {
            await this.testUrl(testItem);
            await new Promise(resolve => setTimeout(resolve, 100)); // Avoid asking too fast.
        }
        
        console.log('\n🌍 Test ExternalCDNLink...');
        for (const testItem of this.externalUrls) {
            await this.testExternalUrl(testItem);
            await new Promise(resolve => setTimeout(resolve, 200)); // Longer interval between external requests
        }
        
        this.generateReport();
    }

    generateReport() {
        const successRate = ((this.results.success / this.results.total) * 100).toFixed(1);
        
        console.log('\n' + '='.repeat(60));
        console.log('GAG Recipe WebLink Test Report');
        console.log('='.repeat(60));
        console.log(`Test Time: ${new Date().toLocaleString()}`);
        console.log(`Chile: ${this.baseUrl}`);
        console.log(`Total test projects: ${this.results.total}`);
        console.log(`✅ Success: ${this.results.success}`);
        console.log(`❌ Failed: ${this.results.error}`);
        console.log(`⚠️ Warning: ${this.results.warning}`);
        console.log(`📊 Success rate: ${successRate}%`);
        console.log('='.repeat(60));
        
        // Show results by type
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
            console.log(`\n📂 ${type.toUpperCase()}: ${successCount}/${totalCount} Success`);
            
            items.forEach(item => {
                const icon = item.status === 'success' ? '✅' : item.status === 'warning' ? '⚠️' : '❌';
                console.log(`  ${icon} ${item.name} (${item.httpStatus})`);
            });
        });
        
        if (this.results.error > 0) {
            console.log('\n❌ Serious error items:');
            this.results.details.filter(d => d.status === 'error').forEach(detail => {
                console.log(`  - ${detail.name}: ${detail.message}`);
            });
        }
        
        // Save detailed report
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
        console.log('\n📄 Detailed report saved to: web-link-test-report.json');
        
        // Advice
        if (this.results.error === 0 && this.results.warning === 0) {
            console.log('\n🎉 Congratulations! All link tests passed!');
            console.log('Your website is ready for deployment.');
        } else if (this.results.error === 0) {
            console.log('\n✨ Good! There were no serious errors, and only a few warnings required attention.');
        } else {
            console.log('\n⚠️ A number of issues were identified for rehabilitation and deployment.');
        }
    }
}

// Run Test
if (require.main === module) {
    const baseUrl = process.argv[2] || 'http://localhost:8000';
    const tester = new WebLinkTester(baseUrl);
    
    tester.runAllTests().catch(error => {
        console.error('An error occurred during the test:', error);
        process.exit(1);
    });
}

module.exports = WebLinkTester;