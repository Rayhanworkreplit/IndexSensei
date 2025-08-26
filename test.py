#!/usr/bin/env python3
"""
Test script for the Bulk Google Index Checker
Run this to quickly validate the checker with sample URLs
"""

import asyncio
import sys
import logging
from pathlib import Path
import tempfile
import csv

# Add the current directory to the path so we can import checker
sys.path.insert(0, str(Path(__file__).parent))

import checker

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Test URLs (mix of indexed and likely non-indexed)
TEST_URLS = [
    "https://example.com",  # Should be indexed
    "https://httpbin.org/get",  # Should be indexed
    "https://nonexistent-domain-12345.com",  # Should not be indexed
    "https://github.com",  # Should be indexed
]

async def test_single_url():
    """Test checking a single URL"""
    print("🧪 Testing single URL check...")
    
    async with checker.async_playwright() as playwright:
        result = await checker.check_url_indexing(playwright, "https://example.com")
        
        print(f"URL: {result['url']}")
        print(f"Indexed: {result['indexed']}")
        print(f"Confidence: {result['confidence']}")
        print(f"Page Count: {result['page_count']}")
        print(f"Status: {result['status']}")
        
        if result['checks']:
            print("Check details:")
            for check_type, details in result['checks'].items():
                print(f"  {check_type}: {details['indexed']} (count: {details['count']})")
        
        print("✅ Single URL test completed\n")

async def test_bulk_check():
    """Test bulk URL checking"""
    print("🧪 Testing bulk URL check...")
    
    # Create temporary files
    with tempfile.NamedTemporaryFile(mode='w', suffix='.txt', delete=False) as temp_input:
        # Write test URLs
        temp_input.write("# Test URLs for bulk checking\n")
        for url in TEST_URLS:
            temp_input.write(f"{url}\n")
        temp_input_path = temp_input.name
    
    temp_output_path = temp_input_path.replace('.txt', '_results.csv')
    
    try:
        # Run bulk check with minimal delays for testing
        await checker.run_bulk_check(temp_input_path, temp_output_path, min_delay=1, max_delay=2)
        
        # Read and display results
        print("📊 Results:")
        with open(temp_output_path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                status_icon = "✅" if row['indexed'] == 'True' else "❌"
                print(f"  {status_icon} {row['url']} - {row['confidence']} confidence ({row['status']})")
        
        print("✅ Bulk check test completed\n")
        
    finally:
        # Clean up temporary files
        Path(temp_input_path).unlink(missing_ok=True)
        Path(temp_output_path).unlink(missing_ok=True)

def test_html_parsing():
    """Test HTML parsing functions"""
    print("🧪 Testing HTML parsing...")
    
    # Test with sample HTML that has results
    html_with_results = '''
    <html>
        <body>
            <div id="result-stats">About 1,230 results (0.45 seconds)</div>
            <div class="g">
                <div class="yuRUbf"><a href="http://example.com">Example</a></div>
            </div>
        </body>
    </html>
    '''
    
    count = checker.parse_results_count(html_with_results)
    print(f"HTML with results parsed count: {count}")
    assert count > 0, "Should detect results"
    
    # Test with no results HTML
    html_no_results = '''
    <html>
        <body>
            <p>Your search did not match any documents</p>
        </body>
    </html>
    '''
    
    count = checker.parse_results_count(html_no_results)
    print(f"HTML with no results parsed count: {count}")
    
    print("✅ HTML parsing test completed\n")

def test_url_parsing():
    """Test URL parsing and query generation"""
    print("🧪 Testing URL parsing...")
    
    from urllib.parse import urlparse
    
    test_cases = [
        "https://example.com",
        "https://example.com/page",
        "https://example.com/category/article",
        "https://subdomain.example.com/path/to/page",
    ]
    
    for url in test_cases:
        parsed = urlparse(url)
        domain = parsed.netloc.replace("www.", "")
        path = parsed.path.strip("/")
        
        print(f"URL: {url}")
        print(f"  Domain: {domain}")
        print(f"  Path: {path}")
        
        # Generate sample queries like the checker does
        if path:
            site_query = f"site:{domain}{parsed.path}"
        else:
            site_query = f"site:{domain}"
        
        quoted_query = f'"{url}"'
        
        print(f"  Site query: {site_query}")
        print(f"  Quoted query: {quoted_query}")
        print()
    
    print("✅ URL parsing test completed\n")

async def main():
    """Run all tests"""
    print("🚀 Starting Bulk Google Index Checker Tests")
    print("=" * 60)
    
    try:
        # Test HTML parsing (no async needed)
        test_html_parsing()
        
        # Test URL parsing (no async needed)
        test_url_parsing()
        
        # Test single URL check
        await test_single_url()
        
        # Test bulk checking
        await test_bulk_check()
        
        print("🎉 All tests completed successfully!")
        print("\nThe checker appears to be working correctly.")
        print("You can now run the full application with: python main.py")
        
    except Exception as e:
        print(f"❌ Test failed with error: {e}")
        logger.exception("Test failure details:")
        sys.exit(1)

if __name__ == "__main__":
    # Check if playwright is installed
    try:
        import playwright
    except ImportError:
        print("❌ Playwright is not installed!")
        print("Please run: pip install playwright")
        print("Then run: playwright install chromium")
        sys.exit(1)
    
    # Run tests
    asyncio.run(main())
