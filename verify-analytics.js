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
            { name: 'Google tagComment', pattern: this.expectedCode.comment },
            { name: 'gtag.jsScript', pattern: this.expectedCode.scriptSrc },
            { name: 'TrackIDConfigure', pattern: this.expectedCode.trackingId },
            { name: 'dataLayerInitialize', pattern: this.expectedCode.dataLayer },
            { name: 'gtagFunction Definition', pattern: this.expectedCode.gtagFunction },
            { name: 'gtagTimetamp', pattern: this.expectedCode.gtagJs },
            { name: 'gtagConfigure', pattern: this.expectedCode.gtagConfig }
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

        // Check for old ones.ID
        const oldIds = ['G-GYW3YX2BDD'];
        oldIds.forEach(oldId => {
            if (content.includes(oldId)) {
                console.log(`  ⚠️ Found oldID: ${oldId}`);
                result.issues.push(`Include oldID: ${oldId}`);
                result.passed = false;
            }
        });

        // InspectionPlausible AnalyticsDoes it exist?
        if (content.includes('click.pageview.click/js/script.js')) {
            console.log(`  ✅ Plausible Analytics: Existence`);
            result.checks['Plausible Analytics'] = true;
        } else {
            console.log(`  ⚠️ Plausible Analytics: Missing`);
            result.checks['Plausible Analytics'] = false;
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
        console.log('📊 Google Analytics Code validation report');
        console.log('='.repeat(80));
        console.log(`📅 Validation Time: ${timestamp}`);
        console.log(`🆔 Target trackingID: ${this.expectedCode.trackingId}`);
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
            expectedTrackingId: this.expectedCode.trackingId,
            summary: this.results,
            details: this.results.pages
        };

        fs.writeFileSync('analytics-verification-report.json', JSON.stringify(reportData, null, 2));
        console.log('\n📄 Detailed report saved to: analytics-verification-report.json');

        if (this.results.failed === 0) {
            console.log('\n🎉 Congratulations! All PagesGoogle AnalyticsCodes are correctly configured!');
        } else {
            console.log(`\n⚠️ If you find a problem, check the failure. ${this.results.failed} a page.`);
        }
    }

    verifyAllPages() {
        console.log('📊 Start authenticating all pages Google Analytics Code...');
        console.log(`🎯 Target trackingID: ${this.expectedCode.trackingId}`);
        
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
const verifier = new AnalyticsVerifier();
verifier.verifyAllPages();