// Notification System
class NotificationSystem {
    constructor() {
        this.notifications = [];
        this.history = [];
        this.currentPosition = 'top-right';
        this.settings = {
            sound: true,
            animations: true,
            history: true,
            maxNotifications: 5,
            defaultDuration: 5000
        };
        this.notificationIdCounter = 0;
        this.init();
    }

    init() {
        this.loadSettings();
        this.setupEventListeners();
        this.updatePosition();
        this.renderHistory();
    }

    setupEventListeners() {
        // Type buttons
        document.querySelectorAll('[data-type]').forEach(btn => {
            btn.addEventListener('click', () => {
                const type = btn.getAttribute('data-type');
                this.showNotification(type);
            });
        });

        // Position buttons
        document.querySelectorAll('.position-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.position-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentPosition = btn.getAttribute('data-position');
                this.updatePosition();
            });
        });

        // Custom notification
        document.getElementById('show-custom-btn').addEventListener('click', () => {
            this.showCustomNotification();
        });

        // Quick actions
        document.getElementById('quick-success-btn').addEventListener('click', () => {
            this.showQuickNotification('success');
        });
        document.getElementById('quick-error-btn').addEventListener('click', () => {
            this.showQuickNotification('error');
        });
        document.getElementById('quick-warning-btn').addEventListener('click', () => {
            this.showQuickNotification('warning');
        });
        document.getElementById('quick-info-btn').addEventListener('click', () => {
            this.showQuickNotification('info');
        });

        // Batch notifications
        document.getElementById('batch-btn').addEventListener('click', () => {
            this.showBatchNotifications();
        });

        // Clear all
        document.getElementById('clear-all-btn').addEventListener('click', () => {
            this.clearAll();
        });

        // Settings
        document.getElementById('settings-btn').addEventListener('click', () => {
            this.openSettings();
        });
        document.getElementById('close-settings-modal').addEventListener('click', () => {
            this.closeSettings();
        });
        document.getElementById('save-settings-btn').addEventListener('click', () => {
            this.saveSettings();
        });
        document.getElementById('reset-settings-btn').addEventListener('click', () => {
            this.resetSettings();
        });

        // History toggle
        document.getElementById('toggle-history').addEventListener('click', () => {
            this.toggleHistory();
        });
    }

    showNotification(type, options = {}) {
        const config = {
            type: type,
            title: options.title || this.getDefaultTitle(type),
            message: options.message || this.getDefaultMessage(type),
            duration: options.duration !== undefined ? options.duration : this.settings.defaultDuration,
            sound: options.sound !== undefined ? options.sound : this.settings.sound,
            action: options.action !== undefined ? options.action : false,
            actionText: options.actionText || 'View',
            onAction: options.onAction || null
        };

        const notification = this.createNotification(config);
        this.notifications.push(notification);
        this.renderNotification(notification);

        // Add to history
        if (this.settings.history) {
            this.addToHistory(config);
        }

        // Play sound
        if (config.sound) {
            this.playSound(type);
        }

        // Auto dismiss
        if (config.duration > 0) {
            setTimeout(() => {
                this.removeNotification(notification.id);
            }, config.duration);
        }

        // Limit visible notifications
        this.limitNotifications();
    }

    createNotification(config) {
        return {
            id: ++this.notificationIdCounter,
            type: config.type,
            title: config.title,
            message: config.message,
            duration: config.duration,
            action: config.action,
            actionText: config.actionText,
            onAction: config.onAction,
            timestamp: new Date()
        };
    }

    renderNotification(notification) {
        const container = document.getElementById('notification-container');
        const notificationEl = document.createElement('div');
        notificationEl.className = `notification ${notification.type}`;
        notificationEl.id = `notification-${notification.id}`;

        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };

        let actionHTML = '';
        if (notification.action && notification.onAction) {
            actionHTML = `
                <div class="notification-actions">
                    <button class="notification-action-btn" onclick="notificationSystem.handleAction(${notification.id})">
                        ${notification.actionText}
                    </button>
                </div>
            `;
        }

        notificationEl.innerHTML = `
            <div class="notification-icon">
                <i class="fas ${icons[notification.type]}"></i>
            </div>
            <div class="notification-content">
                <div class="notification-title">${notification.title}</div>
                <div class="notification-message">${notification.message}</div>
                ${actionHTML}
            </div>
            <button class="notification-close" onclick="notificationSystem.removeNotification(${notification.id})">
                <i class="fas fa-times"></i>
            </button>
            ${notification.duration > 0 ? `<div class="notification-progress" style="animation-duration: ${notification.duration}ms;"></div>` : ''}
        `;

        container.appendChild(notificationEl);

        // Trigger animation
        if (this.settings.animations) {
            setTimeout(() => {
                notificationEl.style.opacity = '1';
            }, 10);
        }
    }

    removeNotification(id) {
        const notification = this.notifications.find(n => n.id === id);
        if (!notification) return;

        const notificationEl = document.getElementById(`notification-${id}`);
        if (notificationEl) {
            if (this.settings.animations) {
                notificationEl.classList.add('slide-out');
                setTimeout(() => {
                    notificationEl.remove();
                }, 300);
            } else {
                notificationEl.remove();
            }
        }

        this.notifications = this.notifications.filter(n => n.id !== id);
    }

    limitNotifications() {
        while (this.notifications.length > this.settings.maxNotifications) {
            const oldest = this.notifications[0];
            this.removeNotification(oldest.id);
        }
    }

    clearAll() {
        this.notifications.forEach(notification => {
            this.removeNotification(notification.id);
        });
    }

    updatePosition() {
        const container = document.getElementById('notification-container');
        container.className = `notification-container ${this.currentPosition}`;
    }

    showCustomNotification() {
        const title = document.getElementById('notification-title').value.trim();
        const message = document.getElementById('notification-message').value.trim();
        const type = document.getElementById('notification-type').value;
        const duration = parseInt(document.getElementById('notification-duration').value) || 0;
        const sound = document.getElementById('notification-sound').checked;
        const action = document.getElementById('notification-action').checked;

        if (!title && !message) {
            this.showNotification('error', {
                title: 'Error',
                message: 'Please enter a title or message',
                duration: 3000
            });
            return;
        }

        this.showNotification(type, {
            title: title || this.getDefaultTitle(type),
            message: message || this.getDefaultMessage(type),
            duration: duration,
            sound: sound,
            action: action,
            actionText: 'View Details',
            onAction: () => {
                alert('Action clicked!');
            }
        });

        // Clear form
        document.getElementById('notification-title').value = '';
        document.getElementById('notification-message').value = '';
    }

    showQuickNotification(type) {
        const messages = {
            success: [
                { title: 'Success!', message: 'Operation completed successfully.' },
                { title: 'Great!', message: 'Your changes have been saved.' },
                { title: 'Done!', message: 'Task completed without errors.' }
            ],
            error: [
                { title: 'Error!', message: 'Something went wrong. Please try again.' },
                { title: 'Failed!', message: 'Unable to complete the operation.' },
                { title: 'Oops!', message: 'An error occurred. Please check your input.' }
            ],
            warning: [
                { title: 'Warning!', message: 'Please review your input before proceeding.' },
                { title: 'Caution!', message: 'This action may have unintended consequences.' },
                { title: 'Attention!', message: 'Please verify the information.' }
            ],
            info: [
                { title: 'Info', message: 'Here is some useful information for you.' },
                { title: 'Notice', message: 'Please be aware of the following details.' },
                { title: 'Update', message: 'New information is available.' }
            ]
        };

        const randomMessage = messages[type][Math.floor(Math.random() * messages[type].length)];
        this.showNotification(type, randomMessage);
    }

    showBatchNotifications() {
        const count = parseInt(document.getElementById('batch-count').value) || 5;
        const types = ['success', 'error', 'warning', 'info'];
        
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                const type = types[Math.floor(Math.random() * types.length)];
                this.showQuickNotification(type);
            }, i * 200);
        }
    }

    handleAction(id) {
        const notification = this.notifications.find(n => n.id === id);
        if (notification && notification.onAction) {
            notification.onAction();
        }
        this.removeNotification(id);
    }

    addToHistory(config) {
        this.history.unshift({
            ...config,
            timestamp: new Date()
        });

        // Limit history
        if (this.history.length > 50) {
            this.history = this.history.slice(0, 50);
        }

        this.renderHistory();
    }

    renderHistory() {
        const container = document.getElementById('history-content');
        
        if (this.history.length === 0) {
            container.innerHTML = '<p class="empty-state">No notifications yet. Create one to see it here!</p>';
            return;
        }

        container.innerHTML = this.history.map((item, index) => {
            const timeAgo = this.getTimeAgo(item.timestamp);
            const icons = {
                success: 'fa-check-circle',
                error: 'fa-exclamation-circle',
                warning: 'fa-exclamation-triangle',
                info: 'fa-info-circle'
            };

            return `
                <div class="history-item">
                    <div class="history-item-icon ${item.type}">
                        <i class="fas ${icons[item.type]}"></i>
                    </div>
                    <div class="history-item-content">
                        <div class="history-item-title">${item.title}</div>
                        <div class="history-item-message">${item.message}</div>
                        <div class="history-item-time">${timeAgo}</div>
                    </div>
                </div>
            `;
        }).join('');
    }

    getTimeAgo(timestamp) {
        const now = new Date();
        const diff = now - timestamp;
        const seconds = Math.floor(diff / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
        if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
        return 'Just now';
    }

    toggleHistory() {
        const content = document.getElementById('history-content');
        const icon = document.querySelector('#toggle-history i');
        
        if (content.style.display === 'none') {
            content.style.display = 'flex';
            icon.className = 'fas fa-chevron-down';
        } else {
            content.style.display = 'none';
            icon.className = 'fas fa-chevron-up';
        }
    }

    playSound(type) {
        // Create audio context for simple beep sounds
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        // Different frequencies for different types
        const frequencies = {
            success: 800,
            error: 400,
            warning: 600,
            info: 500
        };

        oscillator.frequency.value = frequencies[type] || 500;
        oscillator.type = 'sine';
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    }

    getDefaultTitle(type) {
        const titles = {
            success: 'Success!',
            error: 'Error!',
            warning: 'Warning!',
            info: 'Information'
        };
        return titles[type] || 'Notification';
    }

    getDefaultMessage(type) {
        const messages = {
            success: 'Operation completed successfully.',
            error: 'An error occurred. Please try again.',
            warning: 'Please review this information.',
            info: 'Here is some information for you.'
        };
        return messages[type] || 'You have a new notification.';
    }

    // Settings
    openSettings() {
        document.getElementById('setting-sound').checked = this.settings.sound;
        document.getElementById('setting-animations').checked = this.settings.animations;
        document.getElementById('setting-history').checked = this.settings.history;
        document.getElementById('setting-max-notifications').value = this.settings.maxNotifications;
        document.getElementById('setting-default-duration').value = this.settings.defaultDuration;
        document.getElementById('settings-modal').classList.add('active');
    }

    closeSettings() {
        document.getElementById('settings-modal').classList.remove('active');
    }

    saveSettings() {
        this.settings = {
            sound: document.getElementById('setting-sound').checked,
            animations: document.getElementById('setting-animations').checked,
            history: document.getElementById('setting-history').checked,
            maxNotifications: parseInt(document.getElementById('setting-max-notifications').value) || 5,
            defaultDuration: parseInt(document.getElementById('setting-default-duration').value) || 5000
        };
        localStorage.setItem('notification-settings', JSON.stringify(this.settings));
        this.closeSettings();
        
        this.showNotification('success', {
            title: 'Settings Saved',
            message: 'Your preferences have been saved successfully.',
            duration: 3000
        });
    }

    resetSettings() {
        this.settings = {
            sound: true,
            animations: true,
            history: true,
            maxNotifications: 5,
            defaultDuration: 5000
        };
        this.openSettings();
    }

    loadSettings() {
        const saved = localStorage.getItem('notification-settings');
        if (saved) {
            this.settings = { ...this.settings, ...JSON.parse(saved) };
        }
    }
}

// Initialize notification system
let notificationSystem;
document.addEventListener('DOMContentLoaded', () => {
    notificationSystem = new NotificationSystem();
    
    // Show welcome notification
    setTimeout(() => {
        notificationSystem.showNotification('info', {
            title: 'Welcome!',
            message: 'Click the buttons above to test different notification types.',
            duration: 5000
        });
    }, 500);
});

