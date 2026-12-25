import { EventEmitter } from './EventEmitter';

export interface ComponentConfig {
    container: HTMLElement;
    className?: string;
}

export interface State {
    [key: string]: any;
}

export class StateManager<T extends State> {
    private state: T;
    private subscribers: Set<(state: T) => void>;

    constructor(initialState: T) {
        this.state = initialState;
        this.subscribers = new Set();
    }

    getState(): Readonly<T> {
        return Object.freeze({ ...this.state });
    }

    setState(update: Partial<T> | ((state: T) => Partial<T>)) {
        const newState =
            typeof update === 'function' ? update(this.state) : update;

        this.state = { ...this.state, ...newState };
        this.notify();
    }

    subscribe(callback: (state: T) => void): () => void {
        this.subscribers.add(callback);
        return () => this.subscribers.delete(callback);
    }

    private notify() {
        this.subscribers.forEach((cb) => cb(this.state));
    }
}

export abstract class Component<T extends State = State> {
    protected element: HTMLElement;
    protected state: StateManager<T>;
    protected events: EventEmitter;
    protected config: ComponentConfig;

    constructor(config: ComponentConfig) {
        this.config = config;
        this.events = new EventEmitter();
        this.state = new StateManager<T>(this.getInitialState());
        this.element = this.createElement();

        this.bindEvents();
        this.init();
    }

    protected abstract getInitialState(): T;
    protected abstract render(): void;

    protected init(): void {
        // Optional initialization hook
    }

    protected createElement(): HTMLElement {
        const el = document.createElement('div');
        el.className = this.getClassName();
        return el;
    }

    protected bindEvents(): void {
        this.state.subscribe(() => this.render());
    }

    protected getClassName(): string {
        return `hueligan ${this.config.className || ''}`;
    }

    public getElement(): HTMLElement {
        return this.element;
    }

    public on(event: string, callback: Function): void {
        this.events.on(event, callback);
    }

    public off(event: string, callback: Function): void {
        this.events.off(event, callback);
    }

    public destroy(): void {
        this.element.remove();
        this.events.removeAllListeners();
    }
}
