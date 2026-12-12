import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  POLICY_BUSINESS,
  POLICY_PAGES,
  PolicyPage,
} from '../../data/policies.data';
import { SeoService } from '../../services/seo.service';

@Component({
  selector: 'app-policy',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './policy.component.html',
  styleUrls: ['./policy.component.scss'],
})
export class PolicyComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);

  readonly lastUpdated = POLICY_BUSINESS.lastUpdated;
  readonly otherPolicies = Object.values(POLICY_PAGES);
  page?: PolicyPage;

  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      this.page = POLICY_PAGES[data['policy'] as string];
      if (this.page) {
        this.seo.apply({
          title: `${this.page.title} | Nizam Jewellers`,
          description: this.page.metaDescription,
          path: this.page.slug,
        });
      }
    });
  }
}