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
        console.log(`\n🔍 Inspection ${fileName}...`);
        
        if (!fs.existsSync(filePath)) {
            console.log(`❌ File does not exist: ${fileName}`);
            return false;
        }

        const content = fs.readFileSync(filePath, 'utf8');
        const result = {
            fileName,
            passed: true,
            issues: [],
            checks: {}
        };

        // Check the components.
        const checks = [
            { name: 'AdSenseScriptURL', pattern: this.expectedCode.scriptSrc },
            { name: 'PublisherID', pattern: this.expectedCode.clientId },
            { name: 'crossoriginProperties', pattern: this.expectedCode.crossorigin },
            { name: 'asyncProperties', pattern: 'async src="https://pagead2.googlesyndication.com' }
        ];

        checks.forEach(check => {
            const found = content.includes(check.pattern);
            result.checks[check.name] = found;
            
            if (found) {
                console.log(`  ✅ ${check.name}: Existence`);
            } else {
                console.log(`  ❌ ${check.name}: Missing`);
                result.issues.push(check.name);
                result.passed = false;
            }
        });

        // InspectionGoogle AdSenseComment
        if (content.includes('<!-- Google AdSense -->')) {
            console.log(`  ✅ Google AdSenseComment: Existence`);
            result.checks['Google AdSenseComment'] = true;
        } else {
            console.log(`  ⚠️ Google AdSenseComment: Missing`);
            result.checks['Google AdSenseComment'] = false;
        }

        // Check for code locationheadMedium
        const headMatch = content.match(/<head[\s\S]*?<\/head>/i);
        if (headMatch && headMatch[0].includes(this.expectedCode.scriptSrc)) {
            console.log(`  ✅ Code Location: Yes.<head>Medium`);
            result.checks['Code Location'] = true;
        } else {
            console.log(`  ❌ Code Location: No, I'm not.<head>Medium`);
            result.issues.push('Incorrect code position');
            result.passed = false;
        }

        this.results.total++;
        if (result.passed) {
            this.results.passed++;
            console.log(`  🎉 ${fileName}: Validation pass`);
        } else {
            this.results.failed++;
            console.log(`  ❌ ${fileName}: Authentication Failed`);
        }

        this.results.pages.push(result);
        return result.passed;
    }

    generateReport() {
        const timestamp = new Date().toLocaleString('zh-CN');
        
        console.log('\n' + '='.repeat(80));
        console.log('📊 Google AdSense Code validation report');
        console.log('='.repeat(80));
        console.log(`📅 Validation Time: ${timestamp}`);
        console.log(`🆔 PublisherID: ${this.expectedCode.clientId}`);
        console.log(`📄 Total Pages: ${this.results.total}`);
        console.log(`✅ Validation: ${this.results.passed}`);
        console.log(`❌ Authentication Failed: ${this.results.failed}`);
        console.log(`📈 Success rate: ${((this.results.passed / this.results.total) * 100).toFixed(1)}%`);
        console.log('='.repeat(80));

        // Detailed results
        this.results.pages.forEach(page => {
            const status = page.passed ? '✅' : '❌';
            console.log(`\n${status} ${page.fileName}`);
            
            if (page.issues.length > 0) {
                console.log(`  Problem: ${page.issues.join(', ')}`);
            }
            
            // Show check details
            Object.entries(page.checks).forEach(([check, passed]) => {
                const checkStatus = passed ? '✅' : '❌';
                console.log(`    ${checkStatus} ${check}`);
            });
        });

        // Save Report
        const reportData = {
            timestamp,
            expectedClientId: this.expectedCode.clientId,
            summary: this.results,
            details: this.results.pages
        };

        fs.writeFileSync('adsense-verification-report.json', JSON.stringify(reportData, null, 2));
        console.log('\n📄 Detailed report saved to: adsense-verification-report.json');

        if (this.results.failed === 0) {
            console.log('\n🎉 Congratulations! All PagesGoogle AdSenseCodes are correctly configured!');
            console.log('💰 Now your website can start showing ads and generate returns.');
        } else {
            console.log(`\n⚠️ If you find a problem, check the failure. ${this.results.failed} a page.`);
        }
    }

    verifyAllPages() {
        console.log('📊 Start authenticating all pages Google AdSense Code...');
        console.log(`🎯 Target publisherID: ${this.expectedCode.clientId}`);
        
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

// Run Authentication
const verifier = new AdSenseVerifier();
verifier.verifyAllPages();