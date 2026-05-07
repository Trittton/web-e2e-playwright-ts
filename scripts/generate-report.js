const fs = require('fs');
const path = require('path');

const RESULTS_FILE = path.join(__dirname, '..', 'test-results', 'results.json');
const OUTPUT_DIR = path.join(__dirname, '..', 'gh-pages');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'index.html');


function parseResults(data) {
    const tests = [];
    let passed = 0;
    let failed = 0;
    let skipped = 0;
    const seenTests = new Set(); // Track unique tests to avoid duplicates from retries

    function processSpec(spec, suitePath = []) {
        const specTitle = [...suitePath, spec.title].join(' > ');

        // Playwright JSON format: spec.tests[] contains test runs per project
        for (const test of spec.tests || []) {
            const projectName = test.projectName || '';
            const fullTitle = projectName ? `[${projectName}] ${specTitle}` : specTitle;

            // Get the last result (final status after retries)
            const results = test.results || [];
            if (results.length === 0) continue;

            const lastResult = results[results.length - 1];
            const status = lastResult.status;
            const duration = (lastResult.duration || 0) / 1000;
            let error = '';

            // Create unique key to avoid counting retries as separate tests
            const testKey = `${fullTitle}-${test.projectId}`;
            if (seenTests.has(testKey)) continue;
            seenTests.add(testKey);

            if (status === 'passed') passed++;
            else if (status === 'failed' || status === 'timedOut') failed++;
            else if (status === 'skipped') skipped++;

            // Extract error message
            if (lastResult.errors && lastResult.errors.length > 0) {
                error = lastResult.errors[0].message || '';
                if (lastResult.errors[0].snippet) {
                    error += '\n' + lastResult.errors[0].snippet;
                }
            } else if (lastResult.error) {
                error = lastResult.error.message || '';
                if (lastResult.error.snippet) {
                    error += '\n' + lastResult.error.snippet;
                }
            }

            tests.push({
                name: fullTitle,
                status: status === 'timedOut' ? 'failed' : status,
                duration: duration.toFixed(2),
                error: error.substring(0, 500)
            });
        }
    }

    function processSuite(suite, suitePath = []) {
        const currentPath = suite.title ? [...suitePath, suite.title] : suitePath;

        for (const spec of suite.specs || []) {
            processSpec(spec, currentPath);
        }

        for (const childSuite of suite.suites || []) {
            processSuite(childSuite, currentPath);
        }
    }

    for (const suite of data.suites || []) {
        processSuite(suite);
    }

    return { tests, passed, failed, skipped };
}

function escapeHtml(text) {
    if (!text) return '';
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;')
        .replace(/\n/g, '<br>');
}

function generateHtml(results, timestamp) {
    const { tests, passed, failed, skipped } = results;
    const total = passed + failed + skipped;

    const statusIcon = (status) => {
        switch (status) {
            case 'passed': return '<span class="status-icon passed">&#10003;</span>';
            case 'failed': return '<span class="status-icon failed">&#10007;</span>';
            case 'skipped': return '<span class="status-icon skipped">&#8594;</span>';
            default: return '';
        }
    };

    const testRows = tests.map(test => `
        <tr class="test-row ${test.status}">
            <td class="test-name">${escapeHtml(test.name)}</td>
            <td class="test-status">${statusIcon(test.status)} ${test.status}</td>
            <td class="test-duration">${test.duration}s</td>
            <td class="test-error">${test.error ? `<pre>${escapeHtml(test.error)}</pre>` : '-'}</td>
        </tr>
    `).join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Playwright Test Results</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            min-height: 100vh;
            color: #e0e0e0;
            padding: 20px;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        h1 {
            text-align: center;
            margin-bottom: 10px;
            font-size: 2rem;
            color: #fff;
        }
        .timestamp {
            text-align: center;
            color: #888;
            margin-bottom: 30px;
            font-size: 0.9rem;
        }
        .dashboard {
            display: grid;
            grid-template-columns: 300px 1fr;
            gap: 30px;
            margin-bottom: 30px;
        }
        @media (max-width: 768px) {
            .dashboard {
                grid-template-columns: 1fr;
            }
        }
        .chart-section {
            background: rgba(255, 255, 255, 0.05);
            border-radius: 16px;
            padding: 20px;
            display: flex;
            flex-direction: column;
            align-items: center;
        }
        .chart-container {
            position: relative;
            width: 250px;
            height: 250px;
        }
        .summary {
            display: flex;
            justify-content: center;
            gap: 15px;
            margin-top: 20px;
            flex-wrap: wrap;
        }
        .stat {
            padding: 12px 20px;
            border-radius: 8px;
            font-weight: 600;
            font-size: 1rem;
            text-align: center;
            min-width: 80px;
        }
        .stat.passed {
            background: rgba(34, 197, 94, 0.2);
            color: #22c55e;
            border: 1px solid rgba(34, 197, 94, 0.3);
        }
        .stat.failed {
            background: rgba(239, 68, 68, 0.2);
            color: #ef4444;
            border: 1px solid rgba(239, 68, 68, 0.3);
        }
        .stat.skipped {
            background: rgba(234, 179, 8, 0.2);
            color: #eab308;
            border: 1px solid rgba(234, 179, 8, 0.3);
        }
        .stats-section {
            background: rgba(255, 255, 255, 0.05);
            border-radius: 16px;
            padding: 20px;
        }
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 15px;
        }
        .stat-card {
            background: rgba(255, 255, 255, 0.05);
            border-radius: 12px;
            padding: 20px;
            text-align: center;
        }
        .stat-value {
            font-size: 2.5rem;
            font-weight: 700;
            color: #fff;
        }
        .stat-label {
            font-size: 0.85rem;
            color: #888;
            margin-top: 5px;
        }
        .table-section {
            background: rgba(255, 255, 255, 0.05);
            border-radius: 16px;
            padding: 20px;
            overflow-x: auto;
        }
        h2 {
            margin-bottom: 20px;
            font-size: 1.3rem;
            color: #fff;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            font-size: 0.9rem;
        }
        th {
            text-align: left;
            padding: 12px 15px;
            background: rgba(255, 255, 255, 0.1);
            color: #fff;
            font-weight: 600;
            position: sticky;
            top: 0;
        }
        td {
            padding: 12px 15px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.05);
            vertical-align: top;
        }
        .test-row:hover {
            background: rgba(255, 255, 255, 0.03);
        }
        .test-row.failed {
            background: rgba(239, 68, 68, 0.05);
        }
        .test-row.skipped {
            opacity: 0.7;
        }
        .test-name {
            max-width: 400px;
            word-wrap: break-word;
        }
        .test-status {
            white-space: nowrap;
        }
        .test-duration {
            white-space: nowrap;
            color: #888;
        }
        .test-error {
            max-width: 400px;
        }
        .test-error pre {
            background: rgba(0, 0, 0, 0.3);
            padding: 10px;
            border-radius: 6px;
            overflow-x: auto;
            font-size: 0.8rem;
            white-space: pre-wrap;
            word-wrap: break-word;
            color: #f87171;
        }
        .status-icon {
            display: inline-block;
            width: 18px;
            height: 18px;
            line-height: 18px;
            text-align: center;
            border-radius: 50%;
            font-size: 12px;
            margin-right: 5px;
        }
        .status-icon.passed {
            background: #22c55e;
            color: #fff;
        }
        .status-icon.failed {
            background: #ef4444;
            color: #fff;
        }
        .status-icon.skipped {
            background: #eab308;
            color: #fff;
        }
        .footer {
            text-align: center;
            padding: 20px;
            color: #666;
            font-size: 0.85rem;
        }
        .footer a {
            color: #888;
            text-decoration: none;
        }
        .footer a:hover {
            color: #fff;
        }
        .links-section {
            margin-top: 20px;
            display: flex;
            gap: 12px;
            justify-content: center;
            flex-wrap: wrap;
        }
        .action-link {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 12px 24px;
            color: #fff;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            font-size: 0.9rem;
            transition: transform 0.2s, box-shadow 0.2s;
        }
        .action-link:hover {
            transform: translateY(-2px);
        }
        .action-link.report {
            background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
        }
        .action-link.report:hover {
            box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
        }
        .action-link.target {
            background: linear-gradient(135deg, #059669 0%, #10b981 100%);
        }
        .action-link.target:hover {
            box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
        }
        .action-link.github {
            background: linear-gradient(135deg, #374151 0%, #4b5563 100%);
        }
        .action-link.github:hover {
            box-shadow: 0 4px 12px rgba(75, 85, 99, 0.4);
        }
        .action-link svg {
            flex-shrink: 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Playwright Test Results</h1>
        <p class="timestamp">Last updated: ${timestamp}</p>

        <div class="dashboard">
            <div class="chart-section">
                <div class="chart-container">
                    <canvas id="resultsChart"></canvas>
                </div>
                <div class="summary">
                    <div class="stat passed">${passed} Passed</div>
                    <div class="stat failed">${failed} Failed</div>
                    <div class="stat skipped">${skipped} Skipped</div>
                </div>
            </div>

            <div class="stats-section">
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-value">${total}</div>
                        <div class="stat-label">Total Tests</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value" style="color: #22c55e">${total > 0 ? ((passed / total) * 100).toFixed(1) : 0}%</div>
                        <div class="stat-label">Pass Rate</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${tests.reduce((sum, t) => sum + parseFloat(t.duration), 0).toFixed(1)}s</div>
                        <div class="stat-label">Total Duration</div>
                    </div>
                </div>
                <div class="links-section">
                    <a href="./report/index.html" class="action-link report" target="_blank">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                            <line x1="16" y1="13" x2="8" y2="13"></line>
                            <line x1="16" y1="17" x2="8" y2="17"></line>
                        </svg>
                        Detailed Report
                    </a>
                    <a href="https://www.jobindex.dk" class="action-link target" target="_blank">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="2" y1="12" x2="22" y2="12"></line>
                            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
                        </svg>
                        Test Target: jobindex.dk
                    </a>
                    <a href="https://github.com/Trittton/web-e2e-playwright-ts" class="action-link github" target="_blank">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                        </svg>
                        GitHub Repo
                    </a>
                </div>
            </div>
        </div>

        <div class="table-section">
            <h2>Test Details</h2>
            <table>
                <thead>
                    <tr>
                        <th>Test Name</th>
                        <th>Status</th>
                        <th>Duration</th>
                        <th>Error</th>
                    </tr>
                </thead>
                <tbody>
                    ${testRows}
                </tbody>
            </table>
        </div>

        <div class="footer">
            Generated by <a href="https://playwright.dev">Playwright</a> Test Reporter
        </div>
    </div>

    <script>
        const ctx = document.getElementById('resultsChart').getContext('2d');
        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Passed', 'Failed', 'Skipped'],
                datasets: [{
                    data: [${passed}, ${failed}, ${skipped}],
                    backgroundColor: [
                        'rgba(34, 197, 94, 0.8)',
                        'rgba(239, 68, 68, 0.8)',
                        'rgba(234, 179, 8, 0.8)'
                    ],
                    borderColor: [
                        'rgba(34, 197, 94, 1)',
                        'rgba(239, 68, 68, 1)',
                        'rgba(234, 179, 8, 1)'
                    ],
                    borderWidth: 2,
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                cutout: '65%',
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((context.raw / total) * 100).toFixed(1);
                                return context.label + ': ' + context.raw + ' (' + percentage + '%)';
                            }
                        }
                    }
                }
            },
            plugins: [{
                id: 'centerText',
                beforeDraw: function(chart) {
                    const ctx = chart.ctx;
                    const centerX = (chart.chartArea.left + chart.chartArea.right) / 2;
                    const centerY = (chart.chartArea.top + chart.chartArea.bottom) / 2;

                    ctx.save();
                    ctx.font = 'bold 36px -apple-system, BlinkMacSystemFont, sans-serif';
                    ctx.fillStyle = '#fff';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText('${total}', centerX, centerY - 10);

                    ctx.font = '14px -apple-system, BlinkMacSystemFont, sans-serif';
                    ctx.fillStyle = '#888';
                    ctx.fillText('tests', centerX, centerY + 15);
                    ctx.restore();
                }
            }]
        });
    </script>
</body>
</html>`;
}

function main() {
    console.log('Generating test results dashboard...');

    if (!fs.existsSync(RESULTS_FILE)) {
        console.error('Results file not found:', RESULTS_FILE);
        console.log('Creating placeholder dashboard...');

        if (!fs.existsSync(OUTPUT_DIR)) {
            fs.mkdirSync(OUTPUT_DIR, { recursive: true });
        }

        const placeholderHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Playwright Test Results</title>
    <style>
        body { font-family: sans-serif; text-align: center; padding: 50px; background: #1a1a2e; color: #fff; }
    </style>
</head>
<body>
    <h1>No Test Results Available</h1>
    <p>Test results will appear here after the next CI run.</p>
</body>
</html>`;
        fs.writeFileSync(OUTPUT_FILE, placeholderHtml);
        console.log('Placeholder dashboard created.');
        return;
    }

    const rawData = fs.readFileSync(RESULTS_FILE, 'utf8');
    const data = JSON.parse(rawData);
    const results = parseResults(data);
    console.log('Parsed results - passed:', results.passed, 'failed:', results.failed, 'skipped:', results.skipped);

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    const html = generateHtml(results, timestamp);

    if (!fs.existsSync(OUTPUT_DIR)) {
        fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    }

    fs.writeFileSync(OUTPUT_FILE, html);
    console.log('Dashboard generated successfully!');
    console.log(`  Passed: ${results.passed}`);
    console.log(`  Failed: ${results.failed}`);
    console.log(`  Skipped: ${results.skipped}`);
    console.log(`  Output: ${OUTPUT_FILE}`);
}

main();
