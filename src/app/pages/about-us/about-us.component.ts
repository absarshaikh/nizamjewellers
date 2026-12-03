import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SITE_CONTACT } from '../../data/site-contact';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './about-us.component.html',
  styleUrls: ['./about-us.component.scss'],
})
export class AboutComponent {
  readonly contact = SITE_CONTACT;
}