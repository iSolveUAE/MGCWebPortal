import { Component,OnInit,AfterViewInit } from '@angular/core';
import { ProjectService } from '../../services/project-inventory.service';
import { Project } from '../../models/model-projects';
import { Router } from '@angular/router';
import { ConfigService } from '../../services/config.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements AfterViewInit {
  projects: Project[] = [];

  constructor(private router: Router,private projectService: ProjectService, private configService: ConfigService) {}

  ngAfterViewInit(): void {
    this.loadProjects();
  }

  loadProjects() {
    this.projectService.getProjects().subscribe((data) => {
      this.projects = data;
    });
  }

  viewDetails(projectId: number) {
    const selectedProject = this.projects.find(project => project.id === projectId);
    this.projectService.setSelectedProject(selectedProject);
    this.router.navigate(['/projectDetails']);
  }

  getFullFilePath(filePath: string): string {
    let baseUrl = this.configService.getBaseUrl(); // Get the base URL from ConfigService

    // Check if the base URL ends with "/api" and remove it
    if (baseUrl.endsWith('/api')) {
        baseUrl = baseUrl.slice(0, -4); // Remove the last 4 characters ("/api")
    }

    // Replace any backslashes with forward slashes in the filePath
    const correctedFilePath = filePath.replace(/\\/g, '/');

    // Construct the full file path using the cleaned base URL
    return `${baseUrl}/${correctedFilePath}`;

}
}
