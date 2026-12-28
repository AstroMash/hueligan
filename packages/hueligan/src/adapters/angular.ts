/**
 * Angular Component (TypeScript)
 * Usage: Copy to .ts file and adjust imports
 */
export const AngularHueliganComponent = `
import {
    Component,
    ElementRef,
    Input,
    Output,
    EventEmitter,
    OnInit,
    OnDestroy,
    OnChanges,
    SimpleChanges,
    forwardRef,
    ViewChild
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { createPicker } from 'hueligan';

interface HueliganColorData {
    hue: number;
    saturation: number;
    lightness: number;
    alpha: number;
    hex: string;
    rgb: number[];
    hsl: number[];
    hsv: number[];
    value: string;
    format: string;
    theme: string;
}

@Component({
    selector: 'hueligan-picker',
    template: '<div #container class='hueligan-angular-container' [attr.aria-label]='ariaLabel'></div>',
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => HueliganPickerComponent),
            multi: true
        }
    ]
})
export class HueliganPickerComponent implements OnInit, OnDestroy, OnChanges, ControlValueAccessor {
    @ViewChild('container', { static: true }) containerRef!: ElementRef;

    @Input() value = '#2563eb';
    @Input() theme = 'home-kit';
    @Input() format = 'hex';
    @Input() mode: string = 'inline';
    @Input() attach: string | HTMLElement | null = null;
    @Input() shape: string = 'wheel';
    @Input() size: string | number = 'medium';
    @Input() alpha = false;
    @Input() disabled = false;
    @Input() ariaLabel = 'Color picker';

    @Output() valueChange = new EventEmitter<string>();
    @Output() change = new EventEmitter<HueliganColorData>();
    @Output() input = new EventEmitter<HueliganColorData>();

    private picker: any = null;
    private onChange = (value: string) => {};
    private onTouched = () => {};

    ngOnInit(): void {
        this.initializePicker();
    }

    ngOnDestroy(): void {
        this.cleanup();
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (this.picker) {
            if (changes['value'] && !changes['value'].isFirstChange()) {
                const currentValue = this.picker.getValue().value;
                if (currentValue !== this.value) {
                    this.picker.setValue(this.value);
                }
            }

            if (changes['theme']) this.picker.setTheme(this.theme);
            if (changes['format']) this.picker.setFormat(this.format);
            if (changes['mode']) this.picker.setMode(this.mode);
            if (changes['attach']) this.picker.setAttach(this.attach);
            if (changes['shape']) this.picker.setShape(this.shape);
            if (changes['size']) this.picker.setSize(this.size);
            if (changes['alpha']) this.picker.setAlpha(this.alpha);
            if (changes['disabled']) this.picker.setDisabled(this.disabled);
        }
    }

    // ControlValueAccessor implementation
    writeValue(value: string): void {
        this.value = value;
        if (this.picker) {
            this.picker.setValue(value);
        }
    }

    registerOnChange(fn: (value: string) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.disabled = isDisabled;
        if (this.picker) {
            this.picker.setDisabled(isDisabled);
        }
    }

    private initializePicker(): void {
        if (!this.containerRef?.nativeElement) return;

        this.picker = createPicker(this.containerRef.nativeElement, {
            value: this.value,
            theme: this.theme,
            format: this.format,
            mode: this.mode,
            attach: this.attach,
            shape: this.shape,
            size: this.size,
            alpha: this.alpha,
            disabled: this.disabled,
            onChange: (data: HueliganColorData) => {
                this.value = data.value;
                this.valueChange.emit(data.value);
                this.change.emit(data);
                this.onChange(data.value);
                this.onTouched();
            },
            onInput: (data: HueliganColorData) => {
                this.input.emit(data);
            },
        });
    }

    private cleanup(): void {
        if (this.picker) {
            this.picker.destroy();
            this.picker = null;
        }
    }

    // Public API methods
    getValue() { return this.picker?.getValue(); }
    setValue(value: string) { this.picker?.setValue(value); }
    setTheme(theme: string) { this.picker?.setTheme(theme); }
    setFormat(format: string) { this.picker?.setFormat(format); }
    open() { this.picker?.open(); }
    close() { this.picker?.close(); }
    setMode(mode: string) { this.picker?.setMode(mode); }
    setAttach(attach: string | HTMLElement | null) { this.picker?.setAttach(attach); }
    setShape(shape: string) { this.picker?.setShape(shape); }
    setSize(size: string | number) { this.picker?.setSize(size); }
    setAlpha(alpha: boolean) { this.picker?.setAlpha(alpha); }
    focus() { this.picker?.focus(); }
}
`;
