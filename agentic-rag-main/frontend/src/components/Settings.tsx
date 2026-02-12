import * as React from 'react';
import { ArrowLeft, User, Palette, Globe, Save } from 'lucide-react';

interface SettingsProps {
    onBack: () => void;
    themeColor: string;
    setThemeColor: (color: string) => void;
}

export const Settings: React.FC<SettingsProps> = ({ onBack, themeColor, setThemeColor }) => {
    const colors = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

    return (
        <div className="settings-view animate-fadeIn">
            <header className="settings-header">
                <button className="back-btn" onClick={onBack}>
                    <ArrowLeft size={20} />
                    <span>Back to Chat</span>
                </button>
                <h2>Settings</h2>
            </header>

            <div className="settings-content">
                <section className="settings-section">
                    <h3><User size={18} /> Account Settings</h3>
                    <div className="settings-group">
                        <div className="setting-item">
                            <label>Display Name</label>
                            <input type="text" placeholder="Tax Advisor User" className="setting-input" />
                        </div>
                        <div className="setting-item">
                            <label>Email Address</label>
                            <input type="email" placeholder="user@example.com" className="setting-input" />
                        </div>
                    </div>
                </section>

                <section className="settings-section">
                    <h3><Palette size={18} /> Appearance</h3>
                    <div className="settings-group">
                        <div className="setting-item flex-row">
                            <div className="setting-info">
                                <label>Dark Mode</label>
                                <p>Use a darker color palette for the interface</p>
                            </div>
                            <label className="switch">
                                <input type="checkbox" defaultChecked />
                                <span className="slider round"></span>
                            </label>
                        </div>
                        <div className="setting-item">
                            <label>Theme Color</label>
                            <div className="theme-options">
                                {colors.map(color => (
                                    <button
                                        key={color}
                                        className={`theme-btn ${themeColor === color ? 'active' : ''}`}
                                        style={{ backgroundColor: color }}
                                        onClick={() => setThemeColor(color)}
                                    ></button>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                <section className="settings-section">
                    <h3><Globe size={18} /> Language & Region</h3>
                    <div className="settings-group">
                        <div className="setting-item">
                            <label>System Language</label>
                            <select className="setting-select">
                                <option>English (US)</option>
                                <option>Hindi</option>
                                <option>Spanish</option>
                            </select>
                        </div>
                    </div>
                </section>

                <div className="settings-actions">
                    <button className="save-settings-btn" onClick={onBack}>
                        <Save size={18} />
                        <span>Save Changes</span>
                    </button>
                </div>
            </div>
        </div>
    );
};
