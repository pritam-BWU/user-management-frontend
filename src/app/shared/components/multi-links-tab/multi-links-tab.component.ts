import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

export interface BannerItem {
  icon: string;
  label: string;
  count: number;
  bgColor?: string;
  iconColor?: string;
  _safeIcon?: SafeHtml;
}

@Component({
  selector: 'app-multi-links-tab',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './multi-links-tab.component.html',
  styleUrl: './multi-links-tab.component.css'
})
export class MultiLinksTabComponent implements OnChanges {
  private sanitizer = inject(DomSanitizer);

  @Input() title: string = '';
  @Input() subtitle: string = '';
  @Input() urgentText: string = '';
  @Input() buttonText: string = '';
  @Input() items: BannerItem[] = [];

  @Output() addReminderClick = new EventEmitter<void>();

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['items'] && this.items) {
      this.items.forEach(item => {
        if (!item._safeIcon && item.icon) {
          item._safeIcon = this.sanitizer.bypassSecurityTrustHtml(item.icon);
        }
      });
    }
  }
}

