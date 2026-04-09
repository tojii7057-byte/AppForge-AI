import os
import time
import json
import google.generativeai as genai
from pydantic import BaseModel, Field
from typing import List

# Define the expected output structure using Pydantic
class FileSpec(BaseModel):
    filepath: str = Field(description="The relative file path, e.g. 'index.html' or 'src/app.js'")
    content: str = Field(description="The complete source code content of the file")

class ProjectSpec(BaseModel):
    project_name: str = Field(description="A short, kebab-case name for the project")
    description: str = Field(description="A brief description of the generated app")
    files: List[FileSpec] = Field(description="List of files to generate for the project")

class WebAppGenerator:
    def __init__(self, api_key=None, mock=False):
        self.mock = mock
        if not self.mock:
            self.api_key = api_key or os.environ.get("GEMINI_API_KEY")
            if not self.api_key:
                raise ValueError("GEMINI_API_KEY is not set. Please set it in .env or run with --mock")
            genai.configure(api_key=self.api_key)
            # Using Gemini 1.5 Pro to support Structured Outputs (JSON Schema)
            self.model = genai.GenerativeModel("gemini-1.5-pro", generation_config={
                "response_mime_type": "application/json",
            })
            
    def generate(self, prompt: str) -> ProjectSpec:
        """Generates the architecture and code for the specified prompt."""
        if self.mock:
            # Return a predefined payload for demonstration purposes
            time.sleep(2)  # Simulate network latency
            return ProjectSpec(
                project_name="mock-todo-app",
                description="A simple simulated Todo web application.",
                files=[
                    FileSpec(
                        filepath="index.html",
                        content="<!DOCTYPE html>\n<html>\n<head>\n<title>Mock Todo</title>\n<link rel=\"stylesheet\" href=\"styles.css\">\n</head>\n<body>\n<h1>Todo App</h1>\n<div id=\"app\"></div>\n<script src=\"app.js\"></script>\n</body>\n</html>"
                    ),
                    FileSpec(
                        filepath="styles.css", 
                        content="body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #1e1e1e; color: #fff; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; }\nh1 { color: #61dafb; }"
                    ),
                    FileSpec(
                        filepath="app.js",
                        content="document.getElementById('app').innerText = 'App is running!';\nconsole.log('Mock app initialized');"
                    )
                ]
            )
            
        system_prompt = (
            "You are AppGenius, an autonomous senior full-stack software engineer. "
            "Your task is to take the user's natural language requirement and fully implement "
            "a working web application. "
            "You MUST return a valid JSON object matching this schema:\n"
            "{\n"
            "  \"project_name\": \"kebab-case-name\",\n"
            "  \"description\": \"Project description\",\n"
            "  \"files\": [\n"
            "    {\"filepath\": \"index.html\", \"content\": \"... file content ...\"}\n"
            "  ]\n"
            "}\n"
            "Generate production-ready code emphasizing modern UI/UX design (dark mode, animations). "
            "DO NOT include markdown formatting outside the JSON object. Just return the JSON."
        )
        
        try:
            response = self.model.generate_content(
                f"{system_prompt}\n\nUSER PROMPT:\n{prompt}"
            )
            
            # Clean up the response in case the model returns markdown code blocks
            response_json = response.text.strip()
            if response_json.startswith("```json"):
                response_json = response_json[7:]
            elif response_json.startswith("```"):
                response_json = response_json[3:]
            if response_json.endswith("```"):
                response_json = response_json[:-3]
            response_json = response_json.strip()
            
            # Use Pydantic to validate and load the JSON into our object
            result = ProjectSpec.model_validate_json(response_json)
            return result
        except Exception as e:
            raise RuntimeError(f"Failed to generate application: {e}")
