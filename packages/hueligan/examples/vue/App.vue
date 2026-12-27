<template>
    <div class="app">
        <h1>🎨 Whicker Vue Example</h1>

        <div class="demo-layout">
            <div class="picker-section">
                <WhickerPicker
                    ref="pickerRef"
                    v-model:value="color"
                    :theme="theme"
                    :format="format"
                    :alpha="alpha"
                    @change="handleColorChange"
                />
            </div>

            <div class="controls-section">
                <h3>Current Color</h3>
                <div class="color-display">
                    <div class="color-swatch" :style="{ backgroundColor: color }"></div>
                    <code>{{ color }}</code>
                </div>

                <h3>Controls</h3>
                <div class="control-group">
                    <label>
                        Theme:
                        <select v-model="theme">
                            <option
                                v-for="themeOption in availableThemes"
                                :key="themeOption"
                                :value="themeOption"
                            >
                                {{ themeOption }}
                            </option>
                        </select>
                    </label>

                    <label>
                        Format:
                        <select v-model="format">
                            <option value="hex">HEX</option>
                            <option value="rgb">RGB</option>
                            <option value="hsl">HSL</option>
                            <option value="hsv">HSV</option>
                        </select>
                    </label>

                    <label>
                        <input type="checkbox" v-model="alpha" />
                        Alpha Channel
                    </label>

                    <button @click="randomColor">Random Color</button>
                    <button @click="focusPicker">Focus Picker</button>
                </div>

                <div class="event-log">
                    <h4>Event Log</h4>
                    <div class="log-entries">
                        <div v-for="(event, index) in eventLog" :key="index" class="log-entry">
                            {{ event }}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { WhickerPickerVue3 as WhickerPicker } from 'whicker/vue';

const color = ref('#2563eb');
const theme = ref('dark');
const format = ref('hex');
const alpha = ref(false);

const availableThemes = ['dark', 'light', 'minimal', 'vibrant'];
const eventLog = reactive([]);
const pickerRef = ref(null);

const handleColorChange = (data) => {
    const timestamp = new Date().toLocaleTimeString();
    eventLog.unshift(`${timestamp}: Color changed to ${data.value}`);

    // Keep only last 5 events
    if (eventLog.length > 5) {
        eventLog.splice(5);
    }
};

const randomColor = () => {
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffc107', '#9b59b6'];
    color.value = colors[Math.floor(Math.random() * colors.length)];
};

const focusPicker = () => {
    pickerRef.value?.focus();
};
</script>

<style scoped>
.app {
    padding: 2rem;
    background-color: #1a1b1f;
    color: #f8f9fa;
    min-height: 100vh;
    font-family:
        system-ui,
        -apple-system,
        sans-serif;
}

.demo-layout {
    display: flex;
    gap: 2rem;
    flex-wrap: wrap;
}

.picker-section {
    flex: 0 0 auto;
}

.controls-section {
    flex: 1;
    min-width: 300px;
}

.color-display {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem;
    background: #25262b;
    border-radius: 8px;
    margin: 1rem 0;
}

.color-swatch {
    width: 60px;
    height: 60px;
    border-radius: 8px;
    border: 2px solid #fff;
}

.control-group {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.control-group label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.control-group select,
.control-group button {
    padding: 0.5rem;
    border: 1px solid #4c9aff;
    background: #2c2e33;
    color: #f8f9fa;
    border-radius: 4px;
}

.event-log {
    margin-top: 2rem;
}

.log-entries {
    background: #25262b;
    border-radius: 8px;
    padding: 1rem;
    max-height: 150px;
    overflow-y: auto;
}

.log-entry {
    padding: 0.25rem 0;
    font-family: monospace;
    font-size: 0.9rem;
}
</style>
