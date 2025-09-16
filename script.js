class TodoApp {
    constructor() {
        this.tasks = [];
        this.nextId = 1;
        this.nextSubtaskId = 1;
        this.settings = {
            apiEndpoint: '',
            apiKey: '',
            modelName: 'gpt-35-turbo'
        };
        
        this.initializeElements();
        this.attachEventListeners();
        this.loadFromStorage();
        this.loadSettings();
        this.render();
    }
    
    initializeElements() {
        this.taskInput = document.getElementById('taskInput');
        this.addTaskBtn = document.getElementById('addTaskBtn');
        this.tasksContainer = document.getElementById('tasksContainer');
        this.emptyState = document.getElementById('emptyState');
        
        // Settings elements
        this.settingsBtn = document.getElementById('settingsBtn');
        this.settingsModal = document.getElementById('settingsModal');
        this.closeSettingsModal = document.getElementById('closeSettingsModal');
        this.apiEndpointInput = document.getElementById('apiEndpoint');
        this.apiKeyInput = document.getElementById('apiKey');
        this.modelNameInput = document.getElementById('modelName');
        this.testConnectionBtn = document.getElementById('testConnection');
        this.saveSettingsBtn = document.getElementById('saveSettings');
        this.connectionStatus = document.getElementById('connectionStatus');
    }
    
    attachEventListeners() {
        // Add task button click
        this.addTaskBtn.addEventListener('click', () => this.addTask());
        
        // Add task on Enter key
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTask();
            }
        });
        
        // Prevent form submission on Enter
        this.taskInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
            }
        });
        
        // Settings modal events
        this.settingsBtn.addEventListener('click', () => this.openSettings());
        this.closeSettingsModal.addEventListener('click', () => this.closeSettings());
        this.settingsModal.addEventListener('click', (e) => {
            if (e.target === this.settingsModal) {
                this.closeSettings();
            }
        });
        this.testConnectionBtn.addEventListener('click', () => this.testConnection());
        this.saveSettingsBtn.addEventListener('click', () => this.saveSettings());
    }
    
    addTask() {
        const title = this.taskInput.value.trim();
        if (!title) {
            this.taskInput.focus();
            return;
        }
        
        const task = {
            id: this.nextId++,
            title: title,
            completed: false,
            subtasks: []
        };
        
        this.tasks.push(task);
        this.taskInput.value = '';
        this.taskInput.focus();
        
        this.saveToStorage();
        this.render();
    }
    
    addSubtask(taskId, title) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task || !title.trim()) return;
        
        const subtask = {
            id: this.nextSubtaskId++,
            title: title.trim(),
            completed: false
        };
        
        task.subtasks.push(subtask);
        this.saveToStorage();
        this.render();
    }
    
    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;
        
        task.completed = !task.completed;
        
        // When marking a task as complete, mark all subtasks as complete
        if (task.completed) {
            task.subtasks.forEach(subtask => subtask.completed = true);
        }
        
        this.saveToStorage();
        this.render();
    }
    
    toggleSubtask(taskId, subtaskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;
        
        const subtask = task.subtasks.find(s => s.id === subtaskId);
        if (!subtask) return;
        
        subtask.completed = !subtask.completed;
        
        // If all subtasks are completed, mark parent task as completed
        if (task.subtasks.length > 0 && task.subtasks.every(s => s.completed)) {
            task.completed = true;
        }
        // If any subtask is unchecked, uncheck parent task
        else if (subtask.completed === false) {
            task.completed = false;
        }
        
        this.saveToStorage();
        this.render();
    }
    
    editTask(taskId, newTitle) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task || !newTitle.trim()) return;
        
        task.title = newTitle.trim();
        this.saveToStorage();
    }
    
    editSubtask(taskId, subtaskId, newTitle) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;
        
        const subtask = task.subtasks.find(s => s.id === subtaskId);
        if (!subtask || !newTitle.trim()) return;
        
        subtask.title = newTitle.trim();
        this.saveToStorage();
    }
    
    deleteTask(taskId) {
        this.tasks = this.tasks.filter(t => t.id !== taskId);
        this.saveToStorage();
        this.render();
    }
    
    deleteSubtask(taskId, subtaskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;
        
        task.subtasks = task.subtasks.filter(s => s.id !== subtaskId);
        
        // Update parent task completion status
        if (task.subtasks.length === 0) {
            // No subtasks left, parent task status remains as is
        } else if (task.subtasks.every(s => s.completed)) {
            task.completed = true;
        } else {
            task.completed = false;
        }
        
        this.saveToStorage();
        this.render();
    }
    
    saveToStorage() {
        const data = {
            tasks: this.tasks,
            nextId: this.nextId,
            nextSubtaskId: this.nextSubtaskId
        };
        localStorage.setItem('todoApp', JSON.stringify(data));
    }
    
    loadFromStorage() {
        const data = localStorage.getItem('todoApp');
        if (data) {
            try {
                const parsed = JSON.parse(data);
                this.tasks = parsed.tasks || [];
                this.nextId = parsed.nextId || 1;
                this.nextSubtaskId = parsed.nextSubtaskId || 1;
            } catch (e) {
                console.error('Error loading data from storage:', e);
                this.tasks = [];
                this.nextId = 1;
                this.nextSubtaskId = 1;
            }
        }
    }
    
    loadSettings() {
        const settings = localStorage.getItem('todoAppSettings');
        if (settings) {
            try {
                this.settings = { ...this.settings, ...JSON.parse(settings) };
                this.populateSettingsForm();
            } catch (e) {
                console.error('Error loading settings:', e);
            }
        }
    }
    
    saveSettingsToStorage() {
        localStorage.setItem('todoAppSettings', JSON.stringify(this.settings));
    }
    
    populateSettingsForm() {
        if (this.apiEndpointInput) this.apiEndpointInput.value = this.settings.apiEndpoint;
        if (this.apiKeyInput) this.apiKeyInput.value = this.settings.apiKey;
        if (this.modelNameInput) this.modelNameInput.value = this.settings.modelName;
    }
    
    openSettings() {
        this.populateSettingsForm();
        this.settingsModal.classList.add('show');
        this.connectionStatus.className = 'connection-status';
    }
    
    closeSettings() {
        this.settingsModal.classList.remove('show');
    }
    
    saveSettings() {
        this.settings.apiEndpoint = this.apiEndpointInput.value.trim();
        this.settings.apiKey = this.apiKeyInput.value.trim();
        this.settings.modelName = this.modelNameInput.value.trim() || 'gpt-35-turbo';
        
        this.saveSettingsToStorage();
        this.closeSettings();
        
        // Show success message
        this.showNotification('Settings saved successfully!', 'success');
    }
    
    async testConnection() {
        const endpoint = this.apiEndpointInput.value.trim();
        const apiKey = this.apiKeyInput.value.trim();
        const modelName = this.modelNameInput.value.trim() || 'gpt-35-turbo';
        
        if (!endpoint || !apiKey) {
            this.showConnectionStatus('Please fill in both endpoint and API key', 'error');
            return;
        }
        
        this.showConnectionStatus('Testing connection...', 'loading');
        this.testConnectionBtn.disabled = true;
        
        try {
            const response = await this.callAzureAI(endpoint, apiKey, modelName, 'Test connection');
            if (response) {
                this.showConnectionStatus('Connection successful!', 'success');
            }
        } catch (error) {
            this.showConnectionStatus(`Connection failed: ${error.message}`, 'error');
        } finally {
            this.testConnectionBtn.disabled = false;
        }
    }
    
    showConnectionStatus(message, type) {
        this.connectionStatus.textContent = message;
        this.connectionStatus.className = `connection-status ${type}`;
    }
    
    showNotification(message, type = 'info') {
        // Create a simple notification (you could enhance this with a toast library)
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            background: ${type === 'success' ? '#4caf50' : type === 'error' ? '#f44336' : '#2196f3'};
            color: white;
            border-radius: 8px;
            z-index: 10000;
            font-size: 14px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        `;
        
        document.body.appendChild(notification);
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 3000);
    }
    
    async callAzureAI(endpoint, apiKey, modelName, taskText) {
        // Ensure endpoint ends with proper format
        const baseUrl = endpoint.replace(/\/$/, '');
        const url = `${baseUrl}/openai/deployments/${modelName}/chat/completions?api-version=2024-02-15-preview`;
        
        const payload = {
            messages: [
                {
                    role: "system",
                    content: "You are a helpful assistant that breaks down tasks into subtasks. Given a main task, provide a list of 3-10 specific, actionable subtasks that would help accomplish the main task. Return only the subtasks as a simple numbered list, one per line. Keep each subtask concise and specific."
                },
                {
                    role: "user",
                    content: `Break down this task into subtasks: "${taskText}"`
                }
            ],
            max_tokens: 500,
            temperature: 0.7
        };
        
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'api-key': apiKey
            },
            body: JSON.stringify(payload)
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        return data.choices?.[0]?.message?.content || '';
    }
    
    parseSubtasksFromAI(aiResponse) {
        // Parse the AI response into individual subtasks
        const lines = aiResponse.split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0)
            .map(line => {
                // Remove numbering (1., 2., etc.) and bullet points
                return line.replace(/^\d+\.\s*/, '').replace(/^[-*•]\s*/, '').trim();
            })
            .filter(line => line.length > 0)
            .slice(0, 10); // Limit to 10 subtasks
        
        return lines;
    }
    
    async planForMe(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;
        
        // Check if settings are configured
        if (!this.settings.apiEndpoint || !this.settings.apiKey) {
            this.showNotification('Please configure AI settings first', 'error');
            this.openSettings();
            return;
        }
        
        const planBtn = document.querySelector(`.plan-for-me-btn[data-task-id="${taskId}"]`);
        if (planBtn) {
            planBtn.disabled = true;
            planBtn.classList.add('loading');
        }
        
        try {
            const aiResponse = await this.callAzureAI(
                this.settings.apiEndpoint,
                this.settings.apiKey,
                this.settings.modelName,
                task.title
            );
            
            const subtasks = this.parseSubtasksFromAI(aiResponse);
            
            if (subtasks.length === 0) {
                this.showNotification('No subtasks were generated. Please try again.', 'error');
                return;
            }
            
            // Add subtasks to the task
            subtasks.forEach(subtaskTitle => {
                const subtask = {
                    id: this.nextSubtaskId++,
                    title: subtaskTitle,
                    completed: false
                };
                task.subtasks.push(subtask);
            });
            
            this.saveToStorage();
            this.render();
            
            this.showNotification(`Added ${subtasks.length} subtasks!`, 'success');
            
        } catch (error) {
            console.error('AI Planning Error:', error);
            this.showNotification(`AI Planning failed: ${error.message}`, 'error');
        } finally {
            if (planBtn) {
                planBtn.disabled = false;
                planBtn.classList.remove('loading');
            }
        }
    }
    
    createTaskElement(task) {
        const taskElement = document.createElement('div');
        taskElement.className = 'task-item';
        taskElement.setAttribute('data-task-id', task.id);
        
        const hasSubtasks = task.subtasks.length > 0;
        const subtasksVisible = hasSubtasks;
        
        taskElement.innerHTML = `
            <div class="task-header">
                <div class="task-checkbox ${task.completed ? 'checked' : ''}" data-task-id="${task.id}"></div>
                <input type="text" class="task-title ${task.completed ? 'completed' : ''}" 
                       value="${this.escapeHtml(task.title)}" data-task-id="${task.id}" maxlength="200">
                <div class="task-actions">
                    <button class="plan-for-me-btn" data-task-id="${task.id}" title="Plan for Me">🪄</button>
                    <button class="add-subtask-btn" data-task-id="${task.id}" title="Add subtask">+</button>
                    <button class="delete-task-btn" data-task-id="${task.id}" title="Delete task">×</button>
                </div>
            </div>
            <div class="subtasks-container ${subtasksVisible ? 'show' : ''}" data-task-id="${task.id}">
                ${task.subtasks.map(subtask => this.createSubtaskHTML(task.id, subtask)).join('')}
                <div class="add-subtask-input" data-task-id="${task.id}">
                    <input type="text" placeholder="Add a subtask..." maxlength="200">
                </div>
            </div>
        `;
        
        return taskElement;
    }
    
    createSubtaskHTML(taskId, subtask) {
        return `
            <div class="subtask-item" data-subtask-id="${subtask.id}">
                <div class="subtask-checkbox ${subtask.completed ? 'checked' : ''}" 
                     data-task-id="${taskId}" data-subtask-id="${subtask.id}"></div>
                <input type="text" class="subtask-title ${subtask.completed ? 'completed' : ''}" 
                       value="${this.escapeHtml(subtask.title)}" 
                       data-task-id="${taskId}" data-subtask-id="${subtask.id}" maxlength="200">
                <div class="subtask-actions">
                    <button class="delete-subtask-btn" data-task-id="${taskId}" 
                            data-subtask-id="${subtask.id}" title="Delete subtask">×</button>
                </div>
            </div>
        `;
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    render() {
        // Clear container
        this.tasksContainer.innerHTML = '';
        
        // Show/hide empty state
        if (this.tasks.length === 0) {
            this.emptyState.classList.add('show');
            this.tasksContainer.style.display = 'none';
            return;
        } else {
            this.emptyState.classList.remove('show');
            this.tasksContainer.style.display = 'block';
        }
        
        // Render tasks
        this.tasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            this.tasksContainer.appendChild(taskElement);
        });
        
        // Attach event listeners to new elements
        this.attachTaskEventListeners();
    }
    
    attachTaskEventListeners() {
        // Task checkboxes
        document.querySelectorAll('.task-checkbox').forEach(checkbox => {
            checkbox.addEventListener('click', (e) => {
                const taskId = parseInt(e.target.getAttribute('data-task-id'));
                this.toggleTask(taskId);
            });
        });
        
        // Task titles (editing)
        document.querySelectorAll('.task-title').forEach(input => {
            input.addEventListener('blur', (e) => {
                const taskId = parseInt(e.target.getAttribute('data-task-id'));
                this.editTask(taskId, e.target.value);
            });
            
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.target.blur();
                }
            });
        });
        
        // Plan for Me buttons
        document.querySelectorAll('.plan-for-me-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const taskId = parseInt(e.target.getAttribute('data-task-id'));
                this.planForMe(taskId);
            });
        });
        
        // Add subtask buttons
        document.querySelectorAll('.add-subtask-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const taskId = parseInt(e.target.getAttribute('data-task-id'));
                const subtaskContainer = document.querySelector(`.subtasks-container[data-task-id="${taskId}"]`);
                const subtaskInput = subtaskContainer.querySelector('.add-subtask-input');
                const inputField = subtaskInput.querySelector('input');
                
                subtaskContainer.classList.add('show');
                subtaskInput.classList.add('show');
                inputField.focus();
            });
        });
        
        // Delete task buttons
        document.querySelectorAll('.delete-task-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const taskId = parseInt(e.target.getAttribute('data-task-id'));
                if (confirm('Are you sure you want to delete this task and all its subtasks?')) {
                    this.deleteTask(taskId);
                }
            });
        });
        
        // Subtask checkboxes
        document.querySelectorAll('.subtask-checkbox').forEach(checkbox => {
            checkbox.addEventListener('click', (e) => {
                const taskId = parseInt(e.target.getAttribute('data-task-id'));
                const subtaskId = parseInt(e.target.getAttribute('data-subtask-id'));
                this.toggleSubtask(taskId, subtaskId);
            });
        });
        
        // Subtask titles (editing)
        document.querySelectorAll('.subtask-title').forEach(input => {
            input.addEventListener('blur', (e) => {
                const taskId = parseInt(e.target.getAttribute('data-task-id'));
                const subtaskId = parseInt(e.target.getAttribute('data-subtask-id'));
                this.editSubtask(taskId, subtaskId, e.target.value);
            });
            
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.target.blur();
                }
            });
        });
        
        // Delete subtask buttons
        document.querySelectorAll('.delete-subtask-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const taskId = parseInt(e.target.getAttribute('data-task-id'));
                const subtaskId = parseInt(e.target.getAttribute('data-subtask-id'));
                if (confirm('Are you sure you want to delete this subtask?')) {
                    this.deleteSubtask(taskId, subtaskId);
                }
            });
        });
        
        // Add subtask input fields
        document.querySelectorAll('.add-subtask-input input').forEach(input => {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    const taskId = parseInt(e.target.closest('.add-subtask-input').getAttribute('data-task-id'));
                    const title = e.target.value.trim();
                    
                    if (title) {
                        this.addSubtask(taskId, title);
                        e.target.value = '';
                    }
                }
            });
            
            input.addEventListener('blur', (e) => {
                const subtaskInput = e.target.closest('.add-subtask-input');
                if (!e.target.value.trim()) {
                    subtaskInput.classList.remove('show');
                }
            });
        });
    }
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});