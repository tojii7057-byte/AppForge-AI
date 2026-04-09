import os
import argparse
import sys
from pathlib import Path
from dotenv import load_dotenv
from rich.console import Console
from rich.panel import Panel
from rich.progress import Progress, SpinnerColumn, TextColumn
from agent import WebAppGenerator

load_dotenv()
console = Console()

def save_project(project_spec, output_dir: Path):
    """Writes the generated files to the filesystem."""
    project_dir = output_dir / project_spec.project_name
    console.print(f"[bold blue]Creating project directory at {project_dir}[/bold blue]")
    
    project_dir.mkdir(parents=True, exist_ok=True)
    
    for file_spec in project_spec.files:
        file_path = project_dir / file_spec.filepath
        
        # Ensure parent directories exist
        file_path.parent.mkdir(parents=True, exist_ok=True)
        
        with open(file_path, "w", encoding="utf-8") as f:
            f.write(file_spec.content)
            
        console.print(f"  [green]✓[/green] Created {file_spec.filepath}")
        
    return project_dir

def main():
    parser = argparse.ArgumentParser(description="AppGenius - AI Web App Generator")
    parser.add_argument("prompt", type=str, nargs="?", help="Description of the web app to build")
    parser.add_argument("--mock", action="store_true", help="Run in mock mode without calling the LLM")
    parser.add_argument("--outdir", type=str, default="./generated_apps", help="Output directory for generated apps")
    args = parser.parse_args()

    console.print(Panel.fit("[bold magenta]AppGenius -> AI Web App Generator[/bold magenta]", border_style="cyan"))

    prompt = args.prompt
    if not prompt:
        prompt = console.input("[bold yellow]What kind of web application would you like to build today?[/bold yellow]\n> ")
    
    if not prompt:
        console.print("[red]Error: Prompt cannot be empty.[/red]")
        sys.exit(1)

    try:
        agent = WebAppGenerator(mock=args.mock)
    except Exception as e:
        console.print(f"[red]{e}[/red]")
        sys.exit(1)
        
    outdir_path = Path(args.outdir)
    
    with Progress(
        SpinnerColumn(),
        TextColumn("[progress.description]{task.description}"),
        transient=True,
    ) as progress:
        task = progress.add_task("[cyan]Designing and Implementing Architecture...", total=None)
        try:
            project_spec = agent.generate(prompt)
            progress.update(task, completed=True)
        except Exception as e:
            console.print(f"[red]Generation failed: {e}[/red]")
            sys.exit(1)
            
    console.print(f"\n[bold green]Success![/bold green] Generated project: [bold]{project_spec.project_name}[/bold]")
    console.print(f"[italic]{project_spec.description}[/italic]\n")
    
    project_dir = save_project(project_spec, outdir_path)
    
    console.print(f"\n[bold green]Project is ready![/bold green] Navigate to [cyan]{project_dir}[/cyan] to view your new app.")

if __name__ == "__main__":
    main()
