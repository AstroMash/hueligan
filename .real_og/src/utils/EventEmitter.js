class EventEmitter {
    constructor() {
        this._events = {};
        this._onceEvents = {};
    }

    on(eventName, listener) {
        if (!eventName || !listener) return this;

        // set events hash
        const events = this._events;
        // set listeners array
        const listeners = (events[eventName] = events[eventName] || []);
        // only add once
        if (!listeners.includes(listener)) {
            listeners.push(listener);
        }

        return this;
    }

    once(eventName, listener) {
        if (!eventName || !listener) return this;

        // add event
        this.on(eventName, listener);
        // set once flag
        // set onceEvents hash
        const onceEvents = this._onceEvents;
        // set onceListeners object
        const onceListeners = (onceEvents[eventName] =
            onceEvents[eventName] || {});
        // set flag
        onceListeners[listener] = true;

        return this;
    }

    off(eventName, listener) {
        const listeners = this._events && this._events[eventName];
        if (!listeners || !listeners.length) return this;

        const index = listeners.indexOf(listener);
        if (index !== -1) {
            listeners.splice(index, 1);
        }

        return this;
    }

    emitEvent(eventName, args) {
        console.log('Emitting event:', eventName, args);
        const listeners = this._events && this._events[eventName];
        if (!listeners || !listeners.length) return this;

        // copy over to avoid interference if .off() in listener
        const listenersToEmit = listeners.slice(0);
        // convert non-array args to array
        const argsArr = Array.isArray(args) ? args : [args];
        // once stuff
        const onceListeners = this._onceEvents && this._onceEvents[eventName];

        for (const listener of listenersToEmit) {
            const isOnce = onceListeners && onceListeners[listener];
            if (isOnce) {
                // remove listener
                // remove before trigger to prevent recursion
                this.off(eventName, listener);
                // unset once flag
                delete onceListeners[listener];
            }
            // trigger listener
            listener.apply(this, argsArr);
        }

        return this;
    }

    allOff() {
        delete this._events;
        delete this._onceEvents;
        return this;
    }
}

export default EventEmitter;
