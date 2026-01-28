import { Directive, ElementRef, HostListener, OnInit, Optional, Self } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appAccountingFormat]',
  standalone: true
})
export class AccountingFormatDirective implements OnInit {
  private elInput: HTMLInputElement;
  private isDeleting = false;

  constructor(
    private el: ElementRef,
    @Optional() @Self() private control: NgControl
  ) {
    this.elInput = this.el.nativeElement as HTMLInputElement;
  }

  ngOnInit() {
    // Update formatting when FormControl value changes programmatically
    if (this.control?.valueChanges) {
      this.control.valueChanges.subscribe((value: any) => {
        if (document.activeElement !== this.elInput) {
          this.updateDisplay(value);
        }
      });
    }

    // If control has initial value, display formatted
    if (this.control && this.control.value != null && this.control.value !== '') {
      this.updateDisplay(this.control.value);
    }
  }

  // Handle keydown to detect delete/backspace
  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    this.isDeleting = event.key === 'Delete' || event.key === 'Backspace';
  }

  // Handle user typing
  @HostListener('input', ['$event'])
  onInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const raw = input.value;
    const cursorPos = input.selectionStart ?? raw.length;

    // Get the character being typed
    const isTypingDecimal = raw.includes('.') && cursorPos > raw.indexOf('.');
    
    // Clean but preserve decimal point properly
    const cleaned = this.cleanNumeric(raw, isTypingDecimal);
    
    // Check if it's a valid partial number
    const isPartialNumber = this.isPartialNumber(cleaned);

    // Update model only if it's a valid complete number
    let numericValue: number | null = null;
    if (!isPartialNumber && cleaned !== '' && cleaned !== '-') {
      try {
        numericValue = parseFloat(cleaned);
        // Prevent NaN
        if (isNaN(numericValue)) {
          numericValue = null;
        }
      } catch {
        numericValue = null;
      }
    }

    // Update the model
    if (this.control?.control) {
      this.control.control.setValue(numericValue, { 
        emitEvent: false, // Prevent infinite loop
        emitModelToViewChange: false 
      });
    }

    // Format for display (preserve decimal typing)
    let displayValue = cleaned;
    if (!isPartialNumber && cleaned !== '' && cleaned !== '-') {
      displayValue = this.addCommas(cleaned);
    }

    // Set the display value
    input.value = displayValue;

    // Calculate new cursor position
    let newCursorPos = cursorPos;
    if (!this.isDeleting) {
      // When adding characters, adjust cursor position
      const diff = displayValue.length - raw.length;
      newCursorPos = cursorPos + diff;
    }
    
    // Ensure cursor stays in valid position
    newCursorPos = Math.max(0, Math.min(newCursorPos, displayValue.length));
    input.setSelectionRange(newCursorPos, newCursorPos);
    
    this.isDeleting = false;
  }

  // When focus → show raw numeric value
  @HostListener('focus')
  onFocus() {
    const val = this.control?.value;
    
    if (val === null || val === undefined || val === '' || val === 0) {
      this.elInput.value = '';
      return;
    }

    // Show raw value without commas
    this.elInput.value = this.removeCommas(String(val));
    
    // Move cursor to end
    const len = this.elInput.value.length;
    this.elInput.setSelectionRange(len, len);
  }

  // On blur → apply display formatting
  @HostListener('blur')
  onBlur() {
    const val = this.control?.value;
    this.updateDisplay(val);
  }

  // Update input display
  private updateDisplay(value: any) {
    if (value === null || value === undefined || value === '' || value === 0) {
      this.elInput.value = '';
      return;
    }

    const raw = String(value);
    this.elInput.value = this.addCommas(raw);
  }

  // Clean numeric input but preserve decimal typing
  private cleanNumeric(str: string, isTypingDecimal: boolean = false): string {
    if (!str) return '';
    
    let cleaned = '';
    let hasDecimal = false;
    let hasMinus = false;
    
    for (let i = 0; i < str.length; i++) {
      const char = str[i];
      
      if (char === '-') {
        // Allow minus only at the beginning
        if (i === 0 && !hasMinus) {
          cleaned += char;
          hasMinus = true;
        }
      } else if (char === '.') {
        // Allow decimal point only once
        if (!hasDecimal) {
          cleaned += char;
          hasDecimal = true;
        }
      } else if (char >= '0' && char <= '9') {
        // Allow digits always
        cleaned += char;
      }
      // Ignore all other characters
    }
    
    // Special handling for decimal typing
    if (isTypingDecimal && cleaned.endsWith('.')) {
      return cleaned;
    }
    
    return cleaned;
  }

  // Check if it's a partial number (still being typed)
  private isPartialNumber(str: string): boolean {
    if (!str) return true;
    
    // Cases like: "-", ".", "-.", "1.", "-1."
    if (str === '-' || str === '.' || str === '-.' || str.endsWith('.')) {
      return true;
    }
    
    return false;
  }

  // Add commas for display
  private addCommas(value: string): string {
    if (!value || value === '-' || value === '.' || value === '-.') {
      return value;
    }

    const isNegative = value.startsWith('-');
    const numStr = isNegative ? value.substring(1) : value;
    
    const parts = numStr.split('.');
    let integerPart = parts[0];
    let decimalPart = parts.length > 1 ? parts[1] : '';
    
    // Add commas to integer part
    integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    
    // Limit decimal to 4 places for display
    if (decimalPart) {
      decimalPart = decimalPart.substring(0, 4);
    }
    
    const result = isNegative 
      ? `-${integerPart}${decimalPart ? '.' + decimalPart : ''}`
      : `${integerPart}${decimalPart ? '.' + decimalPart : ''}`;
    
    return result;
  }

  // Remove commas for editing
  private removeCommas(value: string): string {
    return value.replace(/,/g, '');
  }
}