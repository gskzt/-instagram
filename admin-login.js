// Загрузка конфигурации
const API_URL = typeof API_BASE_URL !== 'undefined' ? API_BASE_URL : 'http://localhost:3000';

document.getElementById('adminLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('adminUsername').value;
    const password = document.getElementById('adminPassword').value;
    const errorMessage = document.getElementById('errorMessage');
    
    errorMessage.style.display = 'none';
    
    if (!username || !password) {
        errorMessage.textContent = 'Пожалуйста, заполните все поля';
        errorMessage.style.display = 'block';
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/api/admin/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Сохранить токен администратора
            localStorage.setItem('adminToken', data.token);
            // Перенаправить на панель администратора
            window.location.href = 'admin-panel.html';
        } else {
            errorMessage.textContent = data.error || 'Неверный логин или пароль';
            errorMessage.style.display = 'block';
        }
    } catch (error) {
        errorMessage.textContent = 'Ошибка подключения к серверу';
        errorMessage.style.display = 'block';
        console.error('Error:', error);
    }
});

