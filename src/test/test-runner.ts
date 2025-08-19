/**
 * Zentraler Test-Runner für alle Testsuiten
 */
import { execSync } from 'child_process';
import { performance } from 'perf_hooks';

interface TestSuite {
  name: string;
  command: string;
  timeout: number;
  critical: boolean;
}

const testSuites: TestSuite[] = [
  {
    name: 'Simple Tests',
    command: 'npm run test:simple',
    timeout: 60000,
    critical: true
  },
  {
    name: 'Unit Tests (Core)',
    command: 'npm run test -- --run src/test/distanceCalculator.test.ts src/test/compensationRulesEngine.test.ts',
    timeout: 60000,
    critical: true
  },
  {
    name: 'Compensation Scenarios Tests',
    command: 'npm run test:compensation',
    timeout: 60000,
    critical: true
  },
  {
    name: 'Cross-Browser Tests',
    command: 'npm run test:cross-browser',
    timeout: 60000,
    critical: false
  },
  {
    name: 'Mobile Responsiveness Tests',
    command: 'npm run test:mobile',
    timeout: 60000,
    critical: false
  },
  {
    name: 'Performance Benchmarks',
    command: 'npm run test:performance',
    timeout: 120000,
    critical: false
  }
];

interface TestResult {
  name: string;
  success: boolean;
  duration: number;
  error?: string;
}

class TestRunner {
  private results: TestResult[] = [];

  async runTestSuite(suite: TestSuite): Promise<TestResult> {
    console.log(`\n🧪 Running ${suite.name}...`);
    const startTime = performance.now();

    try {
      execSync(suite.command, {
        stdio: 'inherit',
        timeout: suite.timeout,
        encoding: 'utf8'
      });

      const duration = performance.now() - startTime;
      const result: TestResult = {
        name: suite.name,
        success: true,
        duration
      };

      console.log(`✅ ${suite.name} completed in ${(duration / 1000).toFixed(2)}s`);
      return result;

    } catch (error) {
      const duration = performance.now() - startTime;
      const result: TestResult = {
        name: suite.name,
        success: false,
        duration,
        error: error instanceof Error ? error.message : String(error)
      };

      console.log(`❌ ${suite.name} failed after ${(duration / 1000).toFixed(2)}s`);
      if (result.error) {
        console.log(`Error: ${result.error}`);
      }

      return result;
    }
  }

  async runAllTests(options: { 
    skipNonCritical?: boolean;
    parallel?: boolean;
    failFast?: boolean;
  } = {}): Promise<void> {
    const { skipNonCritical = false, parallel = false, failFast = true } = options;
    
    console.log('🚀 Starting comprehensive test suite...\n');
    const overallStartTime = performance.now();

    let suitesToRun = testSuites;
    if (skipNonCritical) {
      suitesToRun = testSuites.filter(suite => suite.critical);
      console.log('⚡ Skipping non-critical tests for faster execution\n');
    }

    if (parallel) {
      console.log('🔄 Running tests in parallel...\n');
      const promises = suitesToRun.map(suite => this.runTestSuite(suite));
      this.results = await Promise.all(promises);
    } else {
      console.log('📋 Running tests sequentially...\n');
      for (const suite of suitesToRun) {
        const result = await this.runTestSuite(suite);
        this.results.push(result);

        if (failFast && !result.success && suite.critical) {
          console.log(`\n💥 Critical test failed: ${suite.name}`);
          console.log('Stopping execution due to fail-fast mode');
          break;
        }
      }
    }

    const overallDuration = performance.now() - overallStartTime;
    this.printSummary(overallDuration);
  }

  private printSummary(overallDuration: number): void {
    console.log('\n' + '='.repeat(60));
    console.log('📊 TEST SUMMARY');
    console.log('='.repeat(60));

    const successful = this.results.filter(r => r.success);
    const failed = this.results.filter(r => !r.success);
    const criticalFailed = failed.filter(r => {
      const suite = testSuites.find(s => s.name === r.name);
      return suite?.critical;
    });

    console.log(`\n📈 Overall Results:`);
    console.log(`   Total Tests: ${this.results.length}`);
    console.log(`   ✅ Passed: ${successful.length}`);
    console.log(`   ❌ Failed: ${failed.length}`);
    console.log(`   🚨 Critical Failures: ${criticalFailed.length}`);
    console.log(`   ⏱️  Total Duration: ${(overallDuration / 1000).toFixed(2)}s`);

    if (this.results.length > 0) {
      console.log(`\n📋 Detailed Results:`);
      this.results.forEach(result => {
        const status = result.success ? '✅' : '❌';
        const duration = (result.duration / 1000).toFixed(2);
        console.log(`   ${status} ${result.name}: ${duration}s`);
        
        if (!result.success && result.error) {
          console.log(`      Error: ${result.error.substring(0, 100)}...`);
        }
      });
    }

    console.log('\n' + '='.repeat(60));

    if (criticalFailed.length > 0) {
      console.log('🚨 CRITICAL TESTS FAILED - BUILD SHOULD NOT PASS');
      process.exit(1);
    } else if (failed.length > 0) {
      console.log('⚠️  Some non-critical tests failed - Review recommended');
      process.exit(0);
    } else {
      console.log('🎉 ALL TESTS PASSED - BUILD READY FOR DEPLOYMENT');
      process.exit(0);
    }
  }

  async runSpecificTests(testNames: string[]): Promise<void> {
    console.log(`🎯 Running specific tests: ${testNames.join(', ')}\n`);
    
    const suitesToRun = testSuites.filter(suite => 
      testNames.some(name => suite.name.toLowerCase().includes(name.toLowerCase()))
    );

    if (suitesToRun.length === 0) {
      console.log('❌ No matching test suites found');
      console.log('Available test suites:');
      testSuites.forEach(suite => console.log(`   - ${suite.name}`));
      process.exit(1);
    }

    const overallStartTime = performance.now();
    
    for (const suite of suitesToRun) {
      const result = await this.runTestSuite(suite);
      this.results.push(result);
    }

    const overallDuration = performance.now() - overallStartTime;
    this.printSummary(overallDuration);
  }
}

// CLI Interface
if (require.main === module) {
  const args = process.argv.slice(2);
  const runner = new TestRunner();

  if (args.includes('--help') || args.includes('-h')) {
    console.log(`
🧪 WingClaim Test Runner

Usage:
  npm run test:all                    # Run all tests
  npm run test:all -- --skip-non-critical  # Skip performance tests
  npm run test:all -- --parallel     # Run tests in parallel
  npm run test:all -- --no-fail-fast # Continue on failures
  npm run test:all -- unit e2e       # Run specific test types

Available test suites:
${testSuites.map(suite => `  - ${suite.name}${suite.critical ? ' (critical)' : ''}`).join('\n')}

Options:
  --skip-non-critical  Skip non-critical tests for faster execution
  --parallel          Run tests in parallel (faster but less readable output)
  --no-fail-fast      Continue running tests even after critical failures
  --help, -h          Show this help message
    `);
    process.exit(0);
  }

  const options = {
    skipNonCritical: args.includes('--skip-non-critical'),
    parallel: args.includes('--parallel'),
    failFast: !args.includes('--no-fail-fast')
  };

  const specificTests = args.filter(arg => !arg.startsWith('--'));

  if (specificTests.length > 0) {
    runner.runSpecificTests(specificTests);
  } else {
    runner.runAllTests(options);
  }
}

export { TestRunner, type TestResult, type TestSuite };