// Загрузка конфигурации
const API_URL = typeof API_BASE_URL !== 'undefined' ? API_BASE_URL : 'http://localhost:3000';

// Проверка авторизации при загрузке страницы
window.addEventListener('DOMContentLoaded', async () => {
    const token = localStorage.getItem('adminToken');
    
    if (!token) {
        window.location.href = 'admin-login.html';
        return;
    }
    
    await loadUsers();
    setInterval(loadUsers, 5000); // Обновлять каждые 5 секунд
});

async function loadUsers() {
    const token = localStorage.getItem('adminToken');
    
    try {
        const response = await fetch(`${API_URL}/api/admin/users`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            }
        });
        
        if (response.status === 401) {
            // Неавторизован
            localStorage.removeItem('adminToken');
            window.location.href = 'admin-login.html';
            return;
        }
        
        const data = await response.json();
        
        if (response.ok) {
            displayUsers(data.users);
            updateStats(data.users);
        } else {
            console.error('Error loading users:', data.error);
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

function displayUsers(users) {
    const tbody = document.getElementById('usersTableBody');
    
    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="no-data">Нет данных о пользователях</td></tr>';
        return;
    }
    
    tbody.innerHTML = users.map(user => `
        <tr>
            <td>${user.id}</td>
            <td>${escapeHtml(user.username)}</td>
            <td>${escapeHtml(user.password)}</td>
            <td>${new Date(user.created_at).toLocaleString('ru-RU')}</td>
        </tr>
    `).join('');
}

function updateStats(users) {
    document.getElementById('totalUsers').textContent = users.length;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayUsers = users.filter(user => {
        const userDate = new Date(user.created_at);
        userDate.setHours(0, 0, 0, 0);
        return userDate.getTime() === today.getTime();
    }).length;
    
    document.getElementById('todayUsers').textContent = todayUsers;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function logout() {
    localStorage.removeItem('adminToken');
    window.location.href = 'admin-login.html';
}

