import requests
from bs4 import BeautifulSoup
import logging
from typing import Dict, Any, Optional

logger = logging.getLogger(__name__)

class WebCrawler:
    def __init__(self):
        self.headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        }

    def crawl(self, url: str) -> Dict[str, Any]:
        """Crawl a webpage and extract text content"""
        try:
            response = requests.get(url, headers=self.headers, timeout=15)
            response.raise_for_status()

            soup = BeautifulSoup(response.content, 'html.parser')

            # Remove script and style elements
            for script in soup(["script", "style", "nav", "footer"]):
                script.decompose()

            # Get text
            text = soup.get_text(separator='\n', strip=True)

            # Clean up whitespace
            lines = (line.strip() for line in text.splitlines())
            text = '\n'.join(line for line in lines if line)

            # Try to find title
            title = ""
            if soup.title:
                title = soup.title.string

            return {
                "success": True,
                "url": url,
                "title": title,
                "content": text,
                "error": None
            }

        except Exception as e:
            logger.error(f"Error crawling {url}: {e}")
            return {
                "success": False,
                "url": url,
                "title": None,
                "content": None,
                "error": str(e)
            }

    def extract_emails(self, text: str) -> list:
        """Extract email addresses from text"""
        import re
        email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
        return list(set(re.findall(email_pattern, text)))

# Global instance
web_crawler = WebCrawler()
