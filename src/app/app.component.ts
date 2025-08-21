import { Component, OnInit } from '@angular/core';

import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Router,Event,NavigationEnd } from '@angular/router';

declare var $:any;

@Component({
  selector: 'app-root',
  
  
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'] // Note: it should be `styleUrls` not `styleUrl`
})
export class AppComponent implements OnInit {
  title = 'iSolveProFrontEnd';

  constructor(private router: Router) { }

  ngOnInit(): void {
    this.router.events.subscribe((event: Event) => {
      if (event instanceof NavigationEnd) {
        window.scrollTo(0, 0);  // Scrolls to the top of the page
      }
    });
  }
  
}
