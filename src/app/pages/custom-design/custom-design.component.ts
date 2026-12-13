import { Component, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { whatsAppUrl } from '../../data/site-contact';
import { WhatsappRequestService } from '../../services/whatsapp-request.service';
import { AnalyticsService } from '../../services/analytics.service';

export interface CustomDesignForm {
  fullName: string;
  phone: string;
  email: string;
  pieceType: string;
  metal: string;
  purity: string;
  diamondType: string;
  budget: string;
  occasion: string;
  timeline: string;
  sizeNotes: string;
  description: string;
  referenceFileName: string;
}

@Component({
  standalone: true,
  selector: 'app-custom-design',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './custom-design.component.html',
  styleUrls: ['./custom-design.component.scss'],
})
export class CustomDesignComponent implements OnDestroy {
  private readonly whatsappRequest = inject(WhatsappRequestService);
  private readonly analytics = inject(AnalyticsService);

  submitted = false;
  sending = false;
  private referenceFile: File | null = null;
  private toastTimer?: ReturnType<typeof setTimeout>;

  readonly toastMessage = signal<string | null>(null);
  readonly phoneMaxLength = 10;
  readonly ringSizeMaxLength = 2;
  readonly ringSizeMax = 30;

  readonly minDescriptionLength = 20;

  readonly pieceTypes = [
    'Ring',
    'Necklace',
    'Earrings',
    'Bracelet',
    'Bangle',
    'Pendant',
    'Other',
  ];

  readonly metals = ['Yellow Gold', 'White Gold', 'Rose Gold', 'Two tone'];
  readonly purities = ['9K', '14K', '18K'];
  readonly diamondTypes = [
    'Natural diamond',
    'Laboratory-grown diamond',
    'Gemstone / other',
  ];
  readonly budgets = [
    'Under ₹50,000',
    '₹50,000 – ₹1,00,000',
    '₹1,00,000 – ₹2,50,000',
    '₹2,50,000+',
    'Prefer to discuss',
  ];
  readonly occasions = [
    'Engagement',
    'Wedding',
    'Anniversary',
    'Daily wear',
    'Gift',
    'Other',
  ];
  readonly timelines = [
    'Flexible',
    '2–4 weeks',
    '1–2 months',
    'Urgent (please call)',
  ];

  get descriptionCharCount(): number {
    return this.form.description.length;
  }

  get isRing(): boolean {
    return this.form.pieceType === 'Ring';
  }

  form: CustomDesignForm = {
    fullName: '',
    phone: '',
    email: '',
    pieceType: '',
    metal: 'Yellow Gold',
    purity: '18K',
    diamondType: 'Natural diamond',
    budget: '',
    occasion: '',
    timeline: 'Flexible',
    sizeNotes: '',
    description: '',
    referenceFileName: '',
  };

  selectChip(field: keyof CustomDesignForm, value: string): void {
    if (field === 'pieceType' && value !== this.form.pieceType) {
      this.form.sizeNotes = '';
    }
    this.form[field] = value;
  }

  onReferenceSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    this.referenceFile = file ?? null;
    this.form.referenceFileName = file?.name ?? '';
  }

  onPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, this.phoneMaxLength);
    this.form.phone = digits;
    if (input.value !== digits) {
      input.value = digits;
    }
  }

  onRingSizeInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    let digits = input.value.replace(/\D/g, '').slice(0, this.ringSizeMaxLength);
    if (digits) {
      const n = Number(digits);
      if (n > this.ringSizeMax) {
        digits = String(this.ringSizeMax);
      } else if (n === 0) {
        digits = '';
      }
    }
    this.form.sizeNotes = digits;
    if (input.value !== digits) {
      input.value = digits;
    }
  }

  dismissToast(): void {
    this.toastMessage.set(null);
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
      this.toastTimer = undefined;
    }
  }

  private showToast(message: string): void {
    this.toastMessage.set(message);
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
    this.toastTimer = setTimeout(() => this.dismissToast(), 4500);
  }

  ngOnDestroy(): void {
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
  }

  submit(): void {
    this.dismissToast();
    this.submitted = false;

    const name = this.form.fullName.trim();
    const phone = this.form.phone.replace(/\D/g, '').slice(0, this.phoneMaxLength);
    const desc = this.form.description.trim();

    if (!name) {
      this.showToast('Please enter your name.');
      return;
    }
    if (phone.length !== this.phoneMaxLength) {
      this.showToast('Enter a valid 10-digit WhatsApp / mobile number.');
      return;
    }
    if (!this.form.pieceType) {
      this.showToast('Choose what you would like to make.');
      return;
    }
    if (desc.length < this.minDescriptionLength) {
      this.showToast(
        `Add a short design description (at least ${this.minDescriptionLength} characters).`
      );
      return;
    }

    const sizeTrimmed = this.form.sizeNotes.trim();
    if (this.isRing && sizeTrimmed) {
      const ringSize = Number(sizeTrimmed);
      if (
        !Number.isInteger(ringSize) ||
        ringSize < 1 ||
        ringSize > this.ringSizeMax ||
        sizeTrimmed.length > this.ringSizeMaxLength
      ) {
        this.showToast(`Ring size must be 1–${this.ringSizeMax} (up to ${this.ringSizeMaxLength} digits).`);
        return;
      }
    }

    const fallbackLines = [
      'Custom design request — Nizam Jewellers',
      '',
      `Name: ${name}`,
      `Phone: +91 ${phone}`,
      this.form.email.trim() ? `Email: ${this.form.email.trim()}` : '',
      '',
      `Piece: ${this.form.pieceType}`,
      `Metal: ${this.form.metal}`,
      `Purity: ${this.form.purity}`,
      `Stone: ${this.form.diamondType}`,
      this.form.budget ? `Budget: ${this.form.budget}` : '',
      this.form.occasion ? `Occasion: ${this.form.occasion}` : '',
      `Timeline: ${this.form.timeline}`,
      this.form.sizeNotes.trim() ? `Size / fit: ${this.form.sizeNotes.trim()}` : '',
      '',
      'Design brief:',
      desc,
      this.form.referenceFileName
        ? `\nReference file (attach in chat): ${this.form.referenceFileName}`
        : '',
    ].filter(Boolean);

    const formData = new FormData();
    formData.append('type', 'custom_design');
    formData.append('name', name);
    formData.append('phone', phone);
    if (this.form.email.trim()) {
      formData.append('email', this.form.email.trim());
    }
    formData.append('pieceType', this.form.pieceType);
    formData.append('metal', this.form.metal);
    formData.append('purity', this.form.purity);
    formData.append('diamondType', this.form.diamondType);
    if (this.form.budget) formData.append('budget', this.form.budget);
    if (this.form.occasion) formData.append('occasion', this.form.occasion);
    formData.append('timeline', this.form.timeline);
    if (this.form.sizeNotes.trim()) {
      formData.append('sizeNotes', this.form.sizeNotes.trim());
    }
    formData.append('description', desc);
    if (this.referenceFile?.type.startsWith('image/')) {
      formData.append('image', this.referenceFile, this.referenceFile.name);
    }

    this.analytics.trackEvent('generate_lead', {
      lead_type: 'custom_design',
      piece_type: this.form.pieceType,
      metal: this.form.metal,
    });

    this.sending = true;
    this.whatsappRequest
      .submit(formData)
      .pipe(finalize(() => (this.sending = false)))
      .subscribe({
        next: (res) => {
          this.whatsappRequest.openWhatsApp(res.data.whatsappShareUrl, {
            source: 'custom_design',
          });
          this.submitted = true;
        },
        error: () => {
          this.whatsappRequest.openWhatsApp(whatsAppUrl(fallbackLines.join('\n')), {
            source: 'custom_design_fallback',
          });
          this.submitted = true;
        },
      });
  }
}
