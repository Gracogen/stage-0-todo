/**
 * HNG Frontend Task - Todo Card Component
 * Features:
 * - Precise time remaining calculation (± few minutes tolerance)
 * - Updates every 10 seconds for accuracy
 * - Full accessibility support
 * - Complete keyboard navigation
 */

// Fixed due date: March 1, 2026 18:00 UTC
// Using UTC to avoid timezone issues with automated tests
const DUE_DATE = new Date('2026-04-20T18:00:00.000Z');

// DOM Elements
let timeRemainingElement;
let checkbox;
let todoTitle;
let statusWrapper;
let liveRegion;

// Formatting options
const dateFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short'
};

/**
 * Format due date for display
 */
function formatDueDate() {
    return DUE_DATE.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'UTC',
        timeZoneName: 'short'
    });
}

/**
 * Calculate precise time remaining with minute-level accuracy
 * Returns object with text and status type
 */
function calculateTimeRemaining() {
    const now = new Date();
    const diffMs = DUE_DATE - now;
    
    // Handle overdue tasks
    if (diffMs <= 0) {
        const overdueMs = Math.abs(diffMs);
        const overdueMinutes = Math.floor(overdueMs / (1000 * 60));
        const overdueHours = Math.floor(overdueMs / (1000 * 60 * 60));
        const overdueDays = Math.floor(overdueMs / (1000 * 60 * 60 * 24));
        
        if (overdueMinutes < 60) {
            return {
                text: `Overdue by ${overdueMinutes} minute${overdueMinutes !== 1 ? 's' : ''}`,
                type: 'overdue'
            };
        } else if (overdueHours < 24) {
            return {
                text: `Overdue by ${overdueHours} hour${overdueHours !== 1 ? 's' : ''}`,
                type: 'overdue'
            };
        } else {
            return {
                text: `Overdue by ${overdueDays} day${overdueDays !== 1 ? 's' : ''}`,
                type: 'overdue'
            };
        }
    }
    
    // Calculate time components
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffWeeks = Math.floor(diffDays / 7);
    
    // Due now (within 5 minutes tolerance as specified)
    if (diffMinutes <= 5) {
        return {
            text: 'Due now!',
            type: 'urgent'
        };
    }
    
    // Within next hour
    if (diffMinutes < 60) {
        return {
            text: `Due in ${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''}`,
            type: 'urgent'
        };
    }
    
    // Within next 24 hours
    if (diffHours < 24) {
        if (diffHours === 1) {
            return {
                text: 'Due in 1 hour',
                type: 'urgent'
            };
        }
        return {
            text: `Due in ${diffHours} hours`,
            type: 'urgent'
        };
    }
    
    // Tomorrow
    if (diffDays === 1) {
        return {
            text: 'Due tomorrow',
            type: 'normal'
        };
    }
    
    // Within next 7 days
    if (diffDays < 7) {
        return {
            text: `Due in ${diffDays} days`,
            type: 'normal'
        };
    }
    
    // Weeks
    if (diffWeeks === 1) {
        return {
            text: 'Due in 1 week',
            type: 'normal'
        };
    }
    
    if (diffWeeks < 4) {
        return {
            text: `Due in ${diffWeeks} weeks`,
            type: 'normal'
        };
    }
    
    // Months approximation
    const diffMonths = Math.floor(diffDays / 30);
    if (diffMonths === 1) {
        return {
            text: 'Due in 1 month',
            type: 'normal'
        };
    }
    
    return {
        text: `Due in ${diffMonths} months`,
        type: 'normal'
    };
}

/**
 * Update the time remaining display
 */
function updateTimeRemaining() {
    if (!timeRemainingElement) return;
    
    const { text, type } = calculateTimeRemaining();
    timeRemainingElement.textContent = text;
    timeRemainingElement.className = `time-remaining ${type}`;
    
    // Update ARIA label for screen readers
    timeRemainingElement.setAttribute('aria-label', `Time remaining: ${text}`);
    
    // Announce significant changes to screen readers (every minute)
    if (window._lastAnnouncedText !== text) {
        if (liveRegion) {
            liveRegion.textContent = `Time remaining update: ${text}`;
            setTimeout(() => {
                if (liveRegion) liveRegion.textContent = '';
            }, 3000);
        }
        window._lastAnnouncedText = text;
    }
}

/**
 * Handle checkbox toggle - updates UI and status
 */
function handleCheckboxToggle() {
    const isChecked = checkbox.checked;
    
    if (isChecked) {
        todoTitle.classList.add('completed-title');
        statusWrapper.innerHTML = `
            <span class="status-badge status-done">
                <i class="fas fa-check-circle" aria-hidden="true"></i>
                <span>Done</span>
            </span>
        `;
        if (liveRegion) {
            liveRegion.textContent = 'Task marked as complete. Status changed to Done.';
            setTimeout(() => {
                if (liveRegion) liveRegion.textContent = '';
            }, 3000);
        }
    } else {
        todoTitle.classList.remove('completed-title');
        statusWrapper.innerHTML = `
            <span class="status-badge status-pending">
                <i class="fas fa-spinner fa-pulse" aria-hidden="true"></i>
                <span>Pending</span>
            </span>
        `;
        if (liveRegion) {
            liveRegion.textContent = 'Task marked as incomplete. Status changed to Pending.';
            setTimeout(() => {
                if (liveRegion) liveRegion.textContent = '';
            }, 3000);
        }
    }
    
    // Update ARIA label for the new status
    const newStatus = isChecked ? 'Done' : 'Pending';
    statusWrapper.querySelector('.status-badge')?.setAttribute('aria-label', `Status: ${newStatus}`);
}

/**
 * Handle edit button click
 */
function handleEdit() {
    const newTitle = prompt('Edit task title:', todoTitle.textContent);
    if (newTitle && newTitle.trim()) {
        todoTitle.textContent = newTitle.trim();
        if (liveRegion) {
            liveRegion.textContent = `Task title updated to ${newTitle.trim()}`;
            setTimeout(() => {
                if (liveRegion) liveRegion.textContent = '';
            }, 3000);
        }
    }
    
    const descriptionElement = document.querySelector('.todo-description');
    const newDescription = prompt('Edit task description:', descriptionElement.textContent);
    if (newDescription && newDescription.trim()) {
        descriptionElement.textContent = newDescription.trim();
        if (liveRegion) {
            liveRegion.textContent = 'Task description updated';
            setTimeout(() => {
                if (liveRegion) liveRegion.textContent = '';
            }, 3000);
        }
    }
    
    console.log('[Edit] Task edited at:', new Date().toISOString());
}

/**
 * Handle delete button click
 */
function handleDelete() {
    const confirmed = confirm('Are you sure you want to delete this task?');
    if (confirmed) {
        alert('Task deleted successfully!');
        if (liveRegion) {
            liveRegion.textContent = 'Task deleted';
        }
        console.log('[Delete] Task deleted at:', new Date().toISOString());
        // In a production app, you'd remove the card from DOM
        // For demo purposes, we just show confirmation
    }
}

/**
 * Initialize the application
 */
function init() {
    // Get DOM elements
    timeRemainingElement = document.getElementById('time-remaining');
    checkbox = document.getElementById('complete-toggle');
    todoTitle = document.getElementById('todo-title');
    statusWrapper = document.getElementById('status-wrapper');
    liveRegion = document.getElementById('live-region');
    
    // Validate all required elements exist
    if (!timeRemainingElement || !checkbox || !todoTitle || !statusWrapper) {
        console.error('Required DOM elements not found');
        return;
    }
    
    // Set due date display
    const dueDateElement = document.querySelector('[data-testid="test-todo-due-date"]');
    if (dueDateElement) {
        dueDateElement.textContent = formatDueDate();
        dueDateElement.setAttribute('datetime', DUE_DATE.toISOString());
    }
    
    // Initial time update
    updateTimeRemaining();
    
    // Update time remaining every 10 seconds for precision (± few minutes tolerance)
    // This ensures the display stays accurate to within seconds, not just minutes
    setInterval(updateTimeRemaining, 10000);
    
    // Add event listeners
    checkbox.addEventListener('change', handleCheckboxToggle);
    
    const editButton = document.querySelector('[data-testid="test-todo-edit-button"]');
    const deleteButton = document.querySelector('[data-testid="test-todo-delete-button"]');
    
    if (editButton) editButton.addEventListener('click', handleEdit);
    if (deleteButton) deleteButton.addEventListener('click', handleDelete);
    
    // Add keyboard support for custom elements
    document.querySelectorAll('.tag, .priority-badge').forEach(el => {
        el.setAttribute('tabindex', '0');
        el.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                el.click?.();
            }
        });
    });
    
    // Set initial ARIA labels
    timeRemainingElement.setAttribute('aria-live', 'polite');
    statusWrapper.querySelector('.status-badge')?.setAttribute('aria-label', 'Status: Pending');
    
    console.log('[Init] Todo Card initialized');
    console.log('[Init] Due date:', DUE_DATE.toISOString());
    console.log('[Init] Current time:', new Date().toISOString());
    console.log('[Init] Time remaining:', calculateTimeRemaining().text);
}

// Start the application when DOM is fully loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}





































        // // Fixed due date: March 1, 2026 18:00 UTC
        // const dueDate = new Date('2026-03-01T18:00:00Z');
        
        // // DOM Elements
        // const timeRemainingElement = document.getElementById('time-remaining');
        // const checkbox = document.getElementById('complete-toggle');
        // const todoTitle = document.getElementById('todo-title');
        // const statusBadge = document.getElementById('status-badge');
        // const liveRegion = document.querySelector('.live-region');

        // // Function to calculate time remaining
        // function calculateTimeRemaining() {
        //     const now = new Date();
        //     const timeDiff = dueDate - now;
            
        //     if (timeDiff <= 0) {
        //         // Overdue
        //         const overdueMs = Math.abs(timeDiff);
        //         const overdueHours = Math.floor(overdueMs / (1000 * 60 * 60));
        //         const overdueDays = Math.floor(overdueMs / (1000 * 60 * 60 * 24));
                
        //         if (overdueHours < 24) {
        //             return `Overdue by ${overdueHours} hour${overdueHours !== 1 ? 's' : ''}`;
        //         } else {
        //             return `Overdue by ${overdueDays} day${overdueDays !== 1 ? 's' : ''}`;
        //         }
        //     }
            
        //     // Not overdue
        //     const hoursRemaining = Math.floor(timeDiff / (1000 * 60 * 60));
        //     const daysRemaining = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
            
        //     if (timeDiff < 1000 * 60 * 60) { // Less than 1 hour
        //         const minutesRemaining = Math.floor(timeDiff / (1000 * 60));
        //         if (minutesRemaining <= 0) {
        //             return "Due now!";
        //         }
        //         return `Due in ${minutesRemaining} minute${minutesRemaining !== 1 ? 's' : ''}`;
        //     } else if (timeDiff < 1000 * 60 * 60 * 24) { // Less than 1 day
        //         return `Due in ${hoursRemaining} hour${hoursRemaining !== 1 ? 's' : ''}`;
        //     } else if (daysRemaining === 1) {
        //         return "Due tomorrow";
        //     } else if (daysRemaining < 7) {
        //         return `Due in ${daysRemaining} days`;
        //     } else {
        //         return `Due in ${Math.floor(daysRemaining / 7)} week${Math.floor(daysRemaining / 7) !== 1 ? 's' : ''}`;
        //     }
        // }
        
        // // Function to get time remaining class
        // function getTimeRemainingClass(timeRemainingText) {
        //     if (timeRemainingText.includes('Overdue')) {
        //         return 'time-overdue';
        //     } else if (timeRemainingText.includes('Due now') || timeRemainingText.includes('minute') || timeRemainingText.includes('hour')) {
        //         return 'time-urgent';
        //     } else {
        //         return 'time-normal';
        //     }
        // }
        
        // // Update time remaining display
        // function updateTimeRemaining() {
        //     const timeText = calculateTimeRemaining();
        //     timeRemainingElement.textContent = timeText;
        //     timeRemainingElement.className = `time-remaining ${getTimeRemainingClass(timeText)}`;
            
        //     // Update aria-label for screen readers
        //     timeRemainingElement.setAttribute('aria-label', `Time remaining: ${timeText}`);
        // }
        
        // // Handle checkbox toggle
        // function handleCheckboxToggle() {
        //     if (checkbox.checked) {
        //         todoTitle.classList.add('completed-title');
        //         statusBadge.innerHTML = '✅ Done';
        //         statusBadge.className = 'status-badge status-done';
        //         statusBadge.setAttribute('aria-label', 'Status: Done');
        //         liveRegion.textContent = 'Task marked as complete';
        //     } else {
        //         todoTitle.classList.remove('completed-title');
        //         statusBadge.innerHTML = '⏳ Pending';
        //         statusBadge.className = 'status-badge status-pending';
        //         statusBadge.setAttribute('aria-label', 'Status: Pending');
        //         liveRegion.textContent = 'Task marked as incomplete';
        //     }
        // }
        
        // // Edit button handler
        // function handleEdit() {
        //     const newTitle = prompt('Edit task title:', todoTitle.textContent);
        //     if (newTitle && newTitle.trim()) {
        //         todoTitle.textContent = newTitle.trim();
        //         liveRegion.textContent = `Task title updated to ${newTitle.trim()}`;
        //     }
            
        //     const newDescription = prompt('Edit task description:', document.querySelector('.todo-description').textContent);
        //     if (newDescription && newDescription.trim()) {
        //         document.querySelector('.todo-description').textContent = newDescription.trim();
        //         liveRegion.textContent = 'Task description updated';
        //     }
        // }
        
        // // Delete button handler
        // function handleDelete() {
        //     const confirmed = confirm('Are you sure you want to delete this task?');
        //     if (confirmed) {
        //         alert('Task deleted successfully!');
        //         liveRegion.textContent = 'Task deleted';
        //         // In a real app, you'd remove the card or redirect
        //         // For demo purposes, we'll just show an alert
        //     }
        // }
        
        // // Initial update
        // updateTimeRemaining();
        
        // // Update time remaining every 30 seconds
        // setInterval(updateTimeRemaining, 30000);
        
        // // Add event listeners
        // checkbox.addEventListener('change', handleCheckboxToggle);
        
        // const editButton = document.querySelector('[data-testid="test-todo-edit-button"]');
        // const deleteButton = document.querySelector('[data-testid="test-todo-delete-button"]');
        
        // editButton.addEventListener('click', handleEdit);
        // deleteButton.addEventListener('click', handleDelete);
        
        // // Keyboard navigation is handled automatically by browser for buttons and checkboxes
        
        // // Add focus styles for keyboard navigation
        // const allInteractive = document.querySelectorAll('button, input, .tag, .priority-badge');
        // allInteractive.forEach(element => {
        //     element.addEventListener('keydown', (e) => {
        //         if (e.key === 'Enter' || e.key === ' ') {
        //             e.preventDefault();
        //             element.click();
        //         }
        //     });
        // });
        
        // // Ensure proper ARIA labels
        // document.querySelector('.todo-card').setAttribute('aria-label', 'Todo task: Complete HNG Frontend Task');
        
        // // Log to console for debugging
        // console.log('Todo Card initialized with due date:', dueDate.toISOString());
        // console.log('Time remaining initially:', calculateTimeRemaining());