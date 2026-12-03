import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  DIAMOND_CUTS,
  DIAMOND_CUTS_CHART_SRC,
  DiamondCut,
  cutImageSrc,
} from './diamond-cuts.data';
import {
  caratToDiameterMm,
  HAND_COMPARE_CARATS,
  MIN_CARAT,
  ROUND_DIAMOND_SIZES,
} from './diamond-round.data';

/** Short edge (horizontal on screen when card is held vertical) */
const CARD_WIDTH_MM = 53.98;
const CARD_LENGTH_MM = 85.6;
/** v4: pxPerMm = measured px ÷ ISO short edge (53.98 mm), not × cardScale */
const CALIBRATION_STORAGE_KEY = 'nizam-diamond-calibration-v4';
const SCALE_REF_MM = 10;

type Step = 'calibrate' | 'try-on';

interface SavedCalibration {
  pxPerMm: number;
  scale: number;
}

@Component({
  selector: 'app-diamond-try',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './diamond-try.component.html',
  styleUrls: ['./diamond-try.component.scss'],
})
export class DiamondTryComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('previewStage') previewStageRef?: ElementRef<HTMLElement>;
  @ViewChild('cardOutline') cardOutlineRef?: ElementRef<HTMLElement>;

  readonly scaleRefMm = SCALE_REF_MM;
  readonly cardShortEdgeMm = CARD_WIDTH_MM;

  readonly sizeChartRows = ROUND_DIAMOND_SIZES.map((s) => ({
    mm: s.mm,
    carat: s.carat,
  }));
  readonly compareCarats = HAND_COMPARE_CARATS;
  readonly minCarat = MIN_CARAT;
  readonly diamondCuts = DIAMOND_CUTS;
  readonly cutsChartSrc = DIAMOND_CUTS_CHART_SRC;

  step: Step = 'calibrate';

  size = 1;
  mm = 6.4;
  diamondWidthPx = 0;
  diamondHeightPx = 0;

  selectedCut: DiamondCut = DIAMOND_CUTS[1];

  pxPerMm = 0;

  cardScale = 1;
  cardScaleMin = 0.45;
  cardScaleMax = 2.75;

  measuredCardPx = 0;

  get cardWidthMm(): number {
    return CARD_WIDTH_MM * this.cardScale;
  }

  get cardHeightMm(): number {
    return CARD_LENGTH_MM * this.cardScale;
  }

  private resizeObserver?: ResizeObserver;
  private onWindowResize = () => {
    if (this.step === 'calibrate') {
      this.measureCardOutline();
    } else {
      this.applyDiamondPixels();
    }
  };

  ngOnInit(): void {
    const saved = this.loadCalibration();
    if (saved) {
      this.pxPerMm = saved.pxPerMm;
      this.cardScale = saved.scale;
      this.step = 'try-on';
      this.updateSize();
      return;
    }

    this.cardScale = 1;
    this.scheduleMeasureCard();
  }

  ngAfterViewInit(): void {
    this.attachPreviewObserver();
    window.addEventListener('resize', this.onWindowResize);
    this.scheduleMeasureCard();
  }

  private attachPreviewObserver(): void {
    const stage = this.previewStageRef?.nativeElement;
    if (!stage) {
      return;
    }
    this.resizeObserver?.disconnect();
    this.resizeObserver = new ResizeObserver(() => this.applyDiamondPixels());
    this.resizeObserver.observe(stage);
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    window.removeEventListener('resize', this.onWindowResize);
  }

  isCalibrated(): boolean {
    return this.pxPerMm > 0;
  }

  diameterPxForCarat(carat: number): number {
    if (this.pxPerMm <= 0) {
      return 0;
    }
    return caratToDiameterMm(carat) * this.pxPerMm;
  }

  mmForCarat(carat: number): number {
    return caratToDiameterMm(carat);
  }

  isSelectedCarat(carat: number): boolean {
    return Math.abs(this.size - carat) < 0.06;
  }

  isSelectedChartRow(row: { mm: number; carat: number }): boolean {
    return Math.abs(this.size - row.carat) < 0.06;
  }

  pickCarat(carat: number): void {
    this.size = carat;
    this.updateSize();
  }

  onCardScaleChange(): void {
    this.scheduleMeasureCard();
  }

  confirmCalibration(): void {
    this.measureCardOutline();
    if (this.pxPerMm <= 0) {
      return;
    }

    localStorage.setItem(
      CALIBRATION_STORAGE_KEY,
      JSON.stringify({ pxPerMm: this.pxPerMm, scale: this.cardScale }),
    );
    this.step = 'try-on';
    this.updateSize();
    setTimeout(() => {
      this.attachPreviewObserver();
      this.applyDiamondPixels();
    }, 0);
  }

  openCalibration(): void {
    this.step = 'calibrate';
    setTimeout(() => this.scheduleMeasureCard(), 50);
  }

  scaleRefWidthPx(): number {
    return this.pxPerMm > 0 ? this.scaleRefMm * this.pxPerMm : 0;
  }

  updateSize(): void {
    this.mm = caratToDiameterMm(this.size);
    this.applyDiamondPixels();
  }

  setCut(cut: DiamondCut): void {
    this.selectedCut = cut;
    this.applyDiamondPixels();
  }

  cutSrc(cut: DiamondCut): string {
    return cutImageSrc(cut.id);
  }

  private scheduleMeasureCard(): void {
    requestAnimationFrame(() => this.measureCardOutline());
  }

  private measureCardOutline(): void {
    const el = this.cardOutlineRef?.nativeElement;
    if (!el) {
      return;
    }

    const width = el.getBoundingClientRect().width;
    if (width <= 0) {
      return;
    }

    this.measuredCardPx = width;
    // Outline is matched to the real card short edge (53.98 mm); slider only resizes the guide.
    this.pxPerMm = width / CARD_WIDTH_MM;
    this.applyDiamondPixels();
  }

  private loadCalibration(): SavedCalibration | null {
    try {
      const raw = localStorage.getItem(CALIBRATION_STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const data = JSON.parse(raw) as SavedCalibration;
      if (
        !data ||
        !Number.isFinite(data.pxPerMm) ||
        data.pxPerMm <= 0 ||
        !Number.isFinite(data.scale)
      ) {
        return null;
      }
      return data;
    } catch {
      return null;
    }
  }

  private applyDiamondPixels(): void {
    if (this.pxPerMm <= 0) {
      return;
    }

    const refPx = this.mm * this.pxPerMm;
    this.diamondWidthPx = refPx * this.selectedCut.widthFactor;
    this.diamondHeightPx = refPx * this.selectedCut.heightFactor;
  }
}
