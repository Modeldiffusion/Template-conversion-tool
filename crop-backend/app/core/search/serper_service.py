import requests
import os
import logging
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

class SerperService:
    def __init__(self):
        self.api_key = os.getenv("SERPER_API_KEY", "")
        self.base_url = "https://google.serper.dev/search"

    def search(self, query: str, domain: str = ".edu", num_results: int = 10) -> List[Dict[str, Any]]:
        """Search using Serper API"""
        if not self.api_key:
            logger.warning("SERPER_API_KEY not set, returning empty results")
            return []

        try:
            # Add site restriction if domain specified
            if domain:
                query = f"site:{domain} {query}"

            headers = {
                "X-API-KEY": self.api_key,
                "Content-Type": "application/json"
            }

            payload = {
                "q": query,
                "num": num_results
            }

            response = requests.post(self.base_url, json=payload, headers=headers, timeout=10)
            response.raise_for_status()

            data = response.json()
            results = []

            # Parse organic results
            for item in data.get("organic", []):
                results.append({
                    "title": item.get("title", ""),
                    "url": item.get("link", ""),
                    "snippet": item.get("snippet", ""),
                    "domain": self._extract_domain(item.get("link", ""))
                })

            return results

        except Exception as e:
            logger.error(f"Error searching with Serper: {e}")
            return []

    def _extract_domain(self, url: str) -> str:
        """Extract domain from URL"""
        try:
            from urllib.parse import urlparse
            parsed = urlparse(url)
            return parsed.netloc
        except:
            return ""

# Global instance
serper_service = SerperService()
