// GAG Recipe Site Link Check Script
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
            // Local File Testing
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
            
            // HTMLanchor detection in file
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
                const elementId = anchor.substring(1); // Remove #
                const hasElement = content.includes(`id="${elementId}"`) || 
                                 content.includes(`id='${elementId}'`) ||
                                 content.includes(`id=${elementId}`);
                
                results.push({
                    anchor,
                    exists: hasElement,
                    message: hasElement ? 'Organisation' : 'No anchor element found'
                });
            }
            
            return results;
        } catch (error) {
            return [{
                anchor: 'file-error',
                exists: false,
                message: `Could not read file: ${error.message}`
            }];
        }
    }

    async checkJSONValidity(jsonFile) {
        try {
            const content = await fs.promises.readFile(jsonFile, 'utf8');
            JSON.parse(content);
            return { valid: true, message: 'JSONCorrect format' };
        } catch (error) {
            return { valid: false, message: `JSONFormat error: ${error.message}` };
        }
    }

    async checkCSSValidity(cssFile) {
        try {
            const content = await fs.promises.readFile(cssFile, 'utf8');
            // SimpleCSSSyntax:
            const braceCount = (content.match(/\{/g) || []).length - (content.match(/\}/g) || []).length;
            if (braceCount !== 0) {
                return { valid: false, message: 'CSSparenthesis mismatch' };
            }
            return { valid: true, message: 'CSSSyntax:' };
        } catch (error) {
            return { valid: false, message: `CSSCheck error: ${error.message}` };
        }
    }

    async runFileTests() {
        this.log('Start detection of file availability...');
        
        for (const file of this.testConfig.files) {
            this.results.total++;
            
            const result = await this.checkFileExists(file);
            
            if (result.exists) {
                let status = 'success';
                let message = `File Exists (${result.size} bytes, Modified: ${result.modified.toLocaleString()})`;
                
                // Additional check for special file types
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
                this.log(`❌ ${file}: File does not exist - ${result.error}`);
            }
            
            this.results.details.push({
                type: 'file',
                name: file,
                status: result.exists ? 'success' : 'error',
                message: result.exists ? `File Exists (${result.size} bytes)` : `File does not exist - ${result.error}`
            });
        }
    }

    async runAnchorTests() {
        this.log('Start testingHTMLanchor...');
        
        for (const [htmlFile, anchors] of Object.entries(this.testConfig.anchors)) {
            const fileExists = await this.checkFileExists(htmlFile);
            
            if (!fileExists.exists) {
                this.log(`⚠️ ${htmlFile}: File does not exist. Skip anchor detection.`);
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
        this.log('Check Directory Structure...');
        
        const expectedDirs = ['assets', 'assets/js', 'assets/css', 'api'];
        
        for (const dir of expectedDirs) {
            this.results.total++;
            
            try {
                const stats = await fs.promises.stat(dir);
                if (stats.isDirectory()) {
                    this.results.success++;
                    this.log(`✅ Directory Exists: ${dir}`);
                } else {
                    this.results.error++;
                    this.log(`❌ ${dir} Not a directory.`);
                }
            } catch (error) {
                this.results.error++;
                this.log(`❌ Directory does not exist: ${dir}`);
            }
            
            this.results.details.push({
                type: 'directory',
                name: dir,
                status: 'checked',
                message: 'Directory Structure Check'
            });
        }
    }

    async checkCriticalContent() {
        this.log('Check key contents...');
        
        // Inspectionindex.htmlKey Elements in
        try {
            const indexContent = await fs.promises.readFile('index.html', 'utf8');
            
            const criticalElements = [
                { name: 'DOCTYPEStatement', pattern: /<!DOCTYPE html>/i },
                { name: 'Alpine.js', pattern: /alpinejs/i },
                { name: 'Tailwind CSS', pattern: /tailwindcss/i },
                { name: 'GAG RecipeTitle', pattern: /GAG Recipe/i },
                { name: 'Chris PTimer', pattern: /chris.*p.*timer/i },
                { name: 'Spectrum Finder', pattern: /recipe.*finder/i },
                { name: 'Service WorkerRegistration', pattern: /serviceWorker|sw\.js/i }
            ];
            
            for (const element of criticalElements) {
                this.results.total++;
                
                if (element.pattern.test(indexContent)) {
                    this.results.success++;
                    this.log(`✅ Critical content exists: ${element.name}`);
                } else {
                    this.results.warning++;
                    this.log(`⚠️ Critical content missing: ${element.name}`);
                }
                
                this.results.details.push({
                    type: 'content',
                    name: element.name,
                    status: element.pattern.test(indexContent) ? 'success' : 'warning',
                    message: 'Key content checks'
                });
            }
        } catch (error) {
            this.log(`❌ Could not checkindex.htmlContents: ${error.message}`);
        }
    }

    generateReport() {
        const successRate = ((this.results.success / this.results.total) * 100).toFixed(1);
        
        console.log('\n' + '='.repeat(60));
        console.log('GAG Recipe Web link detection report');
        console.log('='.repeat(60));
        console.log(`Test Time: ${new Date().toLocaleString()}`);
        console.log(`Total detection items: ${this.results.total}`);
        console.log(`✅ Success: ${this.results.success}`);
        console.log(`❌ Failed: ${this.results.error}`);
        console.log(`⚠️ Warning: ${this.results.warning}`);
        console.log(`📊 Success rate: ${successRate}%`);
        console.log('='.repeat(60));
        
        if (this.results.error > 0) {
            console.log('\n❌ Failed items:');
            this.results.details.filter(d => d.status === 'error').forEach(detail => {
                console.log(`  - ${detail.name}: ${detail.message}`);
            });
        }
        
        if (this.results.warning > 0) {
            console.log('\n⚠️ Warning Item:');
            this.results.details.filter(d => d.status === 'warning').forEach(detail => {
                console.log(`  - ${detail.name}: ${detail.message}`);
            });
        }
        
        // Save detailed report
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
        console.log('\n📄 Detailed report saved to: link-check-report.json');
    }

    async runAllTests() {
        console.log('🔍 Start GAG Recipe Site Link Comprehensive Test...\n');
        
        await this.checkDirectoryStructure();
        await this.runFileTests();
        await this.runAnchorTests();
        await this.checkCriticalContent();
        
        this.generateReport();
    }
}

// Run Detect
if (require.main === module) {
    const checker = new LinkChecker();
    checker.runAllTests().catch(error => {
        console.error('Error during testing:', error);
        process.exit(1);
    });
}

module.exports = LinkChecker;