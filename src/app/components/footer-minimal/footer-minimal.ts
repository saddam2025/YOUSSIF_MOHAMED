import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-footer-minimal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './footer-minimal.html',
  styleUrls: ['./footer-minimal.css']
})
export class FooterMinimal {
  currentYear = new Date().getFullYear();
  email       = 'programming20062024@gmail.com';
  linkedinUrl = 'https://linkedin.com/';
  githubUrl   = 'https://github.com/';
}
