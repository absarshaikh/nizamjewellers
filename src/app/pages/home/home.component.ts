import { Component } from '@angular/core';
import { HeroComponent } from '../../components/hero/hero.component';
import { RingAssemblyComponent } from '../../components/ring-assembly/ring-assembly.component';
import { ScrollSectionsComponent } from '../../components/scroll-sections/scroll-sections.component';

@Component({
  standalone: true,
  selector: 'app-home',
  imports: [HeroComponent, RingAssemblyComponent, ScrollSectionsComponent],
  templateUrl: './home.component.html'
})
export class HomeComponent {}