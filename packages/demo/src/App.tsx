// packages/demo/src/App.tsx
import { useState } from 'react';
import ColorPickerDemo from './components/ColorPickerDemo';

function App() {
    const [activeTab, setActiveTab] = useState('colorpicker');

    const tabs = [
        { id: 'colorpicker', label: 'Color Picker' },
        { id: 'gradient', label: 'Gradient Editor', disabled: true },
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="py-6">
                        <h1 className="text-3xl font-bold text-gray-900">
                            Huetopia
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Modern Color Management Tools
                        </p>
                    </div>

                    {/* Navigation Tabs */}
                    <div className="flex space-x-8 mt-4 -mb-px">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() =>
                                    !tab.disabled && setActiveTab(tab.id)
                                }
                                disabled={tab.disabled}
                                className={`
                  py-4 px-1 border-b-2 font-medium text-sm
                  ${
                      activeTab === tab.id
                          ? 'border-indigo-500 text-indigo-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                  ${
                      tab.disabled
                          ? 'opacity-50 cursor-not-allowed'
                          : 'cursor-pointer'
                  }
                `}
                            >
                                {tab.label}
                                {tab.disabled && (
                                    <span className="ml-2 text-xs text-gray-400">
                                        (Coming Soon)
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="bg-white rounded-lg shadow-sm">
                    {activeTab === 'colorpicker' && (
                        <div className="p-6">
                            <ColorPickerDemo />
                        </div>
                    )}
                    {activeTab === 'gradient' && (
                        <div className="p-6">
                            <div className="text-center text-gray-500 py-12">
                                Gradient Editor coming soon...
                            </div>
                        </div>
                    )}
                </div>

                {/* Documentation Section */}
                <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <h2 className="text-lg font-medium text-gray-900 mb-4">
                            Getting Started
                        </h2>
                        <div className="prose">
                            <pre className="bg-gray-50 rounded p-4">
                                <code>
                                    {`npm install @huetopia/hueligan\n\nimport { ColorPicker } from '@huetopia/hueligan';\n\nfunction App() {\n  return <ColorPicker\n    color={{ r: 255, g: 0, b: 0, a: 1 }}\n    onChange={(color) => console.log(color)}\n  />;\n}`}
                                </code>
                            </pre>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <h2 className="text-lg font-medium text-gray-900 mb-4">
                            Features
                        </h2>
                        <ul className="space-y-4">
                            <li className="flex items-start">
                                <span className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-green-100 text-green-800">
                                    ✓
                                </span>
                                <span className="ml-3">
                                    <span className="text-gray-900 font-medium">
                                        Visual Color Picker
                                    </span>
                                    <span className="block text-gray-500">
                                        Intuitive color selection with live
                                        preview
                                    </span>
                                </span>
                            </li>
                            <li className="flex items-start">
                                <span className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-green-100 text-green-800">
                                    ✓
                                </span>
                                <span className="ml-3">
                                    <span className="text-gray-900 font-medium">
                                        Multiple Formats
                                    </span>
                                    <span className="block text-gray-500">
                                        Support for RGB, HEX, and HSL color
                                        formats
                                    </span>
                                </span>
                            </li>
                            <li className="flex items-start">
                                <span className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-green-100 text-green-800">
                                    ✓
                                </span>
                                <span className="ml-3">
                                    <span className="text-gray-900 font-medium">
                                        Alpha Support
                                    </span>
                                    <span className="block text-gray-500">
                                        Full transparency control with visual
                                        feedback
                                    </span>
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="bg-white border-t border-gray-200 mt-12">
                <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
                    <div className="mt-8 md:mt-0 md:order-1">
                        <p className="text-center text-base text-gray-400">
                            Huetopia v1.0.0 - Modern Color Management Tools
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default App;
