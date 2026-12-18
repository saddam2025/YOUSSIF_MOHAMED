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
  linkedinUrl = 'https://www.linkedin.com/in/youssef-mohamed-9204383aa';
  githubUrl   = 'https://github.com/programming20062024';
  driveUrl    = 'https://drive.google.com/drive/folders/1-eFJw59JeK7EEUoGmSSVvSSfwSbFa6qx?usp=drive_link';
}
