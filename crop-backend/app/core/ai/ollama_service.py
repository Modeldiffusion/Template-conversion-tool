import requests
import json
import logging
from typing import List, Dict, Any, Optional

logger = logging.getLogger(__name__)

class OllamaService:
    def __init__(self, base_url: str = "http://localhost:11434"):
        self.base_url = base_url
        self.model = "llama3.2"

    def generate(self, prompt: str, system: Optional[str] = None) -> str:
        """Generate text using Ollama"""
        try:
            url = f"{self.base_url}/api/generate"
            payload = {
                "model": self.model,
                "prompt": prompt,
                "stream": False
            }
            if system:
                payload["system"] = system

            response = requests.post(url, json=payload, timeout=60)
            response.raise_for_status()

            result = response.json()
            return result.get("response", "")
        except Exception as e:
            logger.error(f"Error generating with Ollama: {e}")
            return ""

    def generate_keywords(self, topic: str, count: int = 10) -> List[str]:
        """Generate research keywords for a given topic"""
        system = "You are an expert academic researcher. Generate relevant research keywords."
        prompt = f"""Generate {count} highly relevant research keywords for the topic: "{topic}"

Requirements:
- Keywords should be specific academic terms
- Include both broad and narrow terms
- Focus on current research trends
- Return ONLY the keywords, one per line
- No numbering, no explanations

Keywords:"""

        response = self.generate(prompt, system)

        # Parse keywords from response
        keywords = []
        for line in response.split('\n'):
            line = line.strip()
            if line and not line.startswith('#'):
                # Remove numbering if present
                keyword = line.lstrip('0123456789.-) ')
                if keyword:
                    keywords.append(keyword)

        return keywords[:count]

    def extract_scholar_info(self, text: str) -> List[Dict[str, Any]]:
        """Extract scholar information from webpage text"""
        system = "You are an expert at extracting academic contact information from text."
        prompt = f"""Extract scholar information from the following text. Find names, emails, affiliations, and departments.

Text:
{text[:3000]}

Return the information in this exact JSON format:
[
  {{
    "name": "Full Name",
    "email": "email@domain.edu",
    "affiliation": "University Name",
    "department": "Department Name",
    "research_interests": ["interest1", "interest2"]
  }}
]

If no scholars found, return: []

JSON:"""

        response = self.generate(prompt, system)

        try:
            # Try to extract JSON from response
            start = response.find('[')
            end = response.rfind(']') + 1
            if start >= 0 and end > start:
                json_str = response[start:end]
                scholars = json.loads(json_str)
                return scholars if isinstance(scholars, list) else []
        except Exception as e:
            logger.error(f"Error parsing scholar data: {e}")

        return []

# Global instance
ollama_service = OllamaService()
